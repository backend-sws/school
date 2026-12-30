<?php

namespace App\Http\Middleware;

use App\Services\AcademicScopeService;
use App\Support\InstitutionContext;
use Closure;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Require at least one permission from the named group(s).
 * Groups defined in config/route_permissions.php.
 * Usage: middleware('ensure-permission-group:admin_desk')
 */
class EnsurePermissionGroup
{
    public function handle(Request $request, Closure $next, string ...$groupNames): Response
    {
        if (!$request->user()) {
            return $this->unauthenticated($request);
        }

        $required = $this->resolveGroupPermissions($groupNames);



        if (empty($required) || !$this->hasAny($request->user(), $required, $groupNames)) {
            throw new AuthorizationException('You do not have permission to perform this action.');
        }

        return $next($request);
    }

    private function resolveGroupPermissions(array $groupNames): array
    {
        $keys = [];
        foreach ($groupNames as $group) {
            $groupKeys = config("route_permissions.{$group}", null);

            // Unknown group: log warning so developers can catch typos/missing config
            if ($groupKeys === null) {
                \Illuminate\Support\Facades\Log::warning(
                    "EnsurePermissionGroup: unknown permission group '{$group}' — check config/route_permissions.php"
                );
                continue;
            }

            if (is_array($groupKeys)) {
                $keys = array_merge($keys, $groupKeys);
            }
        }

        return array_unique($keys);
    }

    private function hasAny($user, array $required, array $groupNames = []): bool
    {
        $effective = $user->resolveEffectivePermissionKeys();

        if (!empty(array_intersect($required, $effective))) {
            return true;
        }

        // Backward-compatible LMS Hub fallback: staff/teachers assigned as a class teacher
        // or subject instructor can access LMS routes scoped strictly to their allocations.
        if (in_array('lms', $groupNames, true)) {
            $institutionId = InstitutionContext::getActiveInstitutionId($user);
            if (!empty(AcademicScopeService::getAssignedClassIds($user, $institutionId))) {
                return true;
            }
        }

        return false;
    }

    private function unauthenticated(Request $request): Response
    {
        if ($request->expectsJson() || $request->is('api/*')) {
            return response()->json(['success' => false, 'message' => 'Unauthenticated.'], 401);
        }

        return redirect()->guest(route('login'));
    }
}
