<?php

namespace App\Http\Controllers\Examination;

use App\Http\Controllers\Controller;
use App\Models\AttendanceRecord;
use App\Models\Exam;
use App\Models\ExamStudentReportMeta;
use App\Models\LmsClass;
use App\Models\LmsClassEnrollment;
use App\Models\StudentProfile;
use App\Services\AcademicScopeService;
use App\Services\ExaminationService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ExamResultController extends Controller
{
    protected $examinationService;

    public function __construct(ExaminationService $examinationService)
    {
        $this->examinationService = $examinationService;
    }

    private function authorizeExamResultAbility(Request $request, array $abilities): void
    {
        $user = $request->user();
        if (!$user || (!$user->isSuperAdmin() && !$user->hasAnyAbility($abilities))) {
            abort(403, 'You do not have permission to access exam results.');
        }
    }

    /**
     * Display a list of all exams for result viewing.
     */
    public function listExams(Request $request)
    {
        $this->authorizeExamResultAbility($request, ['view_marks', 'view_marksheets', 'view_all_marks', 'enter_marks', 'manage_all_exams', 'publish_results']);
        $exams = Exam::with(['term'])->where('institution_id', \App\Support\InstitutionContext::getActiveInstitutionId())->get();
        return Inertia::render('examination/results/list', ['exams' => $exams]);
    }

    /**
     * Display a listing of all students and their results for the exam.
     */
    public function index(Request $request, Exam $exam)
    {
        $this->authorizeExamResultAbility($request, ['view_marks', 'view_marksheets', 'view_all_marks', 'manage_all_exams', 'publish_results']);
        $exam->load('schedules.lmsClass', 'term');
        
        // Find all unique class IDs associated with this exam's schedules
        $classIds = $exam->schedules->pluck('lms_class_id')->filter()->unique();

        $user = $request->user();
        if (!$user->isSuperAdmin() && !$user->hasAnyAbility(['view_all_marks', 'manage_all_exams', 'publish_results'])) {
            $assignedIds = AcademicScopeService::getAssignedClassIds($user, $exam->institution_id);
            $classIds = $classIds->intersect($assignedIds)->values();
        }
        
        // Get all students enrolled in those classes
        $userIds = LmsClassEnrollment::whereIn('lms_class_id', $classIds)
            ->where('role', 'student')
            ->where('status', 'active')
            ->pluck('user_id')
            ->unique();

        $students = StudentProfile::with('user', 'lmsAllocations.lmsClass')
            ->whereIn('user_id', $userIds)
            ->get();
            
        $results = [];
        
        foreach ($students as $student) {
            $marksheet = $this->examinationService->generateMarksheet($exam, $student);
            
            // Get student's primary class for display
            $primaryClass = $student->lmsAllocations->first()?->lmsClass?->name ?? '—';
            
            $results[] = [
                'student_id' => $student->id,
                'name' => $student->user->name ?? 'Unknown',
                'admission_no' => $student->admission_no,
                'class_name' => $primaryClass,
                'total_obtained' => $marksheet['total_obtained'],
                'total_full_marks' => $marksheet['total_full_marks'],
                'overall_percentage' => $marksheet['overall_percentage'],
                'overall_grade' => $marksheet['overall_grade'],
                'result_status' => $marksheet['result_status'],
                'all_passed' => $marksheet['all_passed'],
            ];
        }

        return Inertia::render('examination/results/index', [
            'exam' => $exam,
            'results' => $results,
        ]);
    }

    /**
     * Handle bulk printing of marksheets.
     */
    public function bulkPrint(Request $request, Exam $exam)
    {
        $this->authorizeExamResultAbility($request, ['view_marksheets', 'view_marks', 'view_all_marks', 'manage_all_exams', 'publish_results']);
        $request->validate([
            'student_ids' => 'required|array',
            'student_ids.*' => 'exists:student_profiles,id',
        ]);
        
        $exam->load('term', 'session');
        
        $students = StudentProfile::with(['user', 'lmsAllocations.lmsClass', 'institution'])
            ->whereIn('id', $request->student_ids)
            ->get();

        $user = $request->user();
        if (!$user->isSuperAdmin() && !$user->hasAnyAbility(['view_all_marks', 'manage_all_exams', 'publish_results'])) {
            $students = $students->filter(fn ($s) => $s->user_id && AcademicScopeService::canUserAccessStudent($user, $s->user_id, $exam->institution_id))->values();
        }
            
        $institutionData = $this->examinationService->getReportCardInstitution($exam->institution_id);

        $marksheets = [];
        
        foreach ($students as $student) {
            $marksheetData = $this->examinationService->generateMarksheet($exam, $student);
            $primaryClass = $student->lmsAllocations->first()?->lmsClass?->name ?? '—';

            $marksheets[] = [
                'marksheet' => $marksheetData,
                'student' => [
                    'id' => $student->id,
                    'name' => $student->user?->name ?? '—',
                    'father_name' => $student->father_name ?? '—',
                    'mother_name' => $student->mother_name ?? '—',
                    'dob' => $student->dob ? \Carbon\Carbon::parse($student->dob)->format('d-m-Y') : '—',
                    'reg_no' => $student->reg_no ?? $student->admission_no ?? '—',
                    'admission_no' => $student->admission_no ?? '—',
                    'roll_no' => $student->roll_no ?? '—',
                    'class_name' => $primaryClass,
                    'address' => implode(', ', array_filter([$student->address, $student->city, $student->state])) ?: '—',
                ],
                'reportCardInstitution' => $institutionData,
            ];
        }

        return Inertia::render('examination/results/bulk-print', [
            'exam' => $exam,
            'marksheets' => $marksheets,
        ]);
    }

    /**
     * Handle bulk printing of result summary.
     */
    public function printSummary(Request $request, Exam $exam)
    {
        $this->authorizeExamResultAbility($request, ['view_marksheets', 'view_marks', 'view_all_marks', 'manage_all_exams', 'publish_results']);
        $request->validate([
            'student_ids' => 'required|array',
            'student_ids.*' => 'exists:student_profiles,id',
        ]);
        
        $exam->load('term');
        
        $students = StudentProfile::with('user', 'lmsAllocations.lmsClass')
            ->whereIn('id', $request->student_ids)
            ->get();

        $user = $request->user();
        if (!$user->isSuperAdmin() && !$user->hasAnyAbility(['view_all_marks', 'manage_all_exams', 'publish_results'])) {
            $students = $students->filter(fn ($s) => $s->user_id && AcademicScopeService::canUserAccessStudent($user, $s->user_id, $exam->institution_id))->values();
        }
            
        $results = [];
        
        foreach ($students as $student) {
            $marksheet = $this->examinationService->generateMarksheet($exam, $student);
            
            $primaryClass = $student->lmsAllocations->first()?->lmsClass?->name ?? '—';
            
            $results[] = [
                'student_id' => $student->id,
                'name' => $student->user->name ?? 'Unknown',
                'admission_no' => $student->admission_no,
                'class_name' => $primaryClass,
                'total_obtained' => $marksheet['total_obtained'],
                'total_full_marks' => $marksheet['total_full_marks'],
                'overall_percentage' => $marksheet['overall_percentage'],
                'overall_grade' => $marksheet['overall_grade'],
                'result_status' => $marksheet['result_status'],
            ];
        }

        return Inertia::render('examination/results/print-summary', [
            'exam' => $exam,
            'results' => $results,
        ]);
    }

    /**
     * Handle bulk printing of tabulation broadsheet.
     */
    public function printBroadsheet(Request $request, Exam $exam)
    {
        $this->authorizeExamResultAbility($request, ['view_marksheets', 'view_marks', 'view_all_marks', 'manage_all_exams', 'publish_results']);
        $request->validate([
            'student_ids' => 'required|array',
            'student_ids.*' => 'exists:student_profiles,id',
        ]);
        
        $exam->load('term');
        
        $students = StudentProfile::with('user', 'lmsAllocations.lmsClass')
            ->whereIn('id', $request->student_ids)
            ->get();

        $user = $request->user();
        if (!$user->isSuperAdmin() && !$user->hasAnyAbility(['view_all_marks', 'manage_all_exams', 'publish_results'])) {
            $students = $students->filter(fn ($s) => $s->user_id && AcademicScopeService::canUserAccessStudent($user, $s->user_id, $exam->institution_id))->values();
        }
            
        $marksheets = [];
        $allSubjects = [];
        
        foreach ($students as $student) {
            $marksheet = $this->examinationService->generateMarksheet($exam, $student);
            
            foreach ($marksheet['subjects'] as $sub) {
                if (!isset($allSubjects[$sub['subject_name']])) {
                    $allSubjects[$sub['subject_name']] = [
                        'name' => $sub['subject_name'],
                        'full_marks' => $sub['full_marks'],
                        'pass_marks' => $sub['pass_marks']
                    ];
                }
            }
            
            $subjectsByKey = [];
            foreach ($marksheet['subjects'] as $sub) {
                $subjectsByKey[$sub['subject_name']] = $sub;
            }
            
            $marksheets[] = [
                'student' => $student,
                'primary_class' => $student->lmsAllocations->first()?->lmsClass?->name ?? '—',
                'subjects' => $subjectsByKey,
                'total_obtained' => $marksheet['total_obtained'],
                'total_full_marks' => $marksheet['total_full_marks'],
                'overall_percentage' => $marksheet['overall_percentage'],
                'overall_grade' => $marksheet['overall_grade'],
                'result_status' => $marksheet['result_status'],
            ];
        }

        return Inertia::render('examination/results/print-broadsheet', [
            'exam' => $exam,
            'subjects' => array_values($allSubjects),
            'marksheets' => $marksheets,
        ]);
    }

    /**
     * Show Co-Scholastic Grades, Teacher Remarks, and Attendance entry grid for an Exam.
     */
    public function coScholastic(Request $request, Exam $exam)
    {
        $this->authorizeExamResultAbility($request, ['enter_marks', 'enter_all_marks', 'view_marks', 'view_all_marks', 'manage_all_exams']);
        $exam->load('schedules.lmsClass', 'term', 'session');

        $classIds = $exam->schedules->pluck('lms_class_id')->filter()->unique()->values();
        $user = $request->user();
        if (!$user->isSuperAdmin() && !$user->hasAnyAbility(['view_all_marks', 'enter_all_marks', 'manage_all_exams'])) {
            $assignedIds = AcademicScopeService::getAssignedClassIds($user, $exam->institution_id);
            $classIds = $classIds->intersect($assignedIds)->values();
        }
        $classes = LmsClass::whereIn('id', $classIds)->orderBy('name')->get(['id', 'name']);

        $selectedClassId = $request->input('lms_class_id')
            ? (int) $request->input('lms_class_id')
            : ($classes->first()?->id ?? null);

        if ($selectedClassId && !$classIds->contains($selectedClassId)) {
            abort(403, 'You do not have access to this class for co-scholastic entry.');
        }

        $rows = [];
        if ($selectedClassId) {
            $enrollments = LmsClassEnrollment::with('lmsClass')
                ->where('lms_class_id', $selectedClassId)
                ->where('role', 'student')
                ->where('status', 'active')
                ->get();

            $userIds = $enrollments->pluck('user_id')->unique();

            $students = StudentProfile::with('user:id,name')
                ->whereIn('user_id', $userIds)
                ->orderBy('roll_no')
                ->get();

            $existingMeta = ExamStudentReportMeta::where('exam_id', $exam->id)
                ->whereIn('student_profile_id', $students->pluck('id'))
                ->get()
                ->keyBy('student_profile_id');

            $classWorkingDays = AttendanceRecord::where('lms_class_id', $selectedClassId)
                ->distinct('date')
                ->count('date');

            foreach ($students as $student) {
                $meta = $existingMeta->get($student->id);
                $autoPresent = $classWorkingDays > 0 && $student->user_id
                    ? AttendanceRecord::where('lms_class_id', $selectedClassId)
                        ->where('user_id', $student->user_id)
                        ->whereIn('status', ['present', 'late'])
                        ->distinct('date')
                        ->count('date')
                    : null;

                $rows[] = [
                    'student_profile_id' => $student->id,
                    'lms_class_id' => $selectedClassId,
                    'name' => $student->user?->name ?? 'Unknown',
                    'admission_no' => $student->admission_no ?? '—',
                    'roll_no' => $student->roll_no ?? '—',
                    'teacher_remarks' => $meta?->teacher_remarks ?? '',
                    'drawing_grade' => $meta?->drawing_grade ?? '',
                    'behaviour_grade' => $meta?->behaviour_grade ?? '',
                    'cleanliness_grade' => $meta?->cleanliness_grade ?? '',
                    'total_working_days' => $meta?->total_working_days ?? '',
                    'total_attendance' => $meta?->total_attendance ?? '',
                    'auto_working_days' => $classWorkingDays > 0 ? $classWorkingDays : null,
                    'auto_attendance' => $autoPresent,
                ];
            }
        }

        return Inertia::render('examination/results/co-scholastic', [
            'exam' => $exam,
            'classes' => $classes,
            'selectedClassId' => $selectedClassId,
            'rows' => $rows,
        ]);
    }

    /**
     * Save Co-Scholastic Grades, Teacher Remarks, and Attendance batch for an Exam.
     */
    public function saveCoScholastic(Request $request, Exam $exam)
    {
        $this->authorizeExamResultAbility($request, ['enter_marks', 'enter_all_marks', 'manage_all_exams']);
        $validated = $request->validate([
            'entries' => 'required|array',
            'entries.*.student_profile_id' => 'required|exists:student_profiles,id',
            'entries.*.lms_class_id' => 'nullable|exists:lms_classes,id',
            'entries.*.teacher_remarks' => 'nullable|string|max:255',
            'entries.*.drawing_grade' => 'nullable|string|max:30',
            'entries.*.behaviour_grade' => 'nullable|string|max:30',
            'entries.*.cleanliness_grade' => 'nullable|string|max:30',
            'entries.*.total_working_days' => 'nullable|integer|min:0|max:366',
            'entries.*.total_attendance' => 'nullable|integer|min:0|max:366',
        ]);

        $user = $request->user();
        $userId = $user->id;
        $isInstitutionWide = $user->isSuperAdmin() || $user->hasAnyAbility(['enter_all_marks', 'manage_all_exams']);
        $assignedClassIds = $isInstitutionWide ? [] : AcademicScopeService::getAssignedClassIds($user, $exam->institution_id);

        foreach ($validated['entries'] as $entry) {
            if (!$isInstitutionWide) {
                $entryClassId = isset($entry['lms_class_id']) ? (int) $entry['lms_class_id'] : null;
                if ($entryClassId && !in_array($entryClassId, $assignedClassIds, true)) {
                    abort(403, 'You can only save co-scholastic grades for your assigned classes.');
                }
                if (!$entryClassId) {
                    $sp = StudentProfile::find($entry['student_profile_id']);
                    if (!$sp || !$sp->user_id || !AcademicScopeService::canUserAccessStudent($user, $sp->user_id, $exam->institution_id)) {
                        abort(403, 'You can only save co-scholastic grades for students in your assigned classes.');
                    }
                }
            }
            ExamStudentReportMeta::updateOrCreate(
                [
                    'exam_id' => $exam->id,
                    'student_profile_id' => $entry['student_profile_id'],
                ],
                [
                    'lms_class_id' => $entry['lms_class_id'] ?? null,
                    'teacher_remarks' => $entry['teacher_remarks'] !== '' ? $entry['teacher_remarks'] : null,
                    'drawing_grade' => $entry['drawing_grade'] !== '' ? $entry['drawing_grade'] : null,
                    'behaviour_grade' => $entry['behaviour_grade'] !== '' ? $entry['behaviour_grade'] : null,
                    'cleanliness_grade' => $entry['cleanliness_grade'] !== '' ? $entry['cleanliness_grade'] : null,
                    'total_working_days' => $entry['total_working_days'] !== '' && $entry['total_working_days'] !== null ? (int) $entry['total_working_days'] : null,
                    'total_attendance' => $entry['total_attendance'] !== '' && $entry['total_attendance'] !== null ? (int) $entry['total_attendance'] : null,
                    'updated_by' => $userId,
                ]
            );
        }

        return redirect()->back()->with('success', 'Co-scholastic grades, remarks & attendance saved.');
    }
}
