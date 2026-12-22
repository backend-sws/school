import { useMemo } from 'react';
import type { Ticker, NewsPreview } from '@/types/website';
import { htmlToPlainText } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import { Megaphone, Search } from 'lucide-react';

interface NewsTickerProps {
    tickers?: Ticker[];
    notices?: NewsPreview[];
}

interface MarqueeItem {
    id: string;
    text: string;
    badge: string;
}

export function NewsTicker({ tickers = [], notices = [] }: NewsTickerProps) {
    const items = useMemo<MarqueeItem[]>(() => {
        const list: MarqueeItem[] = [];

        tickers.forEach((t) => {
            const plain = htmlToPlainText(t.content);
            if (plain.trim()) {
                list.push({
                    id: `ticker-${t.id}`,
                    text: plain,
                    badge: t.tags?.[0] || 'Notice',
                });
            }
        });

        notices.forEach((n) => {
            if (n.title?.trim()) {
                list.push({
                    id: `notice-${n.id}`,
                    text: n.title,
                    badge: n.news_types?.[0] || 'Update',
                });
            }
        });

        if (list.length === 0) {
            list.push(
                {
                    id: 'fallback-admission',
                    text: 'Admissions Open for Academic Session 2026–2027 (Nursery to Class XII) • Apply Online Today',
                    badge: 'Admissions',
                },
                {
                    id: 'fallback-prep',
                    text: 'Special Coaching Batches for Sainik School, Navodaya Vidyalaya, R.K. Mission & Simultala',
                    badge: 'Academic',
                },
                {
                    id: 'fallback-track',
                    text: 'Check your Admission Application Status online using Mobile Number & OTP',
                    badge: 'Notice',
                }
            );
        }

        return list;
    }, [tickers, notices]);

    const marqueeItems = useMemo(() => [...items, ...items], [items]);

    return (
        <div className="relative z-20 border-b border-slate-200 dark:border-border bg-white dark:bg-card">
            <div className="mx-auto max-w-[1440px] px-3 py-2 sm:px-4 md:px-8 flex items-center gap-3 min-w-0">
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#DC2626] text-white text-[10px] font-bold uppercase tracking-wider shrink-0 select-none">
                    <span className="relative flex h-1.5 w-1.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-300 opacity-85"></span>
                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-amber-300"></span>
                    </span>
                    <Megaphone className="w-3 h-3 shrink-0 hidden xs:inline" />
                    <span>Notice</span>
                </div>

                <div
                    className="relative flex-1 overflow-hidden h-6 min-w-0 select-none"
                    title="Hover to pause notice"
                >
                    <div className="flex animate-marquee gap-8 sm:gap-12 items-center h-full w-max hover:[animation-play-state:paused] cursor-default">
                        {marqueeItems.map((item, idx) => (
                            <div key={`${item.id}-${idx}`} className="flex items-center gap-2 shrink-0 group">
                                <span className="px-2 py-0.5 rounded bg-red-50 dark:bg-red-950/40 text-[#DC2626] dark:text-red-300 text-[10px] font-bold uppercase tracking-wider border border-red-200 dark:border-red-900">
                                    {item.badge}
                                </span>
                                <span className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 group-hover:text-[#DC2626] transition-colors">
                                    {item.text}
                                </span>
                                <span className="text-slate-300 dark:text-slate-600 text-xs select-none pl-2">•</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="shrink-0">
                    <Link
                        href="/apply?tab=track"
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded border border-slate-300 dark:border-border bg-slate-50 dark:bg-muted hover:border-[#DC2626] hover:text-[#DC2626] text-slate-700 dark:text-slate-200 text-[11px] font-semibold transition-colors whitespace-nowrap"
                    >
                        <Search className="w-3 h-3 text-[#DC2626]" />
                        <span className="hidden md:inline">Track Application</span>
                        <span className="md:hidden">Track</span>
                    </Link>
                </div>
            </div>
        </div>
    );
}
