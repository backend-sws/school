<?php

namespace App\Http\Controllers\Api\V1\Organization;

use App\Http\Controllers\Api\V1\BaseController;
use App\Models\SubjectGroup;
use App\Support\InstitutionContext;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class SubjectGroupController extends BaseController
{
    public function index(Request $request): JsonResponse
    {
        $query = SubjectGroup::query();

        if ($request->filled('search')) {
            $search = '%' . strtolower($request->search) . '%';
            $query->where(function ($q) use ($search) {
                $q->whereRaw('LOWER(name) LIKE ?', [$search])
                    ->orWhereRaw('LOWER(code) LIKE ?', [$search]);
            });
        }

        return $this->paginatedWithMap(
            $query->orderBy('name', 'asc')->paginate($request->input('per_page', 15)),
            'passthrough'
        );
    }

    public function store(Request $request): JsonResponse
    {
        $institutionId = InstitutionContext::getActiveInstitutionId($request->user());
        $validated = $request->validate([
            'name' => [
                'required', 'string', 'max:100',
                Rule::unique('subject_groups', 'name')->where('institution_id', $institutionId),
            ],
            'code' => [
                'nullable', 'string', 'max:30',
                Rule::unique('subject_groups', 'code')->where('institution_id', $institutionId),
            ],
        ]);

        if ($institutionId) {
            $validated['institution_id'] = $institutionId;
        }

        $subjectGroup = SubjectGroup::create($validated);
        return $this->created($subjectGroup);
    }

    public function show(SubjectGroup $subjectGroup): JsonResponse
    {
        return $this->successWithMap($subjectGroup, 'passthrough');
    }

    public function update(Request $request, SubjectGroup $subjectGroup): JsonResponse
    {
        $institutionId = $subjectGroup->institution_id ?: InstitutionContext::getActiveInstitutionId($request->user());
        $validated = $request->validate([
            'name' => [
                'sometimes', 'string', 'max:100',
                Rule::unique('subject_groups', 'name')->where('institution_id', $institutionId)->ignore($subjectGroup->id),
            ],
            'code' => [
                'sometimes', 'nullable', 'string', 'max:30',
                Rule::unique('subject_groups', 'code')->where('institution_id', $institutionId)->ignore($subjectGroup->id),
            ],
            'status' => 'sometimes|integer|in:0,1',
        ]);
        $subjectGroup->update($validated);
        return $this->successWithMap($subjectGroup, 'passthrough');
    }

    public function destroy(SubjectGroup $subjectGroup): JsonResponse
    {
        $subjectGroup->delete();
        return $this->success(null, 'Subject Group deleted');
    }

    public function toggleStatus($id): JsonResponse
    {
        $record = SubjectGroup::findOrFail($id);
        $record->status = !((bool) $record->status);
        $record->save();
        return $this->success(['status' => (bool) $record->status], "Status toggled to " . ($record->status ? 'Active' : 'Inactive'));
    }
}
