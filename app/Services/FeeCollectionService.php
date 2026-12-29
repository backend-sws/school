<?php

namespace App\Services;

use App\Enums\FeeCategory;
use App\Models\AdmissionApplication;
use App\Models\FeePayment;
use App\Models\FeeStructureRule;
use App\Models\LmsClass;
use App\Models\LmsClassEnrollment;
use App\Models\Session;
use App\Models\Setting;
use App\Models\StudentFeePeriodBalance;
use App\Models\StudentProfile;
use App\Models\StudentTransition;
use App\Models\User;
use App\Services\AcademicCalendarService;
use Carbon\Carbon;

/**
 * FeeCollectionService — Ledger Orchestrator
 *
 * Orchestrates the student ledger by combining:
 *   - FeeCalculationEngine (for fee amounts)
 *   - Settings (for frequency, due dates, late fees)
 *   - FeePayment records (for paid amounts)
 *
 * All actual fee math is delegated to FeeCalculationEngine.
 */
class FeeCollectionService
{
    public const SETTING_GROUP = 'fee_collection';

    private FeeCalculationEngine $engine;

    public function __construct(FeeCalculationEngine $engine)
    {
        $this->engine = $engine;
    }

    /**
     * Get fee collection settings for an institution.
     */
    protected static array $settingsCache = [];

    protected static ?array $bulkAdmissionApps = null;
    protected static ?array $bulkPayments = null;
    protected static ?array $bulkTransportAssignments = null;
    protected static ?array $bulkHostelAllocations = null;
    protected static ?array $bulkAdHocCharges = null;
    protected static bool $isCalculatingPreviousSessionDues = false;

    public function getSettings(int $institutionId): array
    {
        if (isset(self::$settingsCache[$institutionId])) {
            return self::$settingsCache[$institutionId];
        }

        $rows = Setting::withoutGlobalScope('institution_scope')
            ->where('institution_id', $institutionId)
            ->where('setting_group', self::SETTING_GROUP)
            ->pluck('setting_value', 'setting_key');

        $defaults = config('fee_collection', []);
        $settings = [
            'fee_collection_frequency' => $rows->get('fee_collection_frequency', $defaults['frequency'] ?? 'monthly'),
            'fee_due_day_of_month' => (int) ($rows->get('fee_due_day_of_month') ?? $defaults['due_day_of_month'] ?? 5),
            'reminder_days_before_due' => (int) ($rows->get('reminder_days_before_due') ?? $defaults['reminder_days_before_due'] ?? 3),
            'overdue_reminder_after_days' => (int) ($rows->get('overdue_reminder_after_days') ?? $defaults['overdue_reminder_after_days'] ?? 7),
            'overdue_payment_grace_days' => (int) ($rows->get('overdue_payment_grace_days') ?? $defaults['overdue_payment_grace_days'] ?? 3),
            'late_fee_enabled' => filter_var($rows->get('late_fee_enabled', $defaults['late_fee']['enabled'] ?? false), FILTER_VALIDATE_BOOLEAN),
            'late_fee_after_days' => (int) ($rows->get('late_fee_after_days') ?? $defaults['late_fee']['after_days'] ?? 10),
            'late_fee_type' => $rows->get('late_fee_type', $defaults['late_fee']['type'] ?? 'fixed'),
            'late_fee_value' => (float) ($rows->get('late_fee_value') ?? $defaults['late_fee']['value'] ?? 0),
            'reminder_send_email' => filter_var($rows->get('reminder_send_email', $defaults['notifications']['send_email_reminder'] ?? true), FILTER_VALIDATE_BOOLEAN),
            'receipt_send_email' => filter_var($rows->get('receipt_send_email', $defaults['notifications']['send_email_receipt'] ?? true), FILTER_VALIDATE_BOOLEAN),
            'charge_fees_from_admission_month' => filter_var($rows->get('charge_fees_from_admission_month', $defaults['charge_fees_from_admission_month'] ?? false), FILTER_VALIDATE_BOOLEAN),
        ];

        self::$settingsCache[$institutionId] = $settings;
        return $settings;
    }

    public static function clearCache(): void
    {
        self::$settingsCache = [];
        self::$bulkAdmissionApps = null;
        self::$bulkPayments = null;
        self::$bulkTransportAssignments = null;
        self::$bulkHostelAllocations = null;
        self::$bulkAdHocCharges = null;
    }

    /**
     * Get due date for a period key.
     */
    public function getDueDateForPeriod(int $institutionId, string $periodKey, ?string $frequency = null): Carbon
    {
        $settings = $this->getSettings($institutionId);
        $day = $settings['fee_due_day_of_month'];
        $effectiveFrequency = $frequency ?? $settings['fee_collection_frequency'];

        if ($effectiveFrequency === 'quarterly') {
            $month = (int) substr($periodKey, 5, 2);
            $year = (int) substr($periodKey, 0, 4);
            return Carbon::createFromDate($year, $month, min($day, 28))->startOfDay();
        }

        $date = Carbon::createFromFormat('Y-m', $periodKey);
        return Carbon::createFromDate($date->year, $date->month, min($day, $date->copy()->endOfMonth()->day))->startOfDay();
    }

    /**
     * Compute the full fee matrix for a student, incorporating multi-scope inheritance and arrears.
     * This is the "Source of Truth" for all ledger data.
     *
     * All fee calculations are delegated to FeeCalculationEngine.
     */
    public function getStudentLedgerMatrix(User $student, int $institutionId, ?int $sessionId = null): array
    {
        // 1. Initialise bulk caches on the first run of the request context
        if (self::$bulkAdmissionApps === null) {
            self::$bulkAdmissionApps = AdmissionApplication::where('institution_id', $institutionId)
                ->whereIn('process_status', ['approved', 'admitted', 'completed'])
                ->with('admissionHead')
                ->get()
                ->groupBy('user_id')
                ->all();
        }
        if (self::$bulkPayments === null) {
            self::$bulkPayments = FeePayment::whereIn('payment_status', ['paid', 'success'])
                ->get()
                ->groupBy('user_id')
                ->all();
        }
        if (self::$bulkTransportAssignments === null) {
            self::$bulkTransportAssignments = \App\Models\TransportAssignment::where('institution_id', $institutionId)
                ->get()
                ->groupBy('user_id')
                ->all();
        }
        if (self::$bulkHostelAllocations === null) {
            self::$bulkHostelAllocations = \App\Models\HostelAllocation::where('institution_id', $institutionId)
                ->whereIn('status', ['active', 'checked_out'])
                ->with(['room', 'messPlan'])
                ->get()
                ->groupBy('user_id')
                ->all();
        }
        if (self::$bulkAdHocCharges === null) {
            self::$bulkAdHocCharges = \App\Models\StudentAdHocCharge::where('institution_id', $institutionId)
                ->get()
                ->groupBy('user_id')
                ->all();
        }

        $profile = $student->studentProfile;
        $session = $profile?->session;
        if ($sessionId) {
            $session = Session::withoutGlobalScope('institution_scope')
                ->where('institution_id', $institutionId)
                ->find($sessionId) ?? $session;
        }

        if (!$profile || !$session) {
            return ['error' => 'Student profile or academic session missing.'];
        }

        $institutionSettings = $this->getSettings($institutionId);
        $class = $this->resolveStudentClass($student, $institutionId, $profile?->stream_id, $session->id);

        // 2. Determine frequency
        $frequency = $this->resolveFrequencyForStudent($student, $institutionId, $class);
        $periodCount = $frequency === 'quarterly' ? 4 : 12;

        // 1. Pull admission-head-scoped fees and application for the given session first
        $admissionApp = collect(self::$bulkAdmissionApps[$student->id] ?? [])
            ->filter(function($app) use ($session) {
                return $app->session_id == $session->id || ($app->admissionHead && $app->admissionHead->session_id == $session->id);
            })
            ->sortByDesc('submitted_at')
            ->first();

        $targetStreamId = $class?->stream_id ?? $profile->stream_id;
        $targetClassId = $class?->id;

        // Resolve fee regulation profile for this session:
        // Priority:
        // a) Application's fee_regulation_profile_id if specific to this session
        // b) If student's profile session matches target session, use profile's fee_regulation_profile_id if it belongs to this session
        // c) If querying historical/destination session and student transitioned TO this session, find transition's application profile
        // d) Match FeeRegulationProfile by session and class stream name (using comprehensive aliases)
        // e) Match FeeRegulationProfile by session and targetStreamId name (using aliases)
        // f) ONLY fallback to student profile's fee_regulation_profile_id if it belongs to this session or is global
        $targetFeeRegId = null;
        if ($admissionApp && !empty($admissionApp->fee_regulation_profile_id)) {
            $appProfileSessionId = \App\Models\FeeRegulationProfile::where('id', $admissionApp->fee_regulation_profile_id)->value('session_id');
            if (!$appProfileSessionId || (int) $appProfileSessionId === (int) $session->id) {
                $targetFeeRegId = $admissionApp->fee_regulation_profile_id;
            }
        } elseif ((int) ($sessionId ?? $profile->session_id) === (int) $profile->session_id && $profile->fee_regulation_profile_id) {
            $pSessionId = \App\Models\FeeRegulationProfile::where('id', $profile->fee_regulation_profile_id)->value('session_id');
            if (!$pSessionId || (int) $pSessionId === (int) $session->id) {
                $targetFeeRegId = $profile->fee_regulation_profile_id;
            }
        }

        if (!$targetFeeRegId && $sessionId) {
            $transition = \App\Models\StudentTransition::where('user_id', $student->id)
                ->where('to_session_id', $sessionId)
                ->latest('processed_at')
                ->first();

            if ($transition) {
                $appId = null;
                if ($transition->transitionable_type === \App\Models\ReadmissionDetail::class && $transition->transitionable_id) {
                    $appId = \App\Models\ReadmissionDetail::where('id', $transition->transitionable_id)->value('admission_application_id');
                }
                if ($appId) {
                    $tApp = \App\Models\AdmissionApplication::find($appId);
                    $tSessionId = \App\Models\FeeRegulationProfile::where('id', $tApp?->fee_regulation_profile_id)->value('session_id');
                    if (!$tSessionId || (int) $tSessionId === (int) $session->id) {
                        $targetFeeRegId = $tApp?->fee_regulation_profile_id;
                    }
                }
            }
        }

        if (!$targetFeeRegId && $class) {
            $streamName = $class->stream?->name ?? '';
            if ($streamName) {
                $aliases = self::getStreamNameAliases($streamName);
                $matchedProfile = \App\Models\FeeRegulationProfile::where('institution_id', $institutionId)
                    ->where('session_id', $session->id)
                    ->where(function ($q) use ($aliases) {
                        foreach ($aliases as $alias) {
                            $q->orWhere('name', $alias);
                        }
                    })
                    ->first();
                $targetFeeRegId = $matchedProfile?->id;
            }
        }

        if (!$targetFeeRegId && $targetStreamId) {
            $streamName = \App\Models\Stream::where('id', $targetStreamId)->value('name');
            if ($streamName) {
                $aliases = self::getStreamNameAliases($streamName);
                $matchedProfile = \App\Models\FeeRegulationProfile::where('institution_id', $institutionId)
                    ->where('session_id', $session->id)
                    ->where(function ($q) use ($aliases) {
                        foreach ($aliases as $alias) {
                            $q->orWhere('name', $alias);
                        }
                    })
                    ->first();
                $targetFeeRegId = $matchedProfile?->id;
            }
        }

        if (!$targetFeeRegId && $profile->fee_regulation_profile_id) {
            $pSessionId = \App\Models\FeeRegulationProfile::where('id', $profile->fee_regulation_profile_id)->value('session_id');
            if (!$pSessionId || (int) $pSessionId === (int) $session->id) {
                $targetFeeRegId = $profile->fee_regulation_profile_id;
            }
        }

        $isHistoricalSession = $sessionId && $sessionId != $profile->session_id;
        if ($isHistoricalSession && !$class) {
            $feeBreakdown = [
                'net' => 0,
                'gross' => 0,
                'discount' => 0,
                'items' => [],
                'one_time_charges' => [],
            ];
        } else {
            $feeBreakdown = $this->engine->calculateRecurringFee(
                $institutionId,
                $targetStreamId,
                $targetClassId,
                $profile->category ?? null,
                $profile->gender ?? null,
                null,
                $targetFeeRegId,
                $session->id,
            );
        }

        $grossExpected = $feeBreakdown['gross'];
        $totalDiscount = $feeBreakdown['discount'];
        $periodExpected = $feeBreakdown['net'];
        $allParticulars = $feeBreakdown['items'];
        $oneTimeCharges = $feeBreakdown['one_time_charges'] ?? [];

        // Respect custom fee type exclusions & locked amounts from student's individual admission/readmission fee breakdown snapshot
        if ($admissionApp && is_array($admissionApp->fee_breakdown) && !empty($admissionApp->fee_breakdown)) {
            $safeName = function($name) {
                if (is_array($name)) {
                    $name = $name['en'] ?? $name['name'] ?? reset($name) ?? '';
                }
                return strtolower(trim((string) $name));
            };

            $recurringFeeTypeIds = \App\Models\FeeType::where('institution_id', $institutionId)
                ->where('category', 'recurring')
                ->pluck('id')
                ->all();

            $isRecurringItem = function ($item) use ($safeName, $recurringFeeTypeIds) {
                $type = strtolower((string) ($item['type'] ?? ''));
                $cat = strtolower((string) ($item['category'] ?? ''));
                $name = $safeName($item['name'] ?? '');
                $feeTypeId = $item['fee_type_id'] ?? null;

                if (in_array($type, ['transport', 'hostel', 'discount', 'inventory']) || 
                    in_array($cat, ['transport', 'hostel', 'discount', 'inventory', 'refundable'])) {
                    return false;
                }
                if (preg_match('/\b(transport|bus|van|hostel|mess)\b/i', $name)) {
                    return false;
                }

                if ($cat === 'recurring' || $type === 'recurring') {
                    return true;
                }

                if ($feeTypeId && in_array($feeTypeId, $recurringFeeTypeIds)) {
                    return true;
                }

                return in_array($name, [
                    'monthly fee', 'fees', 'tuition', 'tuition fee', 'monthly tuition', 
                    'academic fee', 'course fee', 'coaching fee', 'coaching'
                ]);
            };

            // 1. Recurring tuition particulars (e.g. "Monthly Fee", "Coaching Fee")
            $appRecurringItems = collect($admissionApp->fee_breakdown)->filter(function ($item) use ($isRecurringItem) {
                return $isRecurringItem($item);
            })->values();

            if ($appRecurringItems->isNotEmpty()) {
                $mergedParticulars = [];
                $matchedAppIndices = [];

                foreach ($allParticulars as $baseItem) {
                    $baseFeeTypeId = $baseItem['fee_type_id'] ?? null;
                    $baseName = $safeName($baseItem['name'] ?? '');

                    $matchedIndex = null;
                    foreach ($appRecurringItems as $idx => $appItem) {
                        if (in_array($idx, $matchedAppIndices, true)) {
                            continue;
                        }
                        $appFeeTypeId = $appItem['fee_type_id'] ?? null;
                        $appName = $safeName($appItem['name'] ?? '');

                        if ($baseFeeTypeId && $appFeeTypeId && (int)$baseFeeTypeId === (int)$appFeeTypeId) {
                            $matchedIndex = $idx;
                            break;
                        }
                        if ($baseName && $appName && $baseName === $appName) {
                            $matchedIndex = $idx;
                            break;
                        }
                    }

                    if ($matchedIndex !== null) {
                        $matchedAppItem = $appRecurringItems[$matchedIndex];
                        $matchedAppIndices[] = $matchedIndex;

                        $rawName = $matchedAppItem['name'] ?? $baseItem['name'];
                        $displayName = is_array($rawName) ? ($rawName['en'] ?? $rawName['name'] ?? reset($rawName) ?? 'Fee') : (string) $rawName;

                        $mergedParticulars[] = [
                            'fee_type_id' => $matchedAppItem['fee_type_id'] ?? $baseFeeTypeId,
                            'name'        => $displayName,
                            'amount'      => (float) ($matchedAppItem['amount'] ?? $baseItem['amount'] ?? 0),
                            'type'        => 'charge',
                            'category'    => 'recurring',
                        ];
                    }
                }

                foreach ($appRecurringItems as $idx => $appItem) {
                    if (!in_array($idx, $matchedAppIndices, true)) {
                        $rawName = $appItem['name'] ?? 'Fee';
                        $displayName = is_array($rawName) ? ($rawName['en'] ?? $rawName['name'] ?? reset($rawName) ?? 'Fee') : (string) $rawName;

                        $mergedParticulars[] = [
                            'fee_type_id' => $appItem['fee_type_id'] ?? null,
                            'name'        => $displayName,
                            'amount'      => (float) ($appItem['amount'] ?? 0),
                            'type'        => 'charge',
                            'category'    => 'recurring',
                        ];
                    }
                }

                $allParticulars = $mergedParticulars;
                $grossExpected = collect($allParticulars)->sum('amount');
                $periodExpected = $grossExpected;
            } else {
                // When admission application has a fee breakdown snapshot and recurring tuition was removed/excluded by staff,
                // do not charge recurring tuition fee.
                $allParticulars = [];
                $grossExpected = 0.0;
                $periodExpected = 0.0;
            }

            // 2. One-time admission items (Books, 3 in One Copy, Hindi Copy, Re-Registration Fee, Uniform, etc.)
            $appOneTimeItems = collect($admissionApp->fee_breakdown)->filter(function ($item) use ($isRecurringItem, $safeName) {
                $type = strtolower((string) ($item['type'] ?? ''));
                $cat = strtolower((string) ($item['category'] ?? ''));
                $name = $safeName($item['name'] ?? '');

                if (in_array($type, ['transport', 'hostel', 'discount']) || in_array($cat, ['transport', 'hostel', 'discount'])) {
                    return false;
                }
                if (preg_match('/\b(transport|bus|van|hostel|mess)\b/i', $name)) {
                    return false;
                }
                if ($isRecurringItem($item)) {
                    return false;
                }
                return true;
            })->map(function ($item) {
                $cat = strtolower((string) ($item['category'] ?? ''));
                $finalCat = in_array($cat, ['refundable', 'inventory']) ? $cat : 'one_time';
                return [
                    'fee_type_id' => $item['fee_type_id'] ?? null,
                    'name'        => is_array($item['name'] ?? '') ? ($item['name']['en'] ?? $item['name']['name'] ?? reset($item['name']) ?? 'Fee') : ($item['name'] ?? 'Fee'),
                    'amount'      => (float) ($item['amount'] ?? 0),
                    'category'    => $finalCat,
                ];
            })->values()->all();

            $oneTimeCharges = $appOneTimeItems;
        }

        // Apply per-student one-time fee overrides (by fee_type_id or charge_name)
        if (!empty($oneTimeCharges)) {
            $overrides = \App\Models\StudentFeeOneTimeOverride::where('institution_id', $institutionId)
                ->where('user_id', $student->id)
                ->get();

            if ($overrides->isNotEmpty()) {
                $oneTimeCharges = array_map(function ($charge) use ($overrides) {
                    $feeTypeId = $charge['fee_type_id'] ?? null;
                    $chargeName = strtolower(trim((string) ($charge['name'] ?? '')));

                    $matched = $overrides->first(function ($o) use ($feeTypeId, $chargeName) {
                        if ($feeTypeId && $o->fee_type_id == $feeTypeId) {
                            return true;
                        }
                        if ($o->charge_name) {
                            $oName = strtolower(trim($o->charge_name));
                            if ($oName === $chargeName) return true;
                            $base1 = preg_replace('/\s*\(x\d+\)$/i', '', $chargeName);
                            $base2 = preg_replace('/\s*\(x\d+\)$/i', '', $oName);
                            if ($base1 === $base2) return true;
                        }
                        return false;
                    });

                    if ($matched) {
                        $charge['amount']            = (float) $matched->overridden_amount;
                        $charge['is_overridden']     = true;
                        $charge['original_amount']   = (float) $matched->original_amount;
                        $charge['override_id']       = $matched->id;
                        $charge['override_remarks']  = $matched->remarks;
                    }
                    return $charge;
                }, $oneTimeCharges);
            }
        }

        // Admission summary
        $admissionSummary = null;
        $admissionFeeDisplay = [
            'admission_fee' => 0.0,
            'transport_fee' => 0.0,
            'hostel_fee'    => 0.0,
            'other_fees'    => 0.0,
        ];
        if ($admissionApp) {
            $admAmount   = (float) ($admissionApp->amount ?? 0);
            $admDiscount = (float) ($admissionApp->discount_amount ?? 0);
            $admCash     = (float) ($admissionApp->cash_amount ?? 0);
            $admOnline   = (float) ($admissionApp->online_amount ?? 0);
            $admPaid     = $admCash + $admOnline;
            // Use the engine's universal formula
            $admDue = (float) ($admissionApp->due_amount ?? $this->engine->calculateDue($admAmount, $admDiscount, $admPaid));

            $admissionSummary = [
                'id'               => $admissionApp->id,
                'application_id'   => $admissionApp->application_id,
                'admission_date'   => $admissionApp->admission_date?->toDateString(),
                'total_amount'     => $admAmount,
                'transport_amount' => (float) ($admissionApp->transport_amount ?? 0),
                'hostel_amount'    => (float) ($admissionApp->hostel_amount ?? 0),
                'discount_amount'  => $admDiscount,
                'paid_amount'      => $admPaid,
                'due_amount'       => $admDue,
                'payment_status'   => $admissionApp->payment_status,
                'payment_mode'     => $admissionApp->payment_mode,
            ];

            $admissionFeeDisplay = $this->resolveAdmissionFeeDisplay($admissionApp, $admissionSummary, $periodExpected, $oneTimeCharges);
            $admissionSummary['transport_amount'] = max((float) ($admissionSummary['transport_amount'] ?? 0), (float) ($admissionFeeDisplay['transport_fee'] ?? 0));
            $admissionSummary['hostel_amount'] = max((float) ($admissionSummary['hostel_amount'] ?? 0), (float) ($admissionFeeDisplay['hostel_fee'] ?? 0));
        }

        // 4. Fetch all payments (including admission payments so they show as "paid" in the ledger)
        $payments = collect(self::$bulkPayments[$student->id] ?? [])
            ->sortBy('payment_date');

        // Fetch cancelled/reverted payments for audit trail and reason display
        $cancelledPayments = FeePayment::where('user_id', $student->id)
            ->where('payment_status', 'cancelled')
            ->orderByDesc('id')
            ->get();

        $formattedCancelled = $cancelledPayments->map(function ($cp) {
            $snapshot = $cp->ledger_snapshot;
            if (is_string($snapshot)) {
                $snapshot = json_decode($snapshot, true) ?: [];
            }
            $reversal = is_array($snapshot) ? ($snapshot['reversal'] ?? null) : null;
            $reason = $reversal['reason'] ?? null;
            $revertedBy = $reversal['reverted_by'] ?? null;
            $revertedAt = $reversal['reverted_at_formatted'] ?? null;

            if (!$reason && $cp->remarks) {
                if (preg_match('/Reason:\s*(.+)$/i', $cp->remarks, $matches)) {
                    $reason = trim($matches[1]);
                }
                if (preg_match('/Reverted by\s+([^on]+)\s+on\s+([^.]+)/i', $cp->remarks, $matches)) {
                    $revertedBy = $revertedBy ?: trim($matches[1]);
                    $revertedAt = $revertedAt ?: trim($matches[2]);
                }
            }

            return [
                'id' => $cp->id,
                'payment_id' => $cp->payment_id,
                'receipt_no' => $cp->receipt_no,
                'amount' => (float) ($cp->total_amount ?? $cp->amount),
                'payment_mode' => $cp->payment_mode,
                'for_month' => $cp->for_month ?: ($cp->payment_date ? $cp->payment_date->format('Y-m') : null),
                'remarks' => $cp->remarks,
                'reason' => $reason ?: ($cp->remarks ?: 'Payment reverted'),
                'reverted_by' => $revertedBy ?: 'Admin',
                'reverted_at' => $revertedAt ?: ($cp->updated_at ? $cp->updated_at->format('d M Y, h:i A') : ''),
            ];
        });

        // 5. Generate matrix — use the academic calendar start month, not January
        $academicStartMonth = app(AcademicCalendarService::class)->getStartMonth($institutionId);
        $startDate = Carbon::createFromDate($session->start_year, $academicStartMonth, 1)->startOfDay();

        $chargeFromAdmMonth = $institutionSettings['charge_fees_from_admission_month'] ?? false;
        $admissionDate = $admissionApp?->admission_date 
            ?? $profile->admission_date 
            ?? $startDate;
        $admissionPeriodIndex = 0;

        if ($admissionDate) {
            $admMonthKey = $admissionDate->format('Y-m');
            for ($k = 0; $k < $periodCount; $k++) {
                $checkDate = $startDate->copy();
                $checkDate = $frequency === 'quarterly' ? $checkDate->addMonths($k * 3) : $checkDate->addMonths($k);
                $periodEndCheck = $frequency === 'quarterly' 
                    ? $checkDate->copy()->addMonths(2)->endOfMonth() 
                    : $checkDate->copy()->endOfMonth();
                if ($periodEndCheck->format('Y-m') >= $admMonthKey) {
                    $admissionPeriodIndex = $k;
                    break;
                }
            }
        }

        $matrix = [];
        // Admission dues are no longer seeded into accumulatedArrears because admission
        // payments are now included in the payment query and will be matched to their
        // respective month automatically. The admission summary card handles the rest.
        
        // Fetch manually imported arrears from the ledger (scoped strictly to this session)
        $importedArrearsRow = \App\Models\StudentFeePeriodBalance::where('user_id', $student->id)
            ->where('institution_id', $institutionId)
            ->where('session_id', $session->id)
            ->where('period_key', 'arrears')
            ->first();
        $accumulatedArrears = $importedArrearsRow ? (float) $importedArrearsRow->opening_balance : 0.0;

        // Carry forward unpaid balance from the student's previous academic session
        if ($accumulatedArrears <= 0 && !self::$isCalculatingPreviousSessionDues) {
            $associatedSessionIds = $this->getStudentAssociatedSessionIds($student, $institutionId);
            $prevSession = Session::withoutGlobalScope('institution_scope')
                ->where('institution_id', $institutionId)
                ->where('start_year', '<', $session->start_year)
                ->whereIn('id', $associatedSessionIds)
                ->orderByDesc('start_year')
                ->first();

            if ($prevSession) {
                self::$isCalculatingPreviousSessionDues = true;
                try {
                    $prevStudent = $this->resolveEffectiveStudentUserForSession($student, $institutionId, $prevSession->id);
                    $prevLedger = $this->getStudentLedgerMatrix($prevStudent, $institutionId, $prevSession->id);
                    $prevPending = (float) ($prevLedger['total_pending'] ?? 0);
                    if ($prevPending > 0) {
                        $accumulatedArrears = $prevPending;
                    }
                } catch (\Throwable $e) {
                    \Illuminate\Support\Facades\Log::warning('Failed calculating previous session dues', [
                        'student_id' => $student->id,
                        'prev_session_id' => $prevSession->id,
                        'error' => $e->getMessage(),
                    ]);
                } finally {
                    self::$isCalculatingPreviousSessionDues = false;
                }
            }
        }

        $current = $startDate->copy();

        $studentTransports = collect(self::$bulkTransportAssignments[$student->id] ?? []);
        $studentHostels = collect(self::$bulkHostelAllocations[$student->id] ?? []);
        $studentAdHoc = collect(self::$bulkAdHocCharges[$student->id] ?? []);
        $studentMonthlyOverrides = \App\Models\StudentFeeMonthlyOverride::where('institution_id', $institutionId)
            ->where('user_id', $student->id)
            ->get();

        // FIFO credit buckets track which earlier payment(s) cover future months via advance/overpayment
        $creditBuckets = [];
        $paymentCoverage = [];

        for ($i = 0; $i < $periodCount; $i++) {
            $monthKey = $current->format('Y-m');
            $monthName = $frequency === 'quarterly'
                ? 'Q' . (floor(($current->month - 1) / 3) + 1) . ' ' . $current->format('Y')
                : $current->format('M Y');

            $dueDate = $this->getDueDateForPeriod($institutionId, $monthKey, $frequency);

            $monthPayments = $payments->filter(function ($p) use ($monthKey, $i, $admissionPeriodIndex, $session) {
                if ($p->for_month === $monthKey) return true;
                if (!$p->for_month && $p->payment_date) {
                    if ($p->payable_entity_type === 'admission_application' || str_starts_with($p->payment_id ?? '', 'PAY-ADM-')) {
                        // Ensure admission payment strictly belongs to this session
                        $app = null;
                        if ($p->payable_entity_type === 'admission_application' && $p->payable_entity_id) {
                            $app = collect(self::$bulkAdmissionApps[$p->user_id] ?? [])->firstWhere('id', $p->payable_entity_id)
                                ?: AdmissionApplication::withoutGlobalScopes()->find($p->payable_entity_id);
                        }
                        $appSessionId = $app?->session_id ?? ($app?->admissionHead?->session_id ?? null);
                        if ($appSessionId && (int) $appSessionId !== (int) $session->id) {
                            return false;
                        }
                        return $i === $admissionPeriodIndex;
                    }
                    return $p->payment_date->format('Y-m') === $monthKey;
                }
                return false;
            });

            $actualPayments = $monthPayments->filter(fn($p) => $p->payment_mode !== 'concession');
            $concessionPayments = $monthPayments->filter(fn($p) => $p->payment_mode === 'concession');

            $paidInMonth = (float) $actualPayments->sum('total_amount');
            $monthlyConcession = (float) $concessionPayments->sum('amount');
            $recordedLateFee = (float) $actualPayments->sum('late_fee_applied');

            // --- Dynamic Services (Transport & Hostel) for this month ---
            $monthStart = $current->copy()->startOfMonth();
            $monthEnd = $current->copy()->endOfMonth();

            // Skip monthly recurring fees if the setting is enabled
            $skipRecurring = false;
            $isDirectEnrollment = !$admissionApp;
            if ($admissionDate && ($institutionSettings['charge_fees_from_admission_month'] ?? false)) {
                if ($monthEnd->format('Y-m') < $admissionDate->format('Y-m')) {
                    $skipRecurring = true;
                }
            }

            $monthExpected = $skipRecurring ? 0.0 : $periodExpected;
            $monthGross = $skipRecurring ? 0.0 : $grossExpected;
            $monthParticulars = $skipRecurring ? [] : $allParticulars;
            $monthDiscount = $skipRecurring ? 0.0 : $totalDiscount;

            // Apply per-student monthly fee overrides if present
            if (!$skipRecurring && $studentMonthlyOverrides->isNotEmpty() && !empty($monthParticulars)) {
                $matchedOverride = $studentMonthlyOverrides->filter(function ($o) use ($session) {
                    return is_null($o->session_id) || (int) $o->session_id === (int) $session->id;
                })->first(fn($o) => $o->for_month === $monthKey)
                    ?: $studentMonthlyOverrides->filter(function ($o) use ($session) {
                        return is_null($o->session_id) || (int) $o->session_id === (int) $session->id;
                    })->first(fn($o) => empty($o->for_month) || $o->for_month === 'all');

                if ($matchedOverride) {
                    $newAmount = (float) $matchedOverride->overridden_amount;
                    $origAmount = (float) $matchedOverride->original_amount;

                    $applied = false;
                    foreach ($monthParticulars as &$part) {
                        $pName = strtolower(trim((string) ($part['name'] ?? '')));
                        $matchName = strtolower(trim((string) ($matchedOverride->fee_name ?? 'monthly fee')));
                        if ($pName === $matchName || (in_array($pName, ['monthly fee', 'fees', 'tuition', 'tuition fee']) && !$applied)) {
                            $currentPartAmount = (float) ($part['amount'] ?? 0);
                            $part['amount'] = $newAmount;
                            $part['is_overridden'] = true;
                            $part['override_id'] = $matchedOverride->id;
                            $part['original_amount'] = $origAmount;
                            $part['override_remarks'] = $matchedOverride->remarks;
                            $diff = $newAmount - $currentPartAmount;
                            $monthExpected += $diff;
                            $monthGross += $diff;
                            $applied = true;
                            break;
                        }
                    }
                    unset($part);

                    if (!$applied && !empty($monthParticulars)) {
                        $currentPartAmount = (float) ($monthParticulars[0]['amount'] ?? 0);
                        $monthParticulars[0]['amount'] = $newAmount;
                        $monthParticulars[0]['is_overridden'] = true;
                        $monthParticulars[0]['override_id'] = $matchedOverride->id;
                        $monthParticulars[0]['original_amount'] = $origAmount;
                        $monthParticulars[0]['override_remarks'] = $matchedOverride->remarks;
                        $diff = $newAmount - $currentPartAmount;
                        $monthExpected += $diff;
                        $monthGross += $diff;
                        $applied = true;
                    }
                }
            }

            // Late fee: use recorded value if paid, else calculate for overdue
            $lateFee = $recordedLateFee;
            if ($paidInMonth <= 0 && now()->startOfDay()->gt($dueDate->copy()->addDays($institutionSettings['late_fee_after_days']))) {
                $lateFee = $this->engine->calculateLateFee($institutionSettings, $monthExpected);
            }

            $monthsInPeriod = match($frequency) {
                'annual' => 12,
                'half_yearly' => 6,
                'quarterly' => 3,
                'bi_monthly' => 2,
                default => 1,
            };

            // Check Transport Assignment
            $tAmount = 0.0;
            $transport = $studentTransports->filter(function ($t) use ($monthStart, $monthEnd) {
                return $t->effective_from <= $monthEnd && (is_null($t->effective_until) || $t->effective_until->copy()->endOfDay() >= $monthStart);
            })->first();

            if ($transport) {
                // To avoid double charging the first month, we skip if $i === $admissionPeriodIndex AND admission paid it.
                $skipTransport = ($i === $admissionPeriodIndex && ($admissionSummary['transport_amount'] ?? 0) > 0);
                if (!$skipTransport) {
                    $monthlyTransport = (float) $transport->monthly_amount > 0 
                        ? (float) $transport->monthly_amount 
                        : (float) ($admissionSummary['transport_amount'] ?? 0);
                    $tAmount = $monthlyTransport * $monthsInPeriod;
                    $monthExpected += $tAmount;
                    $monthGross += $tAmount;
                }
            }

            if ($tAmount <= 0 && $i !== $admissionPeriodIndex && ($admissionSummary['transport_amount'] ?? 0) > 0 && $studentTransports->isEmpty()) {
                // Fallback: ONLY if no transport assignment record was ever created for this student,
                // apply the admission recurring transport amount
                $tAmount = (float) $admissionSummary['transport_amount'] * $monthsInPeriod;
                $monthExpected += $tAmount;
                $monthGross += $tAmount;
            }

            // Check Hostel Allocation
            $hAmount = 0.0;
            $hostel = $studentHostels->filter(function ($h) use ($monthStart, $monthEnd) {
                return $h->check_in_date <= $monthEnd && (is_null($h->check_out_date) || $h->check_out_date->copy()->endOfDay() >= $monthStart);
            })->first();

            if ($hostel) {
                $skipHostel = ($i === $admissionPeriodIndex && ($admissionSummary['hostel_amount'] ?? 0) > 0);
                if (!$skipHostel) {
                    $monthlyHostel = (float) $hostel->monthly_amount > 0 
                        ? (float) $hostel->monthly_amount 
                        : (float) ($admissionSummary['hostel_amount'] ?? 0);
                    $hAmount = $monthlyHostel * $monthsInPeriod;
                    $monthExpected += $hAmount;
                    $monthGross += $hAmount;
                }
            }
            
            if ($hAmount <= 0 && $i !== $admissionPeriodIndex && ($admissionSummary['hostel_amount'] ?? 0) > 0 && $studentHostels->isEmpty()) {
                // Fallback: ONLY if no hostel allocation record was ever created for this student,
                // apply the admission recurring hostel amount
                $hAmount = (float) $admissionSummary['hostel_amount'] * $monthsInPeriod;
                $monthExpected += $hAmount;
                $monthGross += $hAmount;
            }

            // Check Ad-Hoc Charges for this period
            $monthKeysInPeriod = [];
            for ($m = 0; $m < $monthsInPeriod; $m++) {
                $monthKeysInPeriod[] = $current->copy()->addMonths($m)->format('Y-m');
            }

            $adHocCharges = $studentAdHoc->filter(function ($charge) use ($monthKeysInPeriod) {
                return in_array($charge->for_month, $monthKeysInPeriod);
            });

            $otherFeesAdHoc = 0.0;
            $otherFeesDetails = [];
            $admissionAdHoc = 0.0;

            foreach ($adHocCharges as $charge) {
                $chargeAmount = (float) $charge->amount;
                $monthExpected += $chargeAmount;
                $monthGross += $chargeAmount;

                $targetColRaw = trim((string) ($charge->target_column ?? ''));
                $targetCol = strtolower($targetColRaw);

                $detailPayload = [
                    'id'            => $charge->id,
                    'name'          => $charge->name,
                    'amount'        => $chargeAmount,
                    'for_month'     => $charge->for_month,
                    'remarks'       => $charge->remarks,
                    'type'          => 'ad_hoc',
                    'target_column' => $targetColRaw !== '' ? $targetColRaw : null,
                ];

                if ($targetCol === 'other') {
                    // Routes to the existing standard OTHER column
                    $otherFeesAdHoc += $chargeAmount;
                    $otherFeesDetails[] = array_merge($detailPayload, ['target_column' => 'other']);
                } elseif ($targetCol === 'admission') {
                    $admissionAdHoc += $chargeAmount;
                } elseif ($targetCol === 'transport') {
                    $tAmount += $chargeAmount;
                } elseif ($targetCol === 'hostel') {
                    $hAmount += $chargeAmount;
                } elseif ($targetCol !== '' && $targetCol !== 'custom') {
                    // Merge into an existing particular column (matched by target_column name, or fallback aliases)
                    $searchName = $targetCol === 'existing'
                        ? strtolower(trim((string) $charge->name))
                        : $targetCol;
                    $monthlyAliases = ['monthly fee', 'fees', 'tuition', 'tuition fee'];

                    $mergedIndex = null;
                    foreach ($monthParticulars as $idx => $part) {
                        $partName = strtolower(trim((string) ($part['name'] ?? '')));
                        if ($partName === $searchName) {
                            $mergedIndex = $idx;
                            break;
                        }
                        if (in_array($searchName, $monthlyAliases, true) && in_array($partName, $monthlyAliases, true)) {
                            $mergedIndex = $idx;
                            break;
                        }
                    }

                    if ($mergedIndex !== null) {
                        $monthParticulars[$mergedIndex]['amount'] = (float) ($monthParticulars[$mergedIndex]['amount'] ?? 0) + $chargeAmount;
                        $monthParticulars[$mergedIndex]['ad_hoc_additions'] = array_merge(
                            $monthParticulars[$mergedIndex]['ad_hoc_additions'] ?? [],
                            [$detailPayload]
                        );
                    } else {
                        $columnLabel = $targetCol === 'existing' ? $charge->name : $targetColRaw;
                        $monthParticulars[] = [
                            'id'               => $charge->id,
                            'name'             => $columnLabel,
                            'amount'           => $chargeAmount,
                            'type'             => 'ad_hoc',
                            'category'         => 'other',
                            'target_column'    => $targetColRaw,
                            'ad_hoc_additions' => [$detailPayload],
                        ];
                    }
                } else {
                    $monthParticulars[] = [
                        'id'            => $charge->id,
                        'name'          => $charge->name,
                        'amount'        => $chargeAmount,
                        'type'          => 'ad_hoc',
                        'category'      => 'other',
                        'target_column' => $charge->target_column,
                    ];
                }
            }
            // ------------------------------------------------------------

            // Admission fee columns only appear on the first row to avoid visual duplication.
            // A separate Admission Fee Summary card already provides the full breakdown.
            // We map the recurring Transport and Hostel amounts to their respective static columns.
            $rowAdmissionFee  = ($i === $admissionPeriodIndex ? $admissionFeeDisplay['admission_fee'] : 0.0) + $admissionAdHoc;
            $rowTransportFee  = ($i === $admissionPeriodIndex ? $admissionFeeDisplay['transport_fee'] : 0.0) + $tAmount;
            $rowHostelFee     = ($i === $admissionPeriodIndex ? $admissionFeeDisplay['hostel_fee']    : 0.0) + $hAmount;
            $rowOtherFees     = ($i === $admissionPeriodIndex ? $admissionFeeDisplay['other_fees']    : 0.0) + $otherFeesAdHoc;

            $totalPayable = $accumulatedArrears + $monthExpected + $lateFee;
            if ($monthlyConcession > 0) {
                // Do not add to monthParticulars to avoid duplicating the column in UI
                $totalPayable -= $monthlyConcession;
                $monthDiscount += $monthlyConcession;
            }
            if ($i === $admissionPeriodIndex) {
                $totalPayable += (
                    $admissionFeeDisplay['admission_fee'] + 
                    $admissionFeeDisplay['transport_fee'] + 
                    $admissionFeeDisplay['hostel_fee'] + 
                    $admissionFeeDisplay['other_fees']
                );
                
                // Add the one-time discounts from admission application fee_breakdown as negative particulars
                $breakdown = $admissionApp && is_array($admissionApp->fee_breakdown) ? $admissionApp->fee_breakdown : [];
                foreach ($breakdown as $item) {
                    if (($item['category'] ?? '') === 'discount') {
                        $amt = (float) ($item['amount'] ?? 0);
                        if ($amt > 0) {
                            $monthParticulars[] = [
                                'name'     => $item['name'] ?? 'Admission Discount',
                                'amount'   => -$amt,
                                'type'     => 'discount',
                                'category' => 'discount',
                            ];
                            $totalPayable -= $amt;
                            $monthDiscount += $amt; // Still accumulate for the total scalar just in case
                        }
                    }
                }
                
                // Add the overall admission concession as a negative particular if it exists
                $admDiscount = (float) ($admissionSummary['discount_amount'] ?? 0);
                if ($admDiscount > 0) {
                    $monthParticulars[] = [
                        'name'     => 'Concession',
                        'amount'   => -$admDiscount,
                        'type'     => 'discount',
                        'category' => 'discount',
                    ];
                    $totalPayable -= $admDiscount;
                    $monthDiscount += $admDiscount;
                }
            }
            
            $balance = $totalPayable - $paidInMonth;

            // Track credit settlement across periods for receipts & covered-month lookups
            $netChargesThisPeriod = max(0.0, round($totalPayable - $accumulatedArrears, 2));
            $creditCoveringPayment = null;
            $creditConsumedThisMonth = 0.0;

            if ($netChargesThisPeriod > 0.009 && !empty($creditBuckets)) {
                $remainingToSettle = $netChargesThisPeriod;
                foreach ($creditBuckets as &$bucket) {
                    if ($remainingToSettle <= 0.009) {
                        break;
                    }
                    if ($bucket['remaining'] <= 0.009) {
                        continue;
                    }
                    $used = min($bucket['remaining'], $remainingToSettle);
                    $bucket['remaining'] = round($bucket['remaining'] - $used, 2);
                    $remainingToSettle = round($remainingToSettle - $used, 2);
                    $creditConsumedThisMonth += $used;
                    $creditCoveringPayment ??= $bucket['payment'];

                    $pid = $bucket['payment']->id;
                    $paymentCoverage[$pid]['covered_months'][] = [
                        'month_key'  => $monthKey,
                        'month_name' => $monthName,
                        'amount'     => round($used, 2),
                        'is_primary' => false,
                    ];
                }
                unset($bucket);
            }

            if ($paidInMonth > 0.009) {
                $dueBeforeMonthPayment = max(0.0, round($totalPayable, 2));
                foreach ($actualPayments as $ap) {
                    $apAmt = (float) ($ap->total_amount ?: $ap->amount);
                    if ($apAmt <= 0.009) {
                        continue;
                    }
                    $absorbed = min($apAmt, $dueBeforeMonthPayment);
                    $dueBeforeMonthPayment = round($dueBeforeMonthPayment - $absorbed, 2);
                    $excess = round($apAmt - $absorbed, 2);

                    $paymentCoverage[$ap->id]['covered_months'][] = [
                        'month_key'  => $monthKey,
                        'month_name' => $monthName,
                        'amount'     => round($absorbed, 2),
                        'is_primary' => true,
                    ];

                    if ($excess > 0.009) {
                        $creditBuckets[] = [
                            'payment'   => $ap,
                            'remaining' => $excess,
                        ];
                    }
                }
            }

            $firstActualPayment = $actualPayments->first();
            $primaryPayment = $firstActualPayment ?? $concessionPayments->first();
            $isCreditSettled = ($primaryPayment === null && $creditCoveringPayment !== null && $balance <= 0.009);
            $effectivePayment = $primaryPayment ?? ($isCreditSettled ? $creditCoveringPayment : null);
            $monthRemarks = $monthPayments->pluck('remarks')->filter()->unique()->implode(' | ');
            if (!$monthRemarks && $isCreditSettled) {
                $monthRemarks = 'Settled via advance from ' . ($creditCoveringPayment->receipt_no ?? $creditCoveringPayment->payment_id);
            }

            $matrix[] = [
                'month_key'            => $monthKey,
                'month_name'           => $monthName,
                'due_date'             => $dueDate->toDateString(),
                'previous_dues'        => $accumulatedArrears,
                'admission_fee'        => $rowAdmissionFee,
                'transport_fee'        => $rowTransportFee,
                'hostel_fee'           => $rowHostelFee,
                'hostel_breakdown'     => $hostel ? [
                    'room_amount'    => (float) ($hostel->room_monthly_amount ?? $hostel->room?->monthly_fee ?? 0),
                    'mess_amount'    => (float) ($hostel->mess_monthly_amount ?? $hostel->messPlan?->monthly_fee ?? 0),
                    'mess_plan_name' => $hostel->messPlan?->name ?? null,
                ] : null,
                'other_fees'           => $rowOtherFees,
                'other_fees_details'   => $otherFeesDetails,
                'expected_particulars' => $monthParticulars,
                'monthly_total'        => $monthExpected,
                'gross_amount'         => $monthGross,
                'discount'             => $monthDiscount,
                'late_fee'             => $lateFee,
                'total_payable'        => $totalPayable,
                'paid_amount'          => $paidInMonth,
                'balance'              => $balance,
                'payment_id'           => $effectivePayment?->id,
                'receipt_no'           => $effectivePayment?->receipt_no,
                'payment_mode'         => $effectivePayment?->payment_mode,
                'payment_date'         => $effectivePayment?->payment_date?->toDateString(),
                'is_credit_settled'    => $isCreditSettled,
                'remarks'              => $monthRemarks ?: null,
                'is_advance'           => str_starts_with($primaryPayment?->payment_id ?? '', 'PAY-ADV-') || str_contains($monthRemarks ?? '', '[Advance:') || $isCreditSettled,
                'advance_batch_id'     => is_array($primaryPayment?->ledger_snapshot)
                    ? ($primaryPayment->ledger_snapshot['advance_batch_id'] ?? null)
                    : (
                        (str_starts_with($primaryPayment?->payment_id ?? '', 'PAY-ADV-') || str_contains($monthRemarks ?? '', '[Advance:'))
                            ? preg_replace('/-(?:D)?\d+$/', '', $primaryPayment?->receipt_no ?? '')
                            : null
                    ),
                'status'               => $balance <= 0 ? 'paid' : ($paidInMonth > 0 || $monthlyConcession > 0 || $creditConsumedThisMonth > 0 ? 'partial' : 'unpaid'),
                'reverted_payments'    => $formattedCancelled->filter(fn($cp) => $cp['for_month'] === $monthKey)->values()->all(),
                'ad_hoc_charges'       => $adHocCharges->map(fn($c) => [
                    'id'            => $c->id,
                    'name'          => $c->name,
                    'target_column' => $c->target_column,
                    'amount'        => (float) $c->amount,
                    'for_month'     => $c->for_month,
                    'remarks'       => $c->remarks,
                ])->values()->all(),
            ];

            // Carry forward balance as arrears for next row (negative means overpayment credit)
            $accumulatedArrears = $balance;
            $current = $frequency === 'quarterly' ? $current->addMonths(3) : $current->addMonth();
        }

        foreach ($creditBuckets as $bucket) {
            if ($bucket['remaining'] > 0.009) {
                $pid = $bucket['payment']->id;
                $paymentCoverage[$pid]['unallocated_credit'] = round(
                    ($paymentCoverage[$pid]['unallocated_credit'] ?? 0.0) + $bucket['remaining'],
                    2
                );
            }
        }

        return [
            'class'               => $class,
            'frequency'           => $frequency,
            'institutionSettings' => $institutionSettings,
            'periodExpected'      => $periodExpected,
            'grossExpected'       => $grossExpected,
            'totalDiscount'       => $totalDiscount,
            'matrix'              => $matrix,
            'payment_coverage'    => $paymentCoverage,
            'reverted_history'    => $formattedCancelled->values()->all(),
            'total_pending'       => $accumulatedArrears,
            'dues_breakdown'      => $this->calculateDuesBreakdown($matrix, $accumulatedArrears),
            'admission_summary'   => $admissionSummary,
            'one_time_charges'    => $oneTimeCharges,
        ];
    }

    /**
     * Resolve all ledger months covered by a specific FeePayment (direct + advance credit).
     *
     * @return array{covered_months: list<array{month_key: string, month_name: string, amount: float, is_primary: bool}>, unallocated_credit: float}
     */
    public function getPaymentCoverageSummary(User $student, FeePayment $payment): array
    {
        $institutionId = (int) ($payment->institution_id ?? $student->institution_id ?? 0);
        if (!$institutionId) {
            return ['covered_months' => [], 'unallocated_credit' => 0.0];
        }

        $sessionId = null;
        if ($payment->payable_entity_type === 'admission_application' && $payment->payable_entity_id) {
            $app = AdmissionApplication::withoutGlobalScopes()->find($payment->payable_entity_id);
            $sessionId = $app?->session_id ?? $app?->admissionHead?->session_id;
        }
        $sessionId = $sessionId ?: $student->studentProfile?->session_id;

        $effectiveStudent = $this->resolveEffectiveStudentUserForSession($student, $institutionId, $sessionId);
        $matrixResult = $this->getStudentLedgerMatrix($effectiveStudent, $institutionId, $sessionId);

        $coverage = $matrixResult['payment_coverage'][$payment->id] ?? [];

        return [
            'covered_months'     => $coverage['covered_months'] ?? [],
            'unallocated_credit' => (float) ($coverage['unallocated_credit'] ?? 0.0),
        ];
    }

    /**
     * Calculate head-wise breakdown of student's net outstanding dues.
     */
    public function calculateDuesBreakdown(array $matrix, float $totalPending): array
    {
        if ($totalPending <= 0.0) {
            return [
                'total_dues'     => 0.0,
                'transport_due'  => 0.0,
                'hostel_due'     => 0.0,
                'academic_due'   => 0.0,
                'has_dues'       => false,
                'advance_credit' => round(abs(min(0.0, $totalPending)), 2),
            ];
        }

        $remainingPending = $totalPending;
        $transportDue = 0.0;
        $hostelDue = 0.0;

        $reversed = array_reverse($matrix);
        foreach ($reversed as $row) {
            if ($remainingPending <= 0.0) {
                break;
            }

            $tFee = (float) ($row['transport_fee'] ?? 0.0);
            $hFee = (float) ($row['hostel_fee'] ?? 0.0);

            $newCharges = max(0.0, (float) ($row['total_payable'] ?? 0.0) - (float) ($row['previous_dues'] ?? 0.0));
            if ($newCharges <= 0.0) {
                $newCharges = (float) ($row['monthly_total'] ?? 0.0)
                    + (float) ($row['admission_fee'] ?? 0.0)
                    + (float) ($row['hostel_fee'] ?? 0.0)
                    + (float) ($row['other_fees'] ?? 0.0)
                    + (float) ($row['late_fee'] ?? 0.0);
            }

            $unpaidInPeriod = min($remainingPending, $newCharges > 0.0 ? $newCharges : $remainingPending);

            if ($tFee > 0.0) {
                $dueT = min($tFee, $unpaidInPeriod);
                $transportDue += $dueT;
            }

            if ($hFee > 0.0) {
                $remAfterT = max(0.0, $unpaidInPeriod - ($tFee > 0 ? min($tFee, $unpaidInPeriod) : 0));
                $dueH = min($hFee, $remAfterT);
                $hostelDue += $dueH;
            }

            $remainingPending -= $unpaidInPeriod;
        }

        $transportDue = round(min($transportDue, $totalPending), 2);
        $hostelDue = round(min($hostelDue, max(0.0, $totalPending - $transportDue)), 2);
        $academicDue = round(max(0.0, $totalPending - $transportDue - $hostelDue), 2);

        return [
            'total_dues'     => round($totalPending, 2),
            'transport_due'  => $transportDue,
            'hostel_due'     => $hostelDue,
            'academic_due'   => $academicDue,
            'has_dues'       => true,
            'advance_credit' => 0.0,
        ];
    }

    // --- Legacy compatibility methods ---

    public function getExpectedAmountForStudent(User $student): float
    {
        $enrollment = LmsClassEnrollment::where('user_id', $student->id)->where('role', 'student')->where('status', 'active')->with('lmsClass')->first();
        if (!$enrollment) return 0.0;

        $institutionId = $enrollment->lmsClass?->institution_id ?? 0;
        if (!$institutionId) return 0.0;

        $res = $this->getStudentLedgerMatrix($student, $institutionId);
        return $res['periodExpected'] ?? 0.0;
    }

    public function getPeriodDuesForStudent(User $student, string $periodKey, float $expectedAmount = 0.0, ?array $matrixResult = null): array
    {
        $empty = ['expected' => 0.0, 'paid' => 0.0, 'balance' => 0.0, 'previous_dues' => 0.0, 'total_payable' => 0.0, 'late_fee' => 0.0, 'discount' => 0.0, 'monthly_total' => 0.0];

        if ($matrixResult === null) {
            $enrollment = LmsClassEnrollment::where('user_id', $student->id)->where('role', 'student')->where('status', 'active')->with('lmsClass')->first();
            if (! $enrollment) {
                return $empty;
            }
            $institutionId = $enrollment->lmsClass?->institution_id ?? 0;
            $matrixResult = $this->getStudentLedgerMatrix($student, $institutionId);
        }

        if (isset($matrixResult['matrix'])) {
            $row = collect($matrixResult['matrix'])->firstWhere('month_key', $periodKey);
            if ($row) {
                $totalPending = (float) ($matrixResult['total_pending'] ?? 0);
                $rowBalance = (float) ($row['balance'] ?? 0);

                // If student has no pending dues overall, all past months are settled.
                // Otherwise, the effective balance for any period cannot exceed the net total pending dues.
                if ($totalPending <= 0) {
                    $effectiveBalance = 0.0;
                } else {
                    $effectiveBalance = min($rowBalance, $totalPending);
                }

                return [
                    'expected' => $row['monthly_total'],
                    'paid' => $row['paid_amount'],
                    'balance' => $effectiveBalance,
                    'previous_dues' => $row['previous_dues'],
                    'total_payable' => $row['total_payable'],
                    'late_fee' => $row['late_fee'],
                    'discount' => $row['discount'],
                    'monthly_total' => $row['monthly_total'],
                ];
            }
        }

        return $empty;
    }

    protected static array $resolvedClassCache = [];

    public function resolveStudentClass(User $student, int $institutionId, ?int $streamId = null, ?int $sessionId = null): ?LmsClass
    {
        $cacheKey = $student->id . '_' . ($streamId ?? 'none') . '_' . ($sessionId ?? 'current');
        if (isset(self::$resolvedClassCache[$cacheKey])) {
            return self::$resolvedClassCache[$cacheKey];
        }

        $query = LmsClassEnrollment::where('user_id', $student->id)
            ->where('role', 'student')
            ->with(['lmsClass.stream']);

        if ($sessionId) {
            $query->whereHas('lmsClass', fn($q) => $q->where('session_id', $sessionId));
        }

        $enrollments = $query->get();

        $class = null;

        if ($enrollments->isNotEmpty()) {
            // 1. Highest priority: Active enrollment matching the requested stream (e.g. from student profile/app)
            if ($streamId) {
                $class = $enrollments->filter(fn($e) => $e->status === 'active' && (int) $e->lmsClass?->stream_id === (int) $streamId)
                    ->sortByDesc('id')
                    ->first()?->lmsClass;
            }

            // 2. Second priority: Any active enrollment for this session (latest first)
            if (!$class) {
                $class = $enrollments->filter(fn($e) => $e->status === 'active')
                    ->sortByDesc('id')
                    ->first()?->lmsClass;
            }

            // 3. Third priority: Any enrollment matching the requested stream (latest first)
            if (!$class && $streamId) {
                $class = $enrollments->filter(fn($e) => (int) $e->lmsClass?->stream_id === (int) $streamId)
                    ->sortByDesc('id')
                    ->first()?->lmsClass;
            }

            // 4. Fourth priority: Latest enrollment in this session
            if (!$class) {
                $class = $enrollments->sortByDesc('id')->first()?->lmsClass;
            }
        }

        if (!$class && $sessionId) {
            // Check student_transitions for class in that session
            $transition = \App\Models\StudentTransition::where('user_id', $student->id)
                ->where(function($q) use ($sessionId) {
                    $q->where('from_session_id', $sessionId)
                      ->orWhere('to_session_id', $sessionId);
                })
                ->latest('id')
                ->first();
            if ($transition) {
                $classId = ((int) $transition->from_session_id === (int) $sessionId) ? $transition->from_class_id : $transition->to_class_id;
                if ($classId) {
                    $class = LmsClass::with('stream')->find($classId);
                }
            }
        }

        if (!$class && $streamId) {
            $classQuery = LmsClass::where('stream_id', $streamId)
                ->where('institution_id', $institutionId);
            if ($sessionId) {
                $class = (clone $classQuery)->where('session_id', $sessionId)->first();
            }
            if (!$class) {
                $class = $classQuery->first();
            }
        }

        self::$resolvedClassCache[$cacheKey] = $class;
        return $class;
    }

    /**
     * Get all session IDs associated with the student (profile, transitions, enrollments, applications, linked users).
     */
    public function getStudentAssociatedSessionIds(User $student, int $institutionId): array
    {
        $studentId = $student->id;
        $linkedUserIds = collect([$studentId]);

        // If this user has re-admission applications, find linked original users
        $readmissionApps = AdmissionApplication::where('user_id', $studentId)
            ->where('application_type', 're-admission')
            ->get();

        foreach ($readmissionApps as $rApp) {
            if (!empty($rApp->student_profile_id)) {
                $origUserId = StudentProfile::where('id', $rApp->student_profile_id)->value('user_id');
                if ($origUserId) {
                    $linkedUserIds->push($origUserId);
                }
            }
            $prefs = is_array($rApp->subject_preferences) ? $rApp->subject_preferences : [];
            if (!empty($prefs['student_profile_id'])) {
                $origUserId = StudentProfile::where('id', $prefs['student_profile_id'])->value('user_id');
                if ($origUserId) {
                    $linkedUserIds->push($origUserId);
                }
            }
        }

        // Also check by name, soundex, father name and normalized mobile for any duplicate/original student user in the same institution
        $cleanMobile = preg_replace('/\D/', '', (string) ($student->mobile ?: $student->studentProfile?->mobile ?: ''));
        $last10 = strlen($cleanMobile) >= 10 ? substr($cleanMobile, -10) : '';
        $studentName = strtolower(trim((string) $student->name));
        $fatherName = strtolower(trim((string) ($student->studentProfile?->father_name ?? '')));

        if (!empty($last10)) {
            $otherUserIds = User::where('institution_id', $institutionId)
                ->where('id', '!=', $studentId)
                ->where(function ($q) use ($studentName, $fatherName) {
                    $q->where(function ($nq) use ($studentName) {
                        $nq->whereRaw('LOWER(TRIM(name)) = ?', [$studentName])
                           ->orWhereRaw('SOUNDEX(name) = SOUNDEX(?)', [$studentName]);
                    });
                    if (!empty($fatherName)) {
                        $q->whereHas('studentProfile', function ($sp) use ($fatherName) {
                            $sp->whereRaw('LOWER(TRIM(father_name)) = ?', [$fatherName]);
                        });
                    }
                })
                ->where(function ($q) use ($last10) {
                    $q->where('mobile', $last10)
                      ->orWhere('mobile', '+91' . $last10)
                      ->orWhere('mobile', '91' . $last10)
                      ->orWhereHas('studentProfile', function ($sp) use ($last10) {
                          $sp->where('mobile', $last10)
                             ->orWhere('mobile', '+91' . $last10)
                             ->orWhere('mobile', '91' . $last10);
                      });
                })
                ->pluck('id');
            $linkedUserIds = $linkedUserIds->merge($otherUserIds);
        }

        $allUserIds = $linkedUserIds->unique()->values()->all();

        // 1. Current student profile session
        $sessions = collect([$student->studentProfile?->session_id]);

        // 2. Profiles of linked users
        $sessions = $sessions->merge(StudentProfile::whereIn('user_id', $allUserIds)->pluck('session_id'));

        // 3. student_transitions (both from_session_id and to_session_id)
        $transitions = \App\Models\StudentTransition::whereIn('user_id', $allUserIds)->get();
        $sessions = $sessions->merge($transitions->pluck('from_session_id'))
                             ->merge($transitions->pluck('to_session_id'));

        // Include preceding session for re-admitted students if from_session_id was null
        foreach ($transitions as $tr) {
            if ($tr->type === 'readmission' && $tr->to_session_id) {
                if ($tr->from_session_id) {
                    $sessions->push($tr->from_session_id);
                } else {
                    $toSess = Session::withoutGlobalScope('institution_scope')->find($tr->to_session_id);
                    if ($toSess) {
                        $prevSessId = Session::withoutGlobalScope('institution_scope')
                            ->where('institution_id', $institutionId)
                            ->where('start_year', '<', $toSess->start_year)
                            ->orderByDesc('start_year')
                            ->value('id');
                        if ($prevSessId) {
                            $sessions->push($prevSessId);
                        }
                    }
                }
            }
        }

        // 4. lms_class_enrollments
        $classSessions = \Illuminate\Support\Facades\DB::table('lms_class_enrollments')
            ->join('lms_classes', 'lms_class_enrollments.lms_class_id', '=', 'lms_classes.id')
            ->whereIn('lms_class_enrollments.user_id', $allUserIds)
            ->pluck('lms_classes.session_id');
        $sessions = $sessions->merge($classSessions);

        // 5. student_fee_period_balances
        $sessions = $sessions->merge(\Illuminate\Support\Facades\DB::table('student_fee_period_balances')->whereIn('user_id', $allUserIds)->pluck('session_id'));

        // 6. admission_applications
        $sessions = $sessions->merge(\Illuminate\Support\Facades\DB::table('admission_applications')->whereIn('user_id', $allUserIds)->pluck('session_id'));

        return $sessions->filter()->unique()->values()->all();
    }

    /**
     * If querying a specific session that belongs to a linked historical user, return that user.
     */
    public function resolveEffectiveStudentUserForSession(User $student, int $institutionId, ?int $sessionId = null): User
    {
        if (!$sessionId || (int) $student->studentProfile?->session_id === (int) $sessionId) {
            return $student;
        }

        $targetSession = Session::withoutGlobalScope('institution_scope')->find($sessionId);

        // 1. If this student user record itself had an active profile, class enrollment, or balance in that session
        $hasSessionRecords = StudentProfile::where('user_id', $student->id)
            ->where('session_id', $sessionId)
            ->exists()
            || \Illuminate\Support\Facades\DB::table('lms_class_enrollments')
                ->join('lms_classes', 'lms_class_enrollments.lms_class_id', '=', 'lms_classes.id')
                ->where('lms_class_enrollments.user_id', $student->id)
                ->where('lms_classes.session_id', $sessionId)
                ->exists()
            || \Illuminate\Support\Facades\DB::table('student_fee_period_balances')
                ->where('user_id', $student->id)
                ->where('session_id', $sessionId)
                ->exists();

        if ($hasSessionRecords) {
            return $student;
        }

        // 2. If this student has re-admission applications that explicitly linked an original student profile ID
        $readmissionApps = AdmissionApplication::where('user_id', $student->id)
            ->where('application_type', 're-admission')
            ->get();

        foreach ($readmissionApps as $rApp) {
            $origProfileId = $rApp->student_profile_id ?? ($rApp->subject_preferences['student_profile_id'] ?? null);
            if ($origProfileId) {
                $origProfile = StudentProfile::find($origProfileId);
                if ($origProfile && (int) $origProfile->session_id === (int) $sessionId && $origProfile->user_id && (int) $origProfile->user_id !== (int) $student->id) {
                    $origUser = User::find($origProfile->user_id);
                    if ($origUser) {
                        return $origUser;
                    }
                }
            }
        }

        // 3. Fallback: match by name, soundex, father name and verified 10-digit mobile number across users and student_profiles
        $fatherName = strtolower(trim((string) ($student->studentProfile?->father_name ?? '')));
        if (empty($fatherName)) {
            $appFather = AdmissionApplication::where('user_id', $student->id)->whereNotNull('father_name')->value('father_name');
            $fatherName = strtolower(trim((string) $appFather));
        }

        // Without a known father name, cross-session fuzzy matching by common name (e.g. "Ayush Kumar") is dangerous and must be skipped
        if (empty($fatherName)) {
            return $student;
        }

        $cleanMobile = preg_replace('/\D/', '', (string) ($student->mobile ?: $student->studentProfile?->mobile ?: ''));
        $last10 = strlen($cleanMobile) >= 10 ? substr($cleanMobile, -10) : '';

        // If mobile is shared across multiple students (e.g. school placeholder number like 9122214400),
        // fallback to father_mobile if available, otherwise do not match on a shared placeholder number!
        if (!empty($last10)) {
            $sharedCount = \App\Models\StudentProfile::where('institution_id', $institutionId)
                ->where(function ($q) use ($last10) {
                    $q->where('mobile', 'like', "%{$last10}")
                      ->orWhere('father_mobile', 'like', "%{$last10}");
                })->count();

            if ($sharedCount > 1) {
                $cleanFatherMobile = preg_replace('/\D/', '', (string) ($student->studentProfile?->father_mobile ?? ''));
                if (strlen($cleanFatherMobile) >= 10) {
                    $last10 = substr($cleanFatherMobile, -10);
                } else {
                    $last10 = '';
                }
            }
        }

        if (!empty($last10)) {
            $studentName = strtolower(trim((string) $student->name));
            $linkedUser = User::where('institution_id', $institutionId)
                ->where('id', '!=', $student->id)
                ->where(function ($q) use ($studentName) {
                    $q->whereRaw('LOWER(TRIM(name)) = ?', [$studentName])
                       ->orWhereRaw('SOUNDEX(name) = SOUNDEX(?)', [$studentName]);
                })
                ->whereHas('studentProfile', function ($sp) use ($fatherName) {
                    $sp->whereRaw('LOWER(TRIM(father_name)) = ?', [$fatherName]);
                })
                ->where(function ($q) use ($last10) {
                    $q->where('mobile', $last10)
                      ->orWhere('mobile', '+91' . $last10)
                      ->orWhere('mobile', '91' . $last10)
                      ->orWhereHas('studentProfile', function ($sp) use ($last10) {
                          $sp->where('mobile', $last10)
                             ->orWhere('mobile', '+91' . $last10)
                             ->orWhere('mobile', '91' . $last10)
                             ->orWhere('father_mobile', $last10)
                             ->orWhere('father_mobile', '+91' . $last10)
                             ->orWhere('father_mobile', '91' . $last10);
                      });
                })
                ->whereHas('studentProfile', function ($q) use ($sessionId) {
                    $q->where('session_id', $sessionId);
                })
                ->first();

            if ($linkedUser) {
                return $linkedUser;
            }
        }

        return $student;
    }

    public function resolveFrequencyForStudent(User $student, int $institutionId, ?LmsClass $class = null): string
    {
        $settings = $this->getSettings($institutionId);
        $class = $class ?? $this->resolveStudentClass($student, $institutionId, $student->studentProfile?->stream_id);

        $profile = $student->studentProfile?->feeRegulationProfile;

        return $profile?->fee_collection_frequency
            ?? $class?->fee_collection_frequency
            ?? $settings['fee_collection_frequency']
            ?? 'monthly';
    }

    /**
     * @return list<string>
     */
    public function getPeriodKeysInRangeForFrequency(string $from, string $to, string $frequency): array
    {
        $start = Carbon::createFromFormat('Y-m', $from)->startOfMonth();
        $end = Carbon::createFromFormat('Y-m', $to)->startOfMonth();
        $keys = [];
        $current = $start->copy();

        while ($current->lte($end)) {
            $keys[] = $current->format('Y-m');
            $frequency === 'quarterly' ? $current->addMonths(3) : $current->addMonth();
        }

        return array_values(array_unique($keys));
    }

    /**
     * @return list<string>
     */
    public function getPeriodKeysInRangeForStudent(User $student, int $institutionId, string $from, string $to): array
    {
        $frequency = $this->resolveFrequencyForStudent($student, $institutionId);

        return $this->getPeriodKeysInRangeForFrequency($from, $to, $frequency);
    }

    /**
     * @return list<int>
     */
    public function getInstitutionIdsWithFeeCollection(): array
    {
        return Setting::withoutGlobalScope('institution_scope')
            ->where('setting_group', self::SETTING_GROUP)
            ->whereNotNull('institution_id')
            ->distinct()
            ->pluck('institution_id')
            ->map(fn ($id) => (int) $id)
            ->values()
            ->all();
    }

    /**
     * @return list<array{period_key: string, due_date: string}>
     */
    public function getPeriodsDueForReminder(int $institutionId): array
    {
        $settings = $this->getSettings($institutionId);
        $frequency = $settings['fee_collection_frequency'] ?? 'monthly';
        $today = now()->startOfDay();
        $windowEnd = $today->copy()->addDays((int) ($settings['reminder_days_before_due'] ?? 3));
        $from = $today->copy()->subMonths($frequency === 'quarterly' ? 3 : 1)->format('Y-m');
        $to = $windowEnd->format('Y-m');
        $keys = $this->getPeriodKeysInRangeForFrequency($from, $to, $frequency);

        $periods = [];
        foreach ($keys as $periodKey) {
            $dueDate = $this->getDueDateForPeriod($institutionId, $periodKey, $frequency);
            if ($dueDate->gte($today) && $dueDate->lte($windowEnd)) {
                $periods[] = [
                    'period_key' => $periodKey,
                    'due_date' => $dueDate->toDateString(),
                ];
            }
        }

        return $periods;
    }

    /**
     * @return list<array{period_key: string, due_date: string}>
     */
    public function getPeriodsOverdueForReminder(int $institutionId): array
    {
        $settings = $this->getSettings($institutionId);
        $frequency = $settings['fee_collection_frequency'] ?? 'monthly';
        $today = now()->startOfDay();
        $cutoff = $today->copy()->subDays((int) ($settings['overdue_reminder_after_days'] ?? 7));
        $from = $today->copy()->subMonths($frequency === 'quarterly' ? 15 : 15)->format('Y-m');
        $to = $today->format('Y-m');
        $keys = $this->getPeriodKeysInRangeForFrequency($from, $to, $frequency);

        $periods = [];
        foreach ($keys as $periodKey) {
            $dueDate = $this->getDueDateForPeriod($institutionId, $periodKey, $frequency);
            if ($dueDate->lt($cutoff)) {
                $periods[] = [
                    'period_key' => $periodKey,
                    'due_date' => $dueDate->toDateString(),
                ];
            }
        }

        return $periods;
    }

    public function calculateLateFeeForPeriod(int $institutionId, string $periodKey, float $baseAmount, ?array $settings = null, ?string $frequency = null): float
    {
        $settings = $settings ?? $this->getSettings($institutionId);
        $dueDate = $this->getDueDateForPeriod($institutionId, $periodKey, $frequency);
        $lateFeeDue = $dueDate->copy()->addDays((int) ($settings['late_fee_after_days'] ?? 10));
        if (now()->startOfDay()->gt($lateFeeDue)) {
            return $this->engine->calculateLateFee($settings, $baseAmount);
        }

        return 0.0;
    }

    /**
     * @return list<array<string,mixed>>
     */
    public function getProjectedPeriodBalances(User $student, int $institutionId, ?int $sessionId = null, ?string $fromPeriod = null, ?string $toPeriod = null): array
    {
        $query = StudentFeePeriodBalance::query()
            ->where('institution_id', $institutionId)
            ->where('user_id', $student->id)
            ->where('period_key', '!=', 'arrears');

        if ($sessionId) {
            $query->where('session_id', $sessionId);
        }
        if ($fromPeriod) {
            $query->where('period_key', '>=', $fromPeriod);
        }
        if ($toPeriod) {
            $query->where('period_key', '<=', $toPeriod);
        }

        $paymentsByPeriod = $this->getPeriodPaymentMetadataForStudent($student);

        return $query->orderBy('period_key')->get()->map(function (StudentFeePeriodBalance $row) use ($paymentsByPeriod) {
            $paymentMeta = $paymentsByPeriod[$row->period_key] ?? [];

            return [
                'month_key' => $row->period_key,
                'month_name' => $row->period_key,
                'due_date' => null,
                'previous_dues' => (float) $row->opening_balance,
                'expected_particulars' => [],
                'monthly_total' => (float) $row->period_fee,
                'gross_amount' => (float) $row->period_fee + (float) $row->discount,
                'discount' => (float) $row->discount,
                'late_fee' => (float) $row->late_fee,
                'total_payable' => (float) $row->total_payable,
                'paid_amount' => (float) $row->paid_amount,
                'balance' => (float) $row->closing_balance,
                'payment_id' => $paymentMeta['payment_id'] ?? null,
                'receipt_no' => $paymentMeta['receipt_no'] ?? null,
                'payment_mode' => $paymentMeta['payment_mode'] ?? null,
                'payment_date' => $paymentMeta['payment_date'] ?? null,
                'status' => (float) $row->closing_balance <= 0 ? 'paid' : ((float) $row->paid_amount > 0 ? 'partial' : 'unpaid'),
            ];
        })->all();
    }

    /**
     * Merge projected balance rows into computed ledger rows while preserving payment metadata.
     *
     * @param  list<array<string,mixed>>  $computedMatrix
     * @param  list<array<string,mixed>>  $projectedRows
     * @return list<array<string,mixed>>
     */
    public function mergeLedgerMatrixWithProjected(array $computedMatrix, array $projectedRows): array
    {
        if ($projectedRows === []) {
            return $computedMatrix;
        }

        $projectedByKey = collect($projectedRows)->keyBy('month_key');
        $computedKeys = collect($computedMatrix)->pluck('month_key')->filter()->all();

        $merged = collect($computedMatrix)->map(function (array $row) use ($projectedByKey) {
            $key = $row['month_key'] ?? null;
            if (!$key || !$projectedByKey->has($key)) {
                return $row;
            }

            $projected = $projectedByKey->get($key);

            return array_merge($row, [
                'previous_dues' => $projected['previous_dues'],
                'monthly_total' => $projected['monthly_total'],
                'gross_amount' => $projected['gross_amount'],
                'discount' => $projected['discount'],
                'late_fee' => $projected['late_fee'],
                'total_payable' => $projected['total_payable'],
                'paid_amount' => $projected['paid_amount'],
                'balance' => $projected['balance'],
                'status' => $projected['status'],
                'payment_id' => $row['payment_id'] ?? $projected['payment_id'] ?? null,
                'receipt_no' => $row['receipt_no'] ?? $projected['receipt_no'] ?? null,
                'payment_mode' => $row['payment_mode'] ?? $projected['payment_mode'] ?? null,
                'payment_date' => $row['payment_date'] ?? $projected['payment_date'] ?? null,
                'is_credit_settled' => $row['is_credit_settled'] ?? false,
                'due_date' => $row['due_date'] ?? $projected['due_date'] ?? null,
                'month_name' => $row['month_name'] ?? $projected['month_name'] ?? null,
                'expected_particulars' => $row['expected_particulars'] ?? $projected['expected_particulars'] ?? [],
                'reverted_payments' => $row['reverted_payments'] ?? $projected['reverted_payments'] ?? [],
            ]);
        })->values()->all();

        foreach ($projectedRows as $projected) {
            $key = $projected['month_key'] ?? null;
            if ($key && !in_array($key, $computedKeys, true)) {
                $merged[] = $projected;
            }
        }

        return $merged;
    }

    /**
     * @return array<string, array{payment_id: int|null, receipt_no: string|null, payment_mode: string|null, payment_date: string|null}>
     */
    private function getPeriodPaymentMetadataForStudent(User $student): array
    {
        $payments = FeePayment::query()
            ->where('user_id', $student->id)
            ->whereIn('payment_status', ['paid', 'success'])
            ->orderBy('payment_date', 'asc')
            ->get();

        $metadata = [];

        foreach ($payments as $payment) {
            $periodKey = $payment->for_month;
            if (!$periodKey && $payment->payment_date) {
                $periodKey = $payment->payment_date->format('Y-m');
            }
            if (!$periodKey || isset($metadata[$periodKey])) {
                continue;
            }

            $metadata[$periodKey] = [
                'payment_id' => $payment->id,
                'receipt_no' => $payment->receipt_no,
                'payment_mode' => $payment->payment_mode,
                'payment_date' => $payment->payment_date?->toDateString(),
            ];
        }

        return $metadata;
    }

    /**
     * Normalized shape for fee reminder notifications (mail / push / templates).
     *
     * @param  array<string, float>  $periodDues  Output of getPeriodDuesForStudent
     * @return array<string, float>
     */
    public function ledgerBreakdownForReminder(array $periodDues): array
    {
        return [
            'previous_dues' => (float) ($periodDues['previous_dues'] ?? 0),
            'total_payable' => (float) ($periodDues['total_payable'] ?? 0),
            'late_fee' => (float) ($periodDues['late_fee'] ?? 0),
            'period_fee' => (float) ($periodDues['monthly_total'] ?? $periodDues['expected'] ?? 0),
            'paid_in_period' => (float) ($periodDues['paid'] ?? 0),
            'discount' => (float) ($periodDues['discount'] ?? 0),
        ];
    }

    /**
     * Build one consolidated overdue/unpaid summary across all overdue periods for a student.
     *
     * @return array{period_label: string, expected: float, balance: float, breakdown: array<string, float>}|null
     */
    public function getConsolidatedOverdueSummary(
        User $student,
        int $institutionId,
        ?int $sessionId = null,
        ?Carbon $cutoffDate = null,
        ?string $upToPeriod = null,
        ?array $matrixResult = null
    ): ?array {
        $matrixResult ??= $this->getStudentLedgerMatrix($student, $institutionId, $sessionId);
        if (isset($matrixResult['error'])) {
            return null;
        }

        $totalPending = (float) ($matrixResult['total_pending'] ?? 0);
        if ($totalPending <= 0.009) {
            return null;
        }

        $unpaidRows = [];
        foreach (($matrixResult['matrix'] ?? []) as $row) {
            $monthKey = (string) ($row['month_key'] ?? '');
            if ($monthKey === '') {
                continue;
            }
            if ($upToPeriod && $upToPeriod !== 'all' && strcmp($monthKey, $upToPeriod) > 0) {
                continue;
            }
            if ($cutoffDate !== null && !empty($row['due_date'])) {
                if (Carbon::parse($row['due_date'])->gte($cutoffDate)) {
                    continue;
                }
            }
            if (($row['status'] ?? '') === 'paid' || (float) ($row['balance'] ?? 0) <= 0.009) {
                continue;
            }
            $unpaidRows[] = $row;
        }

        if (empty($unpaidRows)) {
            return null;
        }

        $firstRow = $unpaidRows[0];
        $latestRow = $unpaidRows[count($unpaidRows) - 1];
        $combinedBalance = min((float) ($latestRow['balance'] ?? 0), $totalPending);
        if ($combinedBalance <= 0.009) {
            return null;
        }

        $firstLabel = (string) ($firstRow['month_name'] ?? $firstRow['month_key']);
        $lastLabel = (string) ($latestRow['month_name'] ?? $latestRow['month_key']);
        $periodLabel = count($unpaidRows) === 1
            ? $firstLabel
            : "{$firstLabel} – {$lastLabel} (" . count($unpaidRows) . ' Months)';

        $periodFeeSum = 0.0;
        $lateFeeSum = 0.0;
        $discountSum = 0.0;
        $paidSum = 0.0;

        foreach ($unpaidRows as $r) {
            $periodFeeSum += (float) ($r['monthly_total'] ?? 0)
                + (float) ($r['admission_fee'] ?? 0)
                + (float) ($r['other_fees'] ?? 0);
            $lateFeeSum += (float) ($r['late_fee'] ?? 0);
            $discountSum += (float) ($r['discount'] ?? 0);
            $paidSum += (float) ($r['paid_amount'] ?? 0);
        }

        return [
            'period_label' => $periodLabel,
            'expected'     => round($periodFeeSum, 2),
            'balance'      => round($combinedBalance, 2),
            'breakdown'    => [
                'previous_dues'  => round((float) ($firstRow['previous_dues'] ?? 0), 2),
                'period_fee'     => round($periodFeeSum, 2),
                'late_fee'       => round($lateFeeSum, 2),
                'discount'       => round($discountSum, 2),
                'total_payable'  => round((float) ($latestRow['total_payable'] ?? $combinedBalance), 2),
                'paid_in_period' => round($paidSum, 2),
            ],
        ];
    }

    /**
     * Informational admission-fee columns repeated on each matrix row.
     *
     * @return array{admission_fee: float, transport_fee: float, hostel_fee: float, other_fees: float, discount: float}
     */
    private function resolveAdmissionFeeDisplay(AdmissionApplication $admissionApp, array $admissionSummary, float $periodExpected = 0.0, array $oneTimeCharges = []): array
    {
        $transportFee = (float) ($admissionSummary['transport_amount'] ?? 0);
        $hostelFee = (float) ($admissionSummary['hostel_amount'] ?? 0);
        $admissionFee = 0.0;
        $otherFees = 0.0;
        $discount = (float) ($admissionSummary['discount_amount'] ?? 0);

        $institutionId = $admissionApp->institution_id;
        $recurringFeeTypeIds = \App\Models\FeeType::where('institution_id', $institutionId)
            ->where('category', 'recurring')
            ->pluck('id')
            ->all();

        $safeName = function($name) {
            if (is_array($name)) {
                $name = $name['en'] ?? $name['name'] ?? reset($name) ?? '';
            }
            return strtolower(trim((string) $name));
        };

        $isRecurring = function($item) use ($safeName, $recurringFeeTypeIds) {
            $type = strtolower((string) ($item['type'] ?? ''));
            $category = strtolower((string) ($item['category'] ?? ''));
            $feeTypeId = $item['fee_type_id'] ?? null;
            $name = $safeName($item['name'] ?? '');

            if (in_array($type, ['transport', 'hostel', 'discount', 'inventory']) || 
                in_array($category, ['transport', 'hostel', 'discount', 'inventory', 'refundable'])) {
                return false;
            }
            if (preg_match('/\b(transport|bus|van|hostel|mess)\b/i', $name)) {
                return false;
            }

            if ($category === 'recurring' || $type === 'recurring') {
                return true;
            }

            if ($feeTypeId && in_array($feeTypeId, $recurringFeeTypeIds)) {
                return true;
            }

            return in_array($name, [
                'monthly fee', 'fees', 'tuition', 'tuition fee', 'monthly tuition', 
                'academic fee', 'course fee', 'coaching fee', 'coaching'
            ]);
        };

        if (! empty($oneTimeCharges)) {
            foreach ($oneTimeCharges as $item) {
                $amount = (float) ($item['amount'] ?? 0);
                $category = strtolower((string) ($item['category'] ?? ''));
                if ($category === 'inventory') {
                    $otherFees += $amount;
                } else {
                    $admissionFee += $amount;
                }
            }

            if ($periodExpected <= 0 && is_array($admissionApp->fee_breakdown)) {
                foreach ($admissionApp->fee_breakdown as $item) {
                    if ($isRecurring($item)) {
                        $otherFees += (float) ($item['amount'] ?? 0);
                    }
                }
            }
        } elseif (is_array($admissionApp->fee_breakdown) && ! empty($admissionApp->fee_breakdown)) {
            foreach ($admissionApp->fee_breakdown as $item) {
                $amount = (float) ($item['amount'] ?? 0);
                $type = strtolower((string) ($item['type'] ?? ''));
                $category = strtolower((string) ($item['category'] ?? ''));
                $name = $safeName($item['name'] ?? '');

                if ($type === 'discount' || $category === 'discount') {
                    $discount += $amount;
                } elseif ($type === 'transport' || $category === 'transport' || preg_match('/\b(transport|bus|van)\b/i', $name)) {
                    if ($transportFee <= 0) {
                        $transportFee = $amount;
                    }
                } elseif ($type === 'hostel' || $category === 'hostel' || preg_match('/\b(hostel|mess)\b/i', $name)) {
                    if ($hostelFee <= 0) {
                        $hostelFee = $amount;
                    }
                } elseif ($type === 'inventory' || $category === 'inventory') {
                    $otherFees += $amount;
                } elseif ($isRecurring($item)) {
                    if ($periodExpected <= 0) {
                        $otherFees += $amount;
                    }
                } else {
                    $admissionFee += $amount;
                }
            }
        } else {
            $amount = (float) ($admissionSummary['total_amount'] ?? 0);
            $admissionFee = max(0, $amount - $transportFee - $hostelFee);
        }

        return [
            'admission_fee' => $admissionFee,
            'transport_fee' => $transportFee,
            'hostel_fee'    => $hostelFee,
            'other_fees'    => $otherFees,
            'discount'      => $discount,
        ];
    }

    /**
     * Generate common stream name aliases (e.g. "Nursery" <-> "NUR", "Class I" <-> "I", etc.)
     */
    public static function getStreamNameAliases(string $name): array
    {
        $name = trim($name);
        $aliases = [$name];

        $romanMap = [
            '1' => 'I', '2' => 'II', '3' => 'III', '4' => 'IV', '5' => 'V',
            '6' => 'VI', '7' => 'VII', '8' => 'VIII', '9' => 'IX', '10' => 'X',
            '11' => 'XI', '12' => 'XII'
        ];
        $invRoman = array_flip($romanMap);

        $clean = preg_replace('/^(Class|Std|Grade)\s+/i', '', $name);
        if ($clean !== $name) {
            $aliases[] = $clean;
        }

        $upperClean = strtoupper($clean);
        if (isset($invRoman[$upperClean])) {
            $digit = $invRoman[$upperClean];
            $aliases[] = (string) $digit;
            $aliases[] = "Class {$digit}";
            $aliases[] = "Class {$upperClean}";
        } elseif (isset($romanMap[$clean])) {
            $roman = $romanMap[$clean];
            $aliases[] = $roman;
            $aliases[] = "Class {$roman}";
            $aliases[] = "Class {$clean}";
        }

        if (in_array(strtoupper($clean), ['NUR', 'NURSERY', 'NUR.', 'PRE-NUR', 'PRE-NURSERY'])) {
            $aliases = array_merge($aliases, ['NUR', 'Nursery', 'Nur', 'Nur.', 'Pre-Nur', 'Pre-Nursery']);
        }

        if (in_array(strtoupper(str_replace('.', '', $clean)), ['LKG', 'LOWER KG', 'KG1', 'KG 1'])) {
            $aliases = array_merge($aliases, ['LKG', 'L.K.G.', 'Lower KG', 'KG-1', 'KG 1']);
        }

        if (in_array(strtoupper(str_replace('.', '', $clean)), ['UKG', 'UPPER KG', 'KG2', 'KG 2'])) {
            $aliases = array_merge($aliases, ['UKG', 'U.K.G.', 'Upper KG', 'KG-2', 'KG 2']);
        }

        return array_values(array_unique($aliases));
    }
}
