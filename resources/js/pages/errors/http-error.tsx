import { Link } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowLeft,
    Clock,
    FileQuestion,
    Home,
    LogIn,
    Phone,
    ServerCrash,
    ShieldAlert,
} from 'lucide-react';
import PublicLayout from '@/layouts/public/public-layout';

interface HttpErrorProps {
    status: number;
    message?: string | null;
}

const ERROR_META: Record<
    number,
    {
        badge: string;
        title: string;
        description: string;
        icon: typeof FileQuestion;
    }
> = {
    403: {
        badge: 'Error 403 • Access Restricted',
        title: 'Access Denied',
        description:
            'You do not have permission to open this page or perform this action. Please sign in with an authorized account or contact the school administrator.',
        icon: ShieldAlert,
    },
    404: {
        badge: 'Error 404 • Page Not Found',
        title: 'Page Not Found',
        description:
            'The page you are looking for may have been moved, renamed, or does not exist. Use the links below to continue browsing.',
        icon: FileQuestion,
    },
    419: {
        badge: 'Error 419 • Session Expired',
        title: 'Session Expired',
        description:
            'Your security session expired due to inactivity. Refresh this page or sign in again to continue safely.',
        icon: Clock,
    },
    429: {
        badge: 'Error 429 • Rate Limited',
        title: 'Too Many Requests',
        description:
            'You have sent too many requests in a short period. Please wait a few moments and try again.',
        icon: AlertTriangle,
    },
    500: {
        badge: 'Error 500 • Server Error',
        title: 'Something Went Wrong',
        description:
            'We encountered an unexpected technical issue while loading this page. Please try again shortly or reach out to support.',
        icon: ServerCrash,
    },
    503: {
        badge: 'Error 503 • Maintenance',
        title: 'Service Temporarily Unavailable',
        description:
            'Our campus portal is currently undergoing brief maintenance. Please check back in a few minutes.',
        icon: AlertTriangle,
    },
};

export default function HttpError({ status, message }: HttpErrorProps) {
    const meta = ERROR_META[status] || ERROR_META[500];
    const Icon = meta.icon;
    const digits = String(status).split('');

    return (
        <PublicLayout title={`${status} — ${meta.title}`} description={meta.description}>
            <section className="py-12 sm:py-16 bg-slate-50/70 dark:bg-background">
                <div className="mx-auto max-w-xl px-4">
                    <div className="bg-white dark:bg-card border border-slate-200 dark:border-border border-t-4 border-t-[#DC2626] rounded-xl shadow-md p-7 sm:p-10 text-center">
                        <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-900/40 text-[#DC2626] flex items-center justify-center">
                            <Icon className="w-7 h-7" />
                        </div>

                        <span className="inline-block px-3 py-1 mb-4 rounded bg-[#FACC15] text-[#0F172A] text-[11px] font-extrabold uppercase tracking-wider">
                            {meta.badge}
                        </span>

                        <div className="text-6xl sm:text-8xl font-black tracking-tighter leading-none text-[#0F172A] dark:text-white mb-3 select-none">
                            {digits[0]}
                            <span className="text-[#DC2626]">{digits[1] ?? ''}</span>
                            {digits[2] ?? ''}
                        </div>

                        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mb-2.5 tracking-tight">
                            {meta.title}
                        </h1>

                        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-md mx-auto mb-7">
                            {message || meta.description}
                        </p>

                        <div className="flex flex-wrap justify-center gap-3 mb-7">
                            <Link
                                href="/"
                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-bold transition-colors"
                            >
                                <Home className="w-4 h-4" />
                                Go to Home Page
                            </Link>
                            <button
                                type="button"
                                onClick={() => window.history.back()}
                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 dark:border-border hover:border-[#DC2626] hover:text-[#DC2626] text-slate-700 dark:text-slate-200 text-sm font-bold transition-colors cursor-pointer"
                            >
                                <ArrowLeft className="w-4 h-4" />
                                Go Back
                            </button>
                            {status === 403 ? (
                                <Link
                                    href="/login"
                                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-bold transition-colors"
                                >
                                    <LogIn className="w-4 h-4" />
                                    Sign In
                                </Link>
                            ) : (
                                <Link
                                    href="/contact"
                                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-bold transition-colors"
                                >
                                    <Phone className="w-4 h-4" />
                                    Contact Office
                                </Link>
                            )}
                        </div>

                        <div className="pt-5 border-t border-slate-200 dark:border-border flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs font-semibold text-slate-500">
                            <Link href="/apply" className="hover:text-[#DC2626] transition-colors">Apply Online</Link>
                            <Link href="/apply?tab=track" className="hover:text-[#DC2626] transition-colors">Track Status</Link>
                            <Link href="/academics" className="hover:text-[#DC2626] transition-colors">Academics</Link>
                            <Link href="/fee-payment" className="hover:text-[#DC2626] transition-colors">Pay Fees Online</Link>
                            <Link href="/facilities" className="hover:text-[#DC2626] transition-colors">Facilities</Link>
                        </div>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
