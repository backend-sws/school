<?php

namespace App\Services;

use App\Models\AttendanceRecord;
use App\Models\Exam;
use App\Models\ExamStudentReportMeta;
use App\Models\Institution;
use App\Models\LmsClass;
use App\Models\Setting;
use App\Models\StudentProfile;
use App\Support\InstitutionContext;
use App\Http\Controllers\Api\V1\Organization\InstitutionProfileController;

class ExaminationService
{
    /**
     * Generate the structured marksheet data for a specific student and exam.
     */
    public function generateMarksheet(Exam $exam, StudentProfile $student)
    {
        $exam->loadMissing('gradingScale.rules', 'schedules.subject', 'schedules.marks');

        $gradingRules = $exam->gradingScale ? $exam->gradingScale->rules->sortByDesc('min_percentage') : collect();

        $classIds = $student->currentEnrollments()->pluck('lms_class_id')->toArray();
        $schedules = count($classIds) > 0
            ? $exam->schedules->whereIn('lms_class_id', $classIds)
            : $exam->schedules;

        $subjectsData = [];
        $totalObtained = 0;
        $totalFullMarks = 0;
        $allPassed = true;
        $hasMissingMarks = false;
        $subjectRemarksFallback = [];

        foreach ($schedules as $schedule) {
            $mark = $schedule->marks->where('student_profile_id', $student->id)->first();
            
            $obtained = $mark ? ($mark->is_absent ? 0 : $mark->marks_obtained) : null;
            $isAbsent = $mark ? $mark->is_absent : false;
            
            $fa1 = $mark ? ($mark->is_absent ? 0 : $mark->fa1) : null;
            $fa2 = $mark ? ($mark->is_absent ? 0 : $mark->fa2) : null;
            $sa1 = $mark ? ($mark->is_absent ? 0 : $mark->sa1) : null;
            $fa3 = $mark ? ($mark->is_absent ? 0 : $mark->fa3) : null;
            $fa4 = $mark ? ($mark->is_absent ? 0 : $mark->fa4) : null;
            $sa2 = $mark ? ($mark->is_absent ? 0 : $mark->sa2) : null;

            if ($mark && !empty(trim((string) $mark->remarks))) {
                $subjectRemarksFallback[] = trim((string) $mark->remarks);
            }

            $term1Total = (float)$fa1 + (float)$fa2 + (float)$sa1;
            $term2Total = (float)$fa3 + (float)$fa4 + (float)$sa2;
            $hasTerm1Marks = ($fa1 !== null || $fa2 !== null || $sa1 !== null);
            $hasTerm2Marks = ($fa3 !== null || $fa4 !== null || $sa2 !== null);
            $hasTermMarks = $hasTerm1Marks || $hasTerm2Marks;
            
            $finalSubjectMarks = $hasTermMarks ? ($term1Total + $term2Total) : ($obtained ?? 0);
            $baseFullMarks = (float) ($schedule->full_marks > 0 ? $schedule->full_marks : 100);
            $finalSubjectFullMarks = $hasTerm2Marks ? ($baseFullMarks * 2) : $baseFullMarks;
            $effectivePassMarks = $hasTerm2Marks ? ((float) $schedule->pass_marks * 2) : (float) $schedule->pass_marks;

            $subjectPercentage = null;
            $subjectGrade = null;
            $subjectGradePoint = null;
            $grade1 = null;
            $grade2 = null;
            $finalGrade = null;
            $isPass = false;

            if ($obtained === null && !$hasTermMarks) {
                $hasMissingMarks = true;
            } elseif ($finalSubjectMarks >= $effectivePassMarks) {
                $isPass = true;
            }

            if (!$isPass && ($obtained !== null || $hasTermMarks)) {
                $allPassed = false;
            }

            if ($finalSubjectFullMarks > 0) {
                $subjectPercentage = ($finalSubjectMarks / $finalSubjectFullMarks) * 100;

                $totalObtained += $finalSubjectMarks;
                $totalFullMarks += $finalSubjectFullMarks;

                $term1Pct = $baseFullMarks > 0 ? ($term1Total / $baseFullMarks) * 100 : $term1Total;
                $term2Pct = $baseFullMarks > 0 ? ($term2Total / $baseFullMarks) * 100 : $term2Total;

                if ($gradingRules->isNotEmpty()) {
                    $rule = $gradingRules->first(function ($r) use ($subjectPercentage) {
                        return $subjectPercentage >= $r->min_percentage && $subjectPercentage <= $r->max_percentage;
                    });
                    
                    if ($rule) {
                        $subjectGrade = $rule->grade;
                        $subjectGradePoint = $rule->grade_point;
                    }

                    $rule1 = $gradingRules->first(function ($r) use ($term1Pct) {
                        return $term1Pct >= $r->min_percentage && $term1Pct <= $r->max_percentage;
                    });
                    if ($rule1) $grade1 = $rule1->grade;

                    $rule2 = $gradingRules->first(function ($r) use ($term2Pct) {
                        return $term2Pct >= $r->min_percentage && $term2Pct <= $r->max_percentage;
                    });
                    if ($rule2) $grade2 = $rule2->grade;

                    $finalGrade = $subjectGrade;
                } else {
                    // Fallback CBSE grading
                    $calcGrade = function($pct) {
                        if ($pct >= 90) return 'A1';
                        if ($pct >= 80) return 'A2';
                        if ($pct >= 70) return 'B1';
                        if ($pct >= 60) return 'B2';
                        if ($pct >= 50) return 'C1';
                        if ($pct >= 40) return 'C2';
                        if ($pct >= 33) return 'D';
                        return 'E';
                    };
                    $grade1 = $calcGrade($term1Pct);
                    $grade2 = $calcGrade($term2Pct);
                    $finalGrade = $calcGrade($subjectPercentage);
                    $subjectGrade = $finalGrade;
                }
            }

            $subjectsData[] = [
                'subject_id' => $schedule->subject_id,
                'subject_name' => $schedule->subject->name,
                'type' => $schedule->type,
                'full_marks' => $schedule->full_marks,
                'pass_marks' => $schedule->pass_marks,
                'marks_obtained' => $obtained,
                'fa1' => $fa1,
                'fa2' => $fa2,
                'sa1' => $sa1,
                'fa3' => $fa3,
                'fa4' => $fa4,
                'sa2' => $sa2,
                'term1_total' => $term1Total,
                'term2_total' => $term2Total,
                'final_marks' => $finalSubjectMarks,
                'grade1' => $grade1,
                'grade2' => $grade2,
                'final_grade' => $finalGrade,
                'is_absent' => $isAbsent,
                'percentage' => $subjectPercentage,
                'grade' => $subjectGrade,
                'grade_point' => $subjectGradePoint,
                'is_pass' => $isPass,
                'remarks' => $mark?->remarks,
            ];
        }

        $overallPercentage = $totalFullMarks > 0 ? ($totalObtained / $totalFullMarks) * 100 : 0;
        $overallGrade = null;
        if ($gradingRules->isNotEmpty()) {
            $rule = $gradingRules->first(function ($r) use ($overallPercentage) {
                return $overallPercentage >= $r->min_percentage && $overallPercentage <= $r->max_percentage;
            });
            if ($rule) {
                $overallGrade = $rule->grade;
            }
        }
        if (!$overallGrade) {
            if ($overallPercentage >= 90) $overallGrade = 'A1';
            elseif ($overallPercentage >= 80) $overallGrade = 'A2';
            elseif ($overallPercentage >= 70) $overallGrade = 'B1';
            elseif ($overallPercentage >= 60) $overallGrade = 'B2';
            elseif ($overallPercentage >= 50) $overallGrade = 'C1';
            elseif ($overallPercentage >= 40) $overallGrade = 'C2';
            elseif ($overallPercentage >= 33) $overallGrade = 'D';
            else $overallGrade = 'E';
        }

        $resultStatus = '—';
        if ($schedules->count() > 0) {
            if ($hasMissingMarks) {
                $resultStatus = '—';
            } else {
                $resultStatus = $allPassed ? 'PASS' : 'FAIL';
            }
        }

        // Compute Rank in class dynamically (only when student has > 0 marks; tie-aware)
        $rank = null;
        if ($totalObtained > 0 && count($classIds) > 0) {
            $userIds = \App\Models\LmsClassEnrollment::whereIn('lms_class_id', $classIds)
                ->where('role', 'student')
                ->where('status', 'active')
                ->pluck('user_id')
                ->filter()
                ->unique();

            if ($userIds->count() > 0) {
                $classStudentIds = \App\Models\StudentProfile::whereIn('user_id', $userIds)->pluck('id');
                $studentTotals = [];
                foreach ($classStudentIds as $cStudentId) {
                    $cTotal = 0;
                    foreach ($schedules as $sched) {
                        $cMark = $sched->marks->where('student_profile_id', $cStudentId)->first();
                        if ($cMark && !$cMark->is_absent) {
                            $cTerm1 = (float)$cMark->fa1 + (float)$cMark->fa2 + (float)$cMark->sa1;
                            $cTerm2 = (float)$cMark->fa3 + (float)$cMark->fa4 + (float)$cMark->sa2;
                            $hasCTerm = ($cMark->fa1 !== null || $cMark->fa2 !== null || $cMark->sa1 !== null || $cMark->fa3 !== null || $cMark->fa4 !== null || $cMark->sa2 !== null);
                            $cFinal = $hasCTerm ? ($cTerm1 + $cTerm2) : (float)$cMark->marks_obtained;
                            $cTotal += $cFinal;
                        }
                    }
                    $studentTotals[$cStudentId] = $cTotal;
                }
                arsort($studentTotals);
                $currentRank = 0;
                $position = 0;
                $prevScore = null;
                foreach ($studentTotals as $cSid => $score) {
                    $position++;
                    if ($prevScore === null || $score < $prevScore) {
                        $currentRank = $position;
                        $prevScore = $score;
                    }
                    if ((int) $cSid === (int) $student->id) {
                        $rank = $currentRank;
                        break;
                    }
                }
            }
        }

        // Load Co-Scholastic, Remarks, and Attendance meta for this exam + student
        $reportMeta = ExamStudentReportMeta::where('exam_id', $exam->id)
            ->where('student_profile_id', $student->id)
            ->first();

        $totalWorkingDays = $reportMeta?->total_working_days;
        $totalAttendance = $reportMeta?->total_attendance;

        // Auto-fallback to AttendanceRecord if manual counts are not set
        if (($totalWorkingDays === null || $totalAttendance === null) && count($classIds) > 0 && $student->user_id) {
            $workingDaysCount = AttendanceRecord::whereIn('lms_class_id', $classIds)
                ->distinct('date')
                ->count('date');
            if ($workingDaysCount > 0) {
                $totalWorkingDays ??= $workingDaysCount;
                $totalAttendance ??= AttendanceRecord::whereIn('lms_class_id', $classIds)
                    ->where('user_id', $student->user_id)
                    ->whereIn('status', ['present', 'late'])
                    ->distinct('date')
                    ->count('date');
            }
        }

        $teacherRemarks = $reportMeta?->teacher_remarks;
        if (empty($teacherRemarks) && count($subjectRemarksFallback) > 0) {
            $teacherRemarks = $subjectRemarksFallback[0];
        }

        return [
            'student' => $student,
            'exam' => $exam,
            'subjects' => $subjectsData,
            'total_obtained' => $totalObtained,
            'total_full_marks' => $totalFullMarks,
            'overall_percentage' => round($overallPercentage, 2),
            'overall_grade' => $overallGrade,
            'rank' => $rank,
            'all_passed' => $allPassed,
            'result_status' => $resultStatus,
            'teacher_remarks' => $teacherRemarks,
            'drawing_grade' => $reportMeta?->drawing_grade,
            'behaviour_grade' => $reportMeta?->behaviour_grade,
            'cleanliness_grade' => $reportMeta?->cleanliness_grade,
            'total_working_days' => $totalWorkingDays,
            'total_attendance' => $totalAttendance,
        ];
    }

    /**
     * Get dynamic institution details for printing report cards and admit cards.
     */
    public function getReportCardInstitution(?int $institutionId = null): array
    {
        $id = $institutionId ?: InstitutionContext::getActiveInstitutionId();
        $institution = $id ? Institution::find($id) : null;

        if (!$institution) {
            $institution = Institution::first();
        }

        // Settings fallbacks
        $generalSettings = Setting::where('institution_id', $institution?->id)
            ->where('setting_group', 'general')
            ->pluck('setting_value', 'setting_key')
            ->toArray();

        $socialSettings = Setting::where('institution_id', $institution?->id)
            ->where('setting_group', 'social')
            ->pluck('setting_value', 'setting_key')
            ->toArray();

        $name = $institution?->name ?: ($generalSettings['college_name'] ?? config('app.name'));
        $code = $institution?->code ?: ($generalSettings['college_code'] ?? $institution?->udise_code ?? '');
        $affiliationNo = $institution?->affiliation_no ?: ($generalSettings['affiliation_no'] ?? '');
        $trustName = $institution?->trust_name ?: ($generalSettings['trust_name'] ?? $generalSettings['college_motto'] ?? '');

        $addressParts = array_filter([
            $institution?->address ?: ($socialSettings['full_address'] ?? null),
            $institution?->city ?: ($socialSettings['contact_city'] ?? null),
            $institution?->state ?: ($socialSettings['contact_state'] ?? null),
            ($institution?->pincode ?: ($socialSettings['contact_pincode'] ?? null)) ? 'PIN: ' . ($institution?->pincode ?: $socialSettings['contact_pincode']) : null,
        ]);
        $address = implode(', ', $addressParts);

        $contact = $institution?->phone ?: ($socialSettings['contact_phone'] ?? '');
        $email = $institution?->email ?: ($socialSettings['contact_email'] ?? '');
        $website = $institution?->website ?: ($socialSettings['college_website'] ?? config('app.url'));

        $rawLogo = $institution?->logo_url ?: ($generalSettings['college_logo'] ?? null);
        $logoUrl = $rawLogo ? InstitutionProfileController::resolveLogoUrl($rawLogo) : null;

        $branding = app(InstitutionBrandingService::class)->resolve($institution?->id);
        if (!$logoUrl && !empty($branding['logo'])) {
            $logoUrl = $branding['logo'];
        }

        $place = $institution?->city ? strtoupper($institution->city) : ($name ? strtoupper($name) : 'CAMPUS');

        return [
            'id' => $institution?->id,
            'name' => $name,
            'code' => $code,
            'affiliation_no' => $affiliationNo,
            'reg_no' => $affiliationNo,
            'address' => $address,
            'trust' => $trustName,
            'contact' => $contact,
            'website' => $website,
            'email' => $email,
            'logo_url' => $logoUrl,
            'receipt_header' => $branding['receipt_header'] ?? null,
            'receipt_footer' => $branding['receipt_footer'] ?? null,
            'authorized_signature' => $branding['authorized_signature'] ?? null,
            'admit_card_instructions' => $generalSettings['admit_card_instructions'] ?? '',
            'place' => $place,
            'established_year' => $institution?->established_year ?: ($generalSettings['established_year'] ?? ''),
        ];
    }
}
