import { Users, GraduationCap, Layers, FlaskConical, Award } from 'lucide-react';
import type { WelcomePageProps } from '@/types/website';

interface SchoolTrustBarProps {
    stats?: WelcomePageProps['stats'];
}

const DEFAULT_STATS = [
    { value: '2000+', label: 'Students', icon: Users },
    { value: '80+', label: 'Teachers', icon: GraduationCap },
    { value: '15+', label: 'Grade Levels', icon: Layers },
    { value: '10+', label: 'Modern Labs', icon: FlaskConical },
];

const ENTRANCE_TRACKS = [
    'Sainik School',
    'Navodaya Vidyalaya',
    'R.K. Mission',
    'Simultala Awasiya',
    'Military School',
    'BHU (CHS)',
    'Gurukul Kurukshetra',
];

/**
 * SchoolTrustBar — Clean unified stat cards + entrance preparation highlight bar.
 */
export function SchoolTrustBar({ stats }: SchoolTrustBarProps) {
    const items = stats?.length
        ? stats.map((s, i) => ({ ...s, icon: DEFAULT_STATS[i]?.icon ?? Users }))
        : DEFAULT_STATS;

    return (
        <section className="py-4 sm:py-6 space-y-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {items.map((stat, idx) => {
                    const Icon = stat.icon;
                    return (
                        <article
                            key={idx}
                            className="bg-white dark:bg-card rounded-xl border border-slate-200 dark:border-border p-4 sm:p-5 flex items-center gap-3.5 shadow-xs hover:shadow-md transition-shadow"
                        >
                            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 text-[#DC2626] shrink-0">
                                <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-none">
                                    {stat.value}
                                </p>
                                <p className="text-xs font-medium text-slate-500 dark:text-muted-foreground mt-1 truncate">
                                    {stat.label}
                                </p>
                            </div>
                        </article>
                    );
                })}
            </div>

            <div className="bg-white dark:bg-card rounded-xl border border-slate-200 dark:border-border px-4 py-3 sm:px-5 sm:py-3.5 shadow-xs">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 shrink-0">
                        <span className="p-2 rounded-lg bg-red-50 dark:bg-red-950/40 text-[#DC2626]">
                            <Award className="h-4 w-4" />
                        </span>
                        <div>
                            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#DC2626]">
                                Special Entrance Wing
                            </span>
                            <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                                Foundation &amp; Competitive Prep
                            </h3>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {ENTRANCE_TRACKS.map((track) => (
                            <span
                                key={track}
                                className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-muted text-slate-700 dark:text-slate-200 text-[11px] font-semibold"
                            >
                                {track}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
