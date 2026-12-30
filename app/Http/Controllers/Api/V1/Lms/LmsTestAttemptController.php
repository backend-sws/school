<?php

namespace App\Http\Controllers\Api\V1\Lms;

use App\Http\Controllers\Api\V1\BaseController;
use App\Models\LmsClass;
use App\Models\LmsClassEnrollment;
use App\Models\LmsTest;
use App\Models\LmsTestAttempt;
use App\Models\StudentProfile;
use App\Support\EffectiveStudentContext;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * @OA\Tag(name="LMS Test Attempts", description="Online Assessment Taking, Student Review & Teacher Grading")
 */
class LmsTestAttemptController extends BaseController
{
    public function start(Request $request, int $lms_class_id, int $test_id): JsonResponse
    {
        $user = $request->user();
        $effectiveUser = EffectiveStudentContext::getEffectiveUser($user);
        if ($effectiveUser && (int) $effectiveUser->id !== (int) $user->id) {
            return $this->forbidden('Parent accounts have read-only access and cannot start tests.');
        }

        if (!LmsClass::userCanAccessForRead($user, $lms_class_id)) {
            return $this->forbidden('You do not have permission to take this test.');
        }

        $test = LmsTest::where('lms_class_id', $lms_class_id)->find($test_id);
        if (!$test) {
            return $this->error('Test not found.', 404);
        }

        if ($test->questions()->count() === 0) {
            return $this->error('This assessment has no questions yet.', 422);
        }

        $now = Carbon::now();

        // Check for an existing in-progress attempt so accidental refreshes resume cleanly
        $existingAttempt = LmsTestAttempt::where('lms_test_id', $test_id)
            ->where('user_id', $user->id)
            ->where('status', 'in_progress')
            ->latest('id')
            ->first();

        if ($existingAttempt) {
            $expiresAt = ($test->duration_minutes && $existingAttempt->started_at)
                ? $existingAttempt->started_at->copy()->addMinutes((int) $test->duration_minutes)
                : null;

            $windowClosed = $test->available_until && $now->gt($test->available_until);
            $durationExpired = $expiresAt && $now->gt($expiresAt);

            if ($durationExpired || $windowClosed) {
                $finalizedAt = $durationExpired ? $expiresAt : $now;
                [$score, $questionScores, $hasManual] = $this->gradeAnswers($test, $existingAttempt->answers_snapshot ?? []);
                $existingAttempt->update([
                    'submitted_at' => $finalizedAt,
                    'score' => $score,
                    'question_scores' => $questionScores,
                    'status' => $hasManual ? 'submitted' : 'graded',
                    'graded_at' => $hasManual ? null : $finalizedAt,
                ]);
            } else {
                $remainingSeconds = $expiresAt ? max(1, $now->diffInSeconds($expiresAt, false)) : null;

                return $this->success([
                    'attempt' => $existingAttempt,
                    'resumed' => true,
                    'remaining_seconds' => $remainingSeconds,
                    'saved_answers' => $existingAttempt->answers_snapshot ?? (object) [],
                    'test' => [
                        'title' => $test->title,
                        'description' => $test->description,
                        'duration_minutes' => $test->duration_minutes,
                        'total_points' => (float) $test->questions()->sum('points'),
                    ],
                    'questions' => $this->buildQuestionsResponse($test),
                ]);
            }
        }

        // Check if attempts left before starting a new attempt
        $attemptCount = LmsTestAttempt::where('lms_test_id', $test_id)
            ->where('user_id', $user->id)
            ->count();

        if ($attemptCount >= $test->max_attempts) {
            return $this->error('Maximum attempts reached.', 400);
        }

        // Check availability
        if ($test->available_from && $now->lt($test->available_from)) {
            return $this->error('Test is not available yet.', 400);
        }
        if ($test->available_until && $now->gt($test->available_until)) {
            return $this->error('Test has expired.', 400);
        }

        $attempt = LmsTestAttempt::create([
            'lms_test_id' => $test_id,
            'user_id' => $user->id,
            'started_at' => $now,
            'status' => 'in_progress',
        ]);

        $remainingSeconds = $test->duration_minutes ? ((int) $test->duration_minutes * 60) : null;

        return $this->success([
            'attempt' => $attempt,
            'resumed' => false,
            'remaining_seconds' => $remainingSeconds,
            'saved_answers' => (object) [],
            'test' => [
                'title' => $test->title,
                'description' => $test->description,
                'duration_minutes' => $test->duration_minutes,
                'total_points' => (float) $test->questions()->sum('points'),
            ],
            'questions' => $this->buildQuestionsResponse($test),
        ]);
    }

    public function submit(Request $request, int $lms_class_id, int $test_id, int $id): JsonResponse
    {
        $user = $request->user();
        $effectiveUser = EffectiveStudentContext::getEffectiveUser($user);
        if ($effectiveUser && (int) $effectiveUser->id !== (int) $user->id) {
            return $this->forbidden('Parent accounts have read-only access and cannot submit tests.');
        }

        $attempt = LmsTestAttempt::where('lms_test_id', $test_id)
            ->where('user_id', $user->id)
            ->find($id);

        if (!$attempt || $attempt->status !== 'in_progress') {
            return $this->error('Invalid attempt.', 400);
        }

        $test = $attempt->lmsTest;
        if (!$test || (int) $test->lms_class_id !== $lms_class_id) {
            return $this->error('Test not found.', 404);
        }

        $now = Carbon::now();
        if ($test->duration_minutes && $attempt->started_at) {
            $deadline = $attempt->started_at->copy()->addMinutes((int) $test->duration_minutes)->addSeconds(60);
            if ($now->gt($deadline)) {
                [$score, $questionScores, $hasManual] = $this->gradeAnswers($test, $attempt->answers_snapshot ?? []);
                $finalTime = $attempt->started_at->copy()->addMinutes((int) $test->duration_minutes);
                $attempt->update([
                    'submitted_at' => $finalTime,
                    'score' => $score,
                    'question_scores' => $questionScores,
                    'status' => $hasManual ? 'submitted' : 'graded',
                    'graded_at' => $hasManual ? null : $finalTime,
                ]);
                return $this->error('Test time limit exceeded.', 400);
            }
        }

        $validated = $request->validate([
            'answers' => 'present|array', // { question_id: answer }
        ]);

        [$score, $questionScores, $hasManual] = $this->gradeAnswers($test, $validated['answers']);

        $attempt->update([
            'submitted_at' => $now,
            'score' => $score,
            'answers_snapshot' => $validated['answers'],
            'question_scores' => $questionScores,
            'status' => $hasManual ? 'submitted' : 'graded',
            'graded_at' => $hasManual ? null : $now,
        ]);

        return $this->successWithMap($attempt->fresh(), 'passthrough', 'Test submitted successfully');
    }

    /**
     * Student / Parent attempts summary with question review once submitted.
     */
    public function myAttempts(Request $request, int $lms_class_id, int $test_id): JsonResponse
    {
        if (!LmsClass::userCanAccessForRead($request->user(), $lms_class_id)) {
            return $this->forbidden('You do not have permission to view attempts.');
        }

        $test = LmsTest::where('lms_class_id', $lms_class_id)->with('questions')->find($test_id);
        if (!$test) {
            return $this->error('Test not found.', 404);
        }

        $effectiveUser = EffectiveStudentContext::getEffectiveUser($request->user()) ?? $request->user();
        $totalPoints = (float) $test->questions->sum('points');
        $showAnswersKey = !($test->available_until && Carbon::now()->lt($test->available_until));

        $attempts = LmsTestAttempt::where('lms_test_id', $test_id)
            ->where('user_id', $effectiveUser->id)
            ->orderByDesc('created_at')
            ->get()
            ->map(function (LmsTestAttempt $attempt) use ($test, $totalPoints, $showAnswersKey) {
                $isCompleted = in_array($attempt->status, ['submitted', 'graded'], true);
                return [
                    'id' => $attempt->id,
                    'lms_test_id' => $attempt->lms_test_id,
                    'user_id' => $attempt->user_id,
                    'status' => $attempt->status,
                    'score' => $attempt->score !== null ? (float) $attempt->score : null,
                    'total_points' => $totalPoints,
                    'feedback' => $attempt->feedback,
                    'started_at' => $attempt->started_at?->toIso8601String(),
                    'submitted_at' => $attempt->submitted_at?->toIso8601String(),
                    'graded_at' => $attempt->graded_at?->toIso8601String(),
                    'answers_snapshot' => $attempt->answers_snapshot ?? [],
                    'question_scores' => $attempt->question_scores ?? [],
                    'review' => $isCompleted ? $this->buildReviewBreakdown($test, $attempt, $showAnswersKey) : [],
                ];
            })
            ->values();

        return $this->success($attempts);
    }

    /**
     * Teacher / Admin endpoint: list all student attempts & answer breakdown for an assessment.
     *
     * @OA\Get(
     *     path="/lms/classes/{lms_class_id}/tests/{test_id}/attempts/all",
     *     summary="Get all student attempts and answers for a test (Teacher / Admin)",
     *     tags={"LMS Test Attempts"},
     *     security={{"cookieAuth":{}}},
     *     @OA\Parameter(name="lms_class_id", in="path", required=true, @OA\Schema(type="integer")),
     *     @OA\Parameter(name="test_id", in="path", required=true, @OA\Schema(type="integer")),
     *     @OA\Response(response=200, description="All student attempts with answer key & grading metadata"),
     *     @OA\Response(response=403, description="Forbidden")
     * )
     */
    public function allAttempts(Request $request, int $lms_class_id, int $test_id): JsonResponse
    {
        $test = LmsTest::where('lms_class_id', $lms_class_id)->with('questions')->find($test_id);
        if (!$test) {
            return $this->error('Test not found.', 404);
        }

        $allocationId = $test->class_subject_allocation_id ? (int) $test->class_subject_allocation_id : null;
        if (!LmsClass::userCanEditContentInAllocation($request->user(), $lms_class_id, $allocationId)) {
            return $this->forbidden('Only the assigned teacher or administrator can view student assessment submissions.');
        }

        $totalPoints = (float) $test->questions->sum('points');
        $hasManualQuestions = $test->questions->contains(fn ($q) => in_array($q->type, ['short_answer', 'essay'], true));

        $attempts = LmsTestAttempt::query()
            ->where('lms_test_id', $test_id)
            ->with(['user:id,name,email', 'grader:id,name'])
            ->orderByDesc('submitted_at')
            ->orderByDesc('id')
            ->get();

        $studentIds = $attempts->pluck('user_id')->unique()->values()->all();
        $profilesByUserId = empty($studentIds)
            ? collect()
            : StudentProfile::withoutGlobalScope('institution_scope')
                ->whereIn('user_id', $studentIds)
                ->get(['user_id', 'roll_no', 'reg_no'])
                ->keyBy('user_id');

        $enrolledStudents = LmsClassEnrollment::query()
            ->where('lms_class_id', $lms_class_id)
            ->where('role', 'student')
            ->where('status', 'active')
            ->with('user:id,name,email')
            ->get();

        $attemptedUserIds = $attempts->pluck('user_id')->unique()->all();
        $notAttempted = $enrolledStudents
            ->filter(fn ($e) => $e->user && !in_array($e->user_id, $attemptedUserIds, true))
            ->map(fn ($e) => [
                'id' => $e->user_id,
                'name' => $e->user->name,
                'email' => $e->user->email,
            ])
            ->values();

        $formattedAttempts = $attempts->map(function (LmsTestAttempt $attempt) use ($profilesByUserId, $test, $totalPoints) {
            $profile = $profilesByUserId->get($attempt->user_id);

            return [
                'id' => $attempt->id,
                'user_id' => $attempt->user_id,
                'student' => [
                    'id' => $attempt->user_id,
                    'name' => $attempt->user?->name ?? 'Student',
                    'email' => $attempt->user?->email,
                    'roll_no' => $profile?->roll_no,
                    'reg_no' => $profile?->reg_no,
                ],
                'status' => $attempt->status,
                'score' => $attempt->score !== null ? (float) $attempt->score : null,
                'total_points' => $totalPoints,
                'feedback' => $attempt->feedback,
                'started_at' => $attempt->started_at?->toIso8601String(),
                'submitted_at' => $attempt->submitted_at?->toIso8601String(),
                'graded_at' => $attempt->graded_at?->toIso8601String(),
                'graded_by_name' => $attempt->grader?->name,
                'answers_snapshot' => $attempt->answers_snapshot ?? (object) [],
                'question_scores' => $attempt->question_scores ?? (object) [],
                'review' => $this->buildReviewBreakdown($test, $attempt, true),
            ];
        })->values();

        $completedAttempts = $formattedAttempts->whereIn('status', ['submitted', 'graded']);

        return $this->success([
            'test' => [
                'id' => $test->id,
                'title' => $test->title,
                'duration_minutes' => $test->duration_minutes,
                'max_attempts' => $test->max_attempts,
                'total_points' => $totalPoints,
                'questions_count' => $test->questions->count(),
                'has_manual_questions' => $hasManualQuestions,
            ],
            'stats' => [
                'total_enrolled' => $enrolledStudents->count(),
                'attempted_students' => count($attemptedUserIds),
                'total_attempts' => $formattedAttempts->count(),
                'pending_grading_count' => $formattedAttempts->where('status', 'submitted')->count(),
                'graded_count' => $formattedAttempts->where('status', 'graded')->count(),
                'average_score' => $completedAttempts->isNotEmpty()
                    ? round((float) $completedAttempts->avg('score'), 2)
                    : 0,
            ],
            'attempts' => $formattedAttempts,
            'not_attempted_students' => $notAttempted,
        ]);
    }

    /**
     * Teacher / Admin grades an assessment attempt (per-question scores & overall feedback).
     *
     * @OA\Patch(
     *     path="/lms/classes/{lms_class_id}/tests/{test_id}/attempts/{id}/grade",
     *     summary="Grade a student test attempt (manual marks & feedback)",
     *     tags={"LMS Test Attempts"},
     *     security={{"cookieAuth":{}}},
     *     @OA\Parameter(name="lms_class_id", in="path", required=true, @OA\Schema(type="integer")),
     *     @OA\Parameter(name="test_id", in="path", required=true, @OA\Schema(type="integer")),
     *     @OA\Parameter(name="id", in="path", required=true, @OA\Schema(type="integer")),
     *     @OA\RequestBody(
     *         required=true,
     *         @OA\JsonContent(
     *             @OA\Property(property="question_scores", type="object", example={"1": 2, "2": 4.5}),
     *             @OA\Property(property="score", type="number", format="float", example=6.5),
     *             @OA\Property(property="feedback", type="string", example="Good conceptual clarity on Q2")
     *         )
     *     ),
     *     @OA\Response(response=200, description="Attempt graded successfully"),
     *     @OA\Response(response=403, description="Forbidden")
     * )
     */
    public function grade(Request $request, int $lms_class_id, int $test_id, int $id): JsonResponse
    {
        $test = LmsTest::where('lms_class_id', $lms_class_id)->with('questions')->find($test_id);
        if (!$test) {
            return $this->error('Test not found.', 404);
        }

        $allocationId = $test->class_subject_allocation_id ? (int) $test->class_subject_allocation_id : null;
        if (!LmsClass::userCanEditContentInAllocation($request->user(), $lms_class_id, $allocationId)) {
            return $this->forbidden('Only the assigned teacher or administrator can grade assessment attempts.');
        }

        $attempt = LmsTestAttempt::where('lms_test_id', $test_id)->find($id);
        if (!$attempt) {
            return $this->error('Attempt not found.', 404);
        }

        $validated = $request->validate([
            'question_scores' => 'nullable|array',
            'question_scores.*' => 'nullable|numeric|min:0',
            'score' => 'nullable|numeric|min:0',
            'feedback' => 'nullable|string|max:2000',
        ]);

        $questionsById = $test->questions->keyBy('id');
        $questionScores = is_array($attempt->question_scores) ? $attempt->question_scores : [];

        if (isset($validated['question_scores']) && is_array($validated['question_scores'])) {
            foreach ($validated['question_scores'] as $qId => $qScore) {
                $qKey = (string) $qId;
                $q = $questionsById->get((int) $qId);
                if (!$q) {
                    continue;
                }
                $val = $qScore !== null && $qScore !== '' ? (float) $qScore : 0.0;
                $maxQPoints = (float) $q->points;
                $questionScores[$qKey] = min(max(0.0, $val), $maxQPoints > 0 ? $maxQPoints : $val);
            }
            $totalScore = array_sum(array_map('floatval', $questionScores));
        } elseif (array_key_exists('score', $validated) && $validated['score'] !== null) {
            $maxTotal = (float) $test->questions->sum('points');
            $totalScore = min(max(0.0, (float) $validated['score']), $maxTotal > 0 ? $maxTotal : (float) $validated['score']);
        } else {
            return $this->error('Provide either question_scores or score.', 422);
        }

        $attempt->update([
            'question_scores' => $questionScores,
            'score' => round($totalScore, 2),
            'feedback' => $validated['feedback'] ?? $attempt->feedback,
            'status' => 'graded',
            'graded_by' => $request->user()->id,
            'graded_at' => Carbon::now(),
        ]);

        return $this->success($attempt->fresh(), 'Assessment attempt graded successfully.');
    }

    private function buildQuestionsResponse(LmsTest $test)
    {
        $questions = $test->questions()->get()->map(function ($q) {
            return [
                'id' => $q->id,
                'question_text' => $q->question_text,
                'type' => $q->type,
                'options' => $q->options,
                'points' => $q->points,
            ];
        });

        if ($test->shuffle_questions) {
            $questions = $questions->shuffle()->values();
        }

        return $questions;
    }

    /**
     * Grade objective questions (mcq, true_false) and detect whether manual questions exist.
     *
     * @return array{0: float, 1: array<string, float>, 2: bool}
     */
    private function gradeAnswers(LmsTest $test, array $answers): array
    {
        $totalScore = 0.0;
        $questionScores = [];
        $hasManualQuestions = false;
        $questions = $test->questions()->get();

        foreach ($questions as $q) {
            $qKey = (string) $q->id;
            $studentAnswer = $answers[$q->id] ?? $answers[$qKey] ?? null;

            if (in_array($q->type, ['mcq', 'true_false'], true)) {
                $earned = 0.0;
                if ($studentAnswer !== null && strcasecmp(trim((string) $q->correct_answer), trim((string) $studentAnswer)) === 0) {
                    $earned = (float) $q->points;
                }
                $questionScores[$qKey] = $earned;
                $totalScore += $earned;
            } else {
                $hasManualQuestions = true;
                $questionScores[$qKey] = 0.0;
            }
        }

        return [round($totalScore, 2), $questionScores, $hasManualQuestions];
    }

    private function buildReviewBreakdown(LmsTest $test, LmsTestAttempt $attempt, bool $includeCorrectAnswer): array
    {
        $answers = is_array($attempt->answers_snapshot) ? $attempt->answers_snapshot : [];
        $qScores = is_array($attempt->question_scores) ? $attempt->question_scores : [];

        return $test->questions->map(function ($q) use ($answers, $qScores, $includeCorrectAnswer) {
            $qKey = (string) $q->id;
            $given = $answers[$q->id] ?? $answers[$qKey] ?? null;
            $awarded = isset($qScores[$qKey]) ? (float) $qScores[$qKey] : (isset($qScores[$q->id]) ? (float) $qScores[$q->id] : null);

            $row = [
                'question_id' => $q->id,
                'question_text' => $q->question_text,
                'type' => $q->type,
                'options' => $q->options,
                'max_points' => (float) $q->points,
                'student_answer' => $given,
                'awarded_points' => $awarded,
            ];

            if ($includeCorrectAnswer) {
                $row['correct_answer'] = $q->correct_answer;
            }

            return $row;
        })->values()->all();
    }
}
