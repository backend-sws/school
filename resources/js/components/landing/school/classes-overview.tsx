import { ArrowRight } from 'lucide-react';
import { Link } from '@inertiajs/react';

const CLASSES = [
    {
        name: 'Nursery & KG',
        grades: 'Nursery, LKG, UKG',
        students: '120+',
        image: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?q=80&w=800&auto=format&fit=crop',
    },
    {
        name: 'Primary Wing',
        grades: 'Class 1 – 5',
        students: '350+',
        image: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=800&auto=format&fit=crop',
    },
    {
        name: 'Middle School',
        grades: 'Class 6 – 8',
        students: '280+',
        image: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=800&auto=format&fit=crop',
    },
    {
        name: 'Secondary',
        grades: 'Class 9 – 10',
        students: '220+',
        image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=800&auto=format&fit=crop',
    },
    {
        name: 'Senior Secondary',
        grades: 'Class 11 – 12',
        students: '180+',
        image: 'https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=800&auto=format&fit=crop',
    },
];

/**
 * ClassesOverview — Visual 5-wing academic directory with classroom photos.
 */
export function ClassesOverview() {
    return (
        <section className="py-6 sm:py-8">
            <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
                <div>
                    <span className="text-[11px] font-bold text-[#DC2626] uppercase tracking-widest block mb-1">
                        Academic Wings
                    </span>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                        Classes from Nursery to Class XII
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

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                {CLASSES.map((cls) => (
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
                                    className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#DC2626] hover:text-[#B91C1C] uppercase tracking-wider"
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
