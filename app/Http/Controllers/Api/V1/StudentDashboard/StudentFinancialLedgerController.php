<?php

namespace App\Http\Controllers\Api\V1\StudentDashboard;

use App\Http\Controllers\Api\V1\BaseController;
use App\Models\FeePayment;
use App\Models\Transaction;
use App\Services\ApiResponseMapService;
use App\Services\FeeCollectionService;
use App\Services\Fees\FamilyFeeService;
use App\Services\FinancialDocuments\AssembleFamilyFeePaymentReceipt;
use App\Services\FinancialDocuments\AssembleFeePaymentReceipt;
use App\Services\FinancialDocuments\FinancialPdfRenderer;
use App\Services\InstitutionBrandingService;
use App\Support\EffectiveStudentContext;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class StudentFinancialLedgerController extends BaseController
{
    public function __construct(
        private FeeCollectionService $feeCollectionService,
        private InstitutionBrandingService $brandingService,
        private AssembleFeePaymentReceipt $assembleFeePaymentReceipt,
        private AssembleFamilyFeePaymentReceipt $assembleFamilyFeePaymentReceipt,
        private FamilyFeeService $familyFeeService,
        private FinancialPdfRenderer $financialPdfRenderer,
    ) {
    }

    public function index(Request $request): JsonResponse
    {
        if (!$request->user()->hasAbility('view_my_ledger')) {
            return $this->forbidden('You do not have permission to view your ledger.');
        }

        $validated = $request->validate([
            'student_id' => 'nullable|integer|exists:users,id',
            'session_id' => 'nullable|integer|exists:academic_sessions,id',
            'from_period' => 'nullable|string|regex:/^\d{4}-\d{2}$/',
            'to_period' => 'nullable|string|regex:/^\d{4}-\d{2}$/',
            'page' => 'nullable|integer|min:1',
            'per_page' => 'nullable|integer|min:1|max:100',
        ]);

        $user = $request->user();
        $student = EffectiveStudentContext::getEffectiveUser($user);
        if (!$student) {
            return $this->unauthorized('Unauthorized.');
        }

        $institutionId = (int) ($student->institution_id ?? $user->institution_id ?? config('ems.default_institution_id'));

        if (!empty($validated['student_id'])) {
            $requestedStudentId = (int) $validated['student_id'];
            $group = $this->familyFeeService->getFamilyGroupForPortalUser($user, $institutionId);
            $allowedIds = $group['students']->pluck('id')->push($student->id)->unique()->all();
            if (!in_array($requestedStudentId, $allowedIds, true)) {
                return $this->forbidden('You are not authorized to view this student\'s ledger.');
            }
            $student = \App\Models\User::findOrFail($requestedStudentId);
            $institutionId = (int) ($student->institution_id ?? $institutionId);
        }
        $projectedRows = $this->feeCollectionService->getProjectedPeriodBalances(
            $student,
            $institutionId,
            $validated['session_id'] ?? null,
            $validated['from_period'] ?? null,
            $validated['to_period'] ?? null,
        );
        $result = $this->feeCollectionService->getStudentLedgerMatrix($student, $institutionId, $validated['session_id'] ?? null);
        if (isset($result['error'])) {
            return $this->error($result['error'], 422);
        }

        $matrix = $projectedRows !== [] ? $projectedRows : ($result['matrix'] ?? []);
        $fromPeriod = $validated['from_period'] ?? null;
        $toPeriod = $validated['to_period'] ?? null;
        if ($fromPeriod || $toPeriod) {
            $matrix = collect($matrix)->filter(function (array $row) use ($fromPeriod, $toPeriod) {
                $key = $row['month_key'] ?? null;
                if (!$key) {
                    return false;
                }
                if ($fromPeriod && strcmp($key, $fromPeriod) < 0) {
                    return false;
                }
                if ($toPeriod && strcmp($key, $toPeriod) > 0) {
                    return false;
                }

                return true;
            })->values()->all();
        }

        $page = (int) ($validated['page'] ?? 1);
        $perPage = (int) ($validated['per_page'] ?? count($matrix) ?: 1);
        $offset = max(0, ($page - 1) * $perPage);
        $pagedMatrix = array_slice($matrix, $offset, $perPage);

        // Determine which sessions the student is actually associated with
        $studentSessionIds = collect([$student->studentProfile?->session_id])
            ->merge(\Illuminate\Support\Facades\DB::table('student_fee_period_balances')->where('user_id', $student->id)->pluck('session_id'))
            ->merge(\Illuminate\Support\Facades\DB::table('admission_applications')->where('user_id', $student->id)->pluck('session_id'))
            ->filter()
            ->unique()
            ->values()
            ->toArray();

        $availableSessions = \App\Models\Session::where('institution_id', $institutionId)
            ->whereIn('id', $studentSessionIds)
            ->orderByDesc('start_year')
            ->get(['id', 'name']);

        $student->loadMissing(['studentProfile.session', 'studentProfile.stream']);

        return $this->success([
            'student' => $student,
            'class' => $result['class'] ?? null,
            'collection_settings' => [
                'fee_collection_frequency' => $result['frequency'] ?? 'monthly',
                'fee_due_day_of_month' => $result['institutionSettings']['fee_due_day_of_month'] ?? 5,
            ],
            'matrix' => app(ApiResponseMapService::class)->filterCollection($pagedMatrix, 'fee_ledger_matrix_row'),
            'total_pending' => $result['total_pending'] ?? 0,
            'dues_breakdown' => $result['dues_breakdown'] ?? null,
            'admission_summary' => $result['admission_summary'] ?? null,
            'one_time_charges' => $result['one_time_charges'] ?? [],
            'available_sessions' => $availableSessions,
            'source' => $projectedRows !== [] ? 'projected' : 'computed',
            'meta' => [
                'current_page' => $page,
                'per_page' => $perPage,
                'total' => count($matrix),
                'last_page' => (int) ceil(count($matrix) / max(1, $perPage)),
            ],
        ]);
    }

    public function downloadReceipt(Request $request, FeePayment $payment)
    {
        $user = $request->user();
        $student = EffectiveStudentContext::getEffectiveUser($user);
        if (!$student) {
            return $this->unauthorized('Unauthorized.');
        }

        $institutionId = (int) ($payment->institution_id ?? $student->institution_id ?? $user->institution_id ?? config('ems.default_institution_id'));
        $group = $this->familyFeeService->getFamilyGroupForPortalUser($user, $institutionId);
        $allowedIds = $group['students']->pluck('id')->push($student->id)->unique()->all();

        if (!in_array((int) $payment->user_id, $allowedIds, true)) {
            return $this->forbidden('You are not authorized to download this receipt.');
        }

        $payment->load('user');
        $branding = $this->brandingService->resolve($payment->institution_id);
        $snap = is_array($payment->ledger_snapshot) ? $payment->ledger_snapshot : (json_decode($payment->ledger_snapshot ?? '', true) ?: []);

        if (!empty($snap['family_batch_id']) && $request->query('scope') !== 'single') {
            $document = $this->assembleFamilyFeePaymentReceipt->assemble($payment);
            $fileName = 'Family_Receipt_' . ($snap['family_receipt_no'] ?? $payment->receipt_no ?? $payment->payment_id) . '.pdf';
        } else {
            $document = $this->assembleFeePaymentReceipt->assemble($payment, $payment->user ?? $student);
            $fileName = 'Receipt_' . ($payment->receipt_no ?? $payment->payment_id) . '.pdf';
        }

        return $this->financialPdfRenderer->renderDownload($document, $branding, $fileName)
            ->header('Access-Control-Expose-Headers', 'Content-Disposition');
    }

    /**
     * GET /api/v1/student/family-ledger
     * Combined family fee ledger for all children of the logged-in parent/guardian (and Razorpay gateway info).
     */
    public function familyLedger(Request $request): JsonResponse
    {
        if (!$request->user()->hasAbility('view_my_ledger')) {
            return $this->forbidden('You do not have permission to view your ledger.');
        }

        $validated = $request->validate([
            'session_id' => 'nullable|integer|exists:academic_sessions,id',
        ]);

        $user = $request->user();
        $effectiveStudent = EffectiveStudentContext::getEffectiveUser($user);
        $institutionId = (int) ($effectiveStudent?->institution_id ?? $user->institution_id ?? config('ems.default_institution_id'));

        $group = $this->familyFeeService->getFamilyGroupForPortalUser($user, $institutionId);
        if ($group['students']->isEmpty() && $effectiveStudent) {
            $group = $this->familyFeeService->getFamilyGroupForStudent($effectiveStudent, $institutionId);
        }

        $sessionId = isset($validated['session_id']) ? (int) $validated['session_id'] : null;
        $ledger = $this->familyFeeService->buildFamilyLedger(
            $group['students'],
            $institutionId,
            $sessionId,
            $group['parent']
        );

        $razorpayKey = config('services.razorpay.key');
        $razorpaySecret = config('services.razorpay.secret');
        $gatewayEnabled = !empty($razorpayKey) && !empty($razorpaySecret);

        $ledger['payment_gateway'] = [
            'gateway' => 'razorpay',
            'enabled' => $gatewayEnabled,
            'razorpay_key' => $gatewayEnabled ? $razorpayKey : null,
        ];

        return $this->success($ledger);
    }

    /**
     * POST /api/v1/student/family-ledger/create-order
     * Server-validated Razorpay order creation for one or multiple siblings & months.
     */
    public function createFamilyOrder(Request $request): JsonResponse
    {
        if (!$request->user()->hasAbility('view_my_ledger')) {
            return $this->forbidden('You do not have permission to initiate fee payment.');
        }

        $validated = $request->validate([
            'items' => 'required|array|min:1',
            'items.*.user_id' => 'required|integer|exists:users,id',
            'items.*.months' => 'required|array|min:1',
            'items.*.months.*' => 'required|string|regex:/^\d{4}-\d{2}$/',
            'session_id' => 'nullable|integer|exists:academic_sessions,id',
        ]);

        $user = $request->user();
        $effectiveStudent = EffectiveStudentContext::getEffectiveUser($user);
        $institutionId = (int) ($effectiveStudent?->institution_id ?? $user->institution_id ?? config('ems.default_institution_id'));

        $group = $this->familyFeeService->getFamilyGroupForPortalUser($user, $institutionId);
        $allowedIds = $group['students']->pluck('id')->all();

        foreach ($validated['items'] as $item) {
            if (!in_array((int) $item['user_id'], $allowedIds, true)) {
                return $this->forbidden('One or more selected students do not belong to your family account.');
            }
        }

        $sessionId = isset($validated['session_id']) ? (int) $validated['session_id'] : null;
        $ledger = $this->familyFeeService->buildFamilyLedger($group['students'], $institutionId, $sessionId, $group['parent']);

        $childrenById = collect($ledger['children'])->keyBy('id');
        $totalAmount = 0.0;
        $selectedSummary = [];

        foreach ($validated['items'] as $item) {
            $cid = (int) $item['user_id'];
            $child = $childrenById->get($cid);
            if (!$child) {
                return $this->error('Student not found in family ledger.', 422);
            }
            $pendingByMonth = collect($child['pending_months'])->keyBy('month_key');
            foreach ($item['months'] as $mk) {
                $mRow = $pendingByMonth->get($mk);
                if (!$mRow) {
                    return $this->error("Month {$mk} for {$child['name']} has no pending due or is already paid.", 422);
                }
                $amt = (float) ($mRow['total_with_late_fee'] ?? $mRow['amount'] ?? 0);
                $totalAmount += $amt;
                $selectedSummary[] = "{$child['name']} ({$mRow['month_name']})";
            }
        }

        $totalAmount = round($totalAmount, 2);
        if ($totalAmount <= 0) {
            return $this->error('Total payable amount must be greater than zero.', 422);
        }

        $key = config('services.razorpay.key');
        $secret = config('services.razorpay.secret');
        if (empty($key) || empty($secret)) {
            return $this->error('Online payment gateway (Razorpay) is not configured by the school yet. Please pay at the school fee counter.', 422);
        }

        $amountInPaise = (int) round($totalAmount * 100);
        $receiptRef = 'FAM-ORD-' . strtoupper(uniqid());
        $orderId = null;

        try {
            $ch = curl_init('https://api.razorpay.com/v1/orders');
            curl_setopt($ch, CURLOPT_USERPWD, $key . ':' . $secret);
            curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
            curl_setopt($ch, CURLOPT_POST, true);
            curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode([
                'amount' => $amountInPaise,
                'currency' => 'INR',
                'receipt' => $receiptRef,
                'notes' => [
                    'parent_user_id' => (string) $user->id,
                    'institution_id' => (string) $institutionId,
                    'summary' => substr(implode(', ', $selectedSummary), 0, 240),
                ],
            ]));
            curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
            $res = curl_exec($ch);
            $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
            curl_close($ch);

            if ($httpCode === 200 && $res) {
                $json = json_decode($res, true);
                if (!empty($json['id'])) {
                    $orderId = $json['id'];
                }
            }
        } catch (\Throwable $e) {
            Log::error('Razorpay family fee order error: ' . $e->getMessage());
        }

        if (!$orderId) {
            return $this->error('Unable to initiate payment order with Razorpay. Please try again later.', 502);
        }

        Transaction::create([
            'user_id' => $user->id,
            'transaction_id' => $orderId,
            'type' => 'family_fee',
            'payable_type' => \App\Models\User::class,
            'payable_id' => $user->id,
            'amount' => $totalAmount,
            'payment_mode' => 'online',
            'status' => 'pending',
            'meta' => [
                'institution_id' => $institutionId,
                'session_id' => $sessionId,
                'items' => $validated['items'],
                'receipt_ref' => $receiptRef,
                'summary' => $selectedSummary,
            ],
        ]);

        return $this->success([
            'order_id' => $orderId,
            'razorpay_key' => $key,
            'amount' => $amountInPaise,
            'display_amount' => $totalAmount,
            'currency' => 'INR',
            'receipt_ref' => $receiptRef,
            'parent' => $group['parent'],
            'description' => 'School Fee Payment (' . count($selectedSummary) . ' item' . (count($selectedSummary) === 1 ? '' : 's') . ')',
        ], 'Payment order created.');
    }

    /**
     * POST /api/v1/student/family-ledger/verify-payment
     * Verify Razorpay HMAC signature and record combined family FeePayment rows atomically.
     */
    public function verifyFamilyPayment(Request $request): JsonResponse
    {
        if (!$request->user()->hasAbility('view_my_ledger')) {
            return $this->forbidden('You do not have permission to verify fee payment.');
        }

        $validated = $request->validate([
            'razorpay_order_id' => 'required|string',
            'razorpay_payment_id' => 'required|string',
            'razorpay_signature' => 'required|string',
        ]);

        $transaction = Transaction::where('transaction_id', $validated['razorpay_order_id'])
            ->where('type', 'family_fee')
            ->firstOrFail();

        $user = $request->user();
        if ((int) $transaction->user_id !== (int) $user->id) {
            return $this->forbidden('You cannot verify another user\'s payment.');
        }

        if ($transaction->status === 'success') {
            $meta = is_array($transaction->meta) ? $transaction->meta : [];
            return $this->success([
                'already_processed' => true,
                'family_batch_id' => $meta['family_batch_id'] ?? null,
                'family_receipt_no' => $meta['family_receipt_no'] ?? null,
                'anchor_payment_id' => $meta['anchor_payment_id'] ?? null,
            ], 'Payment already verified.');
        }

        $secret = config('services.razorpay.secret');
        if (empty($secret)) {
            return $this->error('Razorpay configuration missing.', 422);
        }

        $generatedSignature = hash_hmac(
            'sha256',
            $validated['razorpay_order_id'] . '|' . $validated['razorpay_payment_id'],
            $secret
        );

        if (!hash_equals($generatedSignature, $validated['razorpay_signature'])) {
            $meta = is_array($transaction->meta) ? $transaction->meta : [];
            $meta['razorpay_payment_id'] = $validated['razorpay_payment_id'];
            $meta['verification_error'] = 'Invalid signature';
            $transaction->update([
                'status' => 'failed',
                'meta' => $meta,
            ]);
            return $this->error('Payment signature verification failed.', 400);
        }

        $meta = is_array($transaction->meta) ? $transaction->meta : [];
        $institutionId = (int) ($meta['institution_id'] ?? $user->institution_id ?? config('ems.default_institution_id'));
        $sessionId = isset($meta['session_id']) ? (int) $meta['session_id'] : null;
        $items = $meta['items'] ?? [];

        try {
            $result = $this->familyFeeService->collectFamilyPayments(
                $user,
                $items,
                [
                    'payment_mode' => 'online',
                    'online_transaction_id' => $validated['razorpay_payment_id'],
                    'remarks' => 'Online Parent Portal Payment (Order: ' . $validated['razorpay_order_id'] . ')',
                    'include_late_fee' => true,
                ],
                $institutionId,
                $sessionId
            );
        } catch (\Throwable $e) {
            Log::error('verifyFamilyPayment error: ' . $e->getMessage());
            return $this->error('Payment verified with gateway, but fee recording failed: ' . $e->getMessage(), 500);
        }

        $meta['razorpay_payment_id'] = $validated['razorpay_payment_id'];
        $meta['family_batch_id'] = $result['family_batch_id'];
        $meta['family_receipt_no'] = $result['family_receipt_no'];
        $meta['anchor_payment_id'] = $result['anchor_payment']?->id;

        $transaction->update([
            'status' => 'success',
            'payable_type' => FeePayment::class,
            'payable_id' => $result['anchor_payment']?->id,
            'meta' => $meta,
        ]);

        return $this->success([
            'family_batch_id' => $result['family_batch_id'],
            'family_receipt_no' => $result['family_receipt_no'],
            'anchor_payment_id' => $result['anchor_payment']?->id,
            'total_collected' => $result['total_collected'],
            'children_count' => $result['children_count'],
            'months_count' => $result['months_count'],
        ], 'Payment successful! Combined family receipt generated.');
    }
}
