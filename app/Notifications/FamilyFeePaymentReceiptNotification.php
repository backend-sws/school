<?php

namespace App\Notifications;

use App\Models\FeePayment;
use App\Services\FinancialDocuments\AssembleFamilyFeePaymentReceipt;
use App\Services\FinancialDocuments\FinancialDocumentTextFormatter;
use App\Traits\NotifiesViaChannelMatrix;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Collection;
use NotificationChannels\WebPush\WebPushMessage;

class FamilyFeePaymentReceiptNotification extends Notification implements ShouldQueue
{
    use NotifiesViaChannelMatrix, Queueable;

    public string $notificationType = 'fee_payment_receipt';

    /**
     * @param  array<int, int>  $paymentIds
     */
    public function __construct(
        public int $anchorPaymentId,
        public array $paymentIds = [],
    ) {
    }

    private function resolveData(): array
    {
        $anchorPayment = FeePayment::with('user')->find($this->anchorPaymentId);
        if (!$anchorPayment) {
            return [null, collect(), '—', 0.0, 0, ''];
        }

        $payments = !empty($this->paymentIds)
            ? FeePayment::with(['user.studentProfile.stream', 'user.studentProfile.session'])->whereIn('id', $this->paymentIds)->get()
            : collect([$anchorPayment]);

        $snap = is_array($anchorPayment->ledger_snapshot)
            ? $anchorPayment->ledger_snapshot
            : (json_decode($anchorPayment->ledger_snapshot ?? '', true) ?: []);

        $receiptNo = $snap['family_receipt_no'] ?? $anchorPayment->receipt_no ?? $anchorPayment->payment_id;
        $regular = $payments->filter(fn (FeePayment $p) => $p->payment_mode !== 'concession');
        if ($regular->isEmpty()) {
            $regular = $payments;
        }
        $grandTotal = (float) $regular->sum(fn (FeePayment $p) => (float) ($p->total_amount ?? $p->amount));
        $childrenCount = $regular->pluck('user_id')->unique()->count();
        $childrenNames = implode(', ', $snap['family_children_names'] ?? []);

        return [$anchorPayment, $payments, $receiptNo, $grandTotal, $childrenCount, $childrenNames];
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        [$anchorPayment, $payments, $receiptNo, $grandTotal, $childrenCount, $childrenNames] = $this->resolveData();

        return [
            'type' => 'fee_payment_receipt',
            'title' => 'Combined Family Fee Receipt',
            'body' => sprintf(
                'Payment of ₹%s received for %d child(ren)%s. Family Receipt: %s.',
                number_format($grandTotal, 2),
                $childrenCount,
                $childrenNames ? " ({$childrenNames})" : '',
                $receiptNo
            ),
            'url' => '/student-portal/fees',
            'receipt_no' => $receiptNo,
            'payment_id' => $anchorPayment?->id,
            'amount' => $grandTotal,
            'payment_mode' => $anchorPayment?->payment_mode,
        ];
    }

    public function toMail(object $notifiable): MailMessage
    {
        [$anchorPayment, $payments, $receiptNo, $grandTotal] = $this->resolveData();

        $mail = (new MailMessage)
            ->subject('Combined Family Fee Receipt - ' . $receiptNo)
            ->greeting('Dear Parent / Guardian,')
            ->line('We received a combined fee payment of **₹' . number_format($grandTotal, 2) . '**.')
            ->line('**Family Receipt No:** ' . $receiptNo);

        if ($anchorPayment) {
            $document = app(AssembleFamilyFeePaymentReceipt::class)->assemble($anchorPayment, $payments);
            $lines = app(FinancialDocumentTextFormatter::class)->toPlainLines($document);
            if ($lines !== [] && ($lines[0] ?? '') === $document->documentTitle) {
                array_shift($lines);
            }
            foreach ($lines as $line) {
                if ($line !== '') {
                    $mail->line($line);
                }
            }
        }

        $mail->action('View Fee Ledger', url('/student-portal/fees'))
            ->line('Thank you for your timely payment!');

        return $mail;
    }

    public function toWebPush(object $notifiable, Notification $notification): WebPushMessage
    {
        [, , $receiptNo, $grandTotal] = $this->resolveData();

        return (new WebPushMessage)
            ->title('Combined Fee Payment Received')
            ->body('₹' . number_format($grandTotal, 2) . " received. Receipt: {$receiptNo}")
            ->action('View Fees', '/student-portal/fees');
    }
}
