<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Api\V1\BaseController;
use App\Models\AuditLog;
use App\Models\User;
use App\Support\EffectiveStudentContext;
use App\Support\InstitutionContext;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Session;

/**
 * @OA\Tag(name="User Impersonation", description="Admin Login-As Staff/Student Session Switching")
 */
class ImpersonationController extends BaseController
{
    public const SESSION_IMPERSONATOR_ID = 'impersonator_id';
    public const SESSION_IMPERSONATOR_NAME = 'impersonator_name';
    public const SESSION_IMPERSONATOR_EMAIL = 'impersonator_email';
    public const SESSION_IMPERSONATOR_INSTITUTION_ID = 'impersonator_institution_id';
    public const SESSION_IMPERSONATED_AT = 'impersonated_at';

    /**
     * Determine whether a user is authorized to start impersonation.
     */
    public static function userCanImpersonate(User $user, ?int $institutionId = null): bool
    {
        if (Session::has(self::SESSION_IMPERSONATOR_ID)) {
            return false;
        }

        if ($user->isSuperAdmin()) {
            return true;
        }

        $institutionId = $institutionId ?? InstitutionContext::getActiveInstitutionId($user);

        if ($user->hasAbility('impersonate_users', $institutionId)) {
            return true;
        }

        return $user->hasAbility('view_dashboard', $institutionId)
            && $user->hasAnyAbility(['view_users', 'update_users', 'view_students'], $institutionId);
    }

    /**
     * @OA\Get(
     *     path="/impersonation/users",
     *     summary="Search users available to impersonate within the admin's institution",
     *     tags={"User Impersonation"},
     *     security={{"cookieAuth":{}}},
     *     @OA\Parameter(name="search", in="query", required=false, @OA\Schema(type="string", example="ravi")),
     *     @OA\Parameter(name="type", in="query", required=false, @OA\Schema(type="string", enum={"all", "staff", "student", "parent"}, example="staff")),
     *     @OA\Response(response=200, description="List of impersonatable accounts"),
     *     @OA\Response(response=403, description="Forbidden")
     * )
     *
     * Search staff/teachers/students/parents available to impersonate within the caller's institution.
     */
    public function users(Request $request): JsonResponse
    {
        $caller = $request->user();
        $institutionId = InstitutionContext::getActiveInstitutionId($caller);

        if (!self::userCanImpersonate($caller, $institutionId)) {
            return $this->forbidden('You do not have permission to impersonate users.');
        }

        $search = trim((string) $request->query('search', ''));
        $type = (string) $request->query('type', 'all'); // all | staff | student | parent

        $query = User::query()
            ->with(['roles' => fn ($q) => $q->withoutGlobalScope('institution_scope'), 'staffProfile', 'studentProfile'])
            ->where('id', '!=', $caller->id)
            ->where('status', 1);

        if (!$caller->isSuperAdmin() && $institutionId) {
            $query->where(function ($q) use ($institutionId) {
                $q->where('institution_id', $institutionId)
                    ->orWhereHas('roles', fn ($rq) => $rq->withoutGlobalScope('institution_scope')->where('user_roles.institution_id', $institutionId));
            });
            $query->whereDoesntHave('roles', fn ($rq) => $rq->withoutGlobalScope('institution_scope')->where('roles.key', 'super_admin'));
        }

        if ($type === 'staff') {
            $query->whereHas('staffProfile');
        } elseif ($type === 'student') {
            $query->whereHas('studentProfile');
        } elseif ($type === 'parent') {
            $query->whereHas('roles', fn ($rq) => $rq->withoutGlobalScope('institution_scope')->where('roles.key', 'parent'));
        }

        if ($search !== '') {
            $like = '%' . $search . '%';
            $query->where(function ($q) use ($like) {
                $q->where('name', 'like', $like)
                    ->orWhere('email', 'like', $like)
                    ->orWhere('phone', 'like', $like)
                    ->orWhereHas('staffProfile', fn ($sp) => $sp->where('employee_id', 'like', $like)->orWhere('designation', 'like', $like))
                    ->orWhereHas('studentProfile', fn ($stp) => $stp->where('reg_no', 'like', $like)->orWhere('roll_no', 'like', $like));
            });
        }

        $users = $query
            ->orderBy('name')
            ->limit(25)
            ->get()
            ->map(function (User $u) use ($institutionId) {
                $roleKey = $u->activeRoleKey($institutionId) ?? $u->roles->first()?->key ?? 'user';
                $subtitle = null;
                if ($u->staffProfile) {
                    $subtitle = trim(($u->staffProfile->employee_id ? $u->staffProfile->employee_id . ' • ' : '') . ($u->staffProfile->designation ?? 'Staff'));
                } elseif ($u->studentProfile) {
                    $subtitle = trim(($u->studentProfile->reg_no ? 'ID: ' . $u->studentProfile->reg_no . ' • ' : '') . ($u->studentProfile->roll_no ? 'Roll: ' . $u->studentProfile->roll_no : 'Student'));
                }

                return [
                    'id' => $u->id,
                    'name' => $u->name,
                    'email' => $u->primary_email ?? $u->email,
                    'role' => $roleKey,
                    'subtitle' => $subtitle,
                    'is_staff' => (bool) $u->staffProfile,
                    'is_student' => (bool) $u->studentProfile,
                ];
            })
            ->values();

        return $this->success($users);
    }

    /**
     * @OA\Post(
     *     path="/impersonation/{user}",
     *     summary="Start impersonating target staff or student account",
     *     tags={"User Impersonation"},
     *     security={{"cookieAuth":{}}},
     *     @OA\Parameter(name="user", in="path", required=true, @OA\Schema(type="integer", example=25)),
     *     @OA\Response(response=200, description="Impersonation started"),
     *     @OA\Response(response=403, description="Forbidden")
     * )
     *
     * Switch session to the target user while keeping the admin's original identity safely stored in session.
     */
    public function start(Request $request, User $user): JsonResponse|RedirectResponse
    {
        $caller = $request->user();
        $activeInstId = InstitutionContext::getActiveInstitutionId($caller);

        if (!self::userCanImpersonate($caller, $activeInstId)) {
            return $this->forbidden('You do not have permission to impersonate users.');
        }

        if ((int) $caller->id === (int) $user->id) {
            return $this->error('You are already logged in as this user.', 422);
        }

        if ($user->isSuperAdmin() && !$caller->isSuperAdmin()) {
            return $this->forbidden('Cannot impersonate a Super Admin account.');
        }

        if (!$caller->isSuperAdmin() && $activeInstId) {
            $belongsToInst = (int) $user->institution_id === (int) $activeInstId
                || $user->roles()
                    ->withoutGlobalScope('institution_scope')
                    ->where('user_roles.institution_id', $activeInstId)
                    ->exists()
                || $user->staffProfile()
                    ->withoutGlobalScope('institution_scope')
                    ->where('institution_id', $activeInstId)
                    ->exists()
                || $user->studentProfile()
                    ->withoutGlobalScope('institution_scope')
                    ->where('institution_id', $activeInstId)
                    ->exists();

            if (!$belongsToInst) {
                return $this->forbidden('Cannot impersonate a user from another institution.');
            }
        }

        $targetInstId = $user->institution_id
            ?? $user->roles()->withoutGlobalScope('institution_scope')->wherePivotNotNull('institution_id')->value('user_roles.institution_id')
            ?? $activeInstId;

        try {
            AuditLog::create([
                'user_id' => $caller->id,
                'action' => 'impersonation_started',
                'entity_type' => 'User',
                'entity_id' => $user->id,
                'old_values' => ['impersonator_email' => $caller->email],
                'new_values' => ['target_email' => $user->email, 'target_name' => $user->name],
                'ip_address' => $request->ip(),
                'user_agent' => $request->userAgent(),
            ]);
        } catch (\Throwable) {
            // Non-blocking audit log
        }

        Auth::login($user);
        $user->clearPermissionCache();

        Session::put(self::SESSION_IMPERSONATOR_ID, $caller->id);
        Session::put(self::SESSION_IMPERSONATOR_NAME, $caller->name);
        Session::put(self::SESSION_IMPERSONATOR_EMAIL, $caller->email);
        Session::put(self::SESSION_IMPERSONATOR_INSTITUTION_ID, $activeInstId);
        Session::put(self::SESSION_IMPERSONATED_AT, now()->toIso8601String());
        Session::forget(EffectiveStudentContext::SESSION_KEY);

        if ($targetInstId) {
            Session::put(InstitutionContext::SESSION_ACTIVE_INSTITUTION_ID, (int) $targetInstId);
        }

        if ($request->expectsJson()) {
            return $this->success([
                'redirect_url' => '/dashboard',
                'impersonating' => [
                    'id' => $user->id,
                    'name' => $user->name,
                ],
            ], "Now viewing as {$user->name}");
        }

        return redirect('/dashboard');
    }

    /**
     * @OA\Post(
     *     path="/impersonation/leave",
     *     summary="Exit impersonation and restore original Admin session",
     *     tags={"User Impersonation"},
     *     security={{"cookieAuth":{}}},
     *     @OA\Response(response=200, description="Restored original admin session")
     * )
     *
     * Exit impersonation and restore the original admin/principal user session cleanly.
     */
    public function leave(Request $request): JsonResponse|RedirectResponse
    {
        $impersonatorId = Session::pull(self::SESSION_IMPERSONATOR_ID);
        $impersonatorName = Session::pull(self::SESSION_IMPERSONATOR_NAME);
        Session::pull(self::SESSION_IMPERSONATOR_EMAIL);
        Session::pull(self::SESSION_IMPERSONATED_AT);
        $origInstId = Session::pull(self::SESSION_IMPERSONATOR_INSTITUTION_ID);
        Session::forget(EffectiveStudentContext::SESSION_KEY);

        if (!$impersonatorId) {
            if ($request->expectsJson()) {
                return $this->error('No active impersonation session.', 400);
            }
            return redirect('/dashboard');
        }

        $targetUser = $request->user();
        $impersonator = User::find($impersonatorId);

        if (!$impersonator) {
            Auth::logout();
            return $request->expectsJson()
                ? $this->error('Original account could not be restored.', 404)
                : redirect('/login');
        }

        try {
            AuditLog::create([
                'user_id' => $impersonator->id,
                'action' => 'impersonation_ended',
                'entity_type' => 'User',
                'entity_id' => $targetUser?->id,
                'old_values' => ['target_name' => $targetUser?->name],
                'new_values' => ['restored_impersonator' => $impersonatorName],
                'ip_address' => $request->ip(),
                'user_agent' => $request->userAgent(),
            ]);
        } catch (\Throwable) {
            // Non-blocking audit log
        }

        Auth::login($impersonator);
        $impersonator->clearPermissionCache();

        if ($origInstId) {
            Session::put(InstitutionContext::SESSION_ACTIVE_INSTITUTION_ID, (int) $origInstId);
        } else {
            Session::forget(InstitutionContext::SESSION_ACTIVE_INSTITUTION_ID);
        }

        if ($request->expectsJson()) {
            return $this->success([
                'redirect_url' => '/dashboard',
            ], 'Returned to your admin account.');
        }

        return redirect('/dashboard');
    }
}
