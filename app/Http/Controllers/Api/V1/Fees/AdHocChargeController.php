<?php

namespace App\Http\Controllers\Api\V1\Fees;

use App\Http\Controllers\Controller;
use App\Models\FeeType;
use App\Models\StudentAdHocCharge;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdHocChargeController extends Controller
{
    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        if (!$request->user()->isSuperAdmin() && !$request->user()->hasAnyAbility(['create_adhoc_charges', 'collect_fees', 'edit_fee_ledger'])) {
            return response()->json(['message' => 'You do not have permission to create ad-hoc charges.'], 403);
        }

        $validated = $request->validate([
            'institution_id' => 'required|exists:institutions,id',
            'target_type' => 'nullable|string|in:class,all',
            'user_ids' => 'nullable|array',
            'user_ids.*' => 'exists:users,id',
            'name' => 'required|string|max:150',
            'target_column' => 'nullable|string|max:100',
            'amount'  => 'required|numeric',
            'for_month' => 'nullable|date_format:Y-m',
            'months' => 'nullable|array',
            'months.*' => 'date_format:Y-m',
            'remarks' => 'nullable|string',
        ]);

        $userIds = $validated['user_ids'] ?? [];

        // If target_type is 'all' and no user_ids explicitly passed, fetch all active students of the institution
        if (($validated['target_type'] ?? '') === 'all' && empty($userIds)) {
            $userIds = User::whereHas('roles', function ($q) use ($validated) {
                $q->where('roles.key', 'student')
                  ->where('user_roles.institution_id', $validated['institution_id']);
            })->where('status', 1)->pluck('id')->toArray();
        }

        if (empty($userIds)) {
            return response()->json([
                'message' => 'No eligible students selected or found to assign charges.',
            ], 422);
        }

        $targetMonths = !empty($validated['months']) 
            ? $validated['months'] 
            : (!empty($validated['for_month']) ? [$validated['for_month']] : []);

        if (empty($targetMonths)) {
            return response()->json(['message' => 'At least one month must be selected.'], 422);
        }

        $now = now();
        $authUserId = $request->user()->id;
        $institutionId = $validated['institution_id'];
        $name = $validated['name'];
        $targetColumn = $validated['target_column'] ?? null;
        $amount = (float) $validated['amount'];
        $remarks = $validated['remarks'] ?? null;

        $charges = [];
        foreach ($userIds as $userId) {
            foreach ($targetMonths as $monthKey) {
                $charges[] = [
                    'institution_id' => $institutionId,
                    'user_id' => $userId,
                    'name' => $name,
                    'target_column' => $targetColumn,
                    'amount' => $amount,
                    'for_month' => $monthKey,
                    'remarks' => $remarks,
                    'created_by' => $authUserId,
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
            }
        }

        DB::transaction(function () use ($charges) {
            foreach (array_chunk($charges, 250) as $chunk) {
                StudentAdHocCharge::insert($chunk);
            }
        });

        \App\Services\FeeCollectionService::clearCache();

        $monthCount = count($targetMonths);
        return response()->json([
            'message' => count($charges) . " ad-hoc charges assigned successfully across {$monthCount} month(s).",
        ], 201);
    }

    public function batches(Request $request)
    {
        if (!$request->user()->isSuperAdmin() && !$request->user()->hasAnyAbility(['view_adhoc_charges', 'view_student_ledger', 'collect_fees'])) {
            return response()->json(['message' => 'You do not have permission to view ad-hoc charges.'], 403);
        }

        $institutionId = $request->input('institution_id')
            ?? \App\Support\InstitutionContext::getActiveInstitutionId($request->user());

        if (!$institutionId) {
            return response()->json(['message' => 'Institution context required.'], 422);
        }

        $batches = StudentAdHocCharge::query()
            ->where('institution_id', $institutionId)
            ->selectRaw('
                name,
                target_column,
                amount,
                for_month,
                DATE(created_at) as assignment_date,
                created_by,
                COUNT(*) as student_count,
                SUM(amount) as total_amount,
                MIN(created_at) as created_at
            ')
            ->groupBy('name', 'target_column', 'amount', 'for_month', 'assignment_date', 'created_by')
            ->orderByDesc('created_at')
            ->get()
            ->map(function ($b) {
                $creator = $b->created_by ? User::find($b->created_by) : null;
                return [
                    'name' => $b->name,
                    'target_column' => $b->target_column,
                    'amount' => (float) $b->amount,
                    'for_month' => $b->for_month,
                    'assignment_date' => $b->assignment_date,
                    'student_count' => (int) $b->student_count,
                    'total_amount' => (float) $b->total_amount,
                    'created_at' => $b->created_at,
                    'creator_name' => $creator?->name ?? 'Admin',
                ];
            });

        $chargeNames = StudentAdHocCharge::where('institution_id', $institutionId)
            ->distinct()
            ->pluck('name')
            ->filter()
            ->values();

        // Build existing ledger column options (static columns + configured fee types + past dedicated columns)
        $feeTypeColumns = FeeType::where('institution_id', $institutionId)
            ->orderBy('name')
            ->pluck('name')
            ->filter()
            ->values()
            ->all();

        $customAdHocColumns = StudentAdHocCharge::where('institution_id', $institutionId)
            ->where(function ($q) {
                $q->whereNull('target_column')
                  ->orWhereNotIn(DB::raw('LOWER(target_column)'), ['other', 'transport', 'hostel', 'admission']);
            })
            ->distinct()
            ->pluck('name')
            ->filter()
            ->values()
            ->all();

        $dynamicColumns = collect(array_merge(['Monthly Fee', 'Tuition Fee'], $feeTypeColumns, $customAdHocColumns))
            ->map(fn($c) => trim((string) $c))
            ->filter()
            ->unique(fn($c) => strtolower($c))
            ->values()
            ->map(fn($c) => ['value' => $c, 'label' => $c, 'group' => 'Fee Particulars'])
            ->all();

        $staticColumns = [
            ['value' => 'transport', 'label' => 'Transport (Existing Column)', 'group' => 'Standard Columns'],
            ['value' => 'hostel', 'label' => 'Hostel & Mess (Existing Column)', 'group' => 'Standard Columns'],
            ['value' => 'admission', 'label' => 'Admission (Existing Column)', 'group' => 'Standard Columns'],
        ];

        $existingColumns = array_merge($staticColumns, $dynamicColumns);

        return response()->json([
            'batches' => $batches,
            'charge_names' => $chargeNames,
            'existing_columns' => $existingColumns,
        ]);
    }

    public function index(Request $request)
    {
        if (!$request->user()->isSuperAdmin() && !$request->user()->hasAnyAbility(['view_adhoc_charges', 'view_student_ledger', 'collect_fees'])) {
            return response()->json(['message' => 'You do not have permission to view ad-hoc charges.'], 403);
        }

        $institutionId = $request->input('institution_id')
            ?? \App\Support\InstitutionContext::getActiveInstitutionId($request->user());

        if (!$institutionId) {
            return response()->json(['message' => 'Institution context required.'], 422);
        }
        
        $query = StudentAdHocCharge::with([
            'user:id,name,email,reg_no,student_id',
            'user.studentProfile:id,user_id,reg_no,roll_no,student_id,stream_id',
            'user.studentProfile.stream:id,name',
            'creator:id,name'
        ])->where('institution_id', $institutionId);

        if ($request->filled('search')) {
            $search = '%' . strtolower($request->search) . '%';
            $query->where(function ($q) use ($search) {
                $q->whereRaw('LOWER(name) LIKE ?', [$search])
                  ->orWhereHas('user', function ($uq) use ($search) {
                      $uq->whereRaw('LOWER(name) LIKE ?', [$search])
                         ->orWhereRaw('LOWER(COALESCE(student_id, "")) LIKE ?', [$search])
                         ->orWhereRaw('LOWER(COALESCE(reg_no, "")) LIKE ?', [$search]);
                  })
                  ->orWhereHas('user.studentProfile', function ($sq) use ($search) {
                      $sq->whereRaw('LOWER(COALESCE(reg_no, "")) LIKE ?', [$search])
                         ->orWhereRaw('LOWER(COALESCE(student_id, "")) LIKE ?', [$search])
                         ->orWhereRaw('LOWER(COALESCE(roll_no, "")) LIKE ?', [$search]);
                  });
            });
        }

        if ($request->filled('name')) {
            $query->where('name', $request->name);
        }

        if ($request->filled('amount')) {
            $query->where('amount', $request->amount);
        }

        if ($request->filled('lms_class_id')) {
            $query->whereIn('user_id', function ($q) use ($request) {
                $q->select('user_id')
                  ->from('lms_class_enrollments')
                  ->where('lms_class_id', $request->lms_class_id)
                  ->where('role', 'student')
                  ->where('status', 'active');
            });
        }

        if ($request->filled('session_id') && $request->session_id !== 'all') {
            $query->whereHas('user.studentProfile', function ($sq) use ($request) {
                $sq->where('session_id', $request->session_id);
            });
        }

        if ($request->filled('for_month')) {
            $query->where('for_month', $request->for_month);
        }

        $charges = $query->orderBy('created_at', 'desc')
                         ->paginate($request->per_page ?? 20);

        return response()->json($charges);
    }

    public function update(Request $request, $id)
    {
        if (!$request->user()->isSuperAdmin() && !$request->user()->hasAnyAbility(['create_adhoc_charges', 'edit_fee_ledger'])) {
            return response()->json(['message' => 'You do not have permission to edit ad-hoc charges.'], 403);
        }

        $charge = StudentAdHocCharge::findOrFail($id);

        $institutionId = \App\Support\InstitutionContext::getActiveInstitutionId($request->user());
        if ($institutionId && $charge->institution_id != $institutionId) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'name'          => 'required|string|max:150',
            'target_column' => 'nullable|string|max:100',
            'amount'        => 'required|numeric',
            'remarks'       => 'nullable|string',
        ]);

        $charge->update($validated);
        \App\Services\FeeCollectionService::clearCache();

        return response()->json([
            'message' => 'Ad-hoc charge updated successfully.',
            'charge'  => $charge->fresh(),
        ]);
    }

    public function destroy(Request $request, $id)
    {
        if (!$request->user()->isSuperAdmin() && !$request->user()->hasAnyAbility(['revert_adhoc_charges', 'revert_fee_payments', 'edit_fee_ledger', 'collect_fees'])) {
            return response()->json(['message' => 'You do not have permission to revert ad-hoc charges.'], 403);
        }

        $charge = StudentAdHocCharge::findOrFail($id);
        
        $institutionId = \App\Support\InstitutionContext::getActiveInstitutionId($request->user());
        if ($institutionId && $charge->institution_id != $institutionId) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $charge->delete();
        \App\Services\FeeCollectionService::clearCache();

        return response()->json(['message' => 'Ad-hoc charge reverted successfully.']);
    }

    /**
     * Revert / bulk delete ad-hoc charges by IDs or by batch criteria.
     */
    public function bulkDestroy(Request $request)
    {
        if (!$request->user()->isSuperAdmin() && !$request->user()->hasAnyAbility(['revert_adhoc_charges', 'revert_fee_payments', 'edit_fee_ledger', 'collect_fees'])) {
            return response()->json(['message' => 'You do not have permission to revert ad-hoc charges.'], 403);
        }

        $validated = $request->validate([
            'ids' => 'nullable|array',
            'ids.*' => 'integer',
            'name' => 'nullable|string|max:150',
            'amount' => 'nullable|numeric',
            'for_month' => 'nullable|string|date_format:Y-m',
        ]);

        $institutionId = $request->input('institution_id')
            ?? \App\Support\InstitutionContext::getActiveInstitutionId($request->user());
        $query = StudentAdHocCharge::query();
        if ($institutionId) {
            $query->where('institution_id', $institutionId);
        }

        if (!empty($validated['ids'])) {
            $query->whereIn('id', $validated['ids']);
        } elseif (!empty($validated['name']) && !empty($validated['for_month'])) {
            $query->where('name', $validated['name'])
                  ->where('for_month', $validated['for_month']);
            if (!empty($validated['amount'])) {
                $query->where('amount', $validated['amount']);
            }
        } elseif (!empty($validated['name'])) {
            $query->where('name', $validated['name']);
        } else {
            return response()->json(['message' => 'No charges selected for reversion.'], 422);
        }

        $count = $query->delete();

        return response()->json([
            'message' => "{$count} ad-hoc charge(s) reverted successfully.",
            'count' => $count,
        ]);
    }
}
