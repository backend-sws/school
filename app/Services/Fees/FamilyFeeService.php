<?php

namespace App\Services\Fees;

use App\Models\FeePayment;
use App\Models\Guardian;
use App\Models\LmsClassEnrollment;
use App\Models\StudentProfile;
use App\Models\User;
use App\Notifications\FamilyFeePaymentReceiptNotification;
use App\Services\FeeCollectionService;
use App\Services\FeeRecipientResolver;
use App\Services\FinancialDocuments\LedgerSnapshotFactory;
use App\Support\EffectiveStudentContext;
use Carbon\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class FamilyFeeService
{
    public function __construct(
        private FeeCollectionService $feeCollectionService,
        private StudentFeePeriodBalanceProjector $periodBalanceProjector,
        private LedgerSnapshotFactory $ledgerSnapshotFactory,
        private FeeRecipientResolver $recipientResolver,
    ) {
    }

    /**
     * Normalize mobile number to last 10 digits for reliable sibling matching.
     */
    public static function normalizeMobile(?string $mobile): string
    {
        $digits = preg_replace('/\D/', '', (string) $mobile);
        if (strlen($digits) >= 10) {
            return substr($digits, -10);
        }

        return $digits;
    }

    /**
     * Resolve all sibling User models for a given anchor student within an institution.
     * Matches via guardian_students pivot AND via matching father_mobile on student_profiles.
     *
     * @return array{parent: array<string, mixed>, students: Collection<int, User>}
     */
    public function getFamilyGroupForStudent(User $anchorStudent, int $institutionId): array
    {
        $anchorStudent->loadMissing(['studentProfile.session', 'studentProfile.stream', 'guardians']);

        $studentIds = collect([$anchorStudent->id]);
        $parentName = $anchorStudent->studentProfile?->father_name ?: null;
        $parentMobile = $anchorStudent->studentProfile?->father_mobile ?: null;
        $parentEmail = null;

        // 1. Guardian pivot records in this institution
        $guardians = Guardian::query()
            ->where('institution_id', $institutionId)
            ->whereHas('students', fn ($q) => $q->where('users.id', $anchorStudent->id))
            ->with(['students' => fn ($q) => $q->where('status', 1)])
            ->get();

        $mobilesToMatch = collect();
        if (strlen(self::normalizeMobile($parentMobile)) >= 10) {
            $mobilesToMatch->push(self::normalizeMobile($parentMobile));
        }

        foreach ($guardians as $guardian) {
            if (!$parentName && $guardian->name) {
                $parentName = $guardian->name;
            }
            if (!$parentMobile && $guardian->mobile) {
                $parentMobile = $guardian->mobile;
            }
            if (!$parentEmail && $guardian->email) {
                $parentEmail = $guardian->email;
            }
            if ($guardian->mobile && strlen(self::normalizeMobile($guardian->mobile)) >= 10) {
                $mobilesToMatch->push(self::normalizeMobile($guardian->mobile));
            }
            foreach ($guardian->students as $st) {
                $studentIds->push($st->id);
            }
        }

        // 2. Same normalized father_mobile in the same institution
        $mobilesToMatch = $mobilesToMatch->filter()->unique()->values();
        if ($mobilesToMatch->isNotEmpty()) {
            $matchedUserIds = StudentProfile::withoutGlobalScopes()
                ->where('institution_id', $institutionId)
                ->whereNotNull('father_mobile')
                ->where('father_mobile', '!=', '')
                ->where(function ($q) use ($mobilesToMatch) {
                    foreach ($mobilesToMatch as $last10) {
                        $q->orWhere('father_mobile', 'like', "%{$last10}");
                    }
                })
                ->whereHas('user', fn ($uq) => $uq->where('status', 1))
                ->pluck('user_id');

            $studentIds = $studentIds->merge($matchedUserIds);
        }

        $uniqueIds = $studentIds->filter()->unique()->values();

        $students = User::with(['studentProfile.session', 'studentProfile.stream'])
            ->whereIn('id', $uniqueIds)
            ->where('status', 1)
            ->orderBy('name')
            ->get();

        if (!$parentEmail) {
            $parentEmail = $anchorStudent->getNotificationEmail();
        }

        return [
            'parent' => [
                'name' => $parentName ?: 'Parent / Guardian',
                'mobile' => $parentMobile ?: ($anchorStudent->mobile ?: null),
                'email' => $parentEmail,
            ],
            'students' => $students,
        ];
    }

    /**
     * Resolve all family students accessible to a logged-in Parent / Student portal user.
     *
     * @return array{parent: array<string, mixed>, students: Collection<int, User>}
     */
    public function getFamilyGroupForPortalUser(User $portalUser, int $institutionId): array
    {
        $studentIds = collect();
        $parentName = null;
        $parentMobile = null;
        $parentEmail = $portalUser->email;

        // 1. Direct verified guardian records owned by this user
        $guardianRecords = $portalUser->guardianRecords()
            ->where('institution_id', $institutionId)
            ->with(['students' => fn ($q) => $q->where('status', 1)->whereHas('studentProfile')])
            ->get();

        $mobilesToMatch = collect();

        foreach ($guardianRecords as $guardian) {
            if (!$parentName && $guardian->name) {
                $parentName = $guardian->name;
            }
            if (!$parentMobile && $guardian->mobile) {
                $parentMobile = $guardian->mobile;
            }
            if ($guardian->mobile && strlen(self::normalizeMobile($guardian->mobile)) >= 10) {
                $mobilesToMatch->push(self::normalizeMobile($guardian->mobile));
            }
            foreach ($guardian->students as $st) {
                $studentIds->push($st->id);
            }
        }

        // 2. Fallback / expansion via active effective student context
        $effectiveStudent = EffectiveStudentContext::getEffectiveUser($portalUser);
        if ($effectiveStudent && $effectiveStudent->studentProfile) {
            $studentIds->push($effectiveStudent->id);
            $effectiveStudent->loadMissing('studentProfile');
            $fatherMobile = $effectiveStudent->studentProfile?->father_mobile;
            if (!$parentName) {
                $parentName = $effectiveStudent->studentProfile?->father_name ?: $portalUser->name;
            }
            if (!$parentMobile && $fatherMobile) {
                $parentMobile = $fatherMobile;
            }
            $norm = self::normalizeMobile($fatherMobile);
            if (strlen($norm) >= 10) {
                $mobilesToMatch->push($norm);
            }
        }

        // 3. Also pull verified-guardian siblings and same father_mobile siblings in this institution
        $mobilesToMatch = $mobilesToMatch->filter()->unique()->values();
        if ($mobilesToMatch->isNotEmpty()) {
            $matchedUserIds = StudentProfile::withoutGlobalScopes()
                ->where('institution_id', $institutionId)
                ->whereNotNull('father_mobile')
                ->where('father_mobile', '!=', '')
                ->where(function ($q) use ($mobilesToMatch) {
                    foreach ($mobilesToMatch as $last10) {
                        $q->orWhere('father_mobile', 'like', "%{$last10}");
                    }
                })
                ->whereHas('user', fn ($uq) => $uq->where('status', 1))
                ->pluck('user_id');

            $studentIds = $studentIds->merge($matchedUserIds);
        }

        $uniqueIds = $studentIds->filter()->unique()->values();
        $students = $uniqueIds->isEmpty()
            ? collect()
            : User::with(['studentProfile.session', 'studentProfile.stream'])
                ->whereIn('id', $uniqueIds)
                ->where('status', 1)
                ->orderBy('name')
                ->get();

        return [
            'parent' => [
                'name' => $parentName ?: $portalUser->name,
                'mobile' => $parentMobile ?: $portalUser->mobile,
                'email' => $parentEmail,
            ],
            'students' => $students,
        ];
    }

    /**
     * Search students and cluster them into Family Groups by guardian / normalized father_mobile.
     *
     * @return list<array<string, mixed>>
     */
    public function searchFamilies(string $search, int $institutionId): array
    {
        $term = trim($search);
        if ($term === '') {
            return [];
        }

        $lower = '%' . strtolower($term) . '%';
        $digits = preg_replace('/\D/', '', $term);
        $last10 = strlen($digits) >= 10 ? substr($digits, -10) : $digits;

        $matchedStudents = User::with(['studentProfile.session', 'studentProfile.stream', 'guardians'])
            ->where('status', 1)
            ->whereHas('studentProfile', function ($sp) use ($institutionId) {
                $sp->where('student_profiles.institution_id', $institutionId);
            })
            ->where(function ($q) use ($lower, $term, $last10) {
                $q->whereRaw('LOWER(users.name) LIKE ?', [$lower])
                    ->orWhere('users.mobile', 'like', "%{$term}%")
                    ->orWhere('users.student_id', 'like', "%{$term}%")
                    ->orWhereHas('studentProfile', function ($sp) use ($lower, $term, $last10) {
                        $sp->whereRaw('LOWER(COALESCE(reg_no, "")) LIKE ?', [$lower])
                            ->orWhereRaw('LOWER(COALESCE(roll_no, "")) LIKE ?', [$lower])
                            ->orWhereRaw('LOWER(COALESCE(student_id, "")) LIKE ?', [$lower])
                            ->orWhereRaw('LOWER(COALESCE(father_name, "")) LIKE ?', [$lower])
                            ->orWhere('father_mobile', 'like', "%{$term}%");
                        if (strlen($last10) >= 6) {
                            $sp->orWhere('father_mobile', 'like', "%{$last10}%");
                        }
                    })
                    ->orWhereHas('guardians', function ($gq) use ($lower, $term, $last10) {
                        $gq->whereRaw('LOWER(COALESCE(name, "")) LIKE ?', [$lower])
                            ->orWhereRaw('LOWER(COALESCE(email, "")) LIKE ?', [$lower])
                            ->orWhere('mobile', 'like', "%{$term}%");
                        if (strlen($last10) >= 6) {
                            $gq->orWhere('mobile', 'like', "%{$last10}%");
                        }
                    });
            })
            ->limit(25)
            ->get();

        $families = [];
        $seenUserIds = [];

        foreach ($matchedStudents as $student) {
            if (isset($seenUserIds[$student->id])) {
                continue;
            }

            $group = $this->getFamilyGroupForStudent($student, $institutionId);
            $members = $group['students'];

            $childrenSummary = [];
            $familyTotalPending = 0.0;

            foreach ($members as $member) {
                $seenUserIds[$member->id] = true;
                $matrixResult = $this->feeCollectionService->getStudentLedgerMatrix($member, $institutionId);
                $pending = isset($matrixResult['error']) ? 0.0 : (float) ($matrixResult['total_pending'] ?? 0);
                $familyTotalPending += $pending;

                $classInfo = $matrixResult['class'] ?? null;
                $className = $classInfo?->name ?? $member->studentProfile?->stream?->name ?? '—';
                $section = $classInfo?->section ? " ({$classInfo->section})" : '';

                $childrenSummary[] = [
                    'id' => $member->id,
                    'name' => $member->name,
                    'student_id' => $member->studentProfile?->student_id ?? $member->student_id,
                    'reg_no' => $member->studentProfile?->reg_no ?? $member->reg_no,
                    'roll_no' => $member->studentProfile?->roll_no,
                    'class_name' => $className . $section,
                    'total_pending' => round($pending, 2),
                ];
            }

            $anchorId = $members->first()?->id ?? $student->id;

            $families[] = [
                'anchor_student_id' => $anchorId,
                'parent' => $group['parent'],
                'children_count' => count($childrenSummary),
                'total_pending' => round($familyTotalPending, 2),
                'children' => $childrenSummary,
            ];
        }

        return $families;
    }

    /**
     * Build the combined ledger payload for a family (all children, pending months, and family receipts).
     *
     * @param  Collection<int, User>  $students
     * @return array<string, mixed>
     */
    public function buildFamilyLedger(Collection $students, int $institutionId, ?int $sessionId = null, array $parentInfo = []): array
    {
        $childrenData = [];
        $familyTotalPending = 0.0;
        $familyTotalOverdue = 0.0;
        $familyTotalPaid = 0.0;
        $today = Carbon::today();
        $familyPaymentsMap = [];

        foreach ($students as $student) {
            $student->loadMissing(['studentProfile.session', 'studentProfile.stream']);
            $effectiveStudent = $this->feeCollectionService->resolveEffectiveStudentUserForSession($student, $institutionId, $sessionId);

            $projectedRows = $this->feeCollectionService->getProjectedPeriodBalances(
                $effectiveStudent,
                $institutionId,
                $sessionId,
            );
            $result = $this->feeCollectionService->getStudentLedgerMatrix($effectiveStudent, $institutionId, $sessionId);

            $matrix = isset($result['error'])
                ? []
                : $this->feeCollectionService->mergeLedgerMatrixWithProjected($result['matrix'] ?? [], $projectedRows);

            $totalPending = isset($result['error']) ? 0.0 : round((float) ($result['total_pending'] ?? 0), 2);
            $frequency = $result['frequency'] ?? 'monthly';
            $settings = $result['institutionSettings'] ?? $this->feeCollectionService->getSettings($institutionId);

            // Extract uncollected rows (status !== 'paid' && !payment_id && balance > 0)
            $uncollectedRows = [];
            $childOverdue = 0.0;
            $childPaidTotal = 0.0;
            $paidMonths = [];

            foreach ($matrix as $row) {
                $paidAmt = (float) ($row['paid_amount'] ?? 0);
                if ($paidAmt > 0) {
                    $childPaidTotal += $paidAmt;
                }
                if (!empty($row['payment_id'])) {
                    $paidMonths[] = [
                        'month_key' => $row['month_key'],
                        'month_name' => $row['month_name'],
                        'paid_amount' => round($paidAmt, 2),
                        'payment_id' => $row['payment_id'],
                        'receipt_no' => $row['receipt_no'],
                        'payment_mode' => $row['payment_mode'],
                        'payment_date' => $row['payment_date'],
                    ];
                }
                if (($row['month_key'] ?? '') === 'arrears') {
                    continue;
                }
                $hasPayment = !empty($row['payment_id']) || $paidAmt > 0 || ($row['status'] ?? '') === 'paid';
                if (!$hasPayment && (float) ($row['balance'] ?? 0) > 0.009) {
                    $uncollectedRows[] = $row;
                }
            }

            // Compute exact collectable amount per uncollected row without double-counting previous_dues.
            $pendingMonths = [];
            $runningRemainingPending = $totalPending;
            foreach ($uncollectedRows as $idx => $row) {
                $monthKey = $row['month_key'];
                $dueDateStr = $row['due_date'] ?? null;
                $isOverdue = $dueDateStr ? Carbon::parse($dueDateStr)->lt($today) : false;

                $ownFee = max(0.0, round(
                    (float) ($row['total_payable'] ?? 0) - (float) ($row['previous_dues'] ?? 0) - (float) ($row['paid_amount'] ?? 0),
                    2
                ));

                // Earliest uncollected row carries any prior opening arrears/credits (`previous_dues`)
                $collectableBase = $idx === 0
                    ? max(0.0, round((float) ($row['balance'] ?? $ownFee), 2))
                    : $ownFee;

                if ($runningRemainingPending > 0.009) {
                    $collectableBase = min($collectableBase, $runningRemainingPending);
                    $runningRemainingPending = max(0.0, round($runningRemainingPending - $collectableBase, 2));
                }

                $lateFee = 0.0;
                if ($collectableBase > 0) {
                    $lateFee = (float) ($row['late_fee'] ?? 0);
                    if ($lateFee <= 0 && $settings) {
                        $lateFee = $this->feeCollectionService->calculateLateFeeForPeriod(
                            $institutionId,
                            $monthKey,
                            $collectableBase,
                            $settings,
                            $frequency
                        );
                    }
                }

                if ($isOverdue) {
                    $childOverdue += $collectableBase + $lateFee;
                }

                $pendingMonths[] = [
                    'month_key' => $monthKey,
                    'month_name' => $row['month_name'],
                    'due_date' => $dueDateStr,
                    'is_overdue' => $isOverdue,
                    'previous_dues' => $idx === 0 ? round((float) ($row['previous_dues'] ?? 0), 2) : 0.0,
                    'own_fee' => round($ownFee, 2),
                    'amount' => round($collectableBase, 2),
                    'late_fee' => round($lateFee, 2),
                    'total_with_late_fee' => round($collectableBase + $lateFee, 2),
                    'expected_particulars' => $row['expected_particulars'] ?? [],
                    'transport_fee' => (float) ($row['transport_fee'] ?? 0),
                    'hostel_fee' => (float) ($row['hostel_fee'] ?? 0),
                    'other_fees' => (float) ($row['other_fees'] ?? 0),
                    'discount' => (float) ($row['discount'] ?? 0),
                ];
            }

            // Collect recent payments for family receipt detection
            $recentPayments = FeePayment::where('institution_id', $institutionId)
                ->where('user_id', $student->id)
                ->whereIn('payment_status', ['paid', 'success'])
                ->orderByDesc('payment_date')
                ->orderByDesc('id')
                ->limit(25)
                ->get();

            foreach ($recentPayments as $fp) {
                if ($fp->payment_mode === 'concession') {
                    continue;
                }
                $snap = is_array($fp->ledger_snapshot) ? $fp->ledger_snapshot : (json_decode($fp->ledger_snapshot ?? '', true) ?: []);
                $famBatchId = $snap['family_batch_id'] ?? null;
                if ($famBatchId) {
                    if (!isset($familyPaymentsMap[$famBatchId])) {
                        $familyPaymentsMap[$famBatchId] = [
                            'family_batch_id' => $famBatchId,
                            'receipt_no' => $snap['family_receipt_no'] ?? $fp->receipt_no,
                            'anchor_payment_id' => $fp->id,
                            'payment_date' => $fp->payment_date?->format('d M Y, h:i A') ?? $fp->created_at?->format('d M Y'),
                            'payment_mode' => $fp->payment_mode,
                            'total_amount' => 0.0,
                            'children_names' => [],
                            'months' => [],
                            'sort_ts' => $fp->payment_date?->timestamp ?? $fp->id,
                        ];
                    }
                    $familyPaymentsMap[$famBatchId]['total_amount'] += (float) ($fp->total_amount ?? $fp->amount);
                    if (!in_array($student->name, $familyPaymentsMap[$famBatchId]['children_names'], true)) {
                        $familyPaymentsMap[$famBatchId]['children_names'][] = $student->name;
                    }
                    if ($fp->for_month) {
                        $familyPaymentsMap[$famBatchId]['months'][] = $fp->for_month;
                    }
                }
            }

            $classObj = $result['class'] ?? null;
            if (!$classObj) {
                $enr = LmsClassEnrollment::where('user_id', $student->id)
                    ->where('role', 'student')
                    ->where('status', 'active')
                    ->with('lmsClass')
                    ->latest('id')
                    ->first();
                $classObj = $enr?->lmsClass;
            }

            $familyTotalPending += $totalPending;
            $familyTotalOverdue += $childOverdue;
            $familyTotalPaid += $childPaidTotal;

            $childrenData[] = [
                'id' => $student->id,
                'name' => $student->name,
                'student_id' => $student->studentProfile?->student_id ?? $student->student_id,
                'reg_no' => $student->studentProfile?->reg_no ?? $student->reg_no,
                'roll_no' => $student->studentProfile?->roll_no,
                'photo_url' => $student->photo_url ?? $student->avatar_url,
                'father_name' => $student->studentProfile?->father_name,
                'mother_name' => $student->studentProfile?->mother_name,
                'class_name' => $classObj?->name ?? $student->studentProfile?->stream?->name ?? '—',
                'section' => $classObj?->section ?? null,
                'session_name' => $student->studentProfile?->session?->name ?? null,
                'total_pending' => round($totalPending, 2),
                'total_overdue' => round($childOverdue, 2),
                'total_paid' => round($childPaidTotal, 2),
                'dues_breakdown' => $result['dues_breakdown'] ?? null,
                'pending_months' => $pendingMonths,
                'paid_months' => $paidMonths,
            ];
        }

        usort($familyPaymentsMap, fn ($a, $b) => ($b['sort_ts'] ?? 0) <=> ($a['sort_ts'] ?? 0));

        return [
            'parent' => $parentInfo,
            'summary' => [
                'children_count' => count($childrenData),
                'total_pending' => round($familyTotalPending, 2),
                'total_overdue' => round($familyTotalOverdue, 2),
                'total_paid' => round($familyTotalPaid, 2),
            ],
            'children' => $childrenData,
            'family_receipts' => array_values($familyPaymentsMap),
        ];
    }

    /**
     * Collect fees across one or more siblings & periods in a single atomic transaction.
     *
     * @param  array<int, array{user_id: int, months: array<int, string>}>  $items
     * @param  array<string, mixed>  $paymentMeta
     * @return array{
     *     family_batch_id: string,
     *     family_receipt_no: string,
     *     anchor_payment: FeePayment,
     *     payments: array<int, FeePayment>,
     *     total_collected: float,
     *     children_count: int,
     *     months_count: int
     * }
     */
    public function collectFamilyPayments(
        User $collector,
        array $items,
        array $paymentMeta,
        int $institutionId,
        ?int $sessionId = null
    ): array {
        $familyBatchId = 'FAM-BATCH-' . strtoupper(uniqid());
        $familyReceiptNo = trim((string) ($paymentMeta['receipt_no'] ?? '')) ?: ('RCP-FAM-' . strtoupper(uniqid()));

        $paymentDate = !empty($paymentMeta['payment_date'])
            ? Carbon::parse($paymentMeta['payment_date'])->setTimezone(config('app.timezone', 'Asia/Kolkata'))->setTimeFrom(now())
            : now();

        $paymentMode = (string) ($paymentMeta['payment_mode'] ?? 'cash');
        $discountTotal = max(0.0, (float) ($paymentMeta['discount_amount'] ?? 0));
        $discountReason = trim((string) ($paymentMeta['discount_reason'] ?? ''));
        $remarksInput = trim((string) ($paymentMeta['remarks'] ?? ''));
        $includeLateFee = (bool) ($paymentMeta['include_late_fee'] ?? true);

        // 1. Pre-compute authoritative amounts from each student's ledger
        $plannedEntries = [];
        $grandGrossTotal = 0.0;
        $studentsById = [];
        $childrenNames = [];

        foreach ($items as $item) {
            $studentUserId = (int) $item['user_id'];
            $requestedMonths = collect($item['months'] ?? [])->filter()->unique()->values()->all();
            if (empty($requestedMonths)) {
                continue;
            }

            $student = User::with(['studentProfile.session', 'studentProfile.stream'])->findOrFail($studentUserId);
            $studentsById[$studentUserId] = $student;
            $childrenNames[$studentUserId] = $student->name;

            $effectiveStudent = $this->feeCollectionService->resolveEffectiveStudentUserForSession($student, $institutionId, $sessionId);
            $projectedRows = $this->feeCollectionService->getProjectedPeriodBalances($effectiveStudent, $institutionId, $sessionId);
            $matrixResult = $this->feeCollectionService->getStudentLedgerMatrix($effectiveStudent, $institutionId, $sessionId);

            if (isset($matrixResult['error'])) {
                throw new \RuntimeException("Unable to load fee ledger for {$student->name}: {$matrixResult['error']}");
            }

            $matrix = $this->feeCollectionService->mergeLedgerMatrixWithProjected($matrixResult['matrix'] ?? [], $projectedRows);
            $frequency = $matrixResult['frequency'] ?? 'monthly';
            $settings = $matrixResult['institutionSettings'] ?? $this->feeCollectionService->getSettings($institutionId);
            $totalPending = (float) ($matrixResult['total_pending'] ?? 0);

            $uncollectedRows = [];
            foreach ($matrix as $r) {
                if (($r['month_key'] ?? '') === 'arrears') {
                    continue;
                }
                $hasPayment = !empty($r['payment_id']) || (float) ($r['paid_amount'] ?? 0) > 0 || ($r['status'] ?? '') === 'paid';
                if (!$hasPayment && (float) ($r['balance'] ?? 0) > 0.009) {
                    $uncollectedRows[] = $r;
                }
            }

            $rowAllocMap = [];
            $remainingCap = $totalPending;
            foreach ($uncollectedRows as $idx => $r) {
                $ownFee = max(0.0, round(
                    (float) ($r['total_payable'] ?? 0) - (float) ($r['previous_dues'] ?? 0) - (float) ($r['paid_amount'] ?? 0),
                    2
                ));
                $base = $idx === 0 ? max(0.0, round((float) ($r['balance'] ?? $ownFee), 2)) : $ownFee;
                if ($remainingCap > 0.009) {
                    $base = min($base, $remainingCap);
                    $remainingCap = max(0.0, round($remainingCap - $base, 2));
                }

                $lateFee = 0.0;
                if ($includeLateFee && $base > 0) {
                    $lateFee = (float) ($r['late_fee'] ?? 0);
                    if ($lateFee <= 0 && $settings) {
                        $lateFee = $this->feeCollectionService->calculateLateFeeForPeriod($institutionId, $r['month_key'], $base, $settings, $frequency);
                    }
                }

                $rowAllocMap[$r['month_key']] = [
                    'row' => $r,
                    'base' => round($base, 2),
                    'late_fee' => round($lateFee, 2),
                ];
            }

            foreach ($requestedMonths as $mk) {
                if (!isset($rowAllocMap[$mk])) {
                    throw new \RuntimeException("Period {$mk} for {$student->name} is already paid or has no pending balance.");
                }
                $alloc = $rowAllocMap[$mk];
                if ($alloc['base'] <= 0 && $alloc['late_fee'] <= 0) {
                    continue;
                }
                $plannedEntries[] = [
                    'student' => $student,
                    'month_key' => $mk,
                    'row' => $alloc['row'],
                    'base' => $alloc['base'],
                    'late_fee' => $alloc['late_fee'],
                ];
                $grandGrossTotal += ($alloc['base'] + $alloc['late_fee']);
            }
        }

        if (empty($plannedEntries)) {
            throw new \RuntimeException('No valid pending fee periods selected for family collection.');
        }

        $grandGrossTotal = round($grandGrossTotal, 2);
        $discountTotal = min($discountTotal, $grandGrossTotal);
        $netPayableTotal = max(0.0, round($grandGrossTotal - $discountTotal, 2));

        $cashTotalInput = (float) ($paymentMeta['cash_amount'] ?? ($paymentMode === 'cash' ? $netPayableTotal : 0));
        $onlineTotalInput = (float) ($paymentMeta['online_amount'] ?? ($paymentMode === 'online' ? $netPayableTotal : 0));

        // 2. Persist all child FeePayments inside a single atomic DB transaction
        $createdPayments = DB::transaction(function () use (
            $plannedEntries,
            $grandGrossTotal,
            $discountTotal,
            $discountReason,
            $netPayableTotal,
            $paymentMode,
            $cashTotalInput,
            $onlineTotalInput,
            $paymentMeta,
            $paymentDate,
            $remarksInput,
            $collector,
            $institutionId,
            $familyBatchId,
            $familyReceiptNo,
            $childrenNames,
            $studentsById
        ) {
            $payments = [];
            $entryCount = count($plannedEntries);
            $childrenCount = count($childrenNames);
            $familyLabel = implode(', ', array_values($childrenNames));

            $allocatedDiscount = 0.0;
            $allocatedCash = 0.0;
            $allocatedOnline = 0.0;

            foreach ($plannedEntries as $idx => $entry) {
                $isLast = ($idx === $entryCount - 1);
                $student = $entry['student'];
                $mk = $entry['month_key'];
                $row = $entry['row'];
                $base = (float) $entry['base'];
                $lateFee = (float) $entry['late_fee'];
                $rowGross = $base + $lateFee;
                $ratio = $grandGrossTotal > 0 ? ($rowGross / $grandGrossTotal) : 0;

                // Proportional discount (last entry absorbs rounding remainder)
                $entryDiscount = 0.0;
                if ($discountTotal > 0) {
                    $entryDiscount = $isLast
                        ? max(0.0, round($discountTotal - $allocatedDiscount, 2))
                        : round($discountTotal * $ratio, 2);
                    $entryDiscount = min($entryDiscount, $base);
                    $allocatedDiscount += $entryDiscount;
                }

                $netBase = max(0.0, round($base - $entryDiscount, 2));
                $netTotal = round($netBase + $lateFee, 2);
                $netRatio = $netPayableTotal > 0 ? ($netTotal / $netPayableTotal) : 0;

                $entryCash = null;
                $entryOnline = null;
                if ($netTotal > 0) {
                    if ($paymentMode === 'cash') {
                        $entryCash = $netTotal;
                        $entryOnline = 0.0;
                    } elseif ($paymentMode === 'online') {
                        $entryCash = 0.0;
                        $entryOnline = $netTotal;
                    } elseif ($paymentMode === 'split') {
                        $entryCash = $isLast ? max(0.0, round($cashTotalInput - $allocatedCash, 2)) : round($cashTotalInput * $netRatio, 2);
                        $entryOnline = $isLast ? max(0.0, round($onlineTotalInput - $allocatedOnline, 2)) : round($onlineTotalInput * $netRatio, 2);
                        $allocatedCash += $entryCash;
                        $allocatedOnline += $entryOnline;
                    }
                }

                $snap = $this->ledgerSnapshotFactory->fromMatrixRow($row, $netTotal, $entryDiscount);
                $snap['family_batch_id'] = $familyBatchId;
                $snap['family_receipt_no'] = $familyReceiptNo;
                $snap['family_children_count'] = $childrenCount;
                $snap['family_grand_total'] = $netPayableTotal;
                $snap['family_children_names'] = array_values($childrenNames);

                $seqSuffix = $entryCount > 1 ? '-' . ($idx + 1) : '';
                $familyTag = "[Family Batch {$familyReceiptNo} | {$childrenCount} Child(ren): {$familyLabel}]";

                if ($entryDiscount > 0) {
                    $discRemarks = trim($discountReason ?: 'Family Fee Concession');
                    if ($remarksInput !== '') {
                        $discRemarks .= ' | Note: ' . $remarksInput;
                    }
                    $discRemarks .= ' ' . $familyTag;

                    $payments[] = FeePayment::create([
                        'institution_id' => $institutionId,
                        'payment_id' => 'PAY-FAM-DISC-' . strtoupper(uniqid()),
                        'user_id' => $student->id,
                        'fee_head_id' => null,
                        'for_month' => $mk,
                        'amount' => $entryDiscount,
                        'late_fee_applied' => 0,
                        'total_amount' => $entryDiscount,
                        'payment_mode' => 'concession',
                        'payment_status' => 'paid',
                        'payment_date' => $paymentDate,
                        'collected_by' => $collector->id,
                        'receipt_no' => $familyReceiptNo . '-D' . ($idx + 1),
                        'remarks' => $discRemarks,
                        'payable_entity_type' => 'family_bulk_collection',
                        'ledger_snapshot' => $snap,
                    ]);
                }

                if ($netTotal > 0 || $entryDiscount <= 0) {
                    $actualRemarks = $remarksInput;
                    if ($entryDiscount > 0 && $discountReason !== '') {
                        $actualRemarks = trim(($actualRemarks ? $actualRemarks . ' | ' : '') . "Discount Reason: {$discountReason}");
                    }
                    $actualRemarks = trim(($actualRemarks ? $actualRemarks . ' ' : '') . $familyTag);

                    $payments[] = FeePayment::create([
                        'institution_id' => $institutionId,
                        'payment_id' => 'PAY-FAM-' . strtoupper(uniqid()),
                        'user_id' => $student->id,
                        'fee_head_id' => null,
                        'for_month' => $mk,
                        'amount' => $netBase,
                        'late_fee_applied' => $lateFee,
                        'total_amount' => $netTotal,
                        'payment_mode' => ($netTotal <= 0 && $entryDiscount > 0) ? 'concession' : $paymentMode,
                        'payment_status' => 'paid',
                        'payment_date' => $paymentDate,
                        'collected_by' => $collector->id,
                        'receipt_no' => $familyReceiptNo . $seqSuffix,
                        'remarks' => $actualRemarks,
                        'cash_amount' => $entryCash,
                        'online_amount' => $entryOnline,
                        'online_transaction_id' => $paymentMeta['online_transaction_id'] ?? null,
                        'cheque_number' => $paymentMeta['cheque_number'] ?? null,
                        'bank_name' => $paymentMeta['bank_name'] ?? null,
                        'payable_entity_type' => 'family_bulk_collection',
                        'ledger_snapshot' => $snap,
                    ]);
                }
            }

            FeeCollectionService::clearCache();
            foreach ($studentsById as $st) {
                $this->periodBalanceProjector->projectAll($st, $institutionId);
            }

            return $payments;
        });

        $regularPayments = array_values(array_filter($createdPayments, fn (FeePayment $p) => $p->payment_mode !== 'concession'));
        $anchorPayment = $regularPayments[0] ?? $createdPayments[0];

        // 3. Send 1 consolidated family receipt notification
        $sendReceipt = $institutionId && ($this->feeCollectionService->getSettings($institutionId)['receipt_send_email'] ?? true);
        if ($sendReceipt && $anchorPayment) {
            try {
                $notifiables = collect();
                foreach ($studentsById as $st) {
                    $notifiables = $notifiables->merge($this->recipientResolver->recipientsForStudent($st));
                }
                $uniqueNotifiables = $notifiables->unique(fn ($n) => method_exists($n, 'getKey') ? get_class($n) . ':' . $n->getKey() : spl_object_hash($n));
                $paymentIds = collect($createdPayments)->pluck('id')->filter()->map(fn ($id) => (int) $id)->values()->all();
                foreach ($uniqueNotifiables as $notifiable) {
                    $notifiable->notify(new FamilyFeePaymentReceiptNotification((int) $anchorPayment->id, $paymentIds));
                }
            } catch (\Throwable $e) {
                Log::warning('collectFamilyPayments: notification failed', [
                    'family_batch_id' => $familyBatchId,
                    'error' => $e->getMessage(),
                ]);
            }
        }

        return [
            'family_batch_id' => $familyBatchId,
            'family_receipt_no' => $familyReceiptNo,
            'anchor_payment' => $anchorPayment,
            'payments' => $createdPayments,
            'total_collected' => $netPayableTotal,
            'children_count' => count($studentsById),
            'months_count' => count($plannedEntries),
        ];
    }

    /**
     * Fetch all active payments belonging to the same family_batch_id as the anchor payment.
     *
     * @return Collection<int, FeePayment>
     */
    public function getBatchPayments(FeePayment $anchorPayment): Collection
    {
        $snap = is_array($anchorPayment->ledger_snapshot)
            ? $anchorPayment->ledger_snapshot
            : (json_decode($anchorPayment->ledger_snapshot ?? '', true) ?: []);

        $familyBatchId = $snap['family_batch_id'] ?? null;
        if (!$familyBatchId) {
            return collect([$anchorPayment]);
        }

        $batch = FeePayment::with(['user.studentProfile.stream', 'user.studentProfile.session'])
            ->where('institution_id', $anchorPayment->institution_id)
            ->whereIn('payment_status', ['paid', 'success'])
            ->where('ledger_snapshot->family_batch_id', $familyBatchId)
            ->orderBy('user_id')
            ->orderBy('for_month')
            ->get();

        return $batch->isNotEmpty() ? $batch : collect([$anchorPayment]);
    }
}
