<?php
namespace App\Notifications;

use App\Models\User;
use App\Services\NotificationTemplateRenderer;
use App\Traits\NotifiesViaChannelMatrix;
use Carbon\Carbon;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushMessage;

class FeeOverdueReminderNotification extends Notification implements ShouldQueue
{
    use NotifiesViaChannelMatrix, Queueable;

    public string $notificationType = 'fee_overdue_reminder';

    /**
     * @param  array<string, float|int|string>  $ledgerBreakdown
     */
    public function __construct(
        public User $student,
        public string $periodKey,
        public Carbon $dueDate,
        public float $expectedAmount,
        public float $balanceAmount,
        public int $institutionId,
        public array $ledgerBreakdown = [],
        public ?Carbon $payBeforeDate = null,
    ) {
    }

    private function effectiveFutureDate(): Carbon
    {
        if ($this->payBeforeDate && !$this->payBeforeDate->isPast()) {
            return $this->payBeforeDate;
        }
        if (!$this->dueDate->isPast()) {
            return $this->dueDate;
        }
        return now()->addDays(3);
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        $deadline = $this->effectiveFutureDate();
        $dueStr = $deadline->format('M j, Y');

        return array_merge([
            'type' => 'fee_overdue_reminder',
            'title' => 'Fee overdue',
            'body' => sprintf(
                'Total overdue fee for %s (%s): ₹%s. Kindly pay before %s.',
                $this->student->name,
                $this->periodKey,
                number_format($this->balanceAmount, 2),
                $dueStr
            ),
            'url' => '/fees/payments',
            'student_id' => $this->student->id,
            'student_name' => $this->student->name,
            'period' => $this->periodKey,
            'due_date' => $deadline->toDateString(),
            'expected_amount' => $this->expectedAmount,
            'balance_amount' => $this->balanceAmount,
        ], $this->ledgerPayload());
    }

    public function toMail(object $notifiable): MailMessage
    {
        $deadline = $this->effectiveFutureDate();
        $deadlineStr = $deadline->format('d M Y');
        $mail = (new MailMessage)
            ->subject('Fee Overdue Alert - ' . $this->student->name . ' (' . $this->periodKey . ')')
            ->greeting('Hello ' . $this->student->name . '!')
            ->error()
            ->line(sprintf(
                'Your fee for **%s** is overdue. Please pay on or before **%s**.',
                $this->periodKey,
                $deadlineStr
            ));

        $L = $this->ledgerBreakdown;
        if (! empty($L)) {
            $mail->line('**Outstanding breakdown**');
            if (($L['previous_dues'] ?? 0) > 0) {
                $mail->line('Previous dues / arrears: **₹' . number_format((float) $L['previous_dues'], 2) . '**');
            }
            $mail->line('Period fee (this cycle): **₹' . number_format((float) ($L['period_fee'] ?? $this->expectedAmount), 2) . '**');
            if (($L['late_fee'] ?? 0) > 0) {
                $mail->line('Late fee: **₹' . number_format((float) $L['late_fee'], 2) . '**');
            }
            if (($L['discount'] ?? 0) > 0) {
                $mail->line('Discount on structure: **₹' . number_format((float) $L['discount'], 2) . '**');
            }
            if (($L['total_payable'] ?? 0) > 0) {
                $mail->line('Total payable for this window: **₹' . number_format((float) $L['total_payable'], 2) . '**');
            }
            if (($L['paid_in_period'] ?? 0) > 0) {
                $mail->line('Already paid toward this period: **₹' . number_format((float) $L['paid_in_period'], 2) . '**');
            }
        }

        $mail->line('**Outstanding balance:** ₹' . number_format($this->balanceAmount, 2));
        if ($this->payBeforeDate) {
            $mail->line('Kindly clear the outstanding amount before **' . $this->payBeforeDate->format('d M Y') . '** to avoid penalties.');
        } else {
            $mail->line('Please clear the outstanding amount immediately to avoid any inconvenience.');
        }

        return $mail;
    }

    public function toWebPush(object $notifiable, Notification $notification): WebPushMessage
    {
        $deadline = $this->effectiveFutureDate();
        $dueStr = $deadline->format('M j, Y');
        $L = $this->ledgerBreakdown;
        $line2 = sprintf('Outstanding: ₹%s', number_format($this->balanceAmount, 2));
        if (! empty($L) && ($L['total_payable'] ?? 0) > 0) {
            $line2 = sprintf(
                'Payable ₹%s · Outstanding ₹%s',
                number_format((float) $L['total_payable'], 2),
                number_format($this->balanceAmount, 2)
            );
        }

        return (new WebPushMessage)
            ->title('Fee overdue — ' . $this->periodKey)
            ->body($this->student->name . ' — pay before ' . $dueStr . '. ' . $line2)
            ->data([
                'url' => '/fees/payments',
                'type' => 'fee_overdue_reminder',
                'student_id' => $this->student->id,
                'period' => $this->periodKey,
                'balance_amount' => $this->balanceAmount,
                'pay_before_date' => $deadline->toDateString(),
            ]);
    }

    public function toSms(object $notifiable): array
    {
        $vars = $this->templateVariables('sms');
        $result = NotificationTemplateRenderer::render('fee_overdue_reminder', 'sms', $vars);

        return [
            'phone' => $notifiable->phone ?? $notifiable->mobile ?? '',
            'message' => $result['message'],
            'institution_id' => $this->institutionId,
            'category' => 'fee_reminder',
            'template_id' => $result['provider_template_id'],
            'recipient_name' => $notifiable->name ?? null,
            'recipient_user_id' => $notifiable->id ?? null,
        ];
    }

    public function toWhatsapp(object $notifiable): array
    {
        $vars = $this->templateVariables('whatsapp');
        $result = NotificationTemplateRenderer::render('fee_overdue_reminder', 'whatsapp', $vars);

        return [
            'phone' => $notifiable->phone ?? $notifiable->mobile ?? '',
            'message' => $result['message'],
            'template_name' => $result['provider_template_id'],
            'institution_id' => $this->institutionId,
            'category' => 'fee_reminder',
            'recipient_name' => $notifiable->name ?? null,
            'recipient_user_id' => $notifiable->id ?? null,
        ];
    }

    /**
     * @return array<string, string>
     */
    private function templateVariables(string $channel = 'sms'): array
    {
        $L = $this->ledgerBreakdown;
        $fmt = static fn (float $v): string => number_format($v, 2);

        // Always use a future payment deadline date across all channels (never an expired past date)
        $effectiveDate = $this->effectiveFutureDate();

        return [
            'amount' => $fmt($this->balanceAmount),
            'name' => $this->student->name,
            'period' => $this->periodKey,
            'date' => $effectiveDate->format('d M Y'),
            'previous_dues' => $fmt((float) ($L['previous_dues'] ?? 0)),
            'period_fee' => $fmt((float) ($L['period_fee'] ?? $this->expectedAmount)),
            'late_fee' => $fmt((float) ($L['late_fee'] ?? 0)),
            'total_payable' => $fmt((float) ($L['total_payable'] ?? 0)),
            'paid_in_period' => $fmt((float) ($L['paid_in_period'] ?? 0)),
            'discount' => $fmt((float) ($L['discount'] ?? 0)),
        ];
    }

    /**
     * @return array<string, float>
     */
    private function ledgerPayload(): array
    {
        $L = $this->ledgerBreakdown;

        return [
            'ledger_previous_dues' => (float) ($L['previous_dues'] ?? 0),
            'ledger_period_fee' => (float) ($L['period_fee'] ?? $this->expectedAmount),
            'ledger_late_fee' => (float) ($L['late_fee'] ?? 0),
            'ledger_total_payable' => (float) ($L['total_payable'] ?? 0),
            'ledger_paid_in_period' => (float) ($L['paid_in_period'] ?? 0),
            'ledger_discount' => (float) ($L['discount'] ?? 0),
        ];
    }
}
