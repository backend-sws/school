<?php

namespace App\Http\Controllers\Api\V1\Lms;

use App\Http\Controllers\Api\V1\BaseController;
use App\Models\LmsClass;
use App\Models\LmsClassEnrollment;
use App\Models\LmsTest;
use App\Notifications\LmsTestCreatedNotification;
use App\Support\EffectiveStudentContext;
use App\Traits\DispatchesRealtimeNotifications;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LmsTestController extends BaseController
{
    use DispatchesRealtimeNotifications;
    public function index(Request $request, int $lms_class_id): JsonResponse
    {
        $allocationId = $request->filled('allocation_id') ? (int) $request->allocation_id : null;
        if ($allocationId ? !LmsClass::userCanAccessAllocationForRead($request->user(), $lms_class_id, $allocationId) : !LmsClass::userCanAccessForRead($request->user(), $lms_class_id)) {
            return $this->forbidden('You do not have permission to view tests.');
        }

        $class = LmsClass::find($lms_class_id);
        if (! $class) {
            return $this->error('Class not found.', 404);
        }

        $user = $request->user();
        $effectiveUser = EffectiveStudentContext::getEffectiveUser($user) ?? $user;

        $query = LmsTest::query()
            ->where('lms_class_id', $lms_class_id)
            ->with([
                'createdBy:id,name',
                'attempts' => fn ($q) => $q->where('user_id', $effectiveUser->id)->orderByDesc('id'),
            ])
            ->withCount([
                'questions',
                'attempts as submissions_count' => fn ($q) => $q->whereIn('status', ['submitted', 'graded']),
            ])
            ->withSum('questions', 'points')
            ->orderBy('sort_order');

        if ($request->filled('allocation_id')) {
            $query->where('class_subject_allocation_id', (int) $request->allocation_id);
        }

        $paginated = $query->paginate($request->input('per_page', 15));
        $paginated->getCollection()->transform(function (LmsTest $test) {
            $myAttempts = $test->attempts ?? collect();
            $completed = $myAttempts->whereIn('status', ['submitted', 'graded']);
            $latest = $myAttempts->first();

            $test->setAttribute('total_points', (float) ($test->questions_sum_points ?? 0));
            $test->setAttribute('my_attempts_count', $myAttempts->count());
            $test->setAttribute('my_latest_attempt', $latest ? [
                'id' => $latest->id,
                'status' => $latest->status,
                'score' => $latest->score !== null ? (float) $latest->score : null,
                'submitted_at' => $latest->submitted_at?->toIso8601String(),
                'graded_at' => $latest->graded_at?->toIso8601String(),
                'feedback' => $latest->feedback,
            ] : null);
            $test->setAttribute('my_best_score', $completed->isNotEmpty() ? (float) $completed->max('score') : null);
            $test->unsetRelation('attempts');

            return $test;
        });

        return $this->paginatedWithMap($paginated, 'passthrough');
    }

    public function store(Request $request, int $lms_class_id): JsonResponse
    {
        $class = LmsClass::find($lms_class_id);
        if (! $class) {
            return $this->error('Class not found.', 404);
        }

        $allocationId = $request->filled('class_subject_allocation_id') ? (int) $request->input('class_subject_allocation_id') : null;
        if (! LmsClass::userCanEditContentInAllocation($request->user(), $lms_class_id, $allocationId)) {
            return $this->forbidden('You do not have permission to create tests for this subject.');
        }

        $validated = $request->validate([
            'title' => 'required|string|max:200',
            'description' => 'nullable|string',
            'duration_minutes' => 'nullable|integer|min:0',
            'max_attempts' => 'nullable|integer|min:1',
            'available_from' => 'nullable|date',
            'available_until' => 'nullable|date|after_or_equal:available_from',
            'shuffle_questions' => 'nullable|boolean',
            'sort_order' => 'nullable|integer|min:0',
            'class_subject_allocation_id' => 'nullable|exists:class_subject_allocations,id',
        ]);

        $validated['lms_class_id'] = $lms_class_id;
        $validated['class_subject_allocation_id'] = $validated['class_subject_allocation_id'] ?? null;
        $validated['max_attempts'] = $validated['max_attempts'] ?? 1;
        $validated['shuffle_questions'] = $validated['shuffle_questions'] ?? true;
        $validated['sort_order'] = $validated['sort_order'] ?? 0;
        $validated['created_by'] = $request->user()->id;

        $test = LmsTest::create($validated);

        $enrolledUsers = LmsClassEnrollment::query()
            ->where('lms_class_id', $lms_class_id)
            ->where('role', 'student')
            ->where('status', 'active')
            ->with('user')
            ->get()
            ->pluck('user')
            ->filter();
        if ($enrolledUsers->isNotEmpty()) {
            $this->notifyRealtimeMany($enrolledUsers, new LmsTestCreatedNotification($test, $class));
        }

        return $this->created($test->load('createdBy:id,name'), 'Test created successfully');
    }

    public function show(Request $request, int $lms_class_id, int $id): JsonResponse
    {
        if (! LmsClass::userCanAccessForRead($request->user(), $lms_class_id)) {
            return $this->forbidden('You do not have permission to view tests.');
        }

        $test = LmsTest::where('lms_class_id', $lms_class_id)->with(['questions', 'createdBy:id,name'])->find($id);
        if (! $test) {
            return $this->error('Test not found.', 404);
        }

        $allocationId = $test->class_subject_allocation_id ? (int) $test->class_subject_allocation_id : null;
        if (! LmsClass::userCanEditContentInAllocation($request->user(), $lms_class_id, $allocationId)) {
            $test->questions->each->makeHidden('correct_answer');
        }

        return $this->successWithMap($test, 'passthrough');
    }

    public function update(Request $request, int $lms_class_id, int $id): JsonResponse
    {
        $test = LmsTest::where('lms_class_id', $lms_class_id)->find($id);
        if (! $test) {
            return $this->error('Test not found.', 404);
        }

        $allocationId = $test->class_subject_allocation_id ? (int) $test->class_subject_allocation_id : null;
        if (! LmsClass::userCanEditContentInAllocation($request->user(), $lms_class_id, $allocationId)) {
            return $this->forbidden('You do not have permission to update tests for this subject.');
        }

        $validated = $request->validate([
            'title' => 'sometimes|string|max:200',
            'description' => 'nullable|string',
            'duration_minutes' => 'nullable|integer|min:0',
            'max_attempts' => 'nullable|integer|min:1',
            'available_from' => 'nullable|date',
            'available_until' => 'nullable|date',
            'shuffle_questions' => 'nullable|boolean',
            'sort_order' => 'nullable|integer|min:0',
            'class_subject_allocation_id' => 'nullable|exists:class_subject_allocations,id',
        ]);

        $test->update($validated);

        return $this->successWithMap($test->fresh('createdBy:id,name'), 'passthrough', 'Test updated successfully');
    }

    public function destroy(Request $request, int $lms_class_id, int $id): JsonResponse
    {
        $test = LmsTest::where('lms_class_id', $lms_class_id)->find($id);
        if (! $test) {
            return $this->error('Test not found.', 404);
        }

        $allocationId = $test->class_subject_allocation_id ? (int) $test->class_subject_allocation_id : null;
        if (! LmsClass::userCanEditContentInAllocation($request->user(), $lms_class_id, $allocationId)) {
            return $this->forbidden('You do not have permission to delete tests for this subject.');
        }

        $test->delete();

        return $this->success(null, 'Test deleted');
    }
}
