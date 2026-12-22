<?php

namespace App\Jobs;

use App\Models\LmsClassEnrollment;
use App\Notifications\FeeDueReminderNotification;
use App\Services\FeeCollectionService;
use App\Services\FeeRecipientResolver;
use Carbon\Carbon;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class SendFeeDueRemindersJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public function __construct()
    {
        $this->onQueue('notifications');
    }

    public function handle(FeeCollectionService $feeCollectionService, FeeRecipientResolver $recipientResolver): void
    {
        $institutionIds = $feeCollectionService->getInstitutionIdsWithFeeCollection();
        if (empty($institutionIds)) {
            return;
        }

        foreach ($institutionIds as $institutionId) {
            $settings = $feeCollectionService->getSettings($institutionId);
            $today = now()->startOfDay();
            $windowEnd = $today->copy()->addDays((int) ($settings['reminder_days_before_due'] ?? 3));

            $enrollments = LmsClassEnrollment::query()
                ->where('role', 'student')
                ->where('status', 'active')
                ->whereHas('lmsClass', fn ($q) => $q->where('institution_id', $institutionId))
                ->with('user')
                ->get()
                ->unique('user_id');

            foreach ($enrollments as $enrollment) {
                $student = $enrollment->user;
                if (!$student) {
                    continue;
                }

                $matrixResult = $feeCollectionService->getStudentLedgerMatrix($student, $institutionId);
                if (isset($matrixResult['error'])) {
                    continue;
                }

                // 1. If student has no overall pending dues (fee paid in full or advance), skip
                $totalPending = (float) ($matrixResult['total_pending'] ?? 0);
                if ($totalPending <= 0) {
                    continue;
                }

                // 2. Find the upcoming due row in the window
                $targetRow = null;
                foreach (($matrixResult['matrix'] ?? []) as $row) {
                    $dueDate = Carbon::parse($row['due_date']);
                    if ($dueDate->lt($today) || $dueDate->gt($windowEnd)) {
                        continue;
                    }
                    if ((float) ($row['balance'] ?? 0) <= 0) {
                        continue;
                    }
                    $targetRow = $row;
                    break; // Only pick 1 upcoming due period per student
                }

                if (!$targetRow) {
                    continue;
                }

                $dueAmount = min((float) $targetRow['balance'], $totalPending);
                if ($dueAmount <= 0) {
                    continue;
                }

                // 3. Cooldown check: Do not send multiple due reminders for the same period within 3 days
                $alreadySentRecently = DB::table('notifications')
                    ->where('type', FeeDueReminderNotification::class)
                    ->where(function ($q) use ($student) {
                        $q->where('notifiable_id', $student->id)
                          ->orWhere('data', 'like', '%"student_id":' . $student->id . '%');
                    })
                    ->where('created_at', '>=', now()->subDays(3))
                    ->exists();

                if ($alreadySentRecently) {
                    continue;
                }

                $periodKey = (string) $targetRow['month_key'];
                $dueDate = Carbon::parse($targetRow['due_date']);

                $periodDues = $feeCollectionService->getPeriodDuesForStudent(
                    $student,
                    $periodKey,
                    (float) ($matrixResult['periodExpected'] ?? 0),
                    $matrixResult
                );
                $periodDues['balance'] = $dueAmount;

                $ledger = $feeCollectionService->ledgerBreakdownForReminder($periodDues);
                $recipients = $recipientResolver->recipientsForStudent($student);

                // Send exactly 1 notification per student
                foreach ($recipients as $notifiable) {
                    try {
                        $notifiable->notify(new FeeDueReminderNotification(
                            $student,
                            $periodKey,
                            $dueDate,
                            (float) ($periodDues['expected'] ?? 0),
                            $dueAmount,
                            $institutionId,
                            $ledger,
                        ));
                    } catch (\Throwable $e) {
                        Log::warning('SendFeeDueRemindersJob: notification failed', [
                            'student_id' => $student->id,
                            'error' => $e->getMessage(),
                        ]);
                    }
                }
            }
        }
    }
}
