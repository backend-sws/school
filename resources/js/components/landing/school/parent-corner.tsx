import { CalendarCheck, CreditCard, Bus, Phone, Search, ArrowRight, Users } from 'lucide-react';
import { Link } from '@inertiajs/react';
import { SectionCard } from '@/components/landing/welcome/section-card';
import { useLayoutContext } from '@/lib/layout-resolver';

const PARENT_ACTIONS = [
    {
        title: 'Track Admission Status',
        description: 'Check form status via Mobile & OTP',
        icon: Search,
        href: '/apply?tab=track',
    },
    {
        title: 'Online Fee Payment',
        description: 'Pay school & hostel fees via Portal',
        icon: CreditCard,
        href: '/fee-payment',
    },
    {
        title: 'PTM & Exam Calendar',
        description: 'View upcoming parent-teacher meetings',
        icon: CalendarCheck,
        href: '/academics#calendar',
    },
    {
        title: 'Transport & Bus Routes',
        description: 'Check school transport routes & timings',
        icon: Bus,
        href: '/facilities#transport',
    },
    {
        title: 'Contact School Office',
        description: 'Reach out to teachers & administration',
        icon: Phone,
        href: '/contact',
    },
];

/**
 * ParentCorner — Unified clean quick-service hub for parents.
 */
export function ParentCorner() {
    const { isAdmissionOpen } = useLayoutContext();

    return (
        <SectionCard
            title="Parent Corner"
            subtitle="Admissions, fees & transport"
            icon={<Users className="h-5 w-5" />}
            accent="crimson"
            footerLabel={isAdmissionOpen ? "Apply for Admission" : "Track Admission Status"}
            footerHref={isAdmissionOpen ? "/apply" : "/apply?tab=track"}
        >
            <div className="p-2 space-y-2">
                {PARENT_ACTIONS.map((action) => {
                    const Icon = action.icon;
                    return (
                        <Link
                            key={action.title}
                            href={action.href}
                            className="group flex items-center gap-3 p-2.5 rounded-lg bg-slate-50/70 dark:bg-muted/30 border border-slate-200 dark:border-border hover:border-[#DC2626]/50 hover:bg-red-50/30 dark:hover:bg-muted/60 transition-colors"
                        >
                            <div className="p-2 rounded-md bg-red-50 dark:bg-red-950/40 text-[#DC2626] shrink-0">
                                <Icon className="h-4 w-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs sm:text-[13px] font-semibold text-foreground leading-tight truncate group-hover:text-[#DC2626] transition-colors">
                                    {action.title}
                                </p>
                                <p className="text-[11px] text-muted-foreground font-normal mt-0.5 truncate">
                                    {action.description}
                                </p>
                            </div>
                            <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-[#DC2626] group-hover:translate-x-0.5 transition-all shrink-0" />
                        </Link>
                    );
                })}
            </div>
        </SectionCard>
    );
}
