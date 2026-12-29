<?php

namespace App\Services;

use App\Models\Department;
use App\Models\Institution;
use App\Models\Role;
use App\Models\StaffDocument;
use App\Models\StaffProfile;
use App\Models\Subject;
use App\Models\User;
use App\Support\InstitutionContext;
use Illuminate\Http\Request;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

use App\Notifications\Support\StaffInvitationNotification;

class StaffService
{
    /** Role keys that cannot be assigned to staff via this service. */
    private const PROTECTED_ROLE_KEYS = ['super_admin', 'institution_admin', 'student', 'candidate', 'parent'];

    public function createStaff(array $data): User
    {
        $collegeId = InstitutionContext::getActiveInstitutionId(auth()->user());
        if (!$collegeId) {
            abort(422, 'A valid college context is required to create staff.');
        }

        $institution = Institution::find($collegeId);
        if (!$institution) {
            abort(422, 'Institution not found.');
        }

        $institutionType = $institution->type?->value ?? config('ems.default_institution_type');
        $isSchool = $institutionType === 'school';

        $roleId = (int) ($data['role_id'] ?? 0);
        if ($roleId > 0) {
            $role = Role::find($roleId);
            if (!$role) {
                abort(422, 'Selected role does not exist.');
            }
            if (in_array($role->key, self::PROTECTED_ROLE_KEYS, true)) {
                abort(403, 'This role cannot be assigned to staff.');
            }
        }

        $sendInvitation = !empty($data['send_invitation']);
        $password = isset($data['password']) && $data['password'] !== ''
            ? Hash::make($data['password'])
            : Hash::make(Str::random(16));

        $user = DB::transaction(function () use ($data, $collegeId, $isSchool, $roleId, $password, $sendInvitation) {
            $status = isset($data['status']) ? (int) $data['status'] : ($sendInvitation ? 2 : 1);
            $user = User::create([
                'name' => $data['name'],
                'email' => $data['email'],
                'password' => $password,
                'institution_id' => $collegeId,
                'mobile' => $data['mobile'] ?? null,
                'photo_url' => $data['photo_url'] ?? null,
                'status' => $status,
            ]);

            if ($roleId > 0) {
                $this->assignRoleToUser($user->id, $roleId, auth()->id(), $collegeId);
            }

            $category = isset($data['category']) ? (int) $data['category'] : null;
            $profileData = array_merge([
                'user_id' => $user->id,
                'institution_id' => $collegeId,
                'category' => $category,
                'photo_url' => $data['photo_url'] ?? null,
                'status' => $status,
            ], $this->extractProfileFields($data));

            $profile = StaffProfile::create($profileData);

            if (array_key_exists('documents', $data) && is_array($data['documents'])) {
                $this->syncStaffDocuments($profile, $data['documents']);
            }

            if (!$isSchool) {
                $this->syncStaffProfileLinks($profile->id, $data);
            }

            return $user;
        });

        if ($sendInvitation && $institution) {
            try {
                $user->notify(new StaffInvitationNotification($institution));
            } catch (\Throwable $e) {
                report($e);
            }
        }

        return $user->load(['roles', 'staffProfile.documents']);
    }

    /**
     * Extract normalized StaffProfile columns from validated payload.
     */
    private function extractProfileFields(array $data): array
    {
        $stringFields = [
            'employee_id',
            'designation',
            'gender',
            'blood_group',
            'father_spouse_name',
            'marital_status',
            'aadhaar_no',
            'pan_no',
            'alternate_mobile',
            'leaving_reason',
            'qualification',
            'professional_qualification',
            'appointment_type',
            'previous_organization',
            'emergency_contact_name',
            'emergency_contact_relation',
            'emergency_contact_phone',
            'address',
            'city',
            'state',
            'pincode',
            'bank_name',
            'bank_account_no',
            'bank_ifsc',
            'bio',
            'photo_url',
        ];

        $out = [];
        foreach ($stringFields as $field) {
            if (array_key_exists($field, $data)) {
                $val = is_string($data[$field]) ? trim($data[$field]) : $data[$field];
                $out[$field] = ($val === '' || $val === null) ? null : $val;
            }
        }

        foreach (['dob', 'joining_date', 'leaving_date'] as $dateField) {
            if (array_key_exists($dateField, $data)) {
                $val = is_string($data[$dateField]) ? trim($data[$dateField]) : $data[$dateField];
                $out[$dateField] = ($val === '' || $val === null) ? null : $val;
            }
        }

        if (array_key_exists('trained_status', $data)) {
            $out['trained_status'] = (bool) $data['trained_status'];
        }

        if (array_key_exists('experience_years', $data)) {
            $val = $data['experience_years'];
            $out['experience_years'] = ($val === '' || $val === null) ? null : (float) $val;
        }

        return $out;
    }

    /**
     * Replace uploaded documents list for a StaffProfile cleanly.
     */
    private function syncStaffDocuments(StaffProfile $profile, array $documents): void
    {
        $profile->documents()->delete();

        $now = now();
        $rows = [];
        foreach ($documents as $doc) {
            $docType = trim((string) ($doc['doc_type'] ?? ''));
            $fileUrl = trim((string) ($doc['file_url'] ?? ''));
            if ($docType === '' || $fileUrl === '') {
                continue;
            }

            $rows[] = [
                'staff_profile_id' => $profile->id,
                'user_id' => $profile->user_id,
                'institution_id' => $profile->institution_id,
                'doc_type' => $docType,
                'doc_title' => isset($doc['doc_title']) && trim((string) $doc['doc_title']) !== '' ? trim((string) $doc['doc_title']) : null,
                'file_url' => $fileUrl,
                'remarks' => isset($doc['remarks']) && trim((string) $doc['remarks']) !== '' ? trim((string) $doc['remarks']) : null,
                'created_at' => $now,
                'updated_at' => $now,
            ];
        }

        if ($rows !== []) {
            StaffDocument::insert($rows);
        }
    }

    /**
     * Insert staff_profile_links for department_ids and subject_ids (batch).
     */
    private function syncStaffProfileLinks(int $staffProfileId, array $data): void
    {
        $now = now();
        $rows = [];

        $departmentIds = isset($data['department_ids']) && is_array($data['department_ids'])
            ? array_values(array_filter(array_map('intval', $data['department_ids']), fn ($id) => $id > 0))
            : [];
        foreach ($departmentIds as $linkId) {
            $rows[] = [
                'staff_profile_id' => $staffProfileId,
                'link_type' => 'department',
                'link_id' => $linkId,
                'created_at' => $now,
                'updated_at' => $now,
            ];
        }

        $subjectIds = isset($data['subject_ids']) && is_array($data['subject_ids'])
            ? array_values(array_filter(array_map('intval', $data['subject_ids']), fn ($id) => $id > 0))
            : [];
        foreach ($subjectIds as $linkId) {
            $rows[] = [
                'staff_profile_id' => $staffProfileId,
                'link_type' => 'subject',
                'link_id' => $linkId,
                'created_at' => $now,
                'updated_at' => $now,
            ];
        }

        if ($rows !== []) {
            DB::table('staff_profile_links')->insert($rows);
        }
    }

    public function listStaff(Request $request): LengthAwarePaginator
    {
        $perPage = (int) $request->input('per_page', 15);
        $collegeId = InstitutionContext::getActiveInstitutionId(auth()->user());

        $query = User::query()
            ->with([
                'roles' => fn($q) => $q->withoutGlobalScope('institution_scope'),
                'staffProfile',
            ])
            ->whereHas('roles') // ensure they have at least one role
            ->whereDoesntHave('roles', function ($q) {
                $q->withoutGlobalScope('institution_scope')->whereIn('roles.key', self::PROTECTED_ROLE_KEYS);
            });

        if ($collegeId) {
            $query->whereExists(function ($q) use ($collegeId) {
                $q->select(DB::raw(1))
                    ->from('staff_profiles')
                    ->whereColumn('staff_profiles.user_id', 'users.id')
                    ->where('staff_profiles.institution_id', $collegeId);
            });
        }

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('role')) {
            $roleKey = strtolower(trim($request->role));
            if ($roleKey === 'teacher') {
                $query->where(function ($q) use ($collegeId) {
                    $q->whereHas('roles', function ($rq) {
                        $rq->withoutGlobalScope('institution_scope')
                           ->where(function ($r) {
                               $r->where('roles.name', 'LIKE', '%teacher%')
                                 ->orWhere('roles.key', 'LIKE', 'teacher%')
                                 ->orWhere('roles.key', 'staff');
                           });
                    })->orWhereExists(function ($sq) use ($collegeId) {
                        $sq->select(DB::raw(1))
                            ->from('staff_profiles as sp')
                            ->whereColumn('sp.user_id', 'users.id')
                            ->when($collegeId, fn($cq) => $cq->where('sp.institution_id', $collegeId))
                            ->where('sp.category', 232);
                    });
                });
            } else {
                $query->whereHas('roles', function ($q) use ($roleKey) {
                    $q->withoutGlobalScope('institution_scope')
                      ->where(function ($rq) use ($roleKey) {
                          $rq->where('roles.key', $roleKey)
                             ->orWhere('roles.key', 'LIKE', $roleKey . '_%');
                      });
                });
            }
        }

        if ($request->filled('search') && is_string($request->search)) {
            $search = '%' . strtolower(trim($request->search)) . '%';
            $query->where(function ($q) use ($search) {
                $q->whereRaw('LOWER(name) LIKE ?', [$search])
                    ->orWhereRaw('LOWER(email) LIKE ?', [$search]);
            });
        }

        if ($collegeId) {
            $institutionType = Institution::find($collegeId)?->type?->value ?? config('ems.default_institution_type');
            $isSchool = $institutionType === 'school';

            if (!$isSchool && $request->filled('department_id')) {
                $deptId = (int) $request->department_id;
                $query->whereExists(function ($q) use ($collegeId, $deptId) {
                    $q->select(DB::raw(1))
                        ->from('staff_profiles as sp')
                        ->join('staff_profile_links as spl', 'spl.staff_profile_id', '=', 'sp.id')
                        ->whereColumn('sp.user_id', 'users.id')
                        ->where('sp.institution_id', $collegeId)
                        ->where('spl.link_type', 'department')
                        ->where('spl.link_id', $deptId);
                });
            }
            if (!$isSchool && $request->filled('subject_id')) {
                $subjId = (int) $request->subject_id;
                $query->whereExists(function ($q) use ($collegeId, $subjId) {
                    $q->select(DB::raw(1))
                        ->from('staff_profiles as sp')
                        ->join('staff_profile_links as spl', 'spl.staff_profile_id', '=', 'sp.id')
                        ->whereColumn('sp.user_id', 'users.id')
                        ->where('sp.institution_id', $collegeId)
                        ->where('spl.link_type', 'subject')
                        ->where('spl.link_id', $subjId);
                });
            }
            if ($request->filled('category')) {
                $category = (int) $request->category;
                $query->whereExists(function ($q) use ($collegeId, $category) {
                    $q->select(DB::raw(1))
                        ->from('staff_profiles as sp')
                        ->whereColumn('sp.user_id', 'users.id')
                        ->where('sp.institution_id', $collegeId)
                        ->where('sp.category', $category);
                });
            }
        }

        $paginator = $query->latest()->paginate($perPage);

        if ($collegeId && $paginator->count() > 0) {
            $userIds = $paginator->getCollection()->pluck('id')->all();
            $profiles = StaffProfile::withCount('documents')
                ->where('institution_id', $collegeId)
                ->whereIn('user_id', $userIds)
                ->get()
                ->keyBy('user_id');
            foreach ($paginator->getCollection() as $user) {
                $profile = $profiles->get($user->id);
                $user->setAttribute('category', $profile?->category);
                $user->setAttribute('employee_id', $profile?->employee_id);
                $user->setAttribute('designation', $profile?->designation);
                $user->setAttribute('joining_date', $profile?->joining_date?->format('Y-m-d'));
                $user->setAttribute('documents_count', $profile?->documents_count ?? 0);
            }
        }

        return $paginator;
    }

    public function show(int $id): User
    {
        $user = User::with(['roles' => fn($q) => $q->withoutGlobalScope('institution_scope')])->findOrFail($id);
        $hasStaffRole = $user->roles()->withoutGlobalScope('institution_scope')->whereNotIn('key', self::PROTECTED_ROLE_KEYS)->exists();
        if (!$hasStaffRole) {
            abort(404, 'Staff member not found.');
        }

        $collegeId = InstitutionContext::getActiveInstitutionId(auth()->user());
        if ($collegeId) {
            $profile = StaffProfile::with('documents')
                ->where('user_id', $user->id)
                ->where('institution_id', $collegeId)
                ->first();

            if ($profile) {
                $institutionType = Institution::find($collegeId)?->type?->value ?? config('ems.default_institution_type');
                $isSchool = $institutionType === 'school';

                $user->setAttribute('category', $profile->category);
                $user->setRelation('staffProfile', $profile);
                $user->setAttribute('documents', $profile->documents->values()->all());

                if (!$isSchool) {
                    $links = DB::table('staff_profile_links')->where('staff_profile_id', $profile->id)->get();
                    $deptIds = $links->where('link_type', 'department')->pluck('link_id')->values()->all();
                    $subjIds = $links->where('link_type', 'subject')->pluck('link_id')->values()->all();

                    $user->setAttribute('department_ids', $deptIds);
                    $user->setAttribute('subject_ids', $subjIds);
                    $user->setAttribute('departments', $deptIds ? Department::whereIn('id', $deptIds)->get(['id', 'name', 'code'])->toArray() : []);
                    $user->setAttribute('subjects', $subjIds ? Subject::whereIn('id', $subjIds)->get(['id', 'name', 'code'])->toArray() : []);
                } else {
                    $user->setAttribute('department_ids', []);
                    $user->setAttribute('subject_ids', []);
                    $user->setAttribute('departments', []);
                    $user->setAttribute('subjects', []);
                }
            }
        }

        return $user;
    }

    public function update(int $id, array $data): User
    {
        $user = User::with(['roles' => fn($q) => $q->withoutGlobalScope('institution_scope')])->findOrFail($id);
        $hasStaffRole = $user->roles()->withoutGlobalScope('institution_scope')->whereNotIn('key', self::PROTECTED_ROLE_KEYS)->exists();
        if (!$hasStaffRole) {
            abort(404, 'Staff member not found.');
        }

        $allowed = ['name', 'mobile', 'status', 'photo_url'];
        $update = array_intersect_key($data, array_flip($allowed));
        if (!empty($data['password'])) {
            $update['password'] = Hash::make($data['password']);
        }
        if (!empty($update)) {
            $user->update($update);
        }

        if (array_key_exists('role_id', $data) && (int) $data['role_id'] > 0) {
            $role = Role::find((int) $data['role_id']);
            if ($role && !in_array($role->key, self::PROTECTED_ROLE_KEYS, true)) {
                $collegeId = InstitutionContext::getActiveInstitutionId(auth()->user());
                DB::table('user_roles')->where('user_id', $user->id)->where('institution_id', $collegeId)->delete();
                $this->assignRoleToUser($user->id, $role->id, auth()->id(), $collegeId);
            }
        }

        $collegeId = InstitutionContext::getActiveInstitutionId(auth()->user());
        if ($collegeId) {
            $profile = StaffProfile::firstOrNew([
                'user_id' => $user->id,
                'institution_id' => $collegeId,
            ]);
            if (array_key_exists('category', $data) && $data['category'] !== null && $data['category'] !== '') {
                $profile->category = (int) $data['category'];
            }
            if (array_key_exists('status', $data)) {
                $profile->status = (int) $data['status'];
            }
            $extraFields = $this->extractProfileFields($data);
            foreach ($extraFields as $key => $val) {
                $profile->{$key} = $val;
            }
            $profile->save();

            if (array_key_exists('documents', $data) && is_array($data['documents'])) {
                $this->syncStaffDocuments($profile, $data['documents']);
            }

            $institutionType = Institution::find($collegeId)?->type?->value ?? config('ems.default_institution_type');
            $isSchool = $institutionType === 'school';
            if (!$isSchool) {
                DB::table('staff_profile_links')->where('staff_profile_id', $profile->id)->delete();
                $this->syncStaffProfileLinks((int) $profile->id, $data);
            }
        }

        return $this->show($user->id);
    }

    public function resendInvitation(int $id): User
    {
        $user = User::findOrFail($id);
        $hasStaffRole = $user->roles()->withoutGlobalScope('institution_scope')->whereNotIn('key', self::PROTECTED_ROLE_KEYS)->exists();
        if (!$hasStaffRole) {
            abort(404, 'Staff member not found.');
        }

        if ($user->status != 2) {
            abort(422, 'Only staff with pending verification can receive invitation links.');
        }

        $collegeId = InstitutionContext::getActiveInstitutionId(auth()->user());
        if (!$collegeId || !($institution = Institution::find($collegeId))) {
            abort(422, 'A valid college context is required to resend invitations.');
        }

        $user->notify(new StaffInvitationNotification($institution));

        return $user;
    }

    public function delete(int $id): void
    {
        if ((int) $id === auth()->id()) {
            abort(403, 'You cannot delete your own account.');
        }
        $user = User::findOrFail($id);
        $hasStaffRole = $user->roles()->withoutGlobalScope('institution_scope')->whereNotIn('key', self::PROTECTED_ROLE_KEYS)->exists();
        if (!$hasStaffRole) {
            abort(404, 'Staff member not found.');
        }
        $user->delete();
    }

    /**
     * @param  int  $userId
     * @param  int  $roleId
     * @param  int|null  $assignedBy
     * @param  int|null  $collegeId  When provided (e.g. from createStaff), avoids extra DB queries inside an open transaction.
     */
    private function assignRoleToUser(int $userId, int $roleId, ?int $assignedBy, ?int $collegeId = null): void
    {
        // Avoid institution_scope global scope so we don't run Institution::find inside an open transaction
        $role = Role::withoutGlobalScope('institution_scope')->findOrFail($roleId);
        if (in_array($role->key, self::PROTECTED_ROLE_KEYS, true)) {
            abort(403, 'This role cannot be assigned to staff.');
        }

        if ($collegeId === null) {
            $collegeId = InstitutionContext::getActiveInstitutionId(auth()->user());
        }
        if (!$collegeId) {
            abort(422, 'A valid college context is required to assign staff roles.');
        }

        DB::table('user_roles')->insertOrIgnore([
            'user_id' => $userId,
            'role_id' => $roleId,
            'institution_id' => $collegeId,
            'assigned_by' => $assignedBy,
            'assigned_at' => now(),
        ]);
    }
}
