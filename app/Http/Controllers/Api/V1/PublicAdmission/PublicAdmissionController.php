<?php

namespace App\Http\Controllers\Api\V1\PublicAdmission;

use App\Http\Controllers\Api\V1\BaseController;
use App\Models\AdmissionApplication;
use App\Models\Institution;
use App\Models\MainStream;
use App\Models\OnlineAdmissionOtp;
use App\Models\OnlineApplication;
use App\Models\OnlineApplicationTransaction;
use App\Models\Session;
use App\Models\Setting;
use App\Models\Stream;
use App\Services\OtpService;
use App\Services\R2Service;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class PublicAdmissionController extends BaseController
{
    /**
     * Get options required for the public admission form (session, streams, classes, fee settings).
     */
    public function options(Request $request): JsonResponse
    {
        $institutionId = $this->resolveInstitutionId($request);

        // 1. Fetch Online Admission settings from settings table
        $settings = Setting::where('institution_id', $institutionId)
            ->where('setting_group', 'online_admission')
            ->pluck('setting_value', 'setting_key')
            ->toArray();

        $admissionOpen = ($settings['online_admission_open'] ?? '1') === '1';
        $feeEnabled = ($settings['online_application_fee_enabled'] ?? '0') === '1';
        $feeAmount = (float) ($settings['online_application_fee_amount'] ?? 500);
        $gatewayEnabled = ($settings['online_payment_gateway_enabled'] ?? '0') === '1';

        // 2. Resolve Academic Sessions configured by Admin for Online Admission
        $configuredSessionIds = [];
        if (!empty($settings['online_admission_session_ids'])) {
            $decoded = json_decode($settings['online_admission_session_ids'], true);
            if (is_array($decoded) && count($decoded) > 0) {
                $configuredSessionIds = array_values(array_filter(array_map('intval', $decoded)));
            }
        }

        $configuredSessionId = $settings['online_admission_session_id'] ?? null;
        if (empty($configuredSessionIds) && $configuredSessionId) {
            $configuredSessionIds = [(int) $configuredSessionId];
        }

        if (!empty($configuredSessionIds)) {
            // ONLY load the 2-3 sessions that the admin activated!
            $sessions = Session::withoutGlobalScopes()
                ->where('institution_id', $institutionId)
                ->whereIn('id', $configuredSessionIds)
                ->orderByDesc('is_current')
                ->orderBy('start_year')
                ->get(['id', 'name', 'is_current', 'start_year', 'end_year']);
        } else {
            // Fallback if none explicitly configured: active current or upcoming sessions
            $currentYear = (int) date('Y');
            $sessions = Session::withoutGlobalScopes()
                ->where('institution_id', $institutionId)
                ->where(function ($q) {
                    $q->whereNull('status')->orWhere('status', 1)->orWhere('status', '1');
                })
                ->where(function ($q) use ($currentYear) {
                    $q->where('is_current', true)
                        ->orWhere('start_year', '>=', $currentYear - 1);
                })
                ->orderByDesc('is_current')
                ->orderBy('start_year')
                ->get(['id', 'name', 'is_current', 'start_year', 'end_year']);
        }

        if ($sessions->isEmpty()) {
            $sessions = Session::withoutGlobalScopes()
                ->where('institution_id', $institutionId)
                ->orderByDesc('is_current')
                ->orderBy('start_year')
                ->get(['id', 'name', 'is_current', 'start_year', 'end_year']);
        }

        // Default session resolution
        $session = null;
        if ($configuredSessionId) {
            $session = $sessions->firstWhere('id', (int) $configuredSessionId);
        }
        if (!$session) {
            $session = $sessions->firstWhere('is_current', true) ?? $sessions->first();
        }

        // 3. Available Streams / Classes
        $streams = Stream::withoutGlobalScopes()
            ->where('institution_id', $institutionId)
            ->where(function ($q) {
                $q->whereNull('status')->orWhere('status', 1)->orWhere('status', '1');
            })
            ->orderBy('name')
            ->get(['id', 'name', 'code', 'main_stream_id']);

        $mainStreams = MainStream::withoutGlobalScopes()
            ->where('institution_id', $institutionId)
            ->get(['id', 'name', 'code']);

        $institution = Institution::find($institutionId);

        $r2BaseUrl = config('filesystems.disks.r2.url') ?: env('R2_URL', 'https://pub-c69ddc385fea45b58138acee59287fd4.r2.dev');
        $rawHeader = Setting::withoutGlobalScopes()
            ->where('institution_id', $institutionId)
            ->where('setting_key', 'receipt_header')
            ->value('setting_value')
            ?? Setting::where('setting_key', 'receipt_header')->value('setting_value');
        $headerUrl = null;
        if (!empty($rawHeader)) {
            $headerUrl = (str_starts_with($rawHeader, 'http://') || str_starts_with($rawHeader, 'https://') || str_starts_with($rawHeader, 'data:'))
                ? $rawHeader
                : rtrim($r2BaseUrl, '/') . '/' . ltrim($rawHeader, '/');
        }

        $razorpayKey = config('services.razorpay.key');

        return $this->success([
            'institution' => [
                'id' => $institution?->id ?? $institutionId,
                'name' => $institution?->name ?? config('app.name'),
                'code' => $institution?->code,
                'city' => $institution?->city,
                'state' => $institution?->state,
                'address' => $institution?->address ?? Setting::where('setting_key', 'full_address')->value('setting_value') ?? '',
                'phone' => $institution?->phone ?? Setting::where('setting_key', 'contact_phone')->value('setting_value') ?? '',
                'email' => $institution?->email ?? Setting::where('setting_key', 'contact_email')->value('setting_value') ?? '',
                'logo_url' => $institution?->logo_url ? $this->resolveUploadedFilePath($request, 'logo', 'uploads/settings') : null,
                'header_url' => $headerUrl,
            ],
            'header_url' => $headerUrl,
            'session' => $session ? [
                'id' => $session->id,
                'name' => $session->name,
                'is_current' => (bool) $session->is_current,
                'start_year' => $session->start_year,
                'end_year' => $session->end_year,
            ] : null,
            'sessions' => $sessions->map(fn($s) => [
                'id' => $s->id,
                'name' => $s->name,
                'is_current' => (bool) $s->is_current,
                'start_year' => $s->start_year,
                'end_year' => $s->end_year,
            ])->values(),
            'admission_open' => $admissionOpen,
            'fee_settings' => [
                'fee_enabled' => $feeEnabled,
                'fee_amount' => $feeAmount,
                'gateway_enabled' => $gatewayEnabled && !empty($razorpayKey),
                'razorpay_key' => $gatewayEnabled ? $razorpayKey : null,
            ],
            'streams' => $streams,
            'main_streams' => $mainStreams,
            'categories' => ['General', 'OBC', 'SC', 'ST', 'EWS'],
            'genders' => ['Male', 'Female', 'Other'],
            'blood_groups' => ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
            'religions' => ['Hindu', 'Muslim', 'Christian', 'Sikh', 'Buddhist', 'Jain', 'Other'],
        ], 'Admission form options retrieved.');
    }

    /**
     * Submit online admission form from public website into dedicated online_applications.
     */
    public function submit(Request $request): JsonResponse
    {
        // Normalize boolean fields
        $request->merge([
            'has_tc' => $request->boolean('has_tc'),
            'permanent_same_as_correspondence' => $request->boolean('permanent_same_as_correspondence'),
            'transport_required' => $request->boolean('transport_required'),
            'hostel_required' => $request->boolean('hostel_required'),
            'aadhaar_no' => $request->filled('aadhaar_no') ? $request->input('aadhaar_no') : null,
            'previous_marks' => $request->filled('previous_marks') ? $request->input('previous_marks') : null,
        ]);

        $validated = $request->validate([
            // Identity
            'applicant_name' => 'required|string|max:150',
            'dob' => 'required|date',
            'gender' => 'required|string|in:Male,Female,Other,male,female,other',
            'category' => 'nullable|string|max:50',
            'caste' => 'nullable|string|max:50',
            'religion' => 'nullable|string|max:50',
            'nationality' => 'nullable|string|max:50',
            'blood_group' => 'nullable|string|max:10',
            'aadhaar_no' => 'nullable|string|regex:/^\d{12}$/',

            // Contact
            'mobile' => 'required|string|regex:/^[0-9+ ]{10,15}$/',
            'email' => 'required|email|max:150',

            // Parents / Guardian
            'father_name' => 'required|string|max:150',
            'father_mobile' => 'nullable|string|max:15',
            'father_occupation' => 'nullable|string|max:100',
            'father_qualification' => 'nullable|string|max:100',
            'mother_name' => 'required|string|max:150',
            'mother_occupation' => 'nullable|string|max:100',

            // Academic choice
            'stream_id' => 'required|integer',
            'session_id' => 'nullable|integer',
            'previous_school_name' => 'nullable|string|max:200',
            'previous_board' => 'nullable|string|max:100',
            'previous_marks' => 'nullable|numeric|between:0,100',
            'has_tc' => 'nullable|boolean',

            // Address
            'address_line1' => 'required|string|max:255',
            'address_line2' => 'nullable|string|max:255',
            'city' => 'required|string|max:100',
            'state' => 'required|string|max:100',
            'pincode' => 'required|string|max:10',
            'permanent_same_as_correspondence' => 'nullable|boolean',
            'perm_address_line1' => 'nullable|string|max:255',
            'perm_address_line2' => 'nullable|string|max:255',
            'perm_city' => 'nullable|string|max:100',
            'perm_state' => 'nullable|string|max:100',
            'perm_pincode' => 'nullable|string|max:10',

            // Services
            'transport_required' => 'nullable|boolean',
            'hostel_required' => 'nullable|boolean',

            // Documents (R2 Path string or File)
            'photo' => 'nullable',
            'document_marksheet' => 'nullable',
            'document_tc' => 'nullable',
            'document_aadhaar' => 'nullable',
        ], [
            'aadhaar_no.regex' => 'Aadhaar number must be exactly 12 digits.',
            'mobile.regex' => 'Please provide a valid 10-digit mobile number.',
            'mother_name.required' => "Mother's name is required.",
            'email.required' => 'Email address is required.',
        ]);

        $institutionId = $this->resolveInstitutionId($request);

        // Fetch portal settings
        $settings = Setting::where('institution_id', $institutionId)
            ->where('setting_group', 'online_admission')
            ->pluck('setting_value', 'setting_key')
            ->toArray();

        $feeEnabled = ($settings['online_application_fee_enabled'] ?? '0') === '1';
        $feeAmount = $feeEnabled ? (float) ($settings['online_application_fee_amount'] ?? 500) : 0;
        $gatewayEnabled = ($settings['online_payment_gateway_enabled'] ?? '0') === '1';

        // Resolve session
        $sessionId = $validated['session_id'] ?? ($settings['online_admission_session_id'] ?? null);
        if (!$sessionId) {
            $sessionId = Session::withoutGlobalScopes()
                ->where('institution_id', $institutionId)
                ->where('is_current', true)
                ->value('id')
                ?? Session::withoutGlobalScopes()
                    ->where('institution_id', $institutionId)
                    ->latest('id')
                    ->value('id');
        }

        $session = Session::withoutGlobalScopes()->find($sessionId);
        $stream = Stream::withoutGlobalScopes()->find($validated['stream_id']);

        // Upload documents directly to Cloudflare R2
        $photoUrl = $this->resolveUploadedFilePath($request, 'photo', 'uploads/admission/photos');
        $marksheetUrl = $this->resolveUploadedFilePath($request, 'document_marksheet', 'uploads/admission/documents');
        $tcUrl = $this->resolveUploadedFilePath($request, 'document_tc', 'uploads/admission/documents');
        $aadhaarUrl = $this->resolveUploadedFilePath($request, 'document_aadhaar', 'uploads/admission/documents');

        // Address Snapshot
        $addressSnapshot = [
            'correspondence' => [
                'line1' => $validated['address_line1'],
                'line2' => $validated['address_line2'] ?? '',
                'city' => $validated['city'],
                'state' => $validated['state'],
                'pincode' => $validated['pincode'],
            ],
            'permanent' => !empty($validated['permanent_same_as_correspondence']) ? [
                'line1' => $validated['address_line1'],
                'line2' => $validated['address_line2'] ?? '',
                'city' => $validated['city'],
                'state' => $validated['state'],
                'pincode' => $validated['pincode'],
            ] : [
                'line1' => $validated['perm_address_line1'] ?? $validated['address_line1'],
                'line2' => $validated['perm_address_line2'] ?? '',
                'city' => $validated['perm_city'] ?? $validated['city'],
                'state' => $validated['perm_state'] ?? $validated['state'],
                'pincode' => $validated['perm_pincode'] ?? $validated['pincode'],
            ],
        ];

        $servicesSnapshot = [
            'transport_required' => $request->boolean('transport_required'),
            'hostel_required' => $request->boolean('hostel_required'),
        ];

        // Unified collision-safe application_no across both online and regular applications
        $yearPrefix = 'APP' . date('Y');
        $lastOnline = OnlineApplication::where('application_no', 'like', $yearPrefix . '%')->max('application_no');
        $lastRegular = AdmissionApplication::withoutGlobalScopes()->where('application_id', 'like', $yearPrefix . '%')->max('application_id');
        $seq1 = $lastOnline ? (int) substr($lastOnline, strlen($yearPrefix)) : 0;
        $seq2 = $lastRegular ? (int) substr($lastRegular, strlen($yearPrefix)) : 0;
        $nextSeq = max($seq1, $seq2) + 1;
        $applicationNo = $yearPrefix . str_pad((string) $nextSeq, 6, '0', STR_PAD_LEFT);

        // Payment status resolution
        $paymentStatus = 'free';
        if ($feeAmount > 0) {
            $paymentStatus = $gatewayEnabled ? 'payment_pending' : 'offline_pending';
        }

        DB::beginTransaction();
        try {
            $onlineApplication = OnlineApplication::create([
                'institution_id' => $institutionId,
                'session_id' => $sessionId,
                'stream_id' => $validated['stream_id'],
                'application_no' => $applicationNo,
                'applicant_name' => $validated['applicant_name'],
                'dob' => $validated['dob'],
                'gender' => ucfirst(strtolower($validated['gender'])),
                'category' => $validated['category'] ?? 'General',
                'caste' => $validated['caste'] ?? null,
                'religion' => $validated['religion'] ?? null,
                'nationality' => $validated['nationality'] ?? 'Indian',
                'blood_group' => $validated['blood_group'] ?? null,
                'aadhaar_no' => $validated['aadhaar_no'] ?? null,
                'mobile' => $validated['mobile'],
                'email' => $validated['email'],
                'father_name' => $validated['father_name'],
                'father_mobile' => $validated['father_mobile'] ?? $validated['mobile'],
                'father_occupation' => $validated['father_occupation'] ?? null,
                'father_qualification' => $validated['father_qualification'] ?? null,
                'mother_name' => $validated['mother_name'],
                'mother_occupation' => $validated['mother_occupation'] ?? null,
                'previous_school_name' => $validated['previous_school_name'] ?? null,
                'previous_board' => $validated['previous_board'] ?? null,
                'previous_marks' => $validated['previous_marks'] ?? null,
                'has_tc' => $request->boolean('has_tc'),
                'photo_url' => $photoUrl,
                'document_marksheet_url' => $marksheetUrl,
                'document_tc_url' => $tcUrl,
                'document_aadhaar_url' => $aadhaarUrl,
                'address_data' => $addressSnapshot,
                'services_data' => $servicesSnapshot,
                'application_fee' => $feeAmount,
                'payment_status' => $paymentStatus,
                'screening_status' => 'submitted',
                'submitted_at' => now(),
            ]);

            $orderData = null;

            // If Razorpay gateway is enabled and fee > 0, create an order
            if ($feeAmount > 0 && $gatewayEnabled) {
                $orderData = $this->createRazorpayOrderInternal($onlineApplication, $feeAmount);
            }

            DB::commit();
        } catch (\Throwable $e) {
            DB::rollBack();
            Log::error('Public admission submission error: ' . $e->getMessage(), ['trace' => $e->getTraceAsString()]);
            return $this->error('Failed to submit application: ' . $e->getMessage(), 500);
        }

        $r2BaseUrl = config('filesystems.disks.r2.url') ?: env('R2_URL', 'https://pub-c69ddc385fea45b58138acee59287fd4.r2.dev');
        $rawHeader = Setting::withoutGlobalScopes()
            ->where('institution_id', $institutionId)
            ->where('setting_key', 'receipt_header')
            ->value('setting_value')
            ?? Setting::where('setting_key', 'receipt_header')->value('setting_value');
        $headerUrl = null;
        if (!empty($rawHeader)) {
            $headerUrl = (str_starts_with($rawHeader, 'http://') || str_starts_with($rawHeader, 'https://') || str_starts_with($rawHeader, 'data:'))
                ? $rawHeader
                : rtrim($r2BaseUrl, '/') . '/' . ltrim($rawHeader, '/');
        }

        return $this->success([
            'application_no' => $onlineApplication->application_no,
            'applicant_name' => $onlineApplication->applicant_name,
            'father_name' => $onlineApplication->father_name,
            'mother_name' => $onlineApplication->mother_name,
            'dob' => $onlineApplication->dob ? (is_string($onlineApplication->dob) ? date('d/m/Y', strtotime($onlineApplication->dob)) : $onlineApplication->dob->format('d/m/Y')) : '',
            'gender' => $onlineApplication->gender,
            'category' => $onlineApplication->category,
            'session_name' => $session?->name ?? '',
            'stream_name' => $stream?->name ?? '',
            'mobile' => $onlineApplication->mobile,
            'email' => $onlineApplication->email,
            'application_fee' => $feeAmount,
            'payment_status' => $paymentStatus,
            'gateway_enabled' => $gatewayEnabled && !empty($orderData),
            'razorpay_order' => $orderData,
            'submitted_at' => $onlineApplication->submitted_at ? (is_string($onlineApplication->submitted_at) ? date('d M Y, h:i A', strtotime($onlineApplication->submitted_at)) : $onlineApplication->submitted_at->format('d M Y, h:i A')) : now()->format('d M Y, h:i A'),
            'header_url' => $headerUrl,
        ], 'Application submitted successfully. Please save your Application Number.', 201);
    }

    /**
     * Create Razorpay Order for online fee payment.
     */
    public function createOrder(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'application_no' => 'required|string',
        ]);

        $institutionId = $this->resolveInstitutionId($request);

        $application = OnlineApplication::where('application_no', $validated['application_no'])
            ->where('institution_id', $institutionId)
            ->firstOrFail();

        if ($application->payment_status === 'paid') {
            return $this->error('Application fee is already paid.', 422);
        }

        $feeAmount = (float) $application->application_fee;
        if ($feeAmount <= 0) {
            $application->update(['payment_status' => 'free']);
            return $this->success(['payment_status' => 'free'], 'No fee required for this application.');
        }

        $orderData = $this->createRazorpayOrderInternal($application, $feeAmount);

        return $this->success($orderData, 'Razorpay order created.');
    }

    /**
     * Verify Razorpay payment signature and log transaction.
     */
    public function verifyPayment(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'application_no' => 'required|string',
            'razorpay_order_id' => 'required|string',
            'razorpay_payment_id' => 'required|string',
            'razorpay_signature' => 'required|string',
        ]);

        $institutionId = $this->resolveInstitutionId($request);

        $application = OnlineApplication::where('application_no', $validated['application_no'])
            ->where('institution_id', $institutionId)
            ->firstOrFail();

        $secret = config('services.razorpay.secret');

        // Signature verification: HMAC SHA256 of order_id + "|" + payment_id
        $generatedSignature = hash_hmac('sha256', $validated['razorpay_order_id'] . '|' . $validated['razorpay_payment_id'], $secret);

        $isValid = hash_equals($generatedSignature, $validated['razorpay_signature']);

        // Log transaction
        $transaction = OnlineApplicationTransaction::where('gateway_order_id', $validated['razorpay_order_id'])
            ->first();

        if (!$isValid) {
            if ($transaction) {
                $transaction->update([
                    'status' => 'failed',
                    'gateway_payment_id' => $validated['razorpay_payment_id'],
                    'gateway_signature' => $validated['razorpay_signature'],
                    'gateway_response' => $request->all(),
                ]);
            }
            return $this->error('Payment verification failed. Invalid signature.', 400);
        }

        DB::beginTransaction();
        try {
            if ($transaction) {
                $transaction->update([
                    'status' => 'success',
                    'gateway_payment_id' => $validated['razorpay_payment_id'],
                    'gateway_signature' => $validated['razorpay_signature'],
                    'gateway_response' => $request->all(),
                    'paid_at' => now(),
                ]);
            } else {
                OnlineApplicationTransaction::create([
                    'institution_id' => $institutionId,
                    'online_application_id' => $application->id,
                    'transaction_ref' => 'TXN-' . date('Y') . '-' . strtoupper(uniqid()),
                    'gateway' => 'razorpay',
                    'gateway_order_id' => $validated['razorpay_order_id'],
                    'gateway_payment_id' => $validated['razorpay_payment_id'],
                    'gateway_signature' => $validated['razorpay_signature'],
                    'amount' => $application->application_fee,
                    'currency' => 'INR',
                    'status' => 'success',
                    'paid_at' => now(),
                    'gateway_response' => $request->all(),
                ]);
            }

            $application->update([
                'payment_status' => 'paid',
            ]);

            DB::commit();
        } catch (\Throwable $e) {
            DB::rollBack();
            Log::error('Payment update error: ' . $e->getMessage());
            return $this->error('Failed to update payment status: ' . $e->getMessage(), 500);
        }

        return $this->success([
            'application_no' => $application->application_no,
            'payment_status' => 'paid',
            'payment_id' => $validated['razorpay_payment_id'],
        ], 'Payment verified successfully! Your application fee is paid.');
    }

    /**
     * Send OTP to track application status.
     */
    public function sendTrackOtp(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'query' => 'required|string', // Application No or Mobile
        ]);

        $search = trim($validated['query']);
        $cleanMobile = preg_replace('/\D/', '', $search);
        $last10 = strlen($cleanMobile) >= 10 ? substr($cleanMobile, -10) : $cleanMobile;

        $application = OnlineApplication::where(function ($q) use ($search, $last10) {
            $q->where('application_no', $search)
              ->orWhere('mobile', $search)
              ->orWhere('mobile', 'like', "%{$last10}");
        })->latest('id')->first();

        // Also fallback to regular admission_applications for older records
        if (!$application) {
            $oldApp = \App\Models\AdmissionApplication::withoutGlobalScopes()
                ->where('application_id', $search)
                ->orWhere('mobile', $search)
                ->first();

            if (!$oldApp) {
                return $this->error('No application found with the provided details.', 404);
            }

            $mobile = $oldApp->mobile;
            $appNo = $oldApp->application_id;
        } else {
            $mobile = $application->mobile;
            $appNo = $application->application_no;
        }

        // Generate 6-digit OTP
        $otp = (string) mt_rand(100000, 999999);

        // Store OTP in database
        OnlineAdmissionOtp::create([
            'institution_id' => $application ? $application->institution_id : null,
            'mobile' => $mobile,
            'application_no' => $appNo,
            'otp' => $otp,
            'expires_at' => now()->addMinutes(10),
            'created_at' => now(),
        ]);

        // Send OTP via OtpService (uses dedicated ADMISSION_TRACKING_OTP with fallback to AUTH_OTP_VERIFICATION)
        try {
            app(OtpService::class)->sendAdmissionTrackOtp($mobile, $otp, $application?->institution_id);
        } catch (\Throwable $e) {
            Log::warning('Track OTP SMS dispatch error: ' . $e->getMessage());
        }

        $masked = substr($mobile, 0, 2) . '******' . substr($mobile, -2);

        return $this->success([
            'mobile_masked' => $masked,
            'application_no' => $appNo,
            // Only provide demo OTP in local development if requested
            'demo_otp' => app()->environment('local') ? $otp : null,
        ], "OTP sent successfully to {$masked}. Valid for 10 minutes.");
    }

    /**
     * Verify OTP and return complete application timeline and admit card.
     */
    public function verifyTrackOtp(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'application_no' => 'required|string',
            'otp' => 'required|string|size:6',
        ]);

        $appNo = trim($validated['application_no']);
        $otp = trim($validated['otp']);

        $otpRecord = OnlineAdmissionOtp::where('application_no', $appNo)
            ->where('otp', $otp)
            ->where('expires_at', '>=', now())
            ->whereNull('verified_at')
            ->latest('id')
            ->first();

        // Allow demo code '123456' in non-production environments if needed
        $isValidOtp = $otpRecord !== null || (app()->environment('local') && $otp === '123456');

        if (!$isValidOtp) {
            return $this->error('Invalid or expired OTP. Please try again.', 422);
        }

        if ($otpRecord) {
            $otpRecord->update(['verified_at' => now()]);
        }

        // Load application details
        $application = OnlineApplication::with(['session', 'stream', 'institution', 'transactions'])
            ->where('application_no', $appNo)
            ->first();

        if (!$application) {
            // Check legacy admission_applications table
            $legacyApp = \App\Models\AdmissionApplication::withoutGlobalScopes()
                ->where('application_id', $appNo)
                ->with(['stream', 'session', 'institution'])
                ->first();

            if (!$legacyApp) {
                return $this->error('Application not found.', 404);
            }

            return $this->success([
                'type' => 'legacy',
                'application_no' => $legacyApp->application_id,
                'applicant_name' => $legacyApp->applicant_name,
                'stream_name' => $legacyApp->stream?->name ?? 'Course',
                'session_name' => $legacyApp->session?->name ?? '—',
                'screening_status' => $legacyApp->process_status,
                'payment_status' => $legacyApp->payment_status,
                'submitted_at' => $legacyApp->submitted_at ? $legacyApp->submitted_at->toFormattedDateString() : null,
            ]);
        }

        // Generate timeline steps
        $status = $application->screening_status;
        $steps = [
            [
                'title' => 'Application Submitted',
                'description' => 'Online form submitted successfully.',
                'date' => $application->submitted_at ? $application->submitted_at->toFormattedDateString() : 'Completed',
                'status' => 'completed',
            ],
            [
                'title' => 'Document Verification',
                'description' => in_array($status, ['verified', 'admit_card_issued', 'exam_completed', 'selected', 'waitlisted', 'admitted'])
                    ? 'Documents verified by admission cell.'
                    : ($status === 'rejected' ? 'Application verification declined.' : 'Under review by admission cell.'),
                'status' => in_array($status, ['verified', 'admit_card_issued', 'exam_completed', 'selected', 'waitlisted', 'admitted']) ? 'completed' : ($status === 'rejected' ? 'failed' : 'current'),
            ],
            [
                'title' => 'Entrance Exam & Admit Card',
                'description' => in_array($status, ['admit_card_issued', 'exam_completed', 'selected', 'waitlisted', 'admitted'])
                    ? 'Admit card issued. Exam scheduled.'
                    : 'Awaiting exam schedule.',
                'status' => in_array($status, ['admit_card_issued', 'exam_completed', 'selected', 'waitlisted', 'admitted']) ? 'completed' : 'upcoming',
            ],
            [
                'title' => 'Result & Merit Selection',
                'description' => in_array($status, ['selected', 'admitted'])
                    ? 'Congratulations! Selected in entrance merit list.'
                    : ($status === 'waitlisted' ? 'Placed in waiting list.' : ($status === 'rejected' ? 'Not selected in entrance examination.' : 'Awaiting result publication.')),
                'status' => in_array($status, ['selected', 'admitted']) ? 'completed' : ($status === 'waitlisted' ? 'warning' : ($status === 'rejected' ? 'failed' : 'upcoming')),
            ],
            [
                'title' => 'Final Admission',
                'description' => $status === 'admitted'
                    ? 'Formally admitted to institution.'
                    : 'Pending admission confirmation & enrollment.',
                'status' => $status === 'admitted' ? 'completed' : 'upcoming',
            ],
        ];

        $institution = $application->institution;
        $institutionId = $institution?->id ?? $application->institution_id;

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

        $headerUrl = $toR2Url($rawHeader);
        $footerUrl = $toR2Url($rawFooter);
        $signatureUrl = $toR2Url($rawSig);
        $logoUrl = $toR2Url($rawLogo) ?: ($institution?->logo_url ? $toR2Url($institution->logo_url) : null);

        // Admit Card Details if issued
        $admitCard = null;
        $canDownloadAdmitCard = in_array($status, ['admit_card_issued', 'exam_completed', 'selected', 'waitlisted', 'admitted']);

        if ($canDownloadAdmitCard) {
            $admitCard = [
                'header_url' => $headerUrl,
                'footer_url' => $footerUrl,
                'signature_url' => $signatureUrl,
                'institution_name' => $institution?->name ?? $getSettingVal('college_name') ?? 'Pradyuman DreamNest School',
                'trust_name' => $getSettingVal('trust_name') ?? $institution?->trust_name,
                'affiliation_no' => $getSettingVal('affiliation_no') ?? $institution?->affiliation_no,
                'udise_code' => $getSettingVal('udise_code') ?? $institution?->udise_code,
                'institution_code' => $institution?->code,
                'institution_address' => $institution?->address ?? $getSettingVal('full_address'),
                'institution_phone' => $institution?->phone ?? $getSettingVal('contact_phone'),
                'institution_logo' => $logoUrl,
                'application_no' => $application->application_no,
                'roll_no' => $application->roll_no ?? 'Pending',
                'applicant_name' => $application->applicant_name,
                'father_name' => $application->father_name,
                'mother_name' => $application->mother_name,
                'dob' => $application->dob ? $application->dob->format('d/m/Y') : '—',
                'gender' => $application->gender,
                'category' => $application->category,
                'class_name' => $application->stream?->name ?? 'Course',
                'session_name' => $application->session?->name ?? '',
                'photo_url' => $toR2Url($application->photo_url),
                'exam_title' => $application->exam_title ?? 'Entrance Examination',
                'exam_center' => $application->exam_center ?? 'Institution Campus',
                'exam_datetime' => $application->exam_datetime ? $application->exam_datetime->format('d M Y, h:i A') : 'To be announced',
                'exam_reporting_time' => $application->exam_reporting_time ?? '09:00 AM',
                'exam_instructions' => $application->exam_instructions ?? $getSettingVal('online_exam_instructions'),
            ];
        }

        return $this->success([
            'application' => [
                'id' => $application->id,
                'application_no' => $application->application_no,
                'roll_no' => $application->roll_no,
                'applicant_name' => $application->applicant_name,
                'class_name' => $application->stream?->name ?? 'Course',
                'session_name' => $application->session?->name ?? '',
                'mobile' => $application->mobile,
                'email' => $application->email,
                'father_name' => $application->father_name,
                'mother_name' => $application->mother_name,
                'dob' => $application->dob ? $application->dob->format('d/m/Y') : '',
                'gender' => $application->gender,
                'category' => $application->category,
                'header_url' => $headerUrl,
                'aadhaar_no' => $application->aadhaar_no,
                'address_data' => $application->address_data,
                'photo_url' => $application->photo_url,
                'document_marksheet_url' => $application->document_marksheet_url,
                'document_tc_url' => $application->document_tc_url,
                'document_aadhaar_url' => $application->document_aadhaar_url,
                'application_fee' => $application->application_fee,
                'payment_status' => $application->payment_status,
                'screening_status' => $application->screening_status,
                'exam_marks' => $application->exam_marks,
                'exam_rank' => $application->exam_rank,
                'exam_remarks' => $application->exam_remarks,
                'submitted_at' => $application->submitted_at ? $application->submitted_at->toFormattedDateString() : null,
            ],
            'timeline' => $steps,
            'can_download_admit_card' => $canDownloadAdmitCard,
            'admit_card' => $admitCard,
        ], 'Application tracking profile retrieved.');
    }

    /**
     * Internal helper to create Razorpay Order.
     */
    private function createRazorpayOrderInternal(OnlineApplication $application, float $amount): array
    {
        $key = config('services.razorpay.key');
        $secret = config('services.razorpay.secret');

        $orderId = 'order_' . uniqid();
        $amountInPaise = (int) round($amount * 100);

        // Call Razorpay API via cURL if keys are set
        if (!empty($key) && !empty($secret)) {
            try {
                $ch = curl_init('https://api.razorpay.com/v1/orders');
                curl_setopt($ch, CURLOPT_USERPWD, $key . ':' . $secret);
                curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
                curl_setopt($ch, CURLOPT_POST, true);
                curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode([
                    'amount' => $amountInPaise,
                    'currency' => 'INR',
                    'receipt' => $application->application_no,
                    'notes' => [
                        'applicant_name' => $application->applicant_name,
                        'application_no' => $application->application_no,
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
                Log::warning('Razorpay Order API call failed, using fallback order: ' . $e->getMessage());
            }
        }

        // Record Initiated Transaction
        OnlineApplicationTransaction::create([
            'institution_id' => $application->institution_id,
            'online_application_id' => $application->id,
            'transaction_ref' => 'TXN-' . date('Y') . '-' . strtoupper(uniqid()),
            'gateway' => 'razorpay',
            'gateway_order_id' => $orderId,
            'amount' => $amount,
            'currency' => 'INR',
            'status' => 'initiated',
        ]);

        return [
            'order_id' => $orderId,
            'amount' => $amountInPaise,
            'currency' => 'INR',
            'key' => $key,
            'application_no' => $application->application_no,
            'applicant_name' => $application->applicant_name,
            'mobile' => $application->mobile,
            'email' => $application->email,
        ];
    }

    /**
     * Resolve uploaded file path from either an already-uploaded Cloudflare R2 path string
     * or by uploading a multipart file directly to R2.
     */
    private function resolveUploadedFilePath(Request $request, string $field, string $folder): ?string
    {
        $val = $request->input($field);
        if (is_string($val) && !empty($val) && (str_starts_with($val, 'uploads/') || str_contains($val, '/'))) {
            return ltrim($val, '/');
        }

        if ($request->hasFile($field)) {
            return $this->uploadFileIfExists($request, $field, $folder);
        }

        return null;
    }

    /**
     * Upload file directly to Cloudflare R2 bucket.
     */
    private function uploadFileIfExists(Request $request, string $field, string $folder): ?string
    {
        if (!$request->hasFile($field)) {
            return null;
        }

        $file = $request->file($field);
        if (!$file->isValid()) {
            return null;
        }

        $filename = uniqid() . '_' . preg_replace('/[^a-zA-Z0-9._-]/', '_', basename($file->getClientOriginalName()));
        $path = rtrim($folder, '/') . '/' . $filename;
        $mimeType = $file->getMimeType() ?: 'application/octet-stream';

        try {
            if (config('filesystems.disks.r2.key') && config('filesystems.disks.r2.bucket')) {
                $r2 = app(R2Service::class);

                if (str_starts_with($mimeType, 'image/')) {
                    try {
                        $compressionService = app(\App\Services\ImageCompressionService::class);
                        $compressed = $compressionService->compressUpload($file);
                        if ($compressed && !empty($compressed['data'])) {
                            $r2->put($path, $compressed['data'], $compressed['mime'] ?? $mimeType);
                            Log::info("Uploaded compressed image to R2: {$path}");
                            return $path;
                        }
                    } catch (\Throwable $ce) {
                        Log::warning("Image compression skipped for {$field}: " . $ce->getMessage());
                    }
                }

                $stream = fopen($file->getRealPath(), 'r');
                $r2->put($path, $stream, $mimeType);
                if (is_resource($stream)) {
                    fclose($stream);
                }

                Log::info("Uploaded document directly to R2: {$path}");
                return $path;
            }
        } catch (\Throwable $e) {
            Log::error("Cloudflare R2 upload failed for field '{$field}': " . $e->getMessage());
        }

        return $file->store($folder, 'public');
    }

    /**
     * Resolve institution ID from domain/config.
     */
    private function resolveInstitutionId(Request $request): int
    {
        return (int) (
            $request->input('institution_id')
            ?? config('ems.default_institution_id')
            ?? Institution::first()?->id
            ?? 1
        );
    }
}
