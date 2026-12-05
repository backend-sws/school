import { Link, usePage, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { useLayoutContext } from '@/lib/layout-resolver';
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
} from 'lucide-react';

const STUDENT_ROLES = ['student', 'candidate'];

interface MobileNavProps {
    isOpen: boolean;
    onClose?: () => void;
}

export function MobileNav({ isOpen, onClose }: MobileNavProps) {
    const { auth } = usePage<SharedData>().props;
    const { navItems } = useLayoutContext();
    const isLoggedIn = Boolean(auth?.user);
    const dashboardHref =
        auth?.role && STUDENT_ROLES.includes(auth.role)
            ? '/student-portal/dashboard'
            : dashboard();

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-40 flex flex-col bg-slate-50 dark:bg-background animate-in fade-in slide-in-from-top-4 duration-200"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile menu"
        >
            <div className="h-20 sm:h-24 shrink-0" aria-hidden />

            <div className="flex-1 overflow-y-auto overscroll-contain px-4 pb-8">
                {/* Quick Actions */}
                <div className="pt-2 pb-3 space-y-2">
                    <Link
                        href="/apply"
                        onClick={onClose}
                        className="flex items-center justify-between min-h-[48px] px-4 py-3 rounded-lg bg-[#DC2626] text-white text-sm font-bold tracking-wide hover:bg-[#B91C1C] shadow-xs"
                    >
                        <span>Apply Online for Admission</span>
                        <ArrowRight className="h-4 w-4 shrink-0" />
                    </Link>
                    <Link
                        href="/apply?tab=track"
                        onClick={onClose}
                        className="flex items-center justify-between min-h-[46px] px-4 py-2.5 rounded-lg bg-white text-slate-800 border border-slate-300 text-sm font-bold tracking-wide hover:border-[#DC2626] hover:text-[#DC2626]"
                    >
                        <span className="flex items-center gap-2">
                            <Search className="h-4 w-4 text-[#DC2626]" />
                            <span>Track Application Status</span>
                        </span>
                        <ArrowRight className="h-4 w-4 shrink-0 text-[#DC2626]" />
                    </Link>
                </div>

                {/* Main Navigation */}
                <div className="py-2">
                    <div className="flex items-center gap-2 px-1 py-2">
                        <Menu className="h-4 w-4 text-[#1B365D] dark:text-amber-300 shrink-0" />
                        <span className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-muted-foreground">
                            Navigation
                        </span>
                    </div>
                    <ul className="rounded-lg border border-slate-200 dark:border-border bg-card overflow-hidden divide-y divide-border shadow-sm">
                        {navItems.map((item, idx) => (
                            <li key={idx}>
                                {item.children ? (
                                    <details className="group">
                                        <summary className="flex items-center justify-between min-h-[48px] px-4 py-3 text-sm font-bold text-foreground cursor-pointer list-none select-none touch-manipulation active:bg-muted/50">
                                            {item.title}
                                            <ChevronDown className="h-4 w-4 text-[#991B1B] shrink-0 transition-transform group-open:rotate-180" />
                                        </summary>
                                        <div className="bg-slate-50 dark:bg-muted/30 px-4 pb-3 pt-1 space-y-1">
                                            {item.children.map((child, childIdx) => (
                                                <Link
                                                    key={childIdx}
                                                    href={child.href}
                                                    onClick={onClose}
                                                    className="flex items-center min-h-[40px] px-3 rounded text-sm font-medium text-slate-700 dark:text-foreground hover:bg-[#1B365D] hover:text-white transition-colors"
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
                <div className="py-2 mt-2">
                    <div className="flex items-center gap-2 px-1 py-2">
                        {isLoggedIn ? (
                            <LayoutDashboard className="h-4 w-4 text-[#1B365D] dark:text-amber-300 shrink-0" />
                        ) : (
                            <UserCog className="h-4 w-4 text-[#1B365D] dark:text-amber-300 shrink-0" />
                        )}
                        <span className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-muted-foreground">
                            {isLoggedIn ? 'Account' : 'Portal Login'}
                        </span>
                    </div>
                    <div className="rounded-lg border border-slate-200 dark:border-border bg-card overflow-hidden divide-y divide-border shadow-sm">
                        {isLoggedIn ? (
                            <>
                                <Link
                                    href={dashboardHref}
                                    onClick={onClose}
                                    className="flex items-center gap-3 min-h-[50px] px-4 py-3 text-sm font-bold text-foreground hover:bg-muted/50 transition-colors"
                                >
                                    <LayoutDashboard className="h-4 w-4 text-[#1B365D] dark:text-amber-300 shrink-0" />
                                    Dashboard
                                    <ArrowRight className="h-4 w-4 ml-auto text-muted-foreground shrink-0" />
                                </Link>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={() => router.post(logout.url())}
                                    className="flex w-full items-center justify-start gap-3 min-h-[50px] px-4 py-3 text-sm font-bold text-foreground hover:bg-red-50 dark:hover:bg-muted/50 transition-colors text-left touch-manipulation h-auto"
                                >
                                    <LogOut className="h-4 w-4 text-[#991B1B] shrink-0" />
                                    Logout
                                    <ArrowRight className="h-4 w-4 ml-auto text-muted-foreground shrink-0" />
                                </Button>
                            </>
                        ) : (
                            <Link
                                href={login()}
                                onClick={onClose}
                                className="flex items-center gap-3 min-h-[50px] px-4 py-3 text-sm font-bold text-foreground hover:bg-muted/50 transition-colors"
                            >
                                <UserCog className="h-4 w-4 text-[#1B365D] dark:text-amber-300 shrink-0" />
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
