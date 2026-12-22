import { Library, Monitor, FlaskConical, Bus, Trophy, Home, ArrowRight, Sparkles } from 'lucide-react';
import { Link } from '@inertiajs/react';
import { useLayoutContext } from '@/lib/layout-resolver';

const CAMPUS_FACILITIES = [
    {
        title: 'Central Library',
        subtitle: 'Textbooks, reference volumes & competitive exam guides',
        icon: Library,
        href: '/facilities#central-library',
    },
    {
        title: 'Computer Center',
        subtitle: 'Hands-on digital learning & coding workstations',
        icon: Monitor,
        href: '/facilities#computer-center',
    },
    {
        title: 'Science Laboratories',
        subtitle: 'Equipped Physics, Chemistry & Biology practical labs',
        icon: FlaskConical,
        href: '/facilities#science-lab',
    },
    {
        title: 'School Transport',
        subtitle: 'GPS-enabled buses covering nearby towns & routes',
        icon: Bus,
        href: '/facilities#transport',
    },
    {
        title: 'Sports & Playground',
        subtitle: 'Outdoor games, PT drill & inter-school athletics',
        icon: Trophy,
        href: '/facilities#sports-facilities',
    },
    {
        title: 'Hostel Facility',
        subtitle: 'Supervised residential quarters for outstation students',
        icon: Home,
        href: '/facilities#hostels',
    },
];

/**
 * FacilitiesHighlight — School Landing Page campus facilities grid synced with Admin Navbar Facilities config.
 */
export function FacilitiesHighlight() {
    const { navItems } = useLayoutContext();

    const facilitiesNav = navItems.find(
        (item) =>
            item.title.trim().toLowerCase() === 'facilities' ||
            item.children?.some((c) => c.href.startsWith('/facilities#'))
    );

    const visibleFacilities = (() => {
        if (!facilitiesNav?.children?.length) return CAMPUS_FACILITIES;
        const byHref = new Map(CAMPUS_FACILITIES.map((f) => [f.href, f]));
        const items = facilitiesNav.children.map((child) => {
            const preset = byHref.get(child.href);
            if (preset) {
                return { ...preset, title: child.title || preset.title };
            }
            return {
                title: child.title,
                subtitle: 'Campus facility and student support infrastructure',
                icon: Sparkles,
                href: child.href || '/facilities',
            };
        });
        return items.length > 0 ? items : CAMPUS_FACILITIES;
    })();

    return (
        <section className="py-6 sm:py-8">
            <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
                <div>
                    <span className="text-[11px] font-bold text-[#DC2626] uppercase tracking-widest block mb-1">
                        Campus Infrastructure
                    </span>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                        Facilities &amp; Student Amenities
                    </h2>
                </div>
                <Link
                    href="/facilities"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-wider transition-colors"
                >
                    <span>All Facilities</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {visibleFacilities.map((item) => {
                    const Icon = item.icon;
                    return (
                        <Link
                            key={item.title}
                            href={item.href}
                            className="group bg-card rounded-xl border border-slate-200 dark:border-border border-t-[3px] border-t-[#DC2626] p-5 flex items-start gap-4 shadow-xs hover:shadow-md transition-all"
                        >
                            <div className="p-2.5 rounded-lg bg-red-50 dark:bg-red-950/40 text-[#DC2626] shrink-0 group-hover:scale-105 transition-transform">
                                <Icon className="h-5 w-5" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mb-1 group-hover:text-[#DC2626] transition-colors flex items-center justify-between gap-2">
                                    <span className="truncate">{item.title}</span>
                                    <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-[#DC2626] group-hover:translate-x-0.5 transition-all shrink-0" />
                                </h3>
                                <p className="text-xs sm:text-[13px] text-slate-600 dark:text-muted-foreground leading-relaxed">
                                    {item.subtitle}
                                </p>
                            </div>
                        </Link>
                    );
                })}
            </div>
        </section>
    );
}
