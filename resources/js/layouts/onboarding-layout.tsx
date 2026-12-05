import { cn } from '@/lib/utils';
import { Link, router, usePage } from '@inertiajs/react';
import { SharedData } from '@/types';
import AppLogoIcon from '@/components/app-logo-icon';
import { ArrowLeft, LogOut, ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { AuthPageHeader } from '@/components/shared/AuthPageHeader';
import { LegalDisclaimer } from '@/components/shared/LegalDisclaimer';
import { home } from '@/routes';

interface OnboardingLayoutProps {
    /** Current step number (1-indexed) */
    currentStep: number;
    /** Page title */
    title: string;
    /** Subtitle/description below the title */
    description?: ReactNode;
    /** Step content */
    children: ReactNode;
    /** Max width of the card — wider for plan/data-import steps */
    wide?: boolean;
    /** Extra class on the outer wrapper */
    className?: string;
}

export default function OnboardingLayout({
    currentStep,
    title,
    description,
    children,
    wide = false,
    className,
}: OnboardingLayoutProps) {
    const { name: appName, institution } = usePage<SharedData>().props;
    const isBrand = !!institution?.is_brand;
    const institutionName = isBrand
        ? appName
        : institution?.name || institution?.short_name || appName || 'Campus Portal';

    const handleLogout = () => {
        router.post('/logout');
    };

    return (
        <div className="h-full w-full overflow-y-auto bg-slate-50 dark:bg-background text-slate-900 dark:text-white flex flex-col">
            {/* Institutional Header Strip */}
            <header className="bg-[#0F172A] border-b-[3px] border-[#DC2626] px-4 sm:px-6 py-3.5">
                <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
                    <Link href={isBrand ? '/' : home()} className="flex items-center gap-3 group min-w-0">
                        <div className="h-9 w-9 rounded-lg bg-white p-1 border border-slate-200 shrink-0">
                            <AppLogoIcon className="h-full w-full object-contain" />
                        </div>
                        <span className="text-sm sm:text-base font-extrabold text-white truncate">
                            {institutionName}
                        </span>
                    </Link>

                    <Link
                        href="/"
                        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-300 hover:text-[#FACC15] transition-colors shrink-0"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        Back to Website
                    </Link>
                </div>
            </header>

            {/* Centered Onboarding Card */}
            <main className="flex-1 flex flex-col items-center justify-center px-4 py-8 sm:py-12">
                <div
                    className={cn(
                        'w-full bg-white dark:bg-card rounded-xl border border-slate-200 dark:border-border border-t-4 border-t-[#DC2626] shadow-md p-6 sm:p-8 lg:p-10 space-y-6',
                        wide ? 'max-w-4xl' : 'max-w-lg',
                        className
                    )}
                >
                    <div className="flex items-center justify-between gap-2">
                        <span className="inline-block px-2.5 py-1 rounded bg-red-50 dark:bg-red-950/40 text-[#DC2626] text-[11px] font-extrabold uppercase tracking-wider">
                            Step {currentStep}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                            Secure Setup
                        </span>
                    </div>

                    <AuthPageHeader title={title} description={description} />

                    <div className="space-y-4">
                        <div className="onboarding-content">{children}</div>
                        <LegalDisclaimer className="pt-3" />
                    </div>

                    {currentStep > 1 && (
                        <div className="pt-4 border-t border-slate-200 dark:border-border flex justify-center">
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-[#DC2626] transition-colors cursor-pointer"
                            >
                                <LogOut className="w-3.5 h-3.5" />
                                Logout &amp; Start Over
                            </button>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
