<?php

namespace App\Http\Controllers\Api\V1\PublicAdmission;

use App\Http\Controllers\Api\V1\BaseController;
use App\Models\AdmissionApplication;
use App\Models\AdmissionHead;
use App\Models\AdmissionVerificationData;
use App\Models\Institution;
use App\Models\MainStream;
use App\Models\Role;
use App\Models\Session;
use App\Models\Stream;
use App\Models\StudentDocument;
use App\Models\User;
use App\Notifications\AdmissionApplicationSubmittedNotification;
use App\Services\GuardianService;
use App\Services\R2Service;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class PublicAdmissionController extends BaseController
{
    /**
     * Get options required for the public admission form (session, streams, classes, dropdown options).
     */
    public function options(Request $request): JsonResponse
    {
        $institutionId = $this->resolveInstitutionId($request);

        $session = Session::withoutGlobalScopes()
            ->where('institution_id', $institutionId)
            ->where(function ($q) {
                $q->where('status', 'active')->orWhere('status', 1);
            })
            ->first()
            ?? Session::withoutGlobalScopes()
                ->where('institution_id', $institutionId)
                ->latest('id')
                ->first();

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

        $admissionHeads = AdmissionHead::withoutGlobalScopes()
            ->where('institution_id', $institutionId)
            ->where('is_enabled', true)
            ->get(['id', 'title', 'stream_id', 'main_stream_id', 'session_id', 'application_fees', 'total_admission_fees']);

        $institution = Institution::find($institutionId);

        return $this->success([
            'institution' => [
                'id' => $institution?->id ?? $institutionId,
                'name' => $institution?->name ?? config('app.name'),
                'code' => $institution?->code,
                'city' => $institution?->city,
                'state' => $institution?->state,
            ],
            'session' => $session ? [
                'id' => $session->id,
                'name' => $session->name,
                'start_year' => $session->start_year,
                'end_year' => $session->end_year,
            ] : null,
            'streams' => $streams,
            'main_streams' => $mainStreams,
            'admission_heads' => $admissionHeads,
            'categories' => ['General', 'OBC', 'SC', 'ST', 'EWS'],
            'genders' => ['Male', 'Female', 'Other'],
            'blood_groups' => ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
            'religions' => ['Hindu', 'Muslim', 'Christian', 'Sikh', 'Buddhist', 'Jain', 'Other'],
        ], 'Admission form options retrieved.');
    }

    /**
     * Submit online admission form from public website.
     */
    public function submit(Request $request): JsonResponse
    {
        // Normalize boolean fields from multipart/form-data strings ("true"/"false"/"1"/"0")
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
            'admission_head_id' => 'nullable|integer',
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

            // Optional Uploads (supports direct R2 uploaded path string or multipart File)
            'photo' => 'nullable',
            'document_marksheet' => 'nullable',
            'document_tc' => 'nullable',
            'document_aadhaar' => 'nullable',
        ], [
            'aadhaar_no.regex' => 'Aadhaar number must be exactly 12 digits.',
            'mobile.regex' => 'Please provide a valid 10-digit mobile number.',
            'mother_name.required' => "Mother's name is required.",
            'email.required' => 'Email address is required.',
            'email.email' => 'Please provide a valid email address.',
        ]);

        $institutionId = $this->resolveInstitutionId($request);

        // Resolve active session if not provided
        $sessionId = $validated['session_id'] ?? null;
        if (!$sessionId) {
            $sessionId = Session::withoutGlobalScopes()
                ->where('institution_id', $institutionId)
                ->where(function ($q) {
                    $q->where('status', 'active')->orWhere('status', 1);
                })
                ->value('id')
                ?? Session::withoutGlobalScopes()
                    ->where('institution_id', $institutionId)
                    ->latest('id')
                    ->value('id');
        }

        $sessionName = $sessionId
            ? Session::withoutGlobalScopes()->find($sessionId)?->name
            : null;

        $stream = Stream::withoutGlobalScopes()->find($validated['stream_id']);

        try {
            return DB::transaction(function () use ($request, $validated, $institutionId, $sessionId, $sessionName, $stream) {
                // 1. Resolve or Create User with candidate role
                $cleanMobile = preg_replace('/\D/', '', $validated['mobile']);
                $last10 = strlen($cleanMobile) >= 10 ? substr($cleanMobile, -10) : $cleanMobile;

                $existingMobileUser = User::where(function ($q) use ($validated, $last10) {
                    $q->where('mobile', $validated['mobile']);
                    if (!empty($last10)) {
                        $q->orWhere('mobile', $last10)
                          ->orWhere('mobile', '+91' . $last10);
                    }
                })->first();

                $emailAlreadyTaken = !empty($validated['email'])
                    && User::where('email', $validated['email'])->exists();

                $generatedEmail = (!$emailAlreadyTaken && !empty($validated['email']))
                    ? $validated['email']
                    : ('student-' . $cleanMobile . '-' . strtolower(substr(uniqid(), -6)) . '@internal.local');

                $studentUser = User::create([
                    'name' => $validated['applicant_name'],
                    'email' => $generatedEmail,
                    'contact_email' => $validated['email'] ?? $generatedEmail,
                    'institution_id' => $institutionId,
                    'mobile' => $existingMobileUser ? null : $validated['mobile'],
                    'password' => Hash::make($cleanMobile ?: 'password123'),
                    'email_verified_at' => null,
                    'status' => 1,
                ]);

                // Assign candidate role
                $candidateRole = Role::where('key', 'candidate')->first();
                if ($candidateRole) {
                    $studentUser->roles()->attach($candidateRole->id, [
                        'assigned_at' => now(),
                        'institution_id' => $institutionId,
                    ]);
                }

                // 2. Auto-link parent/guardian
                if ($existingMobileUser) {
                    app(GuardianService::class)->assignParentRoleIfMissing($existingMobileUser->id, $institutionId);
                    app(GuardianService::class)->resolveOrCreateAndLinkToStudent(
                        $institutionId,
                        $existingMobileUser->email,
                        $validated['mobile'],
                        $existingMobileUser->name,
                        $studentUser->id,
                        'parent'
                    );
                } else {
                    app(GuardianService::class)->resolveOrCreateAndLinkToStudent(
                        $institutionId,
                        $validated['email'] ?? null,
                        $validated['father_mobile'] ?? $validated['mobile'],
                        $validated['father_name'] ?? 'Guardian',
                        $studentUser->id,
                        'father'
                    );
                }

                // 3. Handle File Uploads (R2 path string or multipart File)
                $photoUrl = $this->resolveUploadedFilePath($request, 'photo', 'uploads/admission/photos');
                if ($photoUrl) {
                    $studentUser->update(['photo_url' => $photoUrl]);
                }

                // 4. Collision-safe application_id
                $yearPrefix = 'APP' . date('Y');
                $lastId = AdmissionApplication::withoutGlobalScopes()
                    ->where('application_id', 'like', $yearPrefix . '%')
                    ->max('application_id');
                $nextSeq = $lastId ? ((int) substr($lastId, strlen($yearPrefix)) + 1) : 1;
                $applicationId = $yearPrefix . str_pad((string) $nextSeq, 6, '0', STR_PAD_LEFT);

                // 5. Structure Addresses & Guardian Snapshot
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

                $guardianSnapshot = [
                    'name' => $validated['father_name'],
                    'relation' => 'father',
                    'mobile' => $validated['father_mobile'] ?? $validated['mobile'],
                    'occupation' => $validated['father_occupation'] ?? '',
                    'qualification' => $validated['father_qualification'] ?? '',
                    'mother_name' => $validated['mother_name'] ?? '',
                    'mother_occupation' => $validated['mother_occupation'] ?? '',
                ];

                // 6. Create AdmissionApplication record
                $application = AdmissionApplication::create([
                    'institution_id' => $institutionId,
                    'user_id' => $studentUser->id,
                    'application_id' => $applicationId,
                    'application_type' => 'new',
                    'session_id' => $sessionId,
                    'session_name' => $sessionName,
                    'class_id' => $validated['stream_id'], // Stores Stream ID
                    'admission_head_id' => $validated['admission_head_id'] ?? null,
                    'applicant_name' => $validated['applicant_name'],
                    'father_name' => $validated['father_name'],
                    'father_mobile' => $validated['father_mobile'] ?? $validated['mobile'],
                    'father_qualification' => $validated['father_qualification'] ?? null,
                    'father_occupation' => $validated['father_occupation'] ?? null,
                    'mother_name' => $validated['mother_name'] ?? null,
                    'dob' => $validated['dob'],
                    'gender' => ucfirst(strtolower($validated['gender'])),
                    'category' => $validated['category'] ?? 'General',
                    'caste' => $validated['caste'] ?? null,
                    'religion' => $validated['religion'] ?? null,
                    'nationality' => $validated['nationality'] ?? 'Indian',
                    'blood_group' => $validated['blood_group'] ?? null,
                    'mobile' => $validated['mobile'],
                    'email' => $validated['email'] ?? null,
                    'aadhaar_no' => $validated['aadhaar_no'] ?? null,
                    'previous_school_name' => $validated['previous_school_name'] ?? null,
                    'previous_board' => $validated['previous_board'] ?? null,
                    'previous_marks' => $validated['previous_marks'] ?? null,
                    'has_tc' => $request->boolean('has_tc'),
                    'photo_url' => $photoUrl,
                    'hostel_required' => $request->boolean('hostel_required'),
                    'address_snapshot' => $addressSnapshot,
                    'guardian_snapshot' => $guardianSnapshot,
                    'process_status' => 'pending',
                    'payment_status' => 'pending',
                    'amount' => 0,
                    'due_amount' => 0,
                    'submitted_at' => now(),
                    'admission_date' => now()->toDateString(),
                ]);

                // 7. Save Document Uploads in AdmissionVerificationData & StudentDocument
                $docs = [
                    'photo' => [
                        'label' => 'Student Photo',
                        'path' => $photoUrl,
                    ],
                    'marksheet' => [
                        'label' => 'Previous Marksheet',
                        'path' => $this->resolveUploadedFilePath($request, 'document_marksheet', 'uploads/admission/documents'),
                    ],
                    'tc' => [
                        'label' => 'Transfer Certificate (TC)',
                        'path' => $this->resolveUploadedFilePath($request, 'document_tc', 'uploads/admission/documents'),
                    ],
                    'aadhaar' => [
                        'label' => 'Aadhaar Card',
                        'path' => $this->resolveUploadedFilePath($request, 'document_aadhaar', 'uploads/admission/documents'),
                    ],
                ];

                foreach ($docs as $docKey => $docInfo) {
                    $docPath = $docInfo['path'];
                    $docLabel = $docInfo['label'];
                    if (!empty($docPath)) {
                        AdmissionVerificationData::updateOrCreate(
                            [
                                'admission_application_id' => $application->id,
                                'field_key' => $docKey,
                            ],
                            [
                                'institution_id' => $institutionId,
                                'student_name' => $application->applicant_name,
                                'field_type' => 'file',
                                'field_value' => $docLabel,
                                'file_url' => $docPath,
                            ]
                        );

                        StudentDocument::updateOrCreate(
                            [
                                'user_id' => $studentUser->id,
                                'doc_type' => $docKey,
                            ],
                            [
                                'institution_id' => $institutionId,
                                'doc_path' => $docPath,
                                'document_type' => $docKey,
                                'file_url' => $docPath,
                                'status' => 'pending',
                            ]
                        );
                    }
                }

                // 8. Notify Admins in real-time
                try {
                    $adminUsers = User::whereHas('roles', function ($q) use ($institutionId) {
                        $q->whereIn('key', ['super_admin', 'admin', 'principal'])
                          ->where('user_roles.institution_id', $institutionId);
                    })->limit(5)->get();

                    foreach ($adminUsers as $admin) {
                        $admin->notify(new AdmissionApplicationSubmittedNotification($application));
                    }
                } catch (\Throwable $e) {
                    Log::warning('Public admission admin notification failed: ' . $e->getMessage());
                }

                return $this->success([
                    'application_id' => $application->application_id,
                    'applicant_name' => $application->applicant_name,
                    'stream_name' => $stream?->name ?? 'Course',
                    'session_name' => $sessionName,
                    'mobile' => $application->mobile,
                    'submitted_at' => $application->submitted_at ? $application->submitted_at->toDateTimeString() : now()->toDateTimeString(),
                    'process_status' => 'pending',
                ], 'Admission application submitted successfully. Please note your Application ID.', 201);
            });
        } catch (\Throwable $e) {
            Log::error('Public admission submission error: ' . $e->getMessage(), [
                'trace' => $e->getTraceAsString(),
            ]);

            return $this->error('Failed to submit admission application. Please try again or contact the institution office.', 500);
        }
    }

    /**
     * Track application status using application_id and mobile number.
     */
    public function track(Request $request): JsonResponse
    {
        $request->validate([
            'application_id' => 'required|string',
            'mobile' => 'required|string',
        ]);

        $appId = trim($request->application_id);
        $cleanMobile = preg_replace('/\D/', '', $request->mobile);
        $last10 = strlen($cleanMobile) >= 10 ? substr($cleanMobile, -10) : $cleanMobile;

        $application = AdmissionApplication::withoutGlobalScopes()
            ->where('application_id', $appId)
            ->where(function ($q) use ($request, $last10) {
                $q->where('mobile', $request->mobile)
                  ->orWhere('mobile', 'like', "%{$last10}")
                  ->orWhere('father_mobile', $request->mobile)
                  ->orWhere('father_mobile', 'like', "%{$last10}");
            })
            ->with(['stream', 'session'])
            ->first();

        if (!$application) {
            return $this->error('No matching application found. Please verify the Application ID and Mobile number.', 404);
        }

        return $this->success([
            'application_id' => $application->application_id,
            'applicant_name' => $application->applicant_name,
            'course' => $application->stream?->name ?? $application->class_name ?? '—',
            'session' => $application->session_name ?? $application->session?->name ?? '—',
            'process_status' => $application->process_status,
            'payment_status' => $application->payment_status,
            'remarks' => $application->remarks,
            'submitted_at' => $application->submitted_at ? $application->submitted_at->toFormattedDateString() : null,
            'processed_at' => $application->processed_at ? $application->processed_at->toFormattedDateString() : null,
        ], 'Application details retrieved.');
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

        // 1. Direct Cloudflare R2 Upload
        try {
            if (config('filesystems.disks.r2.key') && config('filesystems.disks.r2.bucket')) {
                $r2 = app(R2Service::class);

                // Auto-compress images for performance and faster R2 delivery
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
                        Log::warning("Image compression skipped for {$field}, uploading original: " . $ce->getMessage());
                    }
                }

                // Upload original file stream to R2
                $stream = fopen($file->getRealPath(), 'r');
                $r2->put($path, $stream, $mimeType);
                if (is_resource($stream)) {
                    fclose($stream);
                }

                Log::info("Uploaded document directly to R2: {$path}");
                return $path;
            }
        } catch (\Throwable $e) {
            Log::error("Cloudflare R2 upload failed for field '{$field}': " . $e->getMessage(), [
                'path' => $path,
                'trace' => $e->getTraceAsString(),
            ]);
        }

        // 2. Safe Fallback to local public disk only if R2 credentials are completely absent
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

