import { ArrowRight } from 'lucide-react';
import { Link } from '@inertiajs/react';
import { useLayoutContext } from '@/lib/layout-resolver';

const CLASSES = [
    {
        href: '/academics#nursery',
        highestLabel: 'KG',
        name: 'Nursery & KG',
        grades: 'Nursery, LKG, UKG',
        students: '120+',
        image: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?q=80&w=800&auto=format&fit=crop',
    },
    {
        href: '/academics#primary',
        highestLabel: 'Class V',
        name: 'Primary Wing',
        grades: 'Class 1 â€“ 5',
        students: '350+',
        image: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=800&auto=format&fit=crop',
    },
    {
        href: '/academics#middle',
        highestLabel: 'Class VIII',
        name: 'Middle School',
        grades: 'Class 6 â€“ 8',
        students: '280+',
        image: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=800&auto=format&fit=crop',
    },
    {
        href: '/academics#secondary',
        highestLabel: 'Class X',
        name: 'Secondary',
        grades: 'Class 9 â€“ 10',
        students: '220+',
        image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=800&auto=format&fit=crop',
    },
    {
        href: '/academics#senior',
        highestLabel: 'Class XII',
        name: 'Senior Secondary',
        grades: 'Class 11 â€“ 12',
        students: '180+',
        image: 'https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=800&auto=format&fit=crop',
    },
];

/**
 * ClassesOverview â€” Visual academic wing directory synced with Admin Navbar Classes config.
 */
export function ClassesOverview() {
    const { navItems } = useLayoutContext();

    const classesNav = navItems.find(
        (item) =>
            item.title.trim().toLowerCase() === 'classes' ||
            item.children?.some((c) => c.href.startsWith('/academics#'))
    );

    const visibleClasses = (() => {
        if (!classesNav?.children?.length) return CLASSES;
        const visibleHrefs = new Set(classesNav.children.map((c) => c.href));
        const matched = CLASSES.filter((cls) => visibleHrefs.has(cls.href));
        return matched.length > 0 ? matched : CLASSES;
    })();

    const firstWing = visibleClasses[0]?.name.startsWith('Nursery') ? 'Nursery' : visibleClasses[0]?.name;
    const lastWing = visibleClasses[visibleClasses.length - 1]?.highestLabel || 'Class XII';
    const headingText =
        visibleClasses.length === 1
            ? visibleClasses[0].name
            : `Classes from ${firstWing} to ${lastWing}`;

    const gridColsClass =
        visibleClasses.length <= 2
            ? 'grid-cols-1 sm:grid-cols-2'
            : visibleClasses.length === 3
            ? 'grid-cols-1 sm:grid-cols-3'
            : visibleClasses.length === 4
            ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
            : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5';

    return (
        <section className="py-6 sm:py-8">
            <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
                <div>
                    <span className="text-[11px] font-bold text-primary uppercase tracking-widest block mb-1">
                        Academic Wings
                    </span>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                        {headingText}
                    </h2>
                </div>
                <Link
                    href="/academics"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-wider transition-colors"
                >
                    <span>Explore Curriculum</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                </Link>
            </div>

            <div className={`grid ${gridColsClass} gap-4`}>
                {visibleClasses.map((cls) => (
                    <article
                        key={cls.name}
                        className="group bg-card rounded-xl border border-slate-200 dark:border-border overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
                    >
                        <div className="relative h-32 w-full overflow-hidden bg-slate-100">
                            <img
                                src={cls.image}
                                alt={cls.name}
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-white/95 text-slate-900 text-[10px] font-bold shadow-xs">
                                {cls.students} Students
                            </span>
                        </div>

                        <div className="p-4 flex-1 flex flex-col justify-between">
                            <div>
                                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mb-0.5 tracking-tight">
                                    {cls.name}
                                </h3>
                                <p className="text-xs text-muted-foreground font-medium">
                                    {cls.grades}
                                </p>
                            </div>

                            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-border">
                                <Link
                                    href="/academics#courses"
                                    className="inline-flex items-center gap-1.5 text-[11px] font-bold text-primary hover:text-primary/90 uppercase tracking-wider"
                                >
                                    <span>View Details</span>
                                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                                </Link>
                            </div>
                        </div>
                    </article>
                ))}
            </div>
        </section>
    );
}
