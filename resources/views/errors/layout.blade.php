<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>@yield('code') — @yield('title') | {{ config('app.name', 'Campus Portal') }}</title>
    <style>
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            min-height: 100vh;
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background-color: #f8fafc;
            background-image:
                radial-gradient(circle at top right, rgba(220, 38, 38, 0.06), transparent 45%),
                radial-gradient(circle at bottom left, rgba(15, 23, 42, 0.06), transparent 45%);
            color: #0f172a;
            display: flex;
            flex-direction: column;
        }
        .topbar {
            background: #0f172a;
            border-bottom: 3px solid #dc2626;
            padding: 14px 24px;
        }
        .topbar-inner {
            max-width: 1200px;
            margin: 0 auto;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 16px;
        }
        .brand {
            color: #ffffff;
            font-weight: 800;
            font-size: 16px;
            letter-spacing: -0.02em;
            text-decoration: none;
            display: inline-flex;
            align-items: center;
            gap: 10px;
        }
        .brand-dot {
            width: 10px;
            height: 10px;
            border-radius: 999px;
            background: #facc15;
            display: inline-block;
        }
        .topbar-link {
            color: #cbd5e1;
            font-size: 13px;
            font-weight: 600;
            text-decoration: none;
            transition: color 0.15s ease;
        }
        .topbar-link:hover { color: #facc15; }
        .main {
            flex: 1;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 32px 16px;
        }
        .card {
            width: 100%;
            max-width: 600px;
            background: #ffffff;
            border: 1px solid #e2e8f0;
            border-top: 4px solid #dc2626;
            border-radius: 16px;
            box-shadow: 0 20px 45px -20px rgba(15, 23, 42, 0.16);
            padding: 40px 32px;
            text-align: center;
        }
        .badge {
            display: inline-block;
            padding: 5px 12px;
            border-radius: 6px;
            background: #facc15;
            color: #0f172a;
            font-size: 11px;
            font-weight: 800;
            letter-spacing: 0.08em;
            text-transform: uppercase;
            margin-bottom: 16px;
        }
        .code {
            font-size: clamp(64px, 12vw, 96px);
            font-weight: 900;
            line-height: 1;
            letter-spacing: -0.04em;
            color: #0f172a;
            margin-bottom: 12px;
        }
        .code span { color: #dc2626; }
        h1 {
            font-size: 24px;
            font-weight: 800;
            color: #0f172a;
            margin-bottom: 10px;
            letter-spacing: -0.02em;
        }
        p.message {
            font-size: 15px;
            line-height: 1.65;
            color: #475569;
            max-width: 460px;
            margin: 0 auto 28px;
        }
        .actions {
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            gap: 12px;
            margin-bottom: 28px;
        }
        .btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            padding: 11px 22px;
            border-radius: 8px;
            font-size: 14px;
            font-weight: 700;
            text-decoration: none;
            cursor: pointer;
            border: 1px solid transparent;
            transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
        }
        .btn-primary {
            background: #dc2626;
            color: #ffffff;
        }
        .btn-primary:hover { background: #b91c1c; }
        .btn-secondary {
            background: #0f172a;
            color: #ffffff;
        }
        .btn-secondary:hover { background: #1e293b; }
        .btn-outline {
            background: #ffffff;
            color: #334155;
            border-color: #cbd5e1;
        }
        .btn-outline:hover {
            border-color: #dc2626;
            color: #dc2626;
        }
        .quick-links {
            border-top: 1px solid #e2e8f0;
            padding-top: 20px;
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            gap: 16px;
            font-size: 12px;
            font-weight: 600;
        }
        .quick-links a {
            color: #64748b;
            text-decoration: none;
        }
        .quick-links a:hover { color: #dc2626; }
        .footer {
            text-align: center;
            padding: 16px;
            font-size: 12px;
            color: #64748b;
        }
        @media (max-width: 480px) {
            .card { padding: 32px 20px; }
        }
    </style>
</head>
<body>
    <header class="topbar">
        <div class="topbar-inner">
            <a href="{{ url('/') }}" class="brand">
                <span class="brand-dot"></span>
                <span>{{ config('app.name', 'School Portal') }}</span>
            </a>
            <a href="{{ url('/') }}" class="topbar-link">Back to Website →</a>
        </div>
    </header>

    <main class="main">
        <div class="card">
            <div class="badge">@yield('badge', 'Notice')</div>
            <div class="code">@yield('styled_code')</div>
            <h1>@yield('title')</h1>
            <p class="message">@yield('message')</p>

            <div class="actions">
                <a href="{{ url('/') }}" class="btn btn-primary">Go to Home Page</a>
                <button type="button" onclick="window.history.back()" class="btn btn-outline">Go Back</button>
                @yield('extra_action')
            </div>

            <div class="quick-links">
                <a href="{{ url('/apply') }}">Apply Online</a>
                <a href="{{ url('/apply?tab=track') }}">Track Status</a>
                <a href="{{ url('/academics') }}">Academics</a>
                <a href="{{ url('/fee-payment') }}">Pay Fees Online</a>
                <a href="{{ url('/contact') }}">Contact Office</a>
            </div>
        </div>
    </main>

    <footer class="footer">
        &copy; {{ date('Y') }} {{ config('app.name', 'School Portal') }}. All rights reserved.
    </footer>
</body>
</html>
