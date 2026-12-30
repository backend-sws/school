<?php

namespace App\Services;

use App\Models\AdmissionApplication;
use App\Models\AdmissionVerificationData;
use App\Models\Institution;
use App\Models\LmsClass;
use App\Models\LmsClassEnrollment;
use App\Models\Role;
use App\Models\Session;
use App\Models\Stream;
use App\Models\StudentAddress;
use App\Models\StudentDocument;
use App\Models\StudentProfile;
use App\Models\User;
use App\Jobs\SendParentOnboardingNotificationJob;
use App\Notifications\StudentOnboardNotification;
use App\Services\GuardianService;
use App\Services\StudentIdentifierService;
use App\Support\VerificationToken;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Route;

/**
 * Syncs approved admission application data into student profiles, addresses,
 * documents, and class enrollment.
 *
 * Pipeline architecture — each step receives a shared context bag:
 *   AssignRole → SyncGuardian → Notify → ResolveAcademics → SyncProfile
 *   → SyncAddresses → SyncDocuments → SyncPhoto → SyncClassEnrollment
 */
class AdmissionToStudentSyncService
{
    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
     * Pipeline Definition
     * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

    private const SYNC_PIPELINE = [
        'stepAssignRole',
        'stepSyncGuardian',
        'stepSendNotification',
        'stepResolveAcademics',
        'stepSyncProfile',
        'stepSyncAddresses',
        'stepSyncDocuments',
        'stepSyncPhoto',
        'stepSyncClassEnrollment',
        'stepSyncServicesAllocations',
    ];

    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
     * Direct-mapped fields: Application → StudentProfile
     * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

    /** Application columns that map 1:1 to StudentProfile columns. */
    private const PROFILE_DIRECT_MAP = [
        'student_id'  => 'student_id',
        'father_name' => 'father_name',
        'mother_name' => 'mother_name',
        'dob'         => 'dob',
        'gender'      => 'gender',
        'category'    => 'category',
        'caste'       => 'caste',
        'apaar_id'    => 'apaar_id',
        'father_mobile' => 'father_mobile',
        'father_qualification' => 'father_qualification',
        'father_occupation' => 'father_occupation',
        'religion'    => 'religion',
        'nationality' => 'nationality',
        'blood_group' => 'blood_group',
        'mobile'      => 'mobile',
        'aadhaar_no'  => 'aadhar_no',
        'fee_regulation_profile_id' => 'fee_regulation_profile_id',
        'medical_condition' => 'medical_condition',
        'allergy' => 'allergy',
        'previous_school_name' => 'previous_school_name',
        'previous_roll_no' => 'previous_roll_no',
        'previous_board' => 'previous_board',
        'previous_marks' => 'previous_marks',
        'has_tc' => 'has_tc',
        'has_government_portal' => 'has_government_portal',
        'government_portal_name' => 'government_portal_name',
        'abc_id' => 'abc_no',
        'disability' => 'disability_type',
        'guardian_snapshot' => 'guardian_snapshot',
    ];

    /** Address block keys to sync. */
    private const ADDRESS_TYPES = ['correspondence', 'permanent'];

    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
     * Entry Point
     * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

    /**
     * @throws \Throwable
     */
    public function syncFromApplication(AdmissionApplication $application): void
    {
        $application->load(['admissionHead', 'admissionHead.stream', 'user']);

        // In re-admissions, ensure application is linked to the student's true existing User & StudentProfile
        if ($this->isReadmission($application)) {
            $this->ensureApplicationLinkedToExistingStudentUser($application);
        }

        $user = User::find((int) $application->user_id);
        if (!$user) {
            return;
        }

        $context = [
            'application' => $application,
            'user'        => $user,
            'profile'     => null,
            'streamId'    => null,
            'sessionId'   => null,
            'halt'        => false,
        ];

        foreach (self::SYNC_PIPELINE as $step) {
            $this->{$step}($context);
            if ($context['halt']) {
                return;
            }
        }
    }

    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
     * Pipeline Steps
     * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

    protected function stepAssignRole(array &$context): void
    {
        $app = $context['application'];
        $applicantId = (int) $app->user_id;

        if ($app->processed_by && (int) $app->processed_by === $applicantId) {
            throw new \RuntimeException(
                'Cannot approve: the applicant is the same as the approving user.'
            );
        }

        $institutionId = $app->institution_id;
        if (!$institutionId) {
            return;
        }

        $role = Role::forInstitution($institutionId)->where('key', 'student')->first()
            ?? Role::withoutGlobalScope('institution_scope')->where('key', 'student')->first();
        if (!$role) {
            return;
        }

        DB::table('user_roles')->insertOrIgnore([
            'user_id'        => $applicantId,
            'role_id'        => $role->id,
            'institution_id' => $institutionId,
            'assigned_at'    => now(),
        ]);
    }

    protected function stepSyncGuardian(array &$context): void
    {
        $app = $context['application'];
        $snapshot = $app->guardian_snapshot ?? [];
        $rawGuardianName = data_get($snapshot, 'name');
        $guardianName = (!empty($rawGuardianName) ? $rawGuardianName : null) ?: $app->father_name;
        $relation = data_get($snapshot, 'relation', 'guardian');

        $result = app(GuardianService::class)->resolveOrCreateAndLinkToStudent(
            $app->institution_id,
            $app->email,
            $app->father_mobile ?: $app->mobile,
            $guardianName,
            (int) $app->user_id,
            $relation
        );

        $context['guardian'] = $result['guardian'] ?? null;
        $context['wasExistingGuardian'] = $result['was_existing'] ?? false;
    }

    protected function stepSendNotification(array &$context): void
    {
        $app = $context['application'];
        $user = $context['user'];
        $guardian = $context['guardian'] ?? null;
        $wasExisting = $context['wasExistingGuardian'] ?? false;

        if ($wasExisting && $guardian && !empty($guardian->email)) {
            $this->notifyExistingGuardian($app, $user, $guardian);
        } else {
            $this->notifyStudent($app, $user);
        }
    }

    protected function stepResolveAcademics(array &$context): void
    {
        $app = $context['application'];

        $streamId = $this->resolveStreamId($app);
        if (!$streamId) {
            $context['halt'] = true;
            return;
        }

        $sessionId = $this->resolveSessionId($app);
        if (!$sessionId) {
            $context['halt'] = true;
            return;
        }

        $context['streamId'] = $streamId;
        $context['sessionId'] = $sessionId;
    }

    protected function stepSyncProfile(array &$context): void
    {
        $app = $context['application'];

        $address = self::extractPrimaryAddressBlock($app->address_snapshot ?? []);
        $guardian = $app->guardian_snapshot ?? [];
        $guardianName = data_get($guardian, 'name');
        $fatherName = (!empty($guardianName) ? $guardianName : null) ?: $app->father_name;
        $guardianOcc = data_get($guardian, 'occupation');
        $fatherOccupation = (!empty($guardianOcc) ? $guardianOcc : null) ?: $app->father_occupation;

        // Direct-mapped fields from application → profile
        $profileData = [];
        foreach (self::PROFILE_DIRECT_MAP as $appCol => $profileCol) {
            $profileData[$profileCol] = $app->{$appCol};
        }

        // Computed fields
        $identifierService = app(StudentIdentifierService::class);
        $profileData['institution_id']       = $app->institution_id;
        $profileData['stream_id']            = $context['streamId'];
        $profileData['session_id']           = $context['sessionId'];
        $profileData['admission_date']       = $app->admission_date;
        $profileData['app_no']               = $app->application_id;
        $profileData['reg_no']               = $this->resolveRegNumber($app, $identifierService);
        $profileData['roll_no']              = $identifierService->generateRollNumber($app->institution_id, $context['sessionId'], $context['streamId']);
        $profileData['father_name']          = $fatherName;
        $profileData['father_occupation']    = $fatherOccupation;
        $profileData['address']              = $address['line'] ?: null;
        $profileData['city']                 = $address['city'];
        $profileData['state']                = $address['state'];
        $profileData['pincode']              = $address['pincode'];
        $profileData['is_differently_abled'] = !empty($app->disability);
        $existingProfile = StudentProfile::withoutGlobalScopes()->where('user_id', $app->user_id)->first();
        if (!$existingProfile) {
            $prefs = is_array($app->subject_preferences) ? $app->subject_preferences : [];
            $profileId = $prefs['student_profile_id'] ?? data_get($app->toArray(), 'student_profile_id');
            if ($profileId) {
                $existingProfile = StudentProfile::withoutGlobalScopes()->find($profileId);
            }
        }
        if (!$existingProfile && !empty($profileData['reg_no'])) {
            $existingProfile = StudentProfile::withoutGlobalScopes()->where('reg_no', $profileData['reg_no'])->first();
        }

        $fromSessionId = $existingProfile?->session_id;
        $fromClassId = $existingProfile?->class_id;
        if (!$fromClassId && $fromSessionId) {
            $fromClassId = DB::table('lms_class_enrollments')
                ->join('lms_classes', 'lms_class_enrollments.lms_class_id', '=', 'lms_classes.id')
                ->where('lms_class_enrollments.user_id', $app->user_id)
                ->where('lms_classes.session_id', $fromSessionId)
                ->value('lms_classes.id');
        }

        if ($existingProfile) {
            // Keep original reg_no untouched for existing student
            if (!empty($existingProfile->reg_no)) {
                $profileData['reg_no'] = $existingProfile->reg_no;
            }
            $profileData['user_id'] = (int) $existingProfile->user_id;

            $existingProfile->update($profileData);
            $context['profile'] = $existingProfile;
        } else {
            $profileData['user_id'] = (int) $app->user_id;
            $context['profile'] = StudentProfile::create($profileData);
        }

        $user = $context['user'] ?? null;
        if (!empty($app->student_id) && $user) {
            $user->update(['student_id' => $app->student_id]);
        }

        // Keep User contact details in sync with approved application
        if ($user) {
            $userUpdates = [];
            if (!empty($app->mobile) && $user->mobile !== $app->mobile) {
                $exists = User::where('id', '!=', $user->id)->where('mobile', $app->mobile)->exists();
                if (!$exists) {
                    $userUpdates['mobile'] = $app->mobile;
                }
            }
            if (!empty($app->email) && $user->email !== $app->email) {
                $exists = User::where('id', '!=', $user->id)->where('email', $app->email)->exists();
                if (!$exists) {
                    $userUpdates['email'] = $app->email;
                    $userUpdates['contact_email'] = $app->email;
                }
            }
            if (!empty($userUpdates)) {
                $user->update($userUpdates);
            }
        }

        if ($this->isReadmission($app) && $context['sessionId']) {
            $prefs = is_array($app->subject_preferences) ? $app->subject_preferences : [];
            $resolvedFromSession = $fromSessionId ?: ($prefs['from_session_id'] ?? null);
            if (!$resolvedFromSession) {
                $currentSess = Session::withoutGlobalScope('institution_scope')->find($context['sessionId']);
                if ($currentSess) {
                    $resolvedFromSession = Session::withoutGlobalScope('institution_scope')
                        ->where('institution_id', $app->institution_id)
                        ->where('start_year', '<', $currentSess->start_year)
                        ->orderByDesc('start_year')
                        ->value('id');
                }
            }

            // Safely resolve from_class_id to ensure it references an existing LmsClass or null
            $fromClassCandidate = $fromClassId ?: ($prefs['from_class_id'] ?? null);
            $resolvedFromClass = null;
            if ($fromClassCandidate) {
                $resolvedFromClass = $this->resolveLmsClassIdForEnrollment(
                    $app,
                    (int) $fromClassCandidate,
                    $resolvedFromSession ? (int) $resolvedFromSession : null,
                    $existingProfile?->stream_id
                );
            }

            // Safely resolve to_class_id (check section_id first, then class_id, then auto-resolve from stream)
            $resolvedToClass = null;
            if (!empty($app->section_id)) {
                $resolvedToClass = $this->resolveLmsClassIdForEnrollment(
                    $app,
                    (int) $app->section_id,
                    $context['sessionId'],
                    $context['streamId']
                );
            }
            if (!$resolvedToClass && !empty($app->class_id)) {
                $resolvedToClass = $this->resolveLmsClassIdForEnrollment(
                    $app,
                    (int) $app->class_id,
                    $context['sessionId'],
                    $context['streamId']
                );
            }
            if (!$resolvedToClass && $context['streamId']) {
                $autoClass = $this->resolveClassWithLeastEnrollments($app, $context['sessionId'], $context['streamId']);
                $resolvedToClass = $autoClass?->id;
            }

            // Guarantee valid foreign key or null
            if ($resolvedFromClass && !LmsClass::where('id', $resolvedFromClass)->where('institution_id', $app->institution_id)->exists()) {
                $resolvedFromClass = null;
            }
            if ($resolvedToClass && !LmsClass::where('id', $resolvedToClass)->where('institution_id', $app->institution_id)->exists()) {
                $resolvedToClass = null;
            }

            $readmissionDetail = \App\Models\ReadmissionDetail::create([
                'admission_application_id' => $app->id,
                'previous_enrollment_status' => $existingProfile?->enrollment_status ?? 'active',
            ]);

            $transition = \App\Models\StudentTransition::firstOrNew([
                'user_id' => $app->user_id,
                'to_session_id' => $context['sessionId'],
                'type' => 'readmission',
            ]);
            $transition->institution_id = $app->institution_id;
            $transition->student_profile_id = $context['profile']->id;
            $transition->transitionable_type = \App\Models\ReadmissionDetail::class;
            $transition->transitionable_id = $readmissionDetail->id;
            $transition->from_session_id = $resolvedFromSession;
            if ($resolvedFromClass) {
                $transition->from_class_id = $resolvedFromClass;
            }
            if ($resolvedToClass) {
                $transition->to_class_id = $resolvedToClass;
            }
            $transition->status = 'approved';
            $transition->processed_at = now();
            $transition->remarks = 'Re-admission via application ' . $app->application_id;
            $transition->save();

            // Deactivate previous active class enrollment
            if ($resolvedFromClass) {
                LmsClassEnrollment::where('user_id', $app->user_id)
                    ->where('lms_class_id', $resolvedFromClass)
                    ->where('status', 'active')
                    ->update(['status' => 'readmitted']);
            }
        }
    }

    protected function stepSyncAddresses(array &$context): void
    {
        $snapshot = $context['application']->address_snapshot ?? [];
        if (empty($snapshot)) {
            return;
        }

        $profile = $context['profile'];
        $hasNested = isset($snapshot['correspondence']) || isset($snapshot['permanent']);

        if ($hasNested) {
            foreach (self::ADDRESS_TYPES as $type) {
                $block = $snapshot[$type] ?? null;
                if (is_array($block) && self::isAddressBlockFilled($block)) {
                    self::upsertAddress($profile, $type, $block);
                }
            }
        } elseif (self::isAddressBlockFilled($snapshot)) {
            self::upsertAddress($profile, 'permanent', $snapshot);
        }
    }

    protected function stepSyncDocuments(array &$context): void
    {
        $app = $context['application'];

        AdmissionVerificationData::query()
            ->where('admission_application_id', $app->id)
            ->where('field_type', 'file')
            ->whereNotNull('file_url')
            ->where('file_url', '!=', '')
            ->each(function ($row) use ($app) {
                $docType = $row->field_key ?? 'document';
                StudentDocument::updateOrCreate(
                    ['user_id' => $app->user_id, 'doc_type' => $docType],
                    [
                        'institution_id' => $app->institution_id,
                        'doc_path'       => $row->file_url,
                        'document_type'  => $docType,
                        'file_url'       => $row->file_url,
                        'status'         => 'pending',
                    ]
                );
            });
    }

    protected function stepSyncPhoto(array &$context): void
    {
        $photoUrl = $context['application']->photo_url;
        if (!empty($photoUrl)) {
            $context['user']->update(['photo_url' => $photoUrl]);
        }
    }

    protected function stepSyncClassEnrollment(array &$context): void
    {
        $app = $context['application'];
        $sessionId = $context['sessionId'] ?? null;
        $streamId = $context['streamId'] ?? $this->resolveStreamId($app);

        $resolvedLmsClassIds = [];

        foreach (array_filter(array_unique([$app->class_id, $app->section_id])) as $rawId) {
            $resolved = $this->resolveLmsClassIdForEnrollment($app, (int) $rawId, $sessionId, $streamId);
            if ($resolved) {
                $resolvedLmsClassIds[] = $resolved;
            }
        }

        $resolvedLmsClassIds = array_values(array_unique($resolvedLmsClassIds));

        if (empty($resolvedLmsClassIds)) {
            $autoClass = $this->resolveClassWithLeastEnrollments($app, $sessionId, $streamId);
            if ($autoClass) {
                $resolvedLmsClassIds = [$autoClass->id];
                $appUpdate = [];
                if (empty($app->section_id)) {
                    $appUpdate['section_id'] = $autoClass->id;
                }
                if (empty($app->class_id)) {
                    $appUpdate['class_id'] = $autoClass->id;
                }
                if (!empty($appUpdate)) {
                    $app->updateQuietly($appUpdate);
                }
            }
        }

        if (empty($resolvedLmsClassIds)) {
            Log::warning('Admission sync: unable to resolve LmsClass enrollment', [
                'application_id' => $app->id,
                'user_id' => $app->user_id,
                'class_id' => $app->class_id,
                'section_id' => $app->section_id,
                'stream_id' => $streamId,
                'session_id' => $sessionId,
            ]);

            return;
        }

        foreach ($resolvedLmsClassIds as $classId) {
            $enrollment = LmsClassEnrollment::firstOrNew([
                'lms_class_id' => $classId,
                'user_id' => $app->user_id,
            ]);
            $enrollment->role = 'student';
            $enrollment->status = 'active';
            if (!$enrollment->exists) {
                $enrollment->enrolled_at = now();
            }
            $enrollment->save();
        }

        if ($this->isReadmission($app) && !empty($resolvedLmsClassIds)) {
            // Deactivate any previous active student enrollments for this user in other classes
            LmsClassEnrollment::where('user_id', $app->user_id)
                ->where('role', 'student')
                ->whereNotIn('lms_class_id', $resolvedLmsClassIds)
                ->where('status', 'active')
                ->update(['status' => 'readmitted']);

            \App\Models\StudentTransition::where('user_id', $app->user_id)
                ->where('to_session_id', $sessionId)
                ->where('type', 'readmission')
                ->latest('id')
                ->first()
                ?->update(['to_class_id' => $resolvedLmsClassIds[0]]);
        }
    }

    private function resolveLmsClassIdForEnrollment(
        AdmissionApplication $app,
        int $rawId,
        ?int $sessionId,
        ?int $streamId,
    ): ?int {
        if (LmsClass::where('id', $rawId)->where('institution_id', $app->institution_id)->exists()) {
            return $rawId;
        }

        if (Stream::where('id', $rawId)->where('institution_id', $app->institution_id)->exists()) {
            $class = $this->resolveClassWithLeastEnrollments($app, $sessionId, $rawId);

            return $class?->id;
        }

        return null;
    }

    /**
     * Auto-resolve the LmsClass (section) with the fewest active student enrollments
     * for the given application's stream + session. Load-balanced section assignment.
     */
    private function resolveClassWithLeastEnrollments(
        AdmissionApplication $app,
        ?int $sessionId,
        ?int $streamIdOverride = null,
    ): ?LmsClass {
        $streamId = $streamIdOverride ?? $app->admissionHead?->stream_id;
        if (!$streamId || !$sessionId) {
            return null;
        }

        return LmsClass::where('stream_id', $streamId)
            ->where('session_id', $sessionId)
            ->where('institution_id', $app->institution_id)
            ->where('status', 1)
            ->withCount(['enrollments as active_student_count' => function ($q) {
                $q->where('role', 'student')->where('status', 'active');
            }])
            ->orderBy('active_student_count', 'asc')
            ->first();
    }

    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
     * Resolvers — Polymorphic Reg No Strategy
     * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

    /**
     * Re-admissions ALWAYS preserve the student's existing reg_no so it carries
     * forward for their entire academic lifetime — even if mobile/email changed
     * and a new User account was created.
     *
     * Resolution priority (re-admission only):
     *  1. StudentProfile linked to the application's own user_id
     *  2. StudentProfile referenced by subject_preferences.student_profile_id
     *     (set when staff selects the student from the desk UI)
     *  3. StudentProfile referenced by application-level student_profile_id field
     *
     * If none found, falls through to generate a fresh reg_no (new admission path).
     */
    protected function resolveRegNumber(AdmissionApplication $app, StudentIdentifierService $service): string
    {
        if ($this->isReadmission($app)) {
            // 1. Primary: profile linked to this application's user
            $existing = StudentProfile::withoutGlobalScopes()->where('user_id', $app->user_id)->value('reg_no');
            if ($existing) {
                return $existing;
            }

            // 2. Fallback: student_profile_id stored in subject_preferences
            //    (populated by the admission desk UI when staff picks a student)
            $prefs = is_array($app->subject_preferences) ? $app->subject_preferences : [];
            $profileIdFromPrefs = $prefs['student_profile_id'] ?? null;
            if ($profileIdFromPrefs) {
                $existing = StudentProfile::withoutGlobalScopes()->where('id', $profileIdFromPrefs)->value('reg_no');
                if ($existing) {
                    Log::info('AdmissionSync: reg_no carried forward via subject_preferences.student_profile_id', [
                        'application_id'   => $app->id,
                        'student_profile_id' => $profileIdFromPrefs,
                        'reg_no'           => $existing,
                    ]);
                    return $existing;
                }
            }

            // 3. Last resort: student_profile_id at application root
            //    (direct field, less common but supported)
            $profileIdDirect = data_get($app->toArray(), 'student_profile_id');
            if ($profileIdDirect) {
                $existing = StudentProfile::withoutGlobalScopes()->where('id', $profileIdDirect)->value('reg_no');
                if ($existing) {
                    Log::info('AdmissionSync: reg_no carried forward via application.student_profile_id', [
                        'application_id'   => $app->id,
                        'student_profile_id' => $profileIdDirect,
                        'reg_no'           => $existing,
                    ]);
                    return $existing;
                }
            }

            // 4. Fallback: match by student's name and father_name in this institution
            if (!empty($app->applicant_name) && !empty($app->father_name)) {
                $existing = StudentProfile::withoutGlobalScopes()
                    ->where('institution_id', $app->institution_id)
                    ->whereHas('user', fn($q) => $q->whereRaw('LOWER(TRIM(name)) = ?', [strtolower(trim($app->applicant_name))]))
                    ->whereRaw('LOWER(TRIM(father_name)) = ?', [strtolower(trim($app->father_name))])
                    ->value('reg_no');
                if ($existing) {
                    Log::info('AdmissionSync: reg_no carried forward via name & father_name match', [
                        'application_id' => $app->id,
                        'reg_no'         => $existing,
                    ]);
                    return $existing;
                }
            }

            Log::warning('AdmissionSync: re-admission could not resolve existing reg_no — generating new one', [
                'application_id' => $app->id,
                'user_id'        => $app->user_id,
            ]);
        }

        return $service->generateRegNumber($app->institution_id, (int)$app->session_id);
    }

    /**
     * In re-admissions, ensure the application is linked to the student's true existing User
     * and not an accidental/orphaned user created during form submission.
     */
    protected function ensureApplicationLinkedToExistingStudentUser(AdmissionApplication $application): void
    {
        // 1. If application->user_id already has a StudentProfile, it is already linked properly
        $hasProfile = StudentProfile::withoutGlobalScopes()->where('user_id', $application->user_id)->exists();
        if ($hasProfile) {
            return;
        }

        // 2. Resolve existing student profile
        $prefs = is_array($application->subject_preferences) ? $application->subject_preferences : [];
        $profileId = $prefs['student_profile_id'] ?? data_get($application->toArray(), 'student_profile_id');
        $existingProfile = null;

        if ($profileId) {
            $existingProfile = StudentProfile::withoutGlobalScopes()->find($profileId);
        }

        // 3. Fallback: match by student's name and father_name in this institution
        if (!$existingProfile && !empty($application->applicant_name)) {
            $nameNormalized = strtolower(trim($application->applicant_name));
            $existingProfile = StudentProfile::withoutGlobalScopes()
                ->where('institution_id', $application->institution_id)
                ->whereHas('user', fn($q) => $q->whereRaw('LOWER(TRIM(name)) = ?', [$nameNormalized]))
                ->when(!empty($application->father_name), fn($q) => $q->whereRaw('LOWER(TRIM(father_name)) = ?', [strtolower(trim($application->father_name))]))
                ->first();
        }

        // 4. Fallback: match by mobile
        if (!$existingProfile && !empty($application->mobile)) {
            $cleanMobile = preg_replace('/\D/', '', (string) $application->mobile);
            $last10 = strlen($cleanMobile) >= 10 ? substr($cleanMobile, -10) : $cleanMobile;
            if (!empty($last10)) {
                $existingProfile = StudentProfile::withoutGlobalScopes()
                    ->where('institution_id', $application->institution_id)
                    ->where(function ($q) use ($last10) {
                        $q->where('mobile', 'like', "%{$last10}")
                          ->orWhere('father_mobile', 'like', "%{$last10}");
                    })
                    ->first();
            }
        }

        if ($existingProfile && $existingProfile->user_id) {
            $realUserId = (int) $existingProfile->user_id;
            $oldUserId = (int) $application->user_id;

            if ($realUserId !== $oldUserId) {
                Log::info('AdmissionSync: re-linked application to existing student user', [
                    'application_id' => $application->id,
                    'old_user_id' => $oldUserId,
                    'real_user_id' => $realUserId,
                    'student_profile_id' => $existingProfile->id,
                    'reg_no' => $existingProfile->reg_no,
                ]);

                $application->updateQuietly(['user_id' => $realUserId]);
                $application->user_id = $realUserId;
                $application->setRelation('user', User::find($realUserId));

                // Clean up orphaned dummy internal student user if it has no other data
                $dummyUser = User::find($oldUserId);
                if ($dummyUser && str_contains($dummyUser->email, '@internal.local')) {
                    $hasOtherApps = AdmissionApplication::where('user_id', $oldUserId)->where('id', '!=', $application->id)->exists();
                    $hasOtherProfiles = StudentProfile::withoutGlobalScopes()->where('user_id', $oldUserId)->exists();
                    if (!$hasOtherApps && !$hasOtherProfiles) {
                        $dummyUser->roles()->detach();
                        $dummyUser->delete();
                    }
                }
            }
        }
    }

    protected function isReadmission(AdmissionApplication $app): bool
    {
        return ($app->application_type ?? 'new') === 're-admission';
    }


    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
     * Academic Resolvers
     * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

    private function resolveStreamId(AdmissionApplication $app): ?int
    {
        $head = $app->admissionHead;
        $streamId = $head?->stream_id ?? $head?->main_stream_id;

        if (!$streamId && $app->class_id) {
            $streamId = \App\Models\Stream::where('id', $app->class_id)
                ->where('institution_id', $app->institution_id)
                ->exists()
                    ? $app->class_id
                    : LmsClass::where('id', $app->class_id)->value('stream_id');
        }

        return $streamId ? (int) $streamId : null;
    }

    private function resolveSessionId(AdmissionApplication $app): ?int
    {
        if ($app->session_id) {
            return (int) $app->session_id;
        }

        $calendarSession = app(AcademicCalendarService::class)
            ->resolveCurrentSession((int) $app->institution_id);

        if ($calendarSession) {
            return $calendarSession->id;
        }

        return Session::where('institution_id', $app->institution_id)
            ->where('is_current', true)
            ->value('id')
            ?? Session::where('institution_id', $app->institution_id)
                ->orderByDesc('start_year')
                ->value('id');
    }

    private function resolveInstitutionCode(int $institutionId): string
    {
        $institution = Institution::find($institutionId);
        $code = $institution?->code;

        if (empty($code)) {
            $words = preg_split('/[\s\-_]+/', trim($institution?->name ?? 'INST'));
            $code = collect($words)
                ->filter(fn($w) => strlen($w) > 0)
                ->map(fn($w) => strtoupper(mb_substr($w, 0, 1)))
                ->implode('');
        }

        return strtoupper($code);
    }

    private function resolveSessionYear(AdmissionApplication $app): int
    {
        $session = $app->session_id ? Session::find($app->session_id) : null;
        return $session?->start_year ?? now()->year;
    }

    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
     * Address Helpers (static, pure)
     * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

    /**
     * Extract the primary address block from the snapshot (correspondence → legacy flat).
     * Returns a normalized array: ['line', 'city', 'state', 'pincode'].
     */
    private static function extractPrimaryAddressBlock(array $snapshot): array
    {
        $hasNested = isset($snapshot['correspondence']) || isset($snapshot['permanent']);
        $block = $hasNested
            ? ($snapshot['correspondence'] ?? $snapshot['permanent'] ?? [])
            : $snapshot;

        $line = trim(implode(' ', [
            $block['line1'] ?? '',
            $block['line2'] ?? '',
        ]));

        return [
            'line'    => $line,
            'city'    => $block['city'] ?? null,
            'state'   => $block['state'] ?? null,
            'pincode' => $block['pincode'] ?? null,
        ];
    }

    private static function isAddressBlockFilled(array $block): bool
    {
        return collect(['line1', 'line2', 'city', 'state', 'pincode'])
            ->contains(fn($key) => !empty($block[$key] ?? null));
    }

    private static function upsertAddress(StudentProfile $profile, string $type, array $block): void
    {
        StudentAddress::updateOrCreate(
            ['student_profile_id' => $profile->id, 'address_type' => $type],
            [
                'user_id'         => $profile->user_id,
                'village_mohalla' => $block['line1'] ?? null,
                'post_office'     => $block['line2'] ?? null,
                'district'        => $block['city'] ?? null,
                'state'           => $block['state'] ?? null,
                'pincode'         => $block['pincode'] ?? null,
            ]
        );
    }

    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
     * Notification Helpers
     * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

    /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
     * Services Allocations (Transport/Hostel)
     * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

    private function stepSyncServicesAllocations(array &$context): void
    {
        /** @var AdmissionApplication $app */
        $app = $context['application'];
        $userId = $context['user']->id;

        // Transport Allocation
        $stopId = $app->transport_stop_id;
        $routeId = $app->transport_route_id;
        if (!$routeId && $stopId) {
            $routeId = \App\Models\TransportRouteStop::where('id', $stopId)->value('transport_route_id')
                ?: \App\Models\TransportRouteStop::where('transport_stop_id', $stopId)->value('transport_route_id');
            if ($routeId) {
                $app->update(['transport_route_id' => $routeId]);
            }
        }

        if ($stopId && $routeId) {
            $session = $app->session ?? $app->admissionHead?->session ?? \App\Models\Session::find($context['sessionId'] ?? null);
            $academicStartMonth = app(\App\Services\AcademicCalendarService::class)->getStartMonth($app->institution_id);
            $sessionStartDate = $session ? \Carbon\Carbon::createFromDate($session->start_year, $academicStartMonth, 1)->startOfDay() : null;
            
            $effectiveDate = $app->admission_date 
                ? \Carbon\Carbon::parse($app->admission_date)->startOfDay() 
                : ($sessionStartDate ?? now()->startOfDay());

            if ($this->isReadmission($app)) {
                $existingTransport = \App\Models\TransportAssignment::where('institution_id', $app->institution_id)
                    ->where('user_id', $userId)
                    ->whereNull('effective_until')
                    ->first();

                if ($existingTransport) {
                    $existingTransport->update([
                        'effective_until' => $effectiveDate->copy()->subDay(),
                        'remarks' => 'Completed prior to re-admission in new session',
                    ]);
                }

                \App\Models\TransportAssignment::create([
                    'institution_id' => $app->institution_id,
                    'user_id' => $userId,
                    'transport_route_id' => $routeId,
                    'transport_stop_id' => $stopId,
                    'monthly_amount' => $app->transport_amount ?? 0,
                    'effective_from' => $effectiveDate,
                    'effective_until' => null, // active
                    'remarks' => 'Assigned during re-admission to new session',
                ]);
            } else {
                \App\Models\TransportAssignment::updateOrCreate(
                    [
                        'institution_id' => $app->institution_id,
                        'user_id' => $userId,
                    ],
                    [
                        'transport_route_id' => $routeId,
                        'transport_stop_id' => $stopId,
                        'monthly_amount' => $app->transport_amount ?? 0,
                        'effective_from' => $effectiveDate,
                        'effective_until' => null, // active
                        'remarks' => 'Assigned during admission',
                    ]
                );
            }
        }

        // Hostel Allocation
        if ($app->hostel_required && $app->hostel_room_id) {
            $allocation = \App\Models\HostelAllocation::where('user_id', $userId)
                ->where('status', 'active')
                ->first();

            $bedId = $app->hostel_bed_id;
            if (!$bedId) {
                $bed = \App\Models\HostelBed::where('hostel_room_id', $app->hostel_room_id)
                    ->where('status', 'vacant')
                    ->first();
                $bedId = $bed?->id;
            }

            $session = $app->session ?? $app->admissionHead?->session ?? \App\Models\Session::find($context['sessionId'] ?? null);
            $academicStartMonth = app(\App\Services\AcademicCalendarService::class)->getStartMonth($app->institution_id);
            $sessionStartDate = $session ? \Carbon\Carbon::createFromDate($session->start_year, $academicStartMonth, 1)->startOfDay() : null;

            $effectiveDate = $app->admission_date 
                ? \Carbon\Carbon::parse($app->admission_date)->startOfDay() 
                : ($sessionStartDate ?? now()->startOfDay());

            if ($allocation) {
                if ($this->isReadmission($app)) {
                    // Close the old allocation as of the day before the new session/admission date so historical ledger keeps the old rate
                    $allocation->update([
                        'check_out_date' => $effectiveDate->copy()->subDay(),
                        'status' => 'checked_out',
                        'remarks' => 'Completed prior to re-admission in new session',
                    ]);

                    // Free old bed if changed
                    if ($allocation->hostel_bed_id && $allocation->hostel_bed_id !== $bedId) {
                        \App\Models\HostelBed::where('id', $allocation->hostel_bed_id)->update(['status' => 'vacant']);
                    }

                    \App\Models\HostelAllocation::create([
                        'institution_id' => $app->institution_id,
                        'user_id' => $userId,
                        'hostel_room_id' => $app->hostel_room_id,
                        'hostel_bed_id' => $bedId,
                        'monthly_amount' => $app->hostel_amount ?? 0,
                        'check_in_date' => $effectiveDate,
                        'check_out_date' => null,
                        'status' => 'active',
                        'remarks' => 'Allocated during re-admission to new session',
                    ]);
                } else {
                    // Normal edit within same admission
                    if ($allocation->hostel_bed_id && $allocation->hostel_bed_id !== $bedId) {
                        \App\Models\HostelBed::where('id', $allocation->hostel_bed_id)->update(['status' => 'vacant']);
                    }
                    
                    $allocation->update([
                        'hostel_room_id' => $app->hostel_room_id,
                        'hostel_bed_id' => $bedId ?? $allocation->hostel_bed_id,
                        'monthly_amount' => $app->hostel_amount ?? 0,
                        'remarks' => 'Updated during admission',
                    ]);
                }
            } else {
                \App\Models\HostelAllocation::create([
                    'institution_id' => $app->institution_id,
                    'user_id' => $userId,
                    'hostel_room_id' => $app->hostel_room_id,
                    'hostel_bed_id' => $bedId,
                    'monthly_amount' => $app->hostel_amount ?? 0,
                    'check_in_date' => $effectiveDate,
                    'check_out_date' => null,
                    'status' => 'active',
                    'remarks' => 'Allocated during admission',
                ]);
            }

            if ($bedId) {
                \App\Models\HostelBed::where('id', $bedId)->update(['status' => 'occupied']);
            }
        }
    }

    private function notifyExistingGuardian(AdmissionApplication $app, User $user, $guardian): void
    {
        try {
            $parentUser = User::where('email', $guardian->email)
                ->orWhere('contact_email', $guardian->email)
                ->first();

            $targetUrl = ($parentUser && empty($parentUser->password))
                ? VerificationToken::verifyEmailUrl($parentUser)
                : (Route::has('login') ? route('login') : url('/login'));

            SendParentOnboardingNotificationJob::dispatchSync(
                $guardian->email,
                $app->applicant_name ?? $user->name,
                $targetUrl
            );
        } catch (\Throwable $e) {
            \Log::warning('Parent onboarding notification failed: ' . $e->getMessage());
        }

        // Mark student verified if guardian's primary email is verified
        $isGuardianVerified = User::where(function ($q) use ($guardian) {
                $q->where('email', $guardian->email)->orWhere('contact_email', $guardian->email);
            })
            ->whereNotNull('email_verified_at')
            ->exists();

        if ($isGuardianVerified) {
            $user->update(['email_verified_at' => now()]);
        }
    }

    private function notifyStudent(AdmissionApplication $app, User $user): void
    {
        if ($user->isEmailVerified()) {
            return;
        }

        $regNo = $user->studentProfile?->reg_no ?? $app->application_id ?? '';

        try {
            $user->notify(new StudentOnboardNotification(
                (int) $app->institution_id,
                $regNo,
                $app->email
            ));
        } catch (\Throwable $e) {
            \Log::warning('Student onboard notification failed after approval: ' . $e->getMessage());
        }
    }
}
