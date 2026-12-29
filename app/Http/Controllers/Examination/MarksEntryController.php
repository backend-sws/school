<?php

namespace App\Http\Controllers\Examination;

use App\Http\Controllers\Controller;
use App\Models\ExamSchedule;
use App\Models\ExamMark;
use App\Models\StudentProfile;
use App\Models\LmsClass;
use App\Services\AcademicScopeService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MarksEntryController extends Controller
{
    private function authorizeScheduleAccess(Request $request, ExamSchedule $schedule, bool $write = false): void
    {
        $user = $request->user();
        if (!$user) {
            abort(401);
        }

        $required = $write ? ['enter_marks', 'enter_all_marks', 'manage_all_exams'] : ['view_marks', 'enter_marks', 'view_all_marks', 'enter_all_marks', 'manage_all_exams'];
        if (!$user->isSuperAdmin() && !$user->hasAnyAbility($required)) {
            abort(403, 'You do not have permission to access marks entry.');
        }

        $bypassAbilities = $write ? ['enter_all_marks', 'manage_all_exams'] : ['view_all_marks', 'enter_all_marks', 'manage_all_exams'];
        if ($user->isSuperAdmin() || $user->hasAnyAbility($bypassAbilities)) {
            return;
        }

        $class = $schedule->lmsClass ?? LmsClass::find($schedule->lms_class_id);
        if (!$class) {
            abort(403, 'Class not found for this exam schedule.');
        }

        $allowed = AcademicScopeService::isUserClassTeacher($user, $class)
            || AcademicScopeService::isUserSubjectInstructor($user, $class, (int) $schedule->subject_id);

        if (!$allowed) {
            abort(403, 'You can only view or enter marks for your assigned classes or subjects.');
        }
    }

    /**
     * Display the grid for a specific exam schedule (Class + Subject).
     */
    public function showGrid(Request $request, ExamSchedule $schedule)
    {
        $schedule->load(['exam', 'lmsClass', 'subject']);
        $this->authorizeScheduleAccess($request, $schedule, false);
        
        // Fetch all students in the class
        $students = StudentProfile::with('user:id,name,email')
            ->whereHas('currentEnrollments', function ($q) use ($schedule) {
                $q->where('lms_class_id', $schedule->lms_class_id);
            })->get();

        // Fetch existing marks
        $existingMarks = ExamMark::where('exam_schedule_id', $schedule->id)
            ->get()
            ->keyBy('student_profile_id');

        $gridData = $students->map(function ($student) use ($existingMarks) {
            $mark = $existingMarks->get($student->id);
            return [
                'student_profile_id' => $student->id,
                'user_id' => $student->user_id,
                'name' => $student->user->name,
                'admission_no' => $student->admission_no,
                'marks_obtained' => $mark ? $mark->marks_obtained : '',
                'fa1' => $mark ? $mark->fa1 : '',
                'fa2' => $mark ? $mark->fa2 : '',
                'sa1' => $mark ? $mark->sa1 : '',
                'fa3' => $mark ? $mark->fa3 : '',
                'fa4' => $mark ? $mark->fa4 : '',
                'sa2' => $mark ? $mark->sa2 : '',
                'is_absent' => $mark ? (bool)$mark->is_absent : false,
                'remarks' => $mark ? $mark->remarks : '',
            ];
        });

        return Inertia::render('examination/marks-entry/grid', [
            'schedule' => $schedule,
            'gridData' => $gridData,
        ]);
    }

    /**
     * Batch save marks for the schedule.
     */
    public function saveBatch(Request $request, ExamSchedule $schedule)
    {
        $schedule->loadMissing(['lmsClass']);
        $this->authorizeScheduleAccess($request, $schedule, true);

        $validated = $request->validate([
            'marks' => 'required|array',
            'marks.*.student_profile_id' => 'required|exists:student_profiles,id',
            'marks.*.user_id' => 'required|exists:users,id',
            'marks.*.marks_obtained' => 'nullable|numeric|min:0|max:' . $schedule->full_marks,
            'marks.*.fa1' => 'nullable|numeric|min:0',
            'marks.*.fa2' => 'nullable|numeric|min:0',
            'marks.*.sa1' => 'nullable|numeric|min:0',
            'marks.*.fa3' => 'nullable|numeric|min:0',
            'marks.*.fa4' => 'nullable|numeric|min:0',
            'marks.*.sa2' => 'nullable|numeric|min:0',
            'marks.*.is_absent' => 'required|boolean',
            'marks.*.remarks' => 'nullable|string|max:255',
        ]);

        $graderId = auth()->id();

        foreach ($validated['marks'] as $markData) {
            $isAbsent = (bool) $markData['is_absent'];
            $fa1 = $isAbsent ? null : $markData['fa1'];
            $fa2 = $isAbsent ? null : $markData['fa2'];
            $sa1 = $isAbsent ? null : $markData['sa1'];
            $fa3 = $isAbsent ? null : $markData['fa3'];
            $fa4 = $isAbsent ? null : $markData['fa4'];
            $sa2 = $isAbsent ? null : $markData['sa2'];

            $marksObtained = $isAbsent ? null : $markData['marks_obtained'];
            $hasTermBreakdown = ($fa1 !== null || $fa2 !== null || $sa1 !== null || $fa3 !== null || $fa4 !== null || $sa2 !== null);
            if (!$isAbsent && ($marksObtained === null || $marksObtained === '') && $hasTermBreakdown) {
                $marksObtained = (float) $fa1 + (float) $fa2 + (float) $sa1 + (float) $fa3 + (float) $fa4 + (float) $sa2;
            }

            ExamMark::updateOrCreate(
                [
                    'exam_schedule_id' => $schedule->id,
                    'student_profile_id' => $markData['student_profile_id'],
                ],
                [
                    'user_id' => $markData['user_id'],
                    'marks_obtained' => $marksObtained,
                    'fa1' => $fa1,
                    'fa2' => $fa2,
                    'sa1' => $sa1,
                    'fa3' => $fa3,
                    'fa4' => $fa4,
                    'sa2' => $sa2,
                    'is_absent' => $isAbsent,
                    'remarks' => $markData['remarks'],
                    'grader_id' => $graderId,
                ]
            );
        }

        return redirect()->back()->with('success', 'Marks saved successfully.');
    }
}
