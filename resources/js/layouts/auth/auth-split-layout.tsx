import AppLogoIcon from '@/components/app-logo-icon';
import { AppBrand } from '@/components/AppBrand';
import { home } from '@/routes';
import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { type PropsWithChildren, useMemo } from 'react';
import { AUTH_FALLBACK_QUOTE } from '@/constants';
import { useLayoutContext } from '@/lib/layout-resolver';
import { brandColorOverrides } from '@/lib/utils/color';
import {
    ArrowLeft,
    BarChart3,
    BookOpen,
    CreditCard,
    GraduationCap,
    Shield,
    Users,
    Zap,
} from 'lucide-react';
import { LegalDisclaimer } from '@/components/shared/LegalDisclaimer';
import { AuthPageHeader } from '@/components/shared/AuthPageHeader';

interface AuthLayoutProps {
    title?: string;
    description?: string;
}

const BRAND_FEATURES = [
    { label: 'Multi-Tenant Architecture', icon: Users },
    { label: 'Automated Workflows', icon: Zap },
    { label: 'Fee Management & Analytics', icon: BarChart3 },
    { label: 'Admissions & Certificates', icon: GraduationCap },
    { label: 'Inventory & Transport', icon: Shield },
    { label: 'LMS & Attendance', icon: BookOpen },
];

const CAMPUS_HIGHLIGHTS = [
    { label: 'Parent & Student Portal', desc: 'Attendance, timetable & report cards', icon: Users },
    { label: 'Online Fee & Receipts', desc: 'Pay dues and download receipts anytime', icon: CreditCard },
    { label: 'Admissions & Tracking', desc: 'Digital forms & instant status updates', icon: GraduationCap },
    { label: 'Academics & Notices', desc: 'Syllabus, homework & circulars', icon: BookOpen },
];

export default function AuthSplitLayout({
    children,
    title,
    description,
}: PropsWithChildren<AuthLayoutProps>) {
    const { name: appName, quote, institution } = usePage<SharedData>().props;
    const { brandColor } = useLayoutContext();
    const brandStyle = useMemo(
        () => (brandColor ? brandColorOverrides(brandColor) : undefined),
        [brandColor],
    );
    const isBrand = !!institution?.is_brand;
    const institutionName = isBrand
        ? appName
        : institution?.name || institution?.short_name || appName || 'Campus Portal';

    const authPanel = institution?.auth_panel;
    const quoteMessage = isBrand
        ? 'The future of education management is here. One platform, every institution.'
        : (authPanel?.quote?.message ?? quote?.message ?? AUTH_FALLBACK_QUOTE.message);
    const quoteAuthor = isBrand
        ? `${appName} Team`
        : (authPanel?.quote?.author ?? quote?.author ?? AUTH_FALLBACK_QUOTE.author);

    return (
        <div
            className="h-full w-full overflow-y-auto bg-slate-50 dark:bg-background text-slate-900 dark:text-white flex flex-col lg:grid lg:grid-cols-12"
            style={brandStyle as React.CSSProperties | undefined}
        >
            {/* Left Side: Institutional Navy & Primary Accent Panel */}
            <aside className="hidden lg:flex lg:col-span-5 xl:col-span-6 bg-[#0F172A] text-white border-r-[3px] border-r-primary flex-col justify-between p-10 xl:p-14 relative overflow-hidden">
                {/* Subtle radial accent */}
                <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-primary/10 pointer-events-none" />
                <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#FACC15]/5 pointer-events-none" />

                {/* Top Branding */}
                <div className="relative z-10 flex items-center justify-between gap-4">
                    {isBrand ? (
                        <Link href="/" className="inline-block">
                            <AppBrand size="lg" className="text-white [&_h1]:text-white [&_p]:text-slate-300" />
                        </Link>
                    ) : (
                        <Link href={home()} className="flex items-center gap-4 group">
                            <div className="h-14 w-14 rounded-xl bg-white p-1.5 border border-slate-200 shrink-0 shadow-md">
                                <AppLogoIcon className="h-full w-full object-contain" />
                            </div>
                            <div className="min-w-0">
                                <span className="block text-xl font-extrabold tracking-tight text-white leading-tight">
                                    {institutionName}
                                </span>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="inline-block px-2 py-0.5 rounded bg-[#FACC15] text-[#0F172A] text-[10px] font-extrabold uppercase tracking-wider">
                                        ERP &amp; Campus Portal
                                    </span>
                                    {institution?.established && (
                                        <span className="text-xs font-medium text-slate-300">
                                            Estd. {institution.established}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </Link>
                    )}
                </div>

                {/* Middle Content: Quote + Highlights */}
                <div className="relative z-10 max-w-xl my-auto py-8 space-y-8">
                    <blockquote className="pl-5 border-l-4 border-primary">
                        <p className="text-xl xl:text-2xl font-bold leading-snug text-white">
                            &ldquo;{quoteMessage}&rdquo;
                        </p>
                        <footer className="mt-3 text-xs font-semibold uppercase tracking-wider text-amber-300">
                            — {quoteAuthor}
                        </footer>
                    </blockquote>

                    {isBrand ? (
                        <div className="grid grid-cols-2 gap-3.5">
                            {BRAND_FEATURES.map((feat) => (
                                <div
                                    key={feat.label}
                                    className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/80 p-3.5"
                                >
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/20 text-primary">
                                        <feat.icon className="h-4 w-4" />
                                    </div>
                                    <span className="text-xs font-semibold text-slate-200 leading-tight">
                                        {feat.label}
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 gap-3.5">
                            {CAMPUS_HIGHLIGHTS.map((item) => (
                                <div
                                    key={item.label}
                                    className="rounded-xl border border-slate-800 bg-slate-900/75 p-4"
                                >
                                    <div className="flex items-center gap-2.5 mb-1.5">
                                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/20 text-primary">
                                            <item.icon className="h-4 w-4" />
                                        </div>
                                        <h3 className="text-xs font-bold text-white leading-tight">
                                            {item.label}
                                        </h3>
                                    </div>
                                    <p className="text-[11px] text-slate-300 leading-relaxed">
                                        {item.desc}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Bottom Quick Links */}
                <div className="relative z-10 pt-6 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs font-semibold text-slate-300">
                    <div className="flex flex-wrap gap-5">
                        <Link href="/" className="hover:text-[#FACC15] transition-colors">
                            Home
                        </Link>
                        <Link href="/apply" className="hover:text-[#FACC15] transition-colors">
                            Apply Online
                        </Link>
                        <Link href="/apply?tab=track" className="hover:text-[#FACC15] transition-colors">
                            Track Status
                        </Link>
                        <Link href="/contact" className="hover:text-[#FACC15] transition-colors">
                            Helpdesk
                        </Link>
                    </div>
                    <span className="text-[11px] text-slate-400">Secure Portal Access</span>
                </div>
            </aside>

            {/* Right Side: Clean White Form Card */}
            <main className="flex-1 lg:col-span-7 xl:col-span-6 flex flex-col justify-between p-4 sm:p-8 lg:p-12">
                {/* Top Mobile Header + Back Link */}
                <div className="flex items-center justify-between gap-4 max-w-md w-full mx-auto">
                    <Link
                        href={isBrand ? '/' : home()}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-primary transition-colors"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        Back to Website
                    </Link>

                    <div className="lg:hidden flex items-center gap-2">
                        <div className="h-8 w-8 rounded-lg bg-white border border-slate-200 p-1 flex items-center justify-center">
                            {isBrand ? (
                                <img src="/logo.png" alt={institutionName} className="h-full w-full object-contain" />
                            ) : (
                                <AppLogoIcon className="h-full w-full object-contain" />
                            )}
                        </div>
                        <span className="text-xs font-extrabold text-slate-900 dark:text-white truncate max-w-[160px]">
                            {institutionName}
                        </span>
                    </div>
                </div>

                {/* Centered Elevated Auth Card */}
                <div className="w-full max-w-md mx-auto my-auto py-6">
                    <div className="bg-white dark:bg-card rounded-xl border border-slate-200 dark:border-border border-t-4 border-t-primary shadow-md p-6 sm:p-8 space-y-6">
                        <AuthPageHeader title={title || ''} description={description} />

                        <div className="space-y-4">
                            <div>{children}</div>
                            <LegalDisclaimer className="pt-3" />
                        </div>
                    </div>
                </div>

                {/* Footer copyright */}
                <div className="text-center text-xs text-slate-500 max-w-md w-full mx-auto">
                    &copy; {new Date().getFullYear()} {institutionName}. All rights reserved.
                </div>
            </main>
        </div>
    );
}
