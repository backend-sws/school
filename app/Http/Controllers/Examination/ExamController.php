<?php

namespace App\Http\Controllers\Examination;

use App\Http\Controllers\Controller;
use App\Models\Exam;
use App\Models\ExamTerm;
use App\Models\ExamSchedule;
use App\Services\AcademicScopeService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ExamController extends Controller
{
    private function authorizeAbility(Request $request, array $abilities): void
    {
        $user = $request->user();
        if (!$user || (!$user->isSuperAdmin() && !$user->hasAnyAbility($abilities))) {
            abort(403, 'You do not have permission to perform this examination action.');
        }
    }

    public function index(Request $request)
    {
        $this->authorizeAbility($request, ['view_exams', 'view_all_exams', 'manage_all_exams']);
        $exams = Exam::with(['term', 'gradingScale'])->where('institution_id', \App\Support\InstitutionContext::getActiveInstitutionId())->get();
        return Inertia::render('examination/exams/index', ['exams' => $exams]);
    }

    public function create(Request $request)
    {
        $this->authorizeAbility($request, ['create_exams', 'manage_all_exams']);
        return Inertia::render('examination/exams/create');
    }

    public function store(Request $request)
    {
        $this->authorizeAbility($request, ['create_exams', 'manage_all_exams']);
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'session_id' => 'required|exists:academic_sessions,id',
            'exam_term_id' => 'nullable|exists:exam_terms,id',
            'exam_grading_scale_id' => 'nullable|exists:exam_grading_scales,id',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date',
            'description' => 'nullable|string',
        ]);

        $validated['institution_id'] = \App\Support\InstitutionContext::getActiveInstitutionId();

        Exam::create($validated);

        return redirect()->route('examination.exams.index')->with('success', 'Exam created successfully.');
    }

    public function show(Request $request, Exam $exam)
    {
        $this->authorizeAbility($request, ['view_exams', 'view_all_exams', 'manage_all_exams']);
        $exam->load(['schedules.lmsClass', 'schedules.subject']);

        $user = $request->user();
        if (!$user->isSuperAdmin() && !$user->hasAnyAbility(['view_all_exams', 'manage_all_exams'])) {
            $filtered = $exam->schedules->filter(function ($sched) use ($user) {
                $cls = $sched->lmsClass;
                if (!$cls) {
                    return false;
                }
                return AcademicScopeService::isUserClassTeacher($user, $cls)
                    || AcademicScopeService::isUserSubjectInstructor($user, $cls, (int) $sched->subject_id);
            })->values();
            $exam->setRelation('schedules', $filtered);
        }

        return Inertia::render('examination/exams/show', ['exam' => $exam]);
    }

    public function edit(Request $request, Exam $exam)
    {
        $this->authorizeAbility($request, ['update_exams', 'manage_all_exams']);
        return Inertia::render('examination/exams/edit', ['exam' => $exam]);
    }

    public function update(Request $request, Exam $exam)
    {
        $this->authorizeAbility($request, ['update_exams', 'manage_all_exams']);
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'session_id' => 'required|exists:academic_sessions,id',
            'exam_term_id' => 'nullable|exists:exam_terms,id',
            'exam_grading_scale_id' => 'nullable|exists:exam_grading_scales,id',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date',
            'description' => 'nullable|string',
        ]);

        $exam->update($validated);

        return redirect()->route('examination.exams.index')->with('success', 'Exam updated successfully.');
    }

    public function destroy(Request $request, Exam $exam)
    {
        $this->authorizeAbility($request, ['delete_exams', 'manage_all_exams']);
        $exam->delete();
        return redirect()->route('examination.exams.index')->with('success', 'Exam deleted successfully.');
    }

    /**
     * Publish or unpublish exam results for student portal visibility.
     */
    public function togglePublish(Request $request, Exam $exam)
    {
        $this->authorizeAbility($request, ['publish_results', 'manage_all_exams']);
        $exam->update(['is_published' => ! $exam->is_published]);

        $message = $exam->is_published
            ? 'Results published. Students can now view their marksheets in the portal.'
            : 'Results moved back to draft. Students can no longer view marksheets.';

        return back()->with('success', $message);
    }
}
