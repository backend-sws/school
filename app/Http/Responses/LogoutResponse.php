<?php

namespace App\Http\Responses;

use App\Http\Controllers\Api\V1\Auth\ImpersonationController;
use App\Http\Controllers\Api\V1\Organization\InstitutionProfileController;
use App\Support\EffectiveStudentContext;
use App\Support\InstitutionContext;
use Illuminate\Support\Facades\Session;
use Inertia\Inertia;
use Laravel\Fortify\Contracts\LogoutResponse as LogoutResponseContract;
use Symfony\Component\HttpFoundation\Response;

class LogoutResponse implements LogoutResponseContract
{
    /**
     * Force a clean browser navigation to /login on Inertia XHR logout so
     * stale CSRF tokens, cached React Query hooks, and layout state reset cleanly.
     */
    public function toResponse($request): Response
    {
        try {
            InstitutionProfileController::clearProfileCache();
            Session::forget([
                ImpersonationController::SESSION_IMPERSONATOR_ID,
                ImpersonationController::SESSION_IMPERSONATOR_NAME,
                ImpersonationController::SESSION_IMPERSONATOR_EMAIL,
                ImpersonationController::SESSION_IMPERSONATOR_INSTITUTION_ID,
                ImpersonationController::SESSION_IMPERSONATED_AT,
                EffectiveStudentContext::SESSION_KEY,
                InstitutionContext::SESSION_ACTIVE_INSTITUTION_ID,
            ]);
        } catch (\Throwable) {
            // Best-effort cleanup; never block logout
        }

        if ($request->header('X-Inertia')) {
            return Inertia::location('/login');
        }

        if ($request->expectsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Logged out successfully.',
                'redirect' => '/login',
            ]);
        }

        return redirect('/login');
    }
}
