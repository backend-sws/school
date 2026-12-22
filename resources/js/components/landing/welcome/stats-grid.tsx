import { STATS } from '@/constants';

interface StatItem {
    value: string;
    label: string;
}

interface StatsGridProps {
    stats?: StatItem[];
}

export function StatsGrid({ stats }: StatsGridProps) {
    const items = stats && stats.length > 0 ? stats : STATS;

    return (
        <article className="bg-card rounded-xl border border-slate-200 dark:border-border border-t-[3px] border-t-[#DC2626] min-h-[260px] h-auto md:h-[450px] relative group p-5 overflow-hidden shadow-xs">
            <div className="flex items-center gap-2 mb-5 pb-2.5 border-b border-slate-200 dark:border-border">
                <span className="text-xs font-bold text-[#DC2626] uppercase tracking-wider">
                    Live Statistics
                </span>
            </div>

            <div className="grid grid-cols-2 gap-3 min-h-[180px] md:h-[calc(100%-3.5rem)] relative z-10">
                {items.map((stat: StatItem, i: number) => (
                    <div
                        key={i}
                        className="bg-slate-50 dark:bg-muted/40 rounded-lg border border-slate-200 dark:border-border p-3 sm:p-4 hover:border-[#DC2626]/40 transition-colors flex flex-col items-center justify-center text-center"
                    >
                        <p className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white mb-1 tracking-tight">
                            {stat.value}
                        </p>
                        <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider leading-tight">
                            {stat.label}
                        </p>
                    </div>
                ))}
            </div>
        </article>
    );
}
