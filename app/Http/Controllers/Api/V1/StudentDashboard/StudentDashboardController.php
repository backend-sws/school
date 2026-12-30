<?php

namespace App\Http\Controllers\Api\V1\StudentDashboard;

use App\Models\AdmissionApplication;
use App\Models\AttendanceRecord;
use App\Models\Exam;
use App\Models\ExamSchedule;
use App\Models\LmsAssignment;
use App\Models\LmsClass;
use App\Models\LmsClassEnrollment;
use App\Models\LmsTest;
use App\Support\EffectiveStudentContext;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Http\Controllers\Api\V1\BaseController;

class StudentDashboardController extends BaseController
{

    /**
     * @OA\Get(
     * path="/student/applications",
     * summary="Get logged-in student's admission applications",
     * tags={"Student Panel"},
     * security={{"cookieAuth":{}}},
     * @OA\Response(
     * response=200,
     * description="Success",
     * @OA\JsonContent(
     * @OA\Property(property="success", type="boolean", example=true),
     * @OA\Property(property="data", type="array", @OA\Items(
     *   @OA\Property(property="id", type="integer", example=1),
     *   @OA\Property(property="application_no", type="string", example="#00000004"),
     *   @OA\Property(property="application_date", type="string", example="01 Jan, 2025"),
     *   @OA\Property(property="applied_for", type="string", example="new"),
     *   @OA\Property(property="session", type="string", example="2025-2029"),
     *   @OA\Property(property="semester", type="string", example="SEM I"),
     *   @OA\Property(property="admission_head", type="string", example="B.Sc. Admission 2025"),
     *   @OA\Property(property="applicant_name", type="string", example="John Doe"),
     *   @OA\Property(property="amount", type="number", format="float", example=500.00),
     *   @OA\Property(property="payment_status", type="string", example="success"),
     *   @OA\Property(property="process_status", type="string", example="approved"),
     *   @OA\Property(property="submitted_at", type="string", example="01 Jan, 2025"),
     *   @OA\Property(property="can_download", type="boolean", example=true)
     * ))
     * )
     * )
     * )
     */

    public function myApplications(Request $request)
    {
        $user = EffectiveStudentContext::getEffectiveUser(auth()->user());
        if (! $user) {
            return $this->error('Unauthorized.', 401);
        }

        // Fetch all applications of the effective student with related admission head info
        $applications = AdmissionApplication::where('user_id', $user->id)
            ->with(['admissionHead'])
            ->latest()
            ->paginate($request->input('per_page', 15)) // 👈 IMPORTANT

            ->through(function ($app) {
                return [
                    'id' => $app->id,
                    'application_no' => $app->application_id, // Format: #00000004 
                    'application_date' => $app?->created_at?->format('d M, Y'),
                    'applied_for' => $app->application_type ?? 'N/A', // new, readmission
                    'session' => $app->session_name,   // e.g., 2025-2029 
                    'semester' => $app->semester,       // e.g., SEM I 
                    'admission_head' => $app->admissionHead->title,
                    'applicant_name' => $app->applicant_name,
                    'amount' => $app->amount,
                    'payment_status' => $app->payment_status, // pending, success , failed
                    'process_status' => $app->process_status, // pending, approved, denied , cancelled
                                       'submitted_at' => $app->submitted_at ? \Carbon\Carbon::parse($app->submitted_at)->format('d M, Y') : ($app->created_at ? \Carbon\Carbon::parse($app->created_at)->format('d M, Y') : 'N/A'),

                    'can_download' => $app->payment_status === 'success', // PDF download only if payment successful
                ];
            });

        return $this->paginatedWithMap($applications, 'application_index', "Your applications retrieved successfully.");
    }

    /**
     * @OA\Get(
     *     path="/student/academics-summary",
     *     summary="Get student/parent academics overview (attendance rate, fee summary, pending assignments, published exams, upcoming timetable)",
     *     tags={"Student Panel"},
     *     security={{"cookieAuth":{}}},
     *     @OA\Response(
     *         response=200,
     *         description="Academics summary payload",
     *         @OA\JsonContent(
     *             @OA\Property(property="success", type="boolean", example=true),
     *             @OA\Property(property="data", type="object",
     *                 @OA\Property(property="attendance", type="object",
     *                     @OA\Property(property="present", type="integer", example=42),
     *                     @OA\Property(property="absent", type="integer", example=3),
     *                     @OA\Property(property="late", type="integer", example=1),
     *                     @OA\Property(property="leave", type="integer", example=2),
     *                     @OA\Property(property="holiday", type="integer", example=5),
     *                     @OA\Property(property="total_marked", type="integer", example=48),
     *                     @OA\Property(property="percentage", type="number", format="float", example=89.6)
     *                 ),
     *                 @OA\Property(property="fee_summary", type="object",
     *                     @OA\Property(property="total_pending", type="number", format="float", example=4500),
     *                     @OA\Property(property="pending_periods", type="integer", example=2),
     *                     @OA\Property(property="overdue_periods", type="integer", example=1)
     *                 ),
     *                 @OA\Property(property="pending_assignments_count", type="integer", example=3),
     *                 @OA\Property(property="active_tests_count", type="integer", example=1),
     *                 @OA\Property(property="published_exams", type="array", @OA\Items(type="object")),
     *                 @OA\Property(property="upcoming_schedules", type="array", @OA\Items(type="object"))
     *             )
     *         )
     *     )
     * )
     */
    public function academicsSummary(): JsonResponse
    {
        $user = EffectiveStudentContext::getEffectiveUser(auth()->user());
        if (! $user) {
            return $this->error('Unauthorized.', 401);
        }

        $profile = $user->studentProfile;
        $today = Carbon::today()->toDateString();

        $enrolledClassIds = LmsClassEnrollment::query()
            ->where('user_id', $user->id)
            ->where('role', 'student')
            ->where('status', 'active')
            ->pluck('lms_class_id')
            ->map(fn ($id) => (int) $id)
            ->all();

        if (empty($enrolledClassIds) && $profile?->stream_id && $profile?->session_id) {
            $enrolledClassIds = LmsClass::query()
                ->where('stream_id', $profile->stream_id)
                ->where('session_id', $profile->session_id)
                ->when($profile->institution_id, fn ($q) => $q->where('institution_id', $profile->institution_id))
                ->pluck('id')
                ->map(fn ($id) => (int) $id)
                ->all();
        }

        // Attendance breakdown (class-level records; fallback to all student records if institution only uses subject attendance)
        $attendanceBase = AttendanceRecord::query()->where('user_id', $user->id);
        $classLevelCount = (clone $attendanceBase)->whereNull('class_subject_allocation_id')->count();
        $attendanceQuery = $classLevelCount > 0
            ? (clone $attendanceBase)->whereNull('class_subject_allocation_id')
            : $attendanceBase;

        $attendanceByStatus = $attendanceQuery
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $present = (int) ($attendanceByStatus->get('present') ?? 0);
        $absent = (int) ($attendanceByStatus->get('absent') ?? 0);
        $late = (int) ($attendanceByStatus->get('late') ?? 0);
        $leave = (int) ($attendanceByStatus->get('leave') ?? 0);
        $holiday = (int) ($attendanceByStatus->get('holiday') ?? 0);
        $totalMarked = $present + $absent + $late + $leave;
        $percentage = $totalMarked > 0 ? round((($present + $late) / $totalMarked) * 100, 1) : 0;

        // Pending assignments (not yet submitted by student)
        $pendingAssignmentsQuery = empty($enrolledClassIds)
            ? LmsAssignment::query()->whereRaw('1 = 0')
            : LmsAssignment::query()
                ->with(['lmsClass:id,name', 'classSubjectAllocation.subject:id,name,code'])
                ->whereIn('lms_class_id', $enrolledClassIds)
                ->where(function ($q) {
                    $q->whereNull('due_at')
                        ->orWhere('due_at', '>=', now())
                        ->orWhere('allow_late', true);
                })
                ->whereDoesntHave('submissions', fn ($q) => $q->where('user_id', $user->id));

        $pendingAssignmentsCount = (clone $pendingAssignmentsQuery)->count();
        $pendingAssignments = $pendingAssignmentsQuery
            ->orderByRaw('CASE WHEN due_at IS NULL THEN 1 ELSE 0 END, due_at ASC')
            ->limit(6)
            ->get()
            ->map(fn ($assignment) => [
                'id' => $assignment->id,
                'title' => $assignment->title,
                'lms_class_id' => $assignment->lms_class_id,
                'class_name' => $assignment->lmsClass?->name ?? 'Class',
                'class_subject_allocation_id' => $assignment->class_subject_allocation_id,
                'subject_name' => $assignment->classSubjectAllocation?->subject?->name,
                'due_at' => $assignment->due_at?->format('d M, Y h:i A'),
                'is_overdue' => $assignment->due_at ? $assignment->due_at->isPast() : false,
            ])
            ->values();

        // Active online tests count
        $activeTestsCount = empty($enrolledClassIds)
            ? 0
            : LmsTest::query()
                ->whereIn('lms_class_id', $enrolledClassIds)
                ->where(function ($q) {
                    $q->whereNull('available_until')->orWhere('available_until', '>=', now());
                })
                ->count();

        // Published Exams (Results & Marksheets)
        $examsQuery = Exam::query()
            ->with(['term:id,name', 'session:id,name'])
            ->where('is_published', true);

        if ($profile?->institution_id) {
            $examsQuery->where('institution_id', $profile->institution_id);
        }

        $examsQuery->where(function ($q) use ($enrolledClassIds, $profile) {
            if (!empty($enrolledClassIds)) {
                $q->whereHas('schedules', fn ($sq) => $sq->whereIn('lms_class_id', $enrolledClassIds));
            }
            if ($profile?->id) {
                $q->orWhereHas('schedules.marks', fn ($mq) => $mq->where('student_profile_id', $profile->id));
            }
            if (empty($enrolledClassIds) && !$profile?->id) {
                $q->whereRaw('1 = 0');
            }
        });

        $publishedExams = $examsQuery
            ->orderByDesc('start_date')
            ->orderByDesc('id')
            ->get()
            ->map(fn ($exam) => [
                'id' => $exam->id,
                'name' => $exam->name,
                'term_name' => $exam->term?->name,
                'session_name' => $exam->session?->name,
                'start_date' => $exam->start_date?->format('d M, Y'),
                'end_date' => $exam->end_date?->format('d M, Y'),
                'marksheet_url' => '/student-portal/exams/' . $exam->id . '/marksheet',
            ])
            ->values();

        // Upcoming Exam Schedules
        $upcomingSchedules = empty($enrolledClassIds)
            ? collect()
            : ExamSchedule::query()
                ->with(['exam:id,name,is_published,status', 'lmsClass:id,name', 'subject:id,name,code'])
                ->whereIn('lms_class_id', $enrolledClassIds)
                ->whereDate('exam_date', '>=', $today)
                ->orderBy('exam_date')
                ->orderBy('start_time')
                ->limit(10)
                ->get()
                ->map(fn ($sch) => [
                    'id' => $sch->id,
                    'exam_id' => $sch->exam_id,
                    'exam_name' => $sch->exam?->name ?? 'Exam',
                    'class_name' => $sch->lmsClass?->name ?? 'Class',
                    'subject_name' => $sch->subject?->name ?? 'Subject',
                    'exam_date' => $sch->exam_date?->format('d M, Y'),
                    'start_time' => $sch->start_time,
                    'end_time' => $sch->end_time,
                    'full_marks' => $sch->full_marks,
                    'pass_marks' => $sch->pass_marks,
                ])
                ->values();

        // Fee dues summary (safe fallback for institutions without configured fee matrix)
        $feeSummary = [
            'total_pending' => 0.0,
            'pending_periods' => 0,
            'overdue_periods' => 0,
        ];
        try {
            $instId = (int) ($profile?->institution_id ?? $user->institution_id ?? config('ems.default_institution_id'));
            if ($instId > 0) {
                $feeService = app(\App\Services\FeeCollectionService::class);
                $projected = $feeService->getProjectedPeriodBalances($user, $instId);
                $rows = $projected;
                if (empty($rows)) {
                    $ledger = $feeService->getStudentLedgerMatrix($user, $instId);
                    $rows = $ledger['matrix'] ?? [];
                }
                if (!empty($rows)) {
                    $todayDate = Carbon::today()->toDateString();
                    $currentMonthKey = Carbon::now()->format('Y-m');
                    $pendingRows = collect($rows)->filter(fn ($r) => (float) ($r['balance'] ?? 0) > 0.009);
                    $dueToDateRows = $pendingRows->filter(function ($r) use ($currentMonthKey) {
                        $mk = (string) ($r['month_key'] ?? '');
                        return $mk === '' || strcmp($mk, $currentMonthKey) <= 0;
                    });
                    $feeSummary = [
                        'total_pending' => round((float) $dueToDateRows->sum(fn ($r) => (float) ($r['balance'] ?? 0)), 2),
                        'pending_periods' => $dueToDateRows->count(),
                        'overdue_periods' => $pendingRows->filter(fn ($r) => !empty($r['due_date']) && $r['due_date'] < $todayDate)->count(),
                    ];
                }
            }
        } catch (\Throwable) {
            // Keep safe zero summary if fee module isn't configured
        }

        return $this->success([
            'attendance' => [
                'present' => $present,
                'absent' => $absent,
                'late' => $late,
                'leave' => $leave,
                'holiday' => $holiday,
                'total_marked' => $totalMarked,
                'percentage' => $percentage,
            ],
            'fee_summary' => $feeSummary,
            'pending_assignments_count' => $pendingAssignmentsCount,
            'pending_assignments' => $pendingAssignments,
            'active_tests_count' => $activeTestsCount,
            'published_exams' => $publishedExams,
            'upcoming_schedules' => $upcomingSchedules,
        ]);
    }
}

