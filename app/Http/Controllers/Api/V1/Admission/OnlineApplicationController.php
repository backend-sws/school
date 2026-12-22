<?php

namespace App\Http\Controllers\Api\V1\Admission;

use App\Http\Controllers\Api\V1\BaseController;
use App\Models\AdmissionApplication;
use App\Models\FeeRegulationProfile;
use App\Models\Institution;
use App\Models\OnlineApplication;
use App\Models\OnlineApplicationTransaction;
use App\Models\Role;
use App\Models\Session;
use App\Models\Setting;
use App\Models\Stream;
use App\Models\User;
use App\Support\InstitutionContext;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;

class OnlineApplicationController extends BaseController
{
    /**
     * List online applications with filters, search, and summary counts.
     */
    public function index(Request $request): JsonResponse
    {
        $institutionId = $request->input('institution_id')
            ?: InstitutionContext::getActiveInstitutionId($request->user());

        if (!$institutionId) {
            $institutionId = config('ems.default_institution_id') ?: Institution::value('id');
        }

        $query = OnlineApplication::where('institution_id', $institutionId)
            ->with(['session', 'stream']);

        // Filter: Session
        if ($sessionId = $request->input('session_id')) {
            if ($sessionId !== 'all') {
                $query->where('session_id', $sessionId);
            }
        }

        // Filter: Stream / Class
        if ($streamId = $request->input('stream_id')) {
            if ($streamId !== 'all') {
                $query->where('stream_id', $streamId);
            }
        }

        // Filter: Screening Status
        if ($status = $request->input('screening_status')) {
            if ($status !== 'all') {
                if (str_contains($status, ',')) {
                    $query->whereIn('screening_status', array_map('trim', explode(',', $status)));
                } else {
                    $query->where('screening_status', $status);
                }
            }
        }

        // Filter: Payment Status
        if ($paymentStatus = $request->input('payment_status')) {
            if ($paymentStatus !== 'all') {
                $query->where('payment_status', $paymentStatus);
            }
        }

        // Search: Application No, Roll No, Applicant Name, Mobile, Father Name
        if ($search = trim($request->input('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('application_no', 'like', "%{$search}%")
                  ->orWhere('roll_no', 'like', "%{$search}%")
                  ->orWhere('applicant_name', 'like', "%{$search}%")
                  ->orWhere('mobile', 'like', "%{$search}%")
                  ->orWhere('father_name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        // Summary Counts
        $countsQuery = OnlineApplication::where('institution_id', $institutionId);
        if ($sessionId && $sessionId !== 'all') {
            $countsQuery->where('session_id', $sessionId);
        }
        $stats = [
            'total' => (clone $countsQuery)->count(),
            'submitted' => (clone $countsQuery)->where('screening_status', 'submitted')->count(),
            'verified' => (clone $countsQuery)->where('screening_status', 'verified')->count(),
            'admit_card_issued' => (clone $countsQuery)->where('screening_status', 'admit_card_issued')->count(),
            'selected' => (clone $countsQuery)->where('screening_status', 'selected')->count(),
            'waitlisted' => (clone $countsQuery)->where('screening_status', 'waitlisted')->count(),
            'rejected' => (clone $countsQuery)->where('screening_status', 'rejected')->count(),
            'admitted' => (clone $countsQuery)->where('screening_status', 'admitted')->count(),
        ];

        $perPage = (int) $request->input('per_page', 15);
        $paginator = $query->orderByDesc('id')->paginate($perPage);

        return response()->json([
            'success' => true,
            'message' => 'Online applications retrieved.',
            'data' => $paginator->items(),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
            ],
            'stats' => $stats,
        ]);
    }

    /**
     * Show single application details with transaction history.
     */
    public function show(Request $request, $id): JsonResponse
    {
        $institutionId = $request->input('institution_id')
            ?: InstitutionContext::getActiveInstitutionId($request->user());

        $application = OnlineApplication::with(['session', 'stream', 'transactions', 'convertedAdmission'])
            ->where('id', $id)
            ->where('institution_id', $institutionId)
            ->firstOrFail();

        return $this->success($application);
    }

    /**
     * Verify or Reject documents of an applicant.
     */
    public function verify(Request $request, $id): JsonResponse
    {
        $validated = $request->validate([
            'status' => 'required|in:verified,rejected,submitted',
            'admin_notes' => 'nullable|string|max:1000',
        ]);

        $institutionId = $request->input('institution_id')
            ?: InstitutionContext::getActiveInstitutionId($request->user());

        $application = OnlineApplication::where('id', $id)
            ->where('institution_id', $institutionId)
            ->firstOrFail();

        $application->update([
            'screening_status' => $validated['status'],
            'admin_notes' => $validated['admin_notes'] ?? $application->admin_notes,
        ]);

        return $this->success($application, "Application status marked as {$validated['status']}.");
    }

    /**
     * Schedule Entrance Exam & Issue Admit Cards (Class-wise, Stream-wise, or by applicant IDs).
     */
    public function scheduleExam(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'schedule_type' => 'required|in:class,stream,selected', // class-wise, stream-wise, or selected applicant IDs
            'target_ids' => 'required|array|min:1',
            'session_id' => 'nullable|integer',
            'exam_title' => 'required|string|max:200',
            'exam_center' => 'required|string|max:200',
            'exam_datetime' => 'required|date',
            'exam_reporting_time' => 'required|string|max:50',
            'exam_instructions' => 'nullable|string',
            'roll_prefix' => 'nullable|string|max:20',
        ]);

        $institutionId = $request->input('institution_id')
            ?: InstitutionContext::getActiveInstitutionId($request->user());

        $query = OnlineApplication::where('institution_id', $institutionId)
            ->whereIn('screening_status', ['submitted', 'verified', 'admit_card_issued']);

        if (!empty($validated['session_id'])) {
            $query->where('session_id', $validated['session_id']);
        }

        if ($validated['schedule_type'] === 'class' || $validated['schedule_type'] === 'stream') {
            $query->whereIn('stream_id', $validated['target_ids']);
        } else {
            $query->whereIn('id', $validated['target_ids']);
        }

        $applications = $query->get();

        if ($applications->isEmpty()) {
            return $this->error('No eligible applicants found for the selected criteria.', 422);
        }

        $prefix = trim($validated['roll_prefix'] ?? ('ENT-' . date('Y') . '-'));

        // Determine current max roll number sequence with this prefix
        $lastRoll = OnlineApplication::where('institution_id', $institutionId)
            ->where('roll_no', 'like', "{$prefix}%")
            ->orderByDesc('roll_no')
            ->value('roll_no');

        $currentSeq = 0;
        if ($lastRoll && preg_match('/(\d+)$/', $lastRoll, $m)) {
            $currentSeq = (int) $m[1];
        }

        DB::beginTransaction();
        try {
            foreach ($applications as $app) {
                // If applicant doesn't already have a roll number, allocate next sequence
                $rollNo = $app->roll_no;
                if (empty($rollNo)) {
                    $currentSeq++;
                    $rollNo = $prefix . str_pad((string) $currentSeq, 5, '0', STR_PAD_LEFT);
                }

                $app->update([
                    'roll_no' => $rollNo,
                    'exam_title' => $validated['exam_title'],
                    'exam_center' => $validated['exam_center'],
                    'exam_datetime' => $validated['exam_datetime'],
                    'exam_reporting_time' => $validated['exam_reporting_time'],
                    'exam_instructions' => $validated['exam_instructions'] ?? $app->exam_instructions,
                    'screening_status' => 'admit_card_issued',
                ]);
            }

            DB::commit();
        } catch (\Throwable $e) {
            DB::rollBack();
            Log::error('Exam scheduling error: ' . $e->getMessage());
            return $this->error('Failed to schedule exam: ' . $e->getMessage(), 500);
        }

        return $this->success([
            'scheduled_count' => $applications->count(),
        ], "Entrance exam scheduled and admit cards generated for {$applications->count()} applicants.");
    }

    /**
     * Publish results / marks for applicants (Selected, Waitlisted, Rejected).
     */
    public function publishResults(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'results' => 'required|array|min:1',
            'results.*.id' => 'required|integer|exists:online_applications,id',
            'results.*.exam_marks' => 'nullable|numeric|between:0,100',
            'results.*.exam_rank' => 'nullable|integer',
            'results.*.screening_status' => 'required|in:selected,waitlisted,rejected,exam_completed',
            'results.*.exam_remarks' => 'nullable|string|max:500',
        ]);

        $institutionId = $request->input('institution_id')
            ?: InstitutionContext::getActiveInstitutionId($request->user());

        DB::beginTransaction();
        try {
            $updated = 0;
            foreach ($validated['results'] as $row) {
                $app = OnlineApplication::where('id', $row['id'])
                    ->where('institution_id', $institutionId)
                    ->first();

                if ($app) {
                    $app->update([
                        'exam_marks' => $row['exam_marks'] ?? $app->exam_marks,
                        'exam_rank' => $row['exam_rank'] ?? $app->exam_rank,
                        'screening_status' => $row['screening_status'],
                        'exam_remarks' => $row['exam_remarks'] ?? $app->exam_remarks,
                    ]);
                    $updated++;
                }
            }
            DB::commit();
        } catch (\Throwable $e) {
            DB::rollBack();
            return $this->error('Failed to publish results: ' . $e->getMessage(), 500);
        }

        return $this->success(['updated_count' => $updated], "Results published successfully for {$updated} candidates.");
    }

    /**
     * Convert a Selected online candidate into Regular Admission.
     * Auto-selects matching fee profile (admin can override), creates regular AdmissionApplication and Student.
     */
    public function admit(Request $request, $id): JsonResponse
    {
        $validated = $request->validate([
            'fee_regulation_profile_id' => 'nullable|integer|exists:fee_regulation_profiles,id',
            'section_id' => 'nullable|integer',
            'admission_date' => 'nullable|date',
            'remarks' => 'nullable|string|max:500',
        ]);

        $institutionId = $request->input('institution_id')
            ?: InstitutionContext::getActiveInstitutionId($request->user());

        $onlineApp = OnlineApplication::where('id', $id)
            ->where('institution_id', $institutionId)
            ->firstOrFail();

        if ($onlineApp->screening_status === 'admitted') {
            return $this->error('This candidate is already admitted.', 422);
        }

        // Auto-select fee profile if not explicitly passed by admin
        $feeProfileId = $validated['fee_regulation_profile_id'] ?? null;
        if (!$feeProfileId) {
            $feeProfileId = FeeRegulationProfile::where('institution_id', $institutionId)
                ->where(function ($q) use ($onlineApp) {
                    if ($onlineApp->session_id) {
                        $q->where('session_id', $onlineApp->session_id);
                    }
                })
                ->where('is_default', true)
                ->value('id')
                ?? FeeRegulationProfile::where('institution_id', $institutionId)->value('id');
        }

        DB::beginTransaction();
        try {
            // 1. Resolve or create user account for candidate
            $cleanMobile = preg_replace('/\D/', '', $onlineApp->mobile);
            $last10 = strlen($cleanMobile) >= 10 ? substr($cleanMobile, -10) : $cleanMobile;

            $studentUser = User::where(function ($q) use ($onlineApp, $last10) {
                $q->where('mobile', $onlineApp->mobile);
                if (!empty($last10)) {
                    $q->orWhere('mobile', $last10)->orWhere('mobile', '+91' . $last10);
                }
            })->first();

            if (!$studentUser) {
                $email = !empty($onlineApp->email) && !User::where('email', $onlineApp->email)->exists()
                    ? $onlineApp->email
                    : ('student-' . $cleanMobile . '-' . strtolower(substr(uniqid(), -6)) . '@internal.local');

                $studentUser = User::create([
                    'name' => $onlineApp->applicant_name,
                    'email' => $email,
                    'contact_email' => $onlineApp->email ?? $email,
                    'institution_id' => $institutionId,
                    'mobile' => $onlineApp->mobile,
                    'password' => Hash::make($cleanMobile ?: 'password123'),
                    'status' => 1,
                    'photo_url' => $onlineApp->photo_url,
                ]);

                $candidateRole = Role::where('key', 'candidate')->first();
                if ($candidateRole) {
                    $studentUser->roles()->attach($candidateRole->id, [
                        'assigned_at' => now(),
                        'institution_id' => $institutionId,
                    ]);
                }
            }

            // 2. Retain identical application number from online application (or next collision-free sequence)
            $yearPrefix = 'APP' . date('Y');
            $existingWithSameId = AdmissionApplication::withoutGlobalScopes()
                ->where('application_id', $onlineApp->application_no)
                ->exists();
            if (!$existingWithSameId && !empty($onlineApp->application_no)) {
                $regularAppId = $onlineApp->application_no;
            } else {
                $lastId = AdmissionApplication::withoutGlobalScopes()
                    ->where('application_id', 'like', $yearPrefix . '%')
                    ->max('application_id');
                $nextSeq = $lastId ? ((int) substr($lastId, strlen($yearPrefix)) + 1) : 1;
                $regularAppId = $yearPrefix . str_pad((string) $nextSeq, 6, '0', STR_PAD_LEFT);
            }

            $sessionName = $onlineApp->session ? $onlineApp->session->name : null;

            // 3. Create official AdmissionApplication record
            $regularAdmission = AdmissionApplication::create([
                'institution_id' => $institutionId,
                'user_id' => $studentUser->id,
                'application_id' => $regularAppId,
                'application_type' => 'new',
                'session_id' => $onlineApp->session_id,
                'session_name' => $sessionName,
                'class_id' => $onlineApp->stream_id,
                'section_id' => $validated['section_id'] ?? null,
                'applicant_name' => $onlineApp->applicant_name,
                'father_name' => $onlineApp->father_name,
                'father_mobile' => $onlineApp->father_mobile ?? $onlineApp->mobile,
                'father_qualification' => $onlineApp->father_qualification,
                'father_occupation' => $onlineApp->father_occupation,
                'mother_name' => $onlineApp->mother_name,
                'mother_occupation' => $onlineApp->mother_occupation,
                'dob' => $onlineApp->dob,
                'gender' => $onlineApp->gender,
                'category' => $onlineApp->category,
                'caste' => $onlineApp->caste,
                'religion' => $onlineApp->religion,
                'nationality' => $onlineApp->nationality,
                'blood_group' => $onlineApp->blood_group,
                'mobile' => $onlineApp->mobile,
                'email' => $onlineApp->email,
                'aadhaar_no' => $onlineApp->aadhaar_no,
                'previous_school_name' => $onlineApp->previous_school_name,
                'previous_board' => $onlineApp->previous_board,
                'previous_marks' => $onlineApp->previous_marks,
                'has_tc' => $onlineApp->has_tc,
                'photo_url' => $onlineApp->photo_url,
                'address_snapshot' => $onlineApp->address_data,
                'guardian_snapshot' => [
                    'name' => $onlineApp->father_name,
                    'relation' => 'father',
                    'mobile' => $onlineApp->father_mobile ?? $onlineApp->mobile,
                    'occupation' => $onlineApp->father_occupation,
                    'qualification' => $onlineApp->father_qualification,
                    'mother_name' => $onlineApp->mother_name,
                    'mother_occupation' => $onlineApp->mother_occupation,
                ],
                'fee_regulation_profile_id' => $feeProfileId,
                'hostel_required' => !empty($onlineApp->services_data['hostel_required']),
                'process_status' => 'approved',
                'payment_status' => 'pending',
                'amount' => 0,
                'due_amount' => 0,
                'submitted_at' => $onlineApp->submitted_at ?? now(),
                'admission_date' => $validated['admission_date'] ?? now()->toDateString(),
                'remarks' => $validated['remarks'] ?? 'Converted from Online Admission Entrance: ' . $onlineApp->application_no,
                'processed_by' => $request->user()?->id,
                'processed_at' => now(),
            ]);

            // 4. Mark Online Application as Admitted
            $onlineApp->update([
                'screening_status' => 'admitted',
                'converted_application_id' => $regularAdmission->id,
                'converted_at' => now(),
            ]);

            DB::commit();
        } catch (\Throwable $e) {
            DB::rollBack();
            Log::error('Admission conversion failed: ' . $e->getMessage(), ['trace' => $e->getTraceAsString()]);
            return $this->error('Failed to convert candidate to regular admission: ' . $e->getMessage(), 500);
        }

        return $this->success([
            'regular_application_id' => $regularAdmission->id,
            'application_number' => $regularAdmission->application_id,
            'student_name' => $regularAdmission->applicant_name,
        ], 'Candidate successfully admitted! Regular admission record created.');
    }

    /**
     * List transaction history for online applications.
     */
    public function transactions(Request $request): JsonResponse
    {
        $institutionId = $request->input('institution_id')
            ?: InstitutionContext::getActiveInstitutionId($request->user());

        $query = OnlineApplicationTransaction::where('institution_id', $institutionId)
            ->with(['application']);

        if ($status = $request->input('status')) {
            if ($status !== 'all') {
                $query->where('status', $status);
            }
        }

        if ($gateway = $request->input('gateway')) {
            if ($gateway !== 'all') {
                $query->where('gateway', $gateway);
            }
        }

        if ($search = trim($request->input('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('transaction_ref', 'like', "%{$search}%")
                  ->orWhere('gateway_order_id', 'like', "%{$search}%")
                  ->orWhere('gateway_payment_id', 'like', "%{$search}%")
                  ->orWhereHas('application', function ($sq) use ($search) {
                      $sq->where('application_no', 'like', "%{$search}%")
                         ->orWhere('applicant_name', 'like', "%{$search}%")
                         ->orWhere('mobile', 'like', "%{$search}%");
                  });
            });
        }

        $perPage = (int) $request->input('per_page', 15);
        $paginator = $query->orderByDesc('id')->paginate($perPage);

        return response()->json([
            'success' => true,
            'message' => 'Online application transactions retrieved.',
            'data' => $paginator->items(),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
            ],
        ]);
    }

    /**
     * Get Online Admission settings for admin.
     */
    public function getSettings(Request $request): JsonResponse
    {
        $institutionId = $request->input('institution_id')
            ?: InstitutionContext::getActiveInstitutionId($request->user());

        $settings = Setting::where('institution_id', $institutionId)
            ->where('setting_group', 'online_admission')
            ->pluck('setting_value', 'setting_key')
            ->toArray();

        $activeSessionId = $settings['online_admission_session_id'] ?? null;
        if (!$activeSessionId) {
            $activeSessionId = Session::where('institution_id', $institutionId)
                ->where('is_current', true)
                ->value('id')
                ?? Session::where('institution_id', $institutionId)->latest('id')->value('id');
        }

        $activeSessionIds = [];
        if (!empty($settings['online_admission_session_ids'])) {
            $decoded = json_decode($settings['online_admission_session_ids'], true);
            if (is_array($decoded)) {
                $activeSessionIds = array_values(array_filter(array_map('intval', $decoded)));
            }
        }
        if (empty($activeSessionIds) && $activeSessionId) {
            $activeSessionIds = [(int) $activeSessionId];
        }

        $sessions = Session::withoutGlobalScopes()
            ->where('institution_id', $institutionId)
            ->orderByDesc('is_current')
            ->orderByDesc('start_year')
            ->get(['id', 'name', 'is_current', 'start_year', 'end_year']);

        $feeProfiles = FeeRegulationProfile::with('session:id,name')
            ->where('institution_id', $institutionId)
            ->when($activeSessionId, fn($q) => $q->where('session_id', $activeSessionId))
            ->orderByDesc('is_default')
            ->orderBy('name')
            ->get(['id', 'name', 'is_default', 'session_id']);

        $razorpayKey = config('services.razorpay.key');
        $razorpaySecret = config('services.razorpay.secret');

        $r2BaseUrl = config('filesystems.disks.r2.url') ?: env('R2_URL', 'https://pub-c69ddc385fea45b58138acee59287fd4.r2.dev');
        $toR2Url = function (?string $path) use ($r2BaseUrl): ?string {
            if (empty($path)) {
                return null;
            }
            if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://') || str_starts_with($path, 'data:')) {
                return $path;
            }
            return rtrim($r2BaseUrl, '/') . '/' . ltrim($path, '/');
        };

        $getSettingVal = function (string $key) use ($institutionId): ?string {
            if ($institutionId) {
                $val = Setting::withoutGlobalScopes()
                    ->where('institution_id', $institutionId)
                    ->where('setting_key', $key)
                    ->value('setting_value');
                if (!empty($val)) {
                    return $val;
                }
            }
            return Setting::where('setting_key', $key)->value('setting_value');
        };

        $rawHeader = $getSettingVal('receipt_header');
        $rawFooter = $getSettingVal('receipt_footer');
        $rawSig = $getSettingVal('authorized_signature');
        $rawLogo = $getSettingVal('college_logo');
        $institution = Institution::find($institutionId);

        $headerUrl = $toR2Url($rawHeader);
        $footerUrl = $toR2Url($rawFooter);
        $signatureUrl = $toR2Url($rawSig);
        $logoUrl = $toR2Url($rawLogo) ?: ($institution?->logo_url ? $toR2Url($institution->logo_url) : null);

        return $this->success([
            'online_admission_open' => ($settings['online_admission_open'] ?? '1') === '1',
            'online_admission_session_id' => $activeSessionId ? (int) $activeSessionId : null,
            'online_admission_session_ids' => $activeSessionIds,
            'online_application_fee_enabled' => ($settings['online_application_fee_enabled'] ?? '0') === '1',
            'online_application_fee_amount' => (float) ($settings['online_application_fee_amount'] ?? 500),
            'online_payment_gateway_enabled' => ($settings['online_payment_gateway_enabled'] ?? '0') === '1',
            'online_exam_instructions' => $settings['online_exam_instructions'] ?? "1. Bring printed Admit Card and a valid Photo ID proof.\n2. Arrive at the exam center 30 minutes prior to reporting time.\n3. Electronic gadgets and calculators are strictly prohibited.",
            'razorpay_configured' => !empty($razorpayKey) && !empty($razorpaySecret),
            'razorpay_key_preview' => !empty($razorpayKey) ? (substr($razorpayKey, 0, 8) . '********') : 'Not set in .env',
            'sessions' => $sessions,
            'fee_profiles' => $feeProfiles,
            'branding' => [
                'header_url' => $headerUrl,
                'footer_url' => $footerUrl,
                'signature_url' => $signatureUrl,
                'logo_url' => $logoUrl,
                'institution_name' => $institution?->name ?? 'Pradyuman DreamNest School',
                'trust_name' => Setting::where('setting_key', 'trust_name')->value('setting_value') ?? $institution?->trust_name,
                'affiliation_no' => Setting::where('setting_key', 'affiliation_no')->value('setting_value') ?? $institution?->affiliation_no,
                'udise_code' => Setting::where('setting_key', 'udise_code')->value('setting_value') ?? $institution?->udise_code,
                'address' => $institution?->address ?? Setting::where('setting_key', 'full_address')->value('setting_value') ?? '',
                'phone' => $institution?->phone ?? Setting::where('setting_key', 'contact_phone')->value('setting_value') ?? '',
                'email' => $institution?->email ?? Setting::where('setting_key', 'contact_email')->value('setting_value') ?? '',
            ],
        ]);
    }

    /**
     * Update Online Admission settings.
     */
    public function updateSettings(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'online_admission_open' => 'required|boolean',
            'online_admission_session_id' => 'nullable|integer|exists:academic_sessions,id',
            'online_admission_session_ids' => 'nullable|array',
            'online_admission_session_ids.*' => 'integer|exists:academic_sessions,id',
            'online_application_fee_enabled' => 'required|boolean',
            'online_application_fee_amount' => 'required|numeric|min:0',
            'online_payment_gateway_enabled' => 'required|boolean',
            'online_exam_instructions' => 'nullable|string',
        ]);

        $institutionId = $request->input('institution_id')
            ?: InstitutionContext::getActiveInstitutionId($request->user());

        $sessionIds = $validated['online_admission_session_ids'] ?? [];
        $primarySessionId = $validated['online_admission_session_id'] ?? null;
        if (empty($sessionIds) && $primarySessionId) {
            $sessionIds = [$primarySessionId];
        } elseif (!empty($sessionIds) && (!$primarySessionId || !in_array($primarySessionId, $sessionIds))) {
            $primarySessionId = $sessionIds[0];
        }

        $dataToSave = [
            'online_admission_open' => $validated['online_admission_open'] ? '1' : '0',
            'online_admission_session_id' => $primarySessionId ? (string) $primarySessionId : '',
            'online_admission_session_ids' => json_encode(array_values(array_unique(array_map('intval', $sessionIds)))),
            'online_application_fee_enabled' => $validated['online_application_fee_enabled'] ? '1' : '0',
            'online_application_fee_amount' => (string) $validated['online_application_fee_amount'],
            'online_payment_gateway_enabled' => $validated['online_payment_gateway_enabled'] ? '1' : '0',
            'online_exam_instructions' => $validated['online_exam_instructions'] ?? '',
        ];

        foreach ($dataToSave as $k => $v) {
            Setting::updateOrCreate(
                [
                    'institution_id' => $institutionId,
                    'setting_group' => 'online_admission',
                    'setting_key' => $k,
                ],
                [
                    'setting_value' => $v,
                    'updated_by' => $request->user()?->id,
                ]
            );
        }

        return $this->success(null, 'Online admission settings updated successfully.');
    }

    /**
     * Delete an online application.
     */
    public function destroy(Request $request, $id): JsonResponse
    {
        $institutionId = $request->input('institution_id')
            ?: InstitutionContext::getActiveInstitutionId($request->user());

        $application = OnlineApplication::where('id', $id)
            ->where('institution_id', $institutionId)
            ->firstOrFail();

        $application->delete();

        return $this->success(null, 'Online application deleted successfully.');
    }
}
