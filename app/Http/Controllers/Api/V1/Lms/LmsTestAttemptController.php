<?php

namespace App\Http\Controllers\Api\V1\Lms;

use App\Http\Controllers\Api\V1\BaseController;
use App\Models\LmsClass;
use App\Models\LmsTest;
use App\Models\LmsTestAttempt;
use App\Support\EffectiveStudentContext;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Carbon\Carbon;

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
                $existingAttempt->update([
                    'submitted_at' => $finalizedAt,
                    'score' => $this->gradeAnswers($test, $existingAttempt->answers_snapshot ?? []),
                    'status' => 'submitted',
                ]);
            } else {
                return $this->success([
                    'attempt' => $existingAttempt,
                    'resumed' => true,
                    'test' => [
                        'title' => $test->title,
                        'duration_minutes' => $test->duration_minutes,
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

        return $this->success([
            'attempt' => $attempt,
            'resumed' => false,
            'test' => [
                'title' => $test->title,
                'duration_minutes' => $test->duration_minutes,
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
                $attempt->update([
                    'submitted_at' => $attempt->started_at->copy()->addMinutes((int) $test->duration_minutes),
                    'score' => $this->gradeAnswers($test, $attempt->answers_snapshot ?? []),
                    'status' => 'submitted',
                ]);
                return $this->error('Test time limit exceeded.', 400);
            }
        }

        $validated = $request->validate([
            'answers' => 'required|array', // { question_id: answer }
        ]);

        $score = $this->gradeAnswers($test, $validated['answers']);

        $attempt->update([
            'submitted_at' => $now,
            'score' => $score,
            'answers_snapshot' => $validated['answers'],
            'status' => 'submitted',
        ]);

        return $this->successWithMap($attempt, 'passthrough', 'Test submitted successfully');
    }

    public function myAttempts(Request $request, int $lms_class_id, int $test_id): JsonResponse
    {
        $effectiveUser = EffectiveStudentContext::getEffectiveUser($request->user()) ?? $request->user();

        $attempts = LmsTestAttempt::where('lms_test_id', $test_id)
            ->where('user_id', $effectiveUser->id)
            ->orderByDesc('created_at')
            ->get();

        return $this->success($attempts);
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

    private function gradeAnswers(LmsTest $test, array $answers): float|int
    {
        $score = 0;
        $questions = $test->questions->keyBy('id');

        foreach ($answers as $qId => $answer) {
            if (isset($questions[$qId])) {
                $q = $questions[$qId];

                if (in_array($q->type, ['mcq', 'true_false'])) {
                    if (strcasecmp(trim((string) $q->correct_answer), trim((string) $answer)) === 0) {
                        $score += $q->points;
                    }
                }
            }
        }

        return $score;
    }
}
