<?php

namespace App\Jobs;

use App\Models\LmsClassEnrollment;
use App\Notifications\FeeOverdueReminderNotification;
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

class SendFeeOverdueRemindersJob implements ShouldQueue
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
            $cutoffDate = now()->startOfDay()->subDays((int) ($settings['overdue_reminder_after_days'] ?? 7));
            $graceDays = (int) ($settings['overdue_payment_grace_days'] ?? 3);

            $enrollments = LmsClassEnrollment::query()
                ->where('role', 'student')
                ->where('status', 'active')
                ->whereHas('lmsClass', fn ($q) => $q->where('institution_id', $institutionId))
                ->with('user')
                ->get();

            foreach ($enrollments as $enrollment) {
                $student = $enrollment->user;
                if (!$student) {
                    continue;
                }

                $matrixResult = $feeCollectionService->getStudentLedgerMatrix($student, $institutionId);
                if (isset($matrixResult['error'])) {
                    continue;
                }

                // 1. If student has no overall pending dues (fee paid in full or advance), NEVER send overdue reminder!
                $totalPending = (float) ($matrixResult['total_pending'] ?? 0);
                if ($totalPending <= 0) {
                    continue;
                }

                // 2. Collect all overdue rows (where due_date < cutoffDate)
                $matrix = $matrixResult['matrix'] ?? [];
                $overdueRows = [];
                foreach ($matrix as $row) {
                    $dueDate = Carbon::parse($row['due_date']);
                    if ($dueDate->lt($cutoffDate)) {
                        $overdueRows[] = $row;
                    }
                }

                if (empty($overdueRows)) {
                    continue;
                }

                // 3. Find the latest overdue period row (current overdue milestone)
                $latestOverdueRow = end($overdueRows);
                $latestRowBalance = (float) ($latestOverdueRow['balance'] ?? 0);

                if ($latestRowBalance <= 0) {
                    continue;
                }

                // The true overdue amount cannot exceed the net total pending dues
                $overdueAmount = min($latestRowBalance, $totalPending);
                if ($overdueAmount <= 0) {
                    continue;
                }

                // 4. Cooldown check: Do not spam student if already reminded recently (within grace period)
                $cooldownDays = max(3, $graceDays);
                $alreadySentRecently = DB::table('notifications')
                    ->where('type', FeeOverdueReminderNotification::class)
                    ->where(function ($q) use ($student) {
                        $q->where('notifiable_id', $student->id)
                          ->orWhere('data', 'like', '%"student_id":' . $student->id . '%');
                    })
                    ->where('created_at', '>=', now()->subDays($cooldownDays))
                    ->exists();

                if ($alreadySentRecently) {
                    continue;
                }

                $periodKey = (string) $latestOverdueRow['month_key'];
                $dueDate = Carbon::parse($latestOverdueRow['due_date']);
                $payBeforeDate = now()->addDays($graceDays);

                $periodDues = $feeCollectionService->getPeriodDuesForStudent(
                    $student,
                    $periodKey,
                    (float) ($matrixResult['periodExpected'] ?? 0),
                    $matrixResult
                );
                $periodDues['balance'] = $overdueAmount;

                $ledger = $feeCollectionService->ledgerBreakdownForReminder($periodDues);
                $recipients = $recipientResolver->recipientsForStudent($student);

                // 5. Send EXACTLY ONE consolidated reminder per student for their current overdue due!
                foreach ($recipients as $notifiable) {
                    try {
                        $notifiable->notify(new FeeOverdueReminderNotification(
                            $student,
                            $periodKey,
                            $dueDate,
                            (float) ($periodDues['expected'] ?? 0),
                            $overdueAmount,
                            $institutionId,
                            $ledger,
                            $payBeforeDate,
                        ));
                    } catch (\Throwable $e) {
                        Log::warning('SendFeeOverdueRemindersJob: notification failed', [
                            'student_id' => $student->id,
                            'error' => $e->getMessage(),
                        ]);
                    }
                }
            }
        }
    }
}
