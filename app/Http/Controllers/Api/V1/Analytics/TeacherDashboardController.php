<?php

namespace App\Http\Controllers\Api\V1\Analytics;

use App\Http\Controllers\Api\V1\BaseController;
use App\Models\AttendanceRecord;
use App\Models\ClassSubjectAllocation;
use App\Models\ExamSchedule;
use App\Models\LmsAssignmentSubmission;
use App\Models\LmsClass;
use App\Models\LmsClassEnrollment;
use App\Models\Notice;
use App\Services\AcademicScopeService;
use App\Support\InstitutionContext;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * @OA\Tag(name="Teacher Dashboard", description="Teacher & Faculty Scoped Overview Endpoints")
 */
class TeacherDashboardController extends BaseController
{
    /**
     * @OA\Get(
     *     path="/teacher/dashboard",
     *     summary="Get teacher dashboard summary (assigned classes, today attendance, pending grading, notices, upcoming exams)",
     *     tags={"Teacher Dashboard"},
     *     security={{"cookieAuth":{}}},
     *     @OA\Response(
     *         response=200,
     *         description="Teacher dashboard payload",
     *         @OA\JsonContent(
     *             @OA\Property(property="success", type="boolean", example=true),
     *             @OA\Property(property="data", type="object",
     *                 @OA\Property(property="summary", type="object",
     *                     @OA\Property(property="total_classes", type="integer", example=4),
     *                     @OA\Property(property="total_students", type="integer", example=140),
     *                     @OA\Property(property="classes_marked_today", type="integer", example=2),
     *                     @OA\Property(property="pending_grading_count", type="integer", example=7)
     *                 ),
     *                 @OA\Property(property="classes", type="array", @OA\Items(type="object")),
     *                 @OA\Property(property="pending_submissions", type="array", @OA\Items(type="object")),
     *                 @OA\Property(property="notices", type="array", @OA\Items(type="object")),
     *                 @OA\Property(property="upcoming_exams", type="array", @OA\Items(type="object"))
     *             )
     *         )
     *     )
     * )
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $institutionId = InstitutionContext::getActiveInstitutionId($user);
        $today = Carbon::today()->toDateString();

        $classesQuery = LmsClass::query()->with(['stream.mainStream', 'session']);
        if ($institutionId) {
            $classesQuery->where('institution_id', $institutionId);
        }

        $classes = AcademicScopeService::scopeClassesForUser(
            $classesQuery,
            $user,
            ['view_all_lms_classes', 'view_all_attendance', 'view_dashboard']
        )
            ->orderByDesc('session_id')
            ->orderBy('name')
            ->get();

        $classIds = $classes->pluck('id')->all();
        $streamIds = $classes->pluck('stream_id')->filter()->unique()->values()->all();

        // Batch enrollment counts
        $studentCounts = empty($classIds)
            ? collect()
            : LmsClassEnrollment::query()
                ->whereIn('lms_class_id', $classIds)
                ->where('role', 'student')
                ->where('status', 'active')
                ->selectRaw('lms_class_id, COUNT(*) as total')
                ->groupBy('lms_class_id')
                ->pluck('total', 'lms_class_id');

        $distinctStudentCount = empty($classIds)
            ? 0
            : LmsClassEnrollment::query()
                ->whereIn('lms_class_id', $classIds)
                ->where('role', 'student')
                ->where('status', 'active')
                ->distinct('user_id')
                ->count('user_id');

        // Batch today's class-level attendance breakdown
        $todayAttendanceRows = empty($classIds)
            ? collect()
            : AttendanceRecord::query()
                ->whereIn('lms_class_id', $classIds)
                ->whereDate('date', $today)
                ->whereNull('class_subject_allocation_id')
                ->selectRaw('lms_class_id, status, COUNT(*) as total')
                ->groupBy('lms_class_id', 'status')
                ->get()
                ->groupBy('lms_class_id');

        // Subject allocations taught by this user
        $userAllocations = ClassSubjectAllocation::query()
            ->with('subject:id,name,code')
            ->where('instructor_id', $user->id)
            ->when($institutionId, fn ($q) => $q->where('institution_id', $institutionId))
            ->get();

        $allocationsByStreamSession = $userAllocations->groupBy(
            fn ($alloc) => $alloc->stream_id . ':' . $alloc->session_id
        );

        $classTeacherClassIds = [];
        $classesMarkedToday = 0;

        $classCards = $classes->map(function (LmsClass $class) use (
            $user,
            $studentCounts,
            $todayAttendanceRows,
            $allocationsByStreamSession,
            &$classTeacherClassIds,
            &$classesMarkedToday
        ) {
            $isClassTeacher = AcademicScopeService::isUserClassTeacher($user, $class);
            if ($isClassTeacher) {
                $classTeacherClassIds[] = (int) $class->id;
            }

            $attGroup = $todayAttendanceRows->get($class->id, collect())->keyBy('status');
            $present = (int) ($attGroup->get('present')->total ?? 0);
            $absent = (int) ($attGroup->get('absent')->total ?? 0);
            $late = (int) ($attGroup->get('late')->total ?? 0);
            $leave = (int) ($attGroup->get('leave')->total ?? 0);
            $holiday = (int) ($attGroup->get('holiday')->total ?? 0);
            $markedCount = $present + $absent + $late + $leave + $holiday;

            if ($markedCount > 0) {
                $classesMarkedToday++;
            }

            $key = $class->stream_id . ':' . $class->session_id;
            $subjects = ($allocationsByStreamSession->get($key) ?? collect())
                ->map(fn ($alloc) => [
                    'allocation_id' => $alloc->id,
                    'subject_id' => $alloc->subject_id,
                    'name' => $alloc->subject?->name ?? 'Subject',
                    'code' => $alloc->subject?->code,
                ])
                ->values();

            return [
                'id' => $class->id,
                'name' => $class->name,
                'section' => $class->section,
                'code' => $class->code,
                'stream_name' => trim(($class->stream?->mainStream?->name ?? '') . ' ' . ($class->stream?->name ?? '')),
                'session_name' => $class->session?->name,
                'is_current_session' => (bool) ($class->session?->is_current ?? false),
                'is_class_teacher' => $isClassTeacher,
                'student_count' => (int) ($studentCounts->get($class->id) ?? 0),
                'subjects' => $subjects,
                'today_attendance' => [
                    'marked' => $markedCount > 0,
                    'marked_count' => $markedCount,
                    'present' => $present,
                    'absent' => $absent,
                    'late' => $late,
                    'leave' => $leave,
                    'holiday' => $holiday,
                ],
            ];
        })->values();

        // Pending assignment submissions scoped to teacher's ownership
        $userAllocationIds = $userAllocations->pluck('id')->all();
        $isFullManager = $user->isSuperAdmin() || $user->hasAnyAbility(['manage_all_lms_classes', 'view_all_lms_classes']);

        $pendingQuery = LmsAssignmentSubmission::query()
            ->with([
                'lmsAssignment:id,lms_class_id,class_subject_allocation_id,title,due_at',
                'lmsAssignment.lmsClass:id,name',
                'user:id,name',
            ])
            ->where('status', 'submitted');

        if ($isFullManager) {
            if (!empty($classIds)) {
                $pendingQuery->whereHas('lmsAssignment', fn ($q) => $q->whereIn('lms_class_id', $classIds));
            }
        } elseif (empty($classTeacherClassIds) && empty($userAllocationIds)) {
            $pendingQuery->whereRaw('1 = 0');
        } else {
            $pendingQuery->whereHas('lmsAssignment', function ($q) use ($classTeacherClassIds, $userAllocationIds) {
                $q->where(function ($inner) use ($classTeacherClassIds, $userAllocationIds) {
                    if (!empty($classTeacherClassIds)) {
                        $inner->whereIn('lms_class_id', $classTeacherClassIds);
                    }
                    if (!empty($userAllocationIds)) {
                        $inner->orWhereIn('class_subject_allocation_id', $userAllocationIds);
                    }
                });
            });
        }

        $pendingGradingCount = (clone $pendingQuery)->count();
        $pendingSubmissions = $pendingQuery
            ->orderByDesc('submitted_at')
            ->limit(8)
            ->get()
            ->map(fn ($sub) => [
                'id' => $sub->id,
                'assignment_id' => $sub->lms_assignment_id,
                'assignment_title' => $sub->lmsAssignment?->title ?? 'Assignment',
                'lms_class_id' => $sub->lmsAssignment?->lms_class_id,
                'class_name' => $sub->lmsAssignment?->lmsClass?->name ?? 'Class',
                'class_subject_allocation_id' => $sub->lmsAssignment?->class_subject_allocation_id,
                'student_name' => $sub->user?->name ?? 'Student',
                'submitted_at' => $sub->submitted_at?->toIso8601String(),
            ])
            ->values();

        // Recent notices scoped to teacher's assigned classes or all
        $notices = Notice::query()
            ->where('is_published', true)
            ->where('final_publish', true)
            ->where(function ($q) {
                $q->whereNull('expired_at')->orWhere('expired_at', '>', now());
            })
            ->where(function ($q) use ($streamIds, $isFullManager) {
                if ($isFullManager) {
                    return;
                }
                $q->where('target_type', 'all');
                if (!empty($streamIds)) {
                    $q->orWhereHas('targets', fn ($tq) => $tq->whereIn('stream_id', $streamIds));
                }
            })
            ->orderByDesc('published_at')
            ->limit(6)
            ->get(['id', 'title', 'description', 'target_type', 'published_at'])
            ->map(fn ($n) => [
                'id' => $n->id,
                'title' => $n->title,
                'description' => $n->description,
                'target_type' => $n->target_type,
                'published_at' => $n->published_at?->format('d M, Y'),
            ])
            ->values();

        // Upcoming exam schedules for assigned classes
        $upcomingExams = empty($classIds)
            ? collect()
            : ExamSchedule::query()
                ->with(['exam:id,name,is_published,status', 'lmsClass:id,name', 'subject:id,name,code'])
                ->whereIn('lms_class_id', $classIds)
                ->whereDate('exam_date', '>=', $today)
                ->orderBy('exam_date')
                ->orderBy('start_time')
                ->limit(8)
                ->get()
                ->map(fn ($sch) => [
                    'id' => $sch->id,
                    'exam_id' => $sch->exam_id,
                    'exam_name' => $sch->exam?->name ?? 'Exam',
                    'lms_class_id' => $sch->lms_class_id,
                    'class_name' => $sch->lmsClass?->name ?? 'Class',
                    'subject_name' => $sch->subject?->name ?? 'Subject',
                    'exam_date' => $sch->exam_date?->format('d M, Y'),
                    'start_time' => $sch->start_time,
                    'end_time' => $sch->end_time,
                    'full_marks' => $sch->full_marks,
                ])
                ->values();

        return $this->success([
            'summary' => [
                'total_classes' => $classes->count(),
                'total_students' => $distinctStudentCount,
                'classes_marked_today' => $classesMarkedToday,
                'pending_grading_count' => $pendingGradingCount,
            ],
            'classes' => $classCards,
            'pending_submissions' => $pendingSubmissions,
            'notices' => $notices,
            'upcoming_exams' => $upcomingExams,
        ]);
    }
}
