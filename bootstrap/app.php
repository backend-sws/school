<?php

use App\Http\Middleware\CheckUserRole;
use App\Http\Middleware\EnsurePermission;
use App\Http\Middleware\EnsurePermissionGroup;
use App\Http\Middleware\HandleAppearance;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\ShareSeoSettings;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Support\Facades\Route;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__ . '/../routes/web.php',
        api: __DIR__ . '/../routes/api.php',
        commands: __DIR__ . '/../routes/console.php',
        health: '/up',
        then: function () {
            Route::middleware('web')->group(base_path('routes/public.php'));
        },
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->trustProxies(at: '*');
        $middleware->encryptCookies(except: ['appearance', 'sidebar_state']);

        $middleware->web(prepend: [
            \App\Http\Middleware\ResolveInstitutionFromDomain::class,
            \App\Http\Middleware\NormalizeBroadcastChannelName::class,
        ]);
        $middleware->web(append: [
            HandleAppearance::class,
            ShareSeoSettings::class,
            HandleInertiaRequests::class,
            // AddLinkHeadersForPreloadedAssets::class, // Disabled: LiteSpeed 500 header buffer overflow fix
        ]);
        $middleware->validateCsrfTokens(except: [
            'logout',
            'api/v1/auth/logout',
            'api/v1/student-auth/logout',
            'api/v1/payments/payu/callback',
            'metrics',
            '/metrics',
            'broadcasting/auth',
            '/broadcasting/auth',
            'broadcasting/*',
        ]);

        $middleware->api(prepend: [
            \App\Http\Middleware\ResolveInstitutionFromDomain::class,
            \App\Http\Middleware\ForceJsonResponse::class,
            \Illuminate\Routing\Middleware\ThrottleRequests::class . ':api',
            \Illuminate\Cookie\Middleware\EncryptCookies::class,
            \Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse::class,
            \Illuminate\Session\Middleware\StartSession::class,
        ]);

        $middleware->alias([
            'check-role' => CheckUserRole::class,
            'ensure-permission' => EnsurePermission::class,
            'ensure-permission-group' => EnsurePermissionGroup::class,
            'dashboard-redirect' => \App\Http\Middleware\RedirectDashboard::class,
            'subscription' => \App\Http\Middleware\CheckSubscription::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(function ($request, $e) {
            if ($request->is('api/*')) {
                return true;
            }

            return $request->expectsJson();
        });

        // Gracefully recover from stale/corrupt sessions (e.g. after container restart)
        $exceptions->render(function (\Illuminate\Database\QueryException $e, \Illuminate\Http\Request $request) {
            $msg = $e->getMessage();
            if (str_contains($msg, 'sessions') || str_contains($msg, 'pdo_stmt_')) {
                // Nuke the broken session cookie and redirect to login
                if ($request->hasSession()) {
                    $request->session()->invalidate();
                    $request->session()->regenerateToken();
                }
                if (!$request->is('api/*') && !$request->expectsJson()) {
                    return redirect('/login')->withCookie(
                        cookie()->forget(config('session.cookie'))
                    );
                }
            }
        });

        $exceptions->render(function (\Throwable $e, \Illuminate\Http\Request $request) {
            if ($request->is('api/*')) {
                $statusCode = 500;

                if (method_exists($e, 'getStatusCode')) {
                    $code = $e->getStatusCode();
                    if (is_numeric($code) && (int) $code >= 100 && (int) $code <= 599) {
                        $statusCode = (int) $code;
                    }
                }

                // Set status code for specific exceptions if not default
                if ($e instanceof \Illuminate\Auth\AuthenticationException) {
                    $statusCode = 401;
                } elseif ($e instanceof \Illuminate\Validation\ValidationException) {
                    $statusCode = 422;
                } elseif ($e instanceof \Symfony\Component\HttpKernel\Exception\NotFoundHttpException) {
                    $statusCode = 404;
                } elseif ($e instanceof \Illuminate\Auth\Access\AuthorizationException) {
                    $statusCode = 403;
                }

                $statusText = \Symfony\Component\HttpFoundation\Response::$statusTexts[$statusCode] ?? 'Internal Server Error';

                $message = $e->getMessage() ?: $statusText;

                // Mask database errors to avoid leaking SQL/schema details
                if ($e instanceof \Illuminate\Database\QueryException || $e instanceof \PDOException) {
                    $message = 'Internal Server Error';
                }

                return response()->json([
                    'success' => false,
                    'message' => $message,
                    'status_code' => $statusCode,
                    'status_text' => $statusText,
                    'errors' => ($e instanceof \Illuminate\Validation\ValidationException) ? $e->errors() : null,
                ], (int) $statusCode);
            }
        });

        // Render branded Inertia error page on Inertia SPA requests for 403/404/419/429/503 (and 500 when debug is off)
        $exceptions->respond(function (\Symfony\Component\HttpFoundation\Response $response, \Throwable $exception, \Illuminate\Http\Request $request) {
            $status = $response->getStatusCode();

            // Never trap users on a 419 error screen when logging out from a stale/idle tab
            if ($status === 419 && ($request->is('logout') || $request->is('*/logout'))) {
                try {
                    \Illuminate\Support\Facades\Auth::guard('web')->logout();
                    if ($request->hasSession()) {
                        $request->session()->invalidate();
                        $request->session()->regenerateToken();
                    }
                } catch (\Throwable) {
                }

                return $request->header('X-Inertia')
                    ? \Inertia\Inertia::location('/login')
                    : redirect('/login');
            }

            $handledStatuses = app()->environment('local') && config('app.debug')
                ? [403, 404, 419, 429, 503]
                : [403, 404, 419, 429, 500, 503];

            if ($request->header('X-Inertia') && in_array($status, $handledStatuses, true)) {
                return \Inertia\Inertia::render('errors/http-error', [
                    'status' => $status,
                    'message' => $status === 403 ? ($exception->getMessage() ?: null) : null,
                ])
                    ->toResponse($request)
                    ->setStatusCode($status);
            }

            return $response;
        });
    })->create();
