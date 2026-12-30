<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Support\UserRedirectResolver;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as HttpResponse;

class PasswordController extends Controller
{
    /**
     * Show the user's password settings page.
     */
    public function edit(Request $request): Response
    {
        return Inertia::render('settings/password', [
            'mustResetPassword' => (bool) $request->user()->system_generated_password,
        ]);
    }

    /**
     * Update the user's password.
     */
    public function update(Request $request): RedirectResponse|HttpResponse
    {
        $validated = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => ['required', Password::defaults(), 'confirmed'],
        ]);

        $user = $request->user();
        $wasForced = (bool) $user->system_generated_password;

        $user->update([
            'password' => $validated['password'],
            'system_generated_password' => false,
        ]);

        if ($wasForced) {
            $freshUser = $user->fresh();
            $result = UserRedirectResolver::resolve($freshUser, $request);
            if ($result) {
                if ($result->isExternal) {
                    return $request->header('X-Inertia')
                        ? Inertia::location($result->target)
                        : redirect()->away($result->target);
                }

                return redirect()->route($result->target);
            }

            return redirect()->route('dashboard');
        }

        return back();
    }
}
