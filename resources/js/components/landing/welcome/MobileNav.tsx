import { Link, usePage, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { useLayoutContext } from '@/lib/layout-resolver';
import { useInstitution } from '@/hooks/use-institution';
import AppLogoIcon from '@/components/app-logo-icon';
import { login, dashboard, logout } from '@/routes';
import { type SharedData } from '@/types';
import {
    ChevronDown,
    ArrowRight,
    UserCog,
    LayoutDashboard,
    LogOut,
    Menu,
    Search,
    CreditCard,
    X,
} from 'lucide-react';

const STUDENT_ROLES = ['student', 'candidate'];

interface MobileNavProps {
    isOpen: boolean;
    onClose?: () => void;
}

export function MobileNav({ isOpen, onClose }: MobileNavProps) {
    const { auth } = usePage<SharedData>().props;
    const { navItems, isAdmissionOpen } = useLayoutContext();
    const { name, logoUrl } = useInstitution();
    const isLoggedIn = Boolean(auth?.user);
    const dashboardHref =
        auth?.role && STUDENT_ROLES.includes(auth.role)
            ? '/student-portal/dashboard'
            : dashboard();

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-[100] flex flex-col bg-slate-50 dark:bg-background animate-in fade-in duration-150"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
        >
            {/* Dedicated Drawer Top Bar (prevents header/ticker overlap) */}
            <div className="shrink-0 bg-[#0F172A] text-white border-b-[3px] border-[#DC2626] px-4 h-16 flex items-center justify-between gap-3">
                <Link href="/" onClick={onClose} className="flex items-center gap-2.5 min-w-0">
                    {logoUrl ? (
                        <div className="h-9 w-9 rounded-lg bg-white p-1 shrink-0">
                            <AppLogoIcon alt={name} className="h-full w-full object-contain" />
                        </div>
                    ) : (
                        <div className="h-9 w-9 rounded-lg bg-[#DC2626] text-white font-extrabold text-sm flex items-center justify-center shrink-0">
                            {(name || 'S').charAt(0).toUpperCase()}
                        </div>
                    )}
                    <span className="text-sm font-extrabold tracking-tight truncate">
                        {name || 'Campus Menu'}
                    </span>
                </Link>

                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close menu"
                    className="p-2 rounded-lg bg-white/10 hover:bg-[#DC2626] text-white transition-colors shrink-0"
                >
                    <X className="h-5 w-5" />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 pb-8 space-y-5">
                {/* Quick Actions */}
                <div className="space-y-2.5">
                    {isAdmissionOpen && (
                        <Link
                            href="/apply"
                            onClick={onClose}
                            className="flex items-center justify-between min-h-[46px] px-4 py-3 rounded-lg bg-[#DC2626] text-white text-sm font-bold tracking-wide hover:bg-[#B91C1C] shadow-xs"
                        >
                            <span>Apply Online for Admission</span>
                            <ArrowRight className="h-4 w-4 shrink-0" />
                        </Link>
                    )}
                    <div className="grid grid-cols-2 gap-2">
                        <Link
                            href="/apply?tab=track"
                            onClick={onClose}
                            className="flex items-center justify-center gap-2 min-h-[44px] px-3 py-2.5 rounded-lg bg-white dark:bg-card text-slate-800 dark:text-white border border-slate-200 dark:border-border text-xs font-bold hover:border-[#DC2626] hover:text-[#DC2626]"
                        >
                            <Search className="h-3.5 w-3.5 text-[#DC2626] shrink-0" />
                            <span>Track Status</span>
                        </Link>
                        <Link
                            href="/fee-payment"
                            onClick={onClose}
                            className="flex items-center justify-center gap-2 min-h-[44px] px-3 py-2.5 rounded-lg bg-white dark:bg-card text-slate-800 dark:text-white border border-slate-200 dark:border-border text-xs font-bold hover:border-[#DC2626] hover:text-[#DC2626]"
                        >
                            <CreditCard className="h-3.5 w-3.5 text-[#DC2626] shrink-0" />
                            <span>Pay Fees</span>
                        </Link>
                    </div>
                </div>

                {/* Main Navigation */}
                <div>
                    <div className="flex items-center gap-2 px-1 pb-2">
                        <Menu className="h-4 w-4 text-[#DC2626] shrink-0" />
                        <span className="text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-muted-foreground">
                            Navigation
                        </span>
                    </div>
                    <ul className="rounded-xl border border-slate-200 dark:border-border bg-card overflow-hidden divide-y divide-border shadow-xs">
                        {navItems.map((item, idx) => (
                            <li key={idx}>
                                {item.children && item.children.length > 0 ? (
                                    <details className="group">
                                        <summary className="flex items-center justify-between min-h-[48px] px-4 py-3 text-sm font-bold text-foreground cursor-pointer list-none select-none touch-manipulation active:bg-muted/50">
                                            {item.title}
                                            <ChevronDown className="h-4 w-4 text-[#DC2626] shrink-0 transition-transform group-open:rotate-180" />
                                        </summary>
                                        <div className="bg-slate-50 dark:bg-muted/30 px-3 pb-3 pt-1 space-y-1">
                                            {item.children.map((child, childIdx) => (
                                                <Link
                                                    key={childIdx}
                                                    href={child.href}
                                                    onClick={onClose}
                                                    className="flex items-center min-h-[40px] px-3 rounded-lg text-sm font-medium text-slate-700 dark:text-foreground hover:bg-[#DC2626] hover:text-white transition-colors"
                                                >
                                                    {child.title}
                                                </Link>
                                            ))}
                                        </div>
                                    </details>
                                ) : (
                                    <Link
                                        href={item.href || '/'}
                                        onClick={onClose}
                                        className="flex items-center justify-between min-h-[48px] px-4 py-3 text-sm font-bold text-foreground hover:bg-muted/50 transition-colors"
                                    >
                                        {item.title}
                                        <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
                                    </Link>
                                )}
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Account */}
                <div>
                    <div className="flex items-center gap-2 px-1 pb-2">
                        {isLoggedIn ? (
                            <LayoutDashboard className="h-4 w-4 text-[#DC2626] shrink-0" />
                        ) : (
                            <UserCog className="h-4 w-4 text-[#DC2626] shrink-0" />
                        )}
                        <span className="text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-muted-foreground">
                            {isLoggedIn ? 'Account' : 'Portal Login'}
                        </span>
                    </div>
                    <div className="rounded-xl border border-slate-200 dark:border-border bg-card overflow-hidden divide-y divide-border shadow-xs">
                        {isLoggedIn ? (
                            <>
                                <Link
                                    href={dashboardHref}
                                    onClick={onClose}
                                    className="flex items-center gap-3 min-h-[48px] px-4 py-3 text-sm font-bold text-foreground hover:bg-muted/50 transition-colors"
                                >
                                    <LayoutDashboard className="h-4 w-4 text-[#DC2626] shrink-0" />
                                    Dashboard
                                    <ArrowRight className="h-4 w-4 ml-auto text-muted-foreground shrink-0" />
                                </Link>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={() => router.post(logout.url())}
                                    className="flex w-full items-center justify-start gap-3 min-h-[48px] px-4 py-3 text-sm font-bold text-foreground hover:bg-red-50 dark:hover:bg-muted/50 transition-colors text-left touch-manipulation h-auto"
                                >
                                    <LogOut className="h-4 w-4 text-[#DC2626] shrink-0" />
                                    Logout
                                    <ArrowRight className="h-4 w-4 ml-auto text-muted-foreground shrink-0" />
                                </Button>
                            </>
                        ) : (
                            <Link
                                href={login()}
                                onClick={onClose}
                                className="flex items-center gap-3 min-h-[48px] px-4 py-3 text-sm font-bold text-foreground hover:bg-muted/50 transition-colors"
                            >
                                <UserCog className="h-4 w-4 text-[#DC2626] shrink-0" />
                                Sign In to School ERP
                                <ArrowRight className="h-4 w-4 ml-auto text-muted-foreground shrink-0" />
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
