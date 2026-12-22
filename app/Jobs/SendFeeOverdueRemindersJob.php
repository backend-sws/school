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
                ->get()
                ->unique('user_id');

            foreach ($enrollments as $enrollment) {
                $student = $enrollment->user;
                if (!$student) {
                    continue;
                }

                // 1. Build a single consolidated overdue summary across all unpaid overdue months
                $summary = $feeCollectionService->getConsolidatedOverdueSummary(
                    $student,
                    $institutionId,
                    null,
                    $cutoffDate
                );

                if (!$summary || (float) ($summary['balance'] ?? 0) <= 0) {
                    continue;
                }

                // 2. Cooldown check: Do not spam student if already reminded recently (within grace period)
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

                // Always send a future payment deadline date (never an expired past month due date)
                $payBeforeDate = now()->addDays(max(1, $graceDays));
                $recipients = $recipientResolver->recipientsForStudent($student);

                // 3. Send EXACTLY ONE consolidated reminder per student combining all overdue months
                foreach ($recipients as $notifiable) {
                    try {
                        $notifiable->notify(new FeeOverdueReminderNotification(
                            $student,
                            (string) $summary['period_label'],
                            $payBeforeDate,
                            (float) ($summary['expected'] ?? 0),
                            (float) ($summary['balance'] ?? 0),
                            $institutionId,
                            $summary['breakdown'] ?? [],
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
