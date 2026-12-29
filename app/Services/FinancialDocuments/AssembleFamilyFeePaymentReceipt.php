<?php

namespace App\Services\FinancialDocuments;

use App\Models\FeePayment;
use App\Models\LmsClassEnrollment;
use App\Models\Stream;
use App\Services\Fees\FamilyFeeService;
use Carbon\Carbon;
use Illuminate\Support\Collection;

final class AssembleFamilyFeePaymentReceipt
{
    public function assemble(FeePayment $anchorPayment, ?Collection $batchPayments = null): FinancialDocument
    {
        $payments = $batchPayments ?? app(FamilyFeeService::class)->getBatchPayments($anchorPayment);
        $snap = is_array($anchorPayment->ledger_snapshot)
            ? $anchorPayment->ledger_snapshot
            : (json_decode($anchorPayment->ledger_snapshot ?? '', true) ?: []);

        $familyReceiptNo = $snap['family_receipt_no'] ?? $anchorPayment->receipt_no ?? $anchorPayment->payment_id;
        $paymentDate = $anchorPayment->payment_date ?? $anchorPayment->created_at ?? now();
        $dateStr = Carbon::parse($paymentDate)->format('d M Y, h:i A');

        $regularPayments = $payments->filter(fn (FeePayment $p) => $p->payment_mode !== 'concession')->values();
        $concessionPayments = $payments->filter(fn (FeePayment $p) => $p->payment_mode === 'concession')->values();

        if ($regularPayments->isEmpty()) {
            $regularPayments = $payments;
        }

        $groupedByStudent = $regularPayments->groupBy('user_id');
        $concessionsByStudent = $concessionPayments->groupBy('user_id');

        $firstStudent = $regularPayments->first()?->user;
        $parentName = $firstStudent?->studentProfile?->father_name ?: ($firstStudent?->name . ' (Parent)');
        $parentMobile = $firstStudent?->studentProfile?->father_mobile ?: ($firstStudent?->mobile ?: '—');

        $sections = [];

        // Top Parent & Family Summary Meta Table
        $sections[] = [
            'type' => 'meta_table',
            'rows' => [
                ['Parent / Guardian:', $parentName ?: '—', 'Parent Mobile:', $parentMobile ?: '—'],
                ['Family Receipt No:', $familyReceiptNo, 'Students Covered:', (string) $groupedByStudent->count() . ' Child(ren)'],
            ],
        ];

        $grandBaseTotal = 0.0;
        $grandLateTotal = 0.0;
        $grandDiscountTotal = 0.0;
        $grandPaidTotal = 0.0;
        $grandCash = 0.0;
        $grandOnline = 0.0;
        $allPaidMonths = [];

        foreach ($groupedByStudent as $studentId => $childPayments) {
            $student = $childPayments->first()?->user;
            $sp = $student?->studentProfile;

            $enrollment = $student
                ? (LmsClassEnrollment::where('user_id', $student->id)->where('status', 'active')->with('lmsClass')->latest('id')->first()
                    ?? LmsClassEnrollment::where('user_id', $student->id)->with('lmsClass')->latest('id')->first())
                : null;

            $className = $enrollment?->lmsClass?->name;
            $sectionName = $enrollment?->lmsClass?->section;
            if (!$className && $sp?->stream_id) {
                $className = $sp->stream?->name ?? Stream::withoutGlobalScopes()->find($sp->stream_id)?->name;
            }
            $classDisplay = trim(implode(' - ', array_filter([$className, $sectionName]))) ?: '—';

            $stuIdCode = $sp?->student_id ?? $student?->student_id;
            $regNo = $sp?->reg_no ?? $student?->reg_no;
            $idLabel = implode(' / ', array_filter([$stuIdCode, $regNo])) ?: '—';

            $sections[] = [
                'type' => 'subsection_title',
                'title' => ($student?->name ?? 'Student') . "  ({$classDisplay} • {$idLabel})",
            ];

            $childLines = [];
            $childDiscount = 0.0;
            foreach ($concessionsByStudent->get($studentId, collect()) as $cp) {
                $childDiscount += (float) $cp->amount;
            }

            $childPaid = 0.0;
            $childLate = 0.0;

            foreach ($childPayments as $cp) {
                $cpSnap = is_array($cp->ledger_snapshot) ? $cp->ledger_snapshot : (json_decode($cp->ledger_snapshot ?? '', true) ?: []);
                $monthLabel = $cp->for_month && preg_match('/^\d{4}-\d{2}$/', $cp->for_month)
                    ? Carbon::parse($cp->for_month . '-01')->format('M Y')
                    : ($cp->for_month ?: 'Fee');

                $allPaidMonths[] = $monthLabel;

                $amt = (float) $cp->amount;
                $late = (float) $cp->late_fee_applied;
                $tot = (float) ($cp->total_amount ?? ($amt + $late));

                $grandCash += (float) ($cp->cash_amount ?? 0);
                $grandOnline += (float) ($cp->online_amount ?? 0);

                $childPaid += $tot;
                $childLate += $late;
                $grandBaseTotal += $amt + (isset($cpSnap['discount']) ? (float) $cpSnap['discount'] : 0);

                $components = [];
                if (!empty($cpSnap['fees']) && is_array($cpSnap['fees'])) {
                    foreach ($cpSnap['fees'] as $feeRow) {
                        $fName = $feeRow['name'] ?? $feeRow['title'] ?? null;
                        $fAmt = (float) ($feeRow['amount'] ?? 0);
                        if ($fName && $fAmt > 0.009) {
                            $components[] = "{$fName} (" . Money::inr($fAmt) . ")";
                        }
                    }
                }
                $desc = "Fee for {$monthLabel}";
                if (!empty($components)) {
                    $desc .= ' — ' . implode(', ', array_slice($components, 0, 4));
                }
                if ($late > 0.009) {
                    $desc .= ' + Late Fee (' . Money::inr($late) . ')';
                }

                $childLines[] = [
                    'description' => $desc,
                    'amount' => Money::inr($tot),
                ];
            }

            if ($childDiscount > 0.009) {
                $childLines[] = [
                    'description' => 'Concession / Discount Applied (for ' . ($student?->name ?? 'Student') . ')',
                    'amount' => '− ' . Money::inr($childDiscount),
                ];
            }

            $grandLateTotal += $childLate;
            $grandDiscountTotal += $childDiscount;
            $grandPaidTotal += $childPaid;

            $sections[] = [
                'type' => 'line_items',
                'rows' => $childLines,
            ];
        }

        // Grand Summary Float
        $summaryRows = [];
        if ($grandDiscountTotal > 0.009) {
            $summaryRows[] = [
                'label' => 'Gross Family Fee:',
                'amount' => Money::inr($grandPaidTotal + $grandDiscountTotal),
                'style' => 'normal',
            ];
            $summaryRows[] = [
                'label' => 'Total Discount / Concession:',
                'amount' => '− ' . Money::inr($grandDiscountTotal),
                'style' => 'discount',
            ];
        }
        $summaryRows[] = [
            'label' => 'Grand Total Paid (Family Receipt):',
            'amount' => Money::inr($grandPaidTotal),
            'style' => 'total',
        ];
        $summaryRows[] = [
            'label' => 'Receipt Status:',
            'amount' => 'Paid (Combined Receipt)',
            'style' => 'balance',
        ];
        $sections[] = ['type' => 'summary_float', 'rows' => $summaryRows];

        $kvRows = [
            ['Payment Mode', strtoupper((string) ($anchorPayment->payment_mode ?? 'CASH'))],
            ['Payment Date', $dateStr],
        ];
        if ($grandCash > 0.009 && $grandOnline > 0.009) {
            $kvRows[] = ['Split Breakdown', 'Cash: ' . Money::inr($grandCash) . ' | Online: ' . Money::inr($grandOnline)];
        }
        if ($anchorPayment->online_transaction_id) {
            $kvRows[] = ['Transaction ID', (string) $anchorPayment->online_transaction_id];
        }
        if (!empty($allPaidMonths)) {
            $kvRows[] = ['Periods Covered', implode(', ', array_values(array_unique($allPaidMonths)))];
        }
        if ($anchorPayment->remarks) {
            $kvRows[] = ['Remarks', (string) $anchorPayment->remarks];
        }
        $sections[] = ['type' => 'key_value_box', 'rows' => $kvRows];

        return new FinancialDocument(
            kind: 'fee_receipt',
            documentTitle: 'Combined Family Fee Receipt',
            metadata: [
                'id' => $familyReceiptNo,
                'title' => 'Combined Family Fee Receipt',
                'date' => Carbon::parse($paymentDate)->format('d M Y'),
            ],
            sections: $sections,
            showSignatory: true,
        );
    }
}
