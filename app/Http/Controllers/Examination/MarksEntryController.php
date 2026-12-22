<?php

namespace App\Http\Controllers\Examination;

use App\Http\Controllers\Controller;
use App\Models\ExamSchedule;
use App\Models\ExamMark;
use App\Models\StudentProfile;
use App\Models\LmsClass;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MarksEntryController extends Controller
{
    /**
     * Display the grid for a specific exam schedule (Class + Subject).
     */
    public function showGrid(ExamSchedule $schedule)
    {
        $schedule->load(['exam', 'lmsClass', 'subject']);
        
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
