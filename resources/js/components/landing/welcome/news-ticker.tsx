import { useMemo } from 'react';
import type { Ticker, NewsPreview } from '@/types/website';
import { htmlToPlainText } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import { Megaphone, Search, Bell, Sparkles } from 'lucide-react';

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

        // 1. Add active tickers
        tickers.forEach((t) => {
            const plain = htmlToPlainText(t.content);
            if (plain.trim()) {
                list.push({
                    id: `ticker-${t.id}`,
                    text: plain,
                    badge: t.tags?.[0] || 'Announcement',
                });
            }
        });

        // 2. Add published notices / news
        notices.forEach((n) => {
            if (n.title?.trim()) {
                list.push({
                    id: `notice-${n.id}`,
                    text: n.title,
                    badge: n.news_types?.[0] || 'Notice',
                });
            }
        });

        // 3. Fallback items if neither tickers nor notices are present
        if (list.length === 0) {
            list.push(
                {
                    id: 'fallback-admission',
                    text: 'Admissions Open for Academic Session 2026–2027. Apply Online Today!',
                    badge: 'Admissions',
                },
                {
                    id: 'fallback-track',
                    text: 'Track your submitted application status anytime using your Mobile Number & OTP.',
                    badge: 'Notice',
                },
                {
                    id: 'fallback-welcome',
                    text: 'Welcome to the official online institution portal. Dedicated to academic excellence.',
                    badge: 'Update',
                }
            );
        }

        return list;
    }, [tickers, notices]);

    // Duplicate items to ensure seamless infinite CSS marquee loop
    const marqueeItems = useMemo(() => [...items, ...items], [items]);

    return (
        <div className="relative z-40 -mt-px border-y border-border/50 bg-background/90 dark:bg-background/95 backdrop-blur-md shadow-sm">
            <div className="mx-auto max-w-[1440px] px-3 py-1.5 sm:px-4 sm:py-2 md:px-8 flex items-center gap-2.5 sm:gap-4 min-w-0">
                {/* Notice Badge / Label */}
                <div className="flex items-center gap-1.5 sm:gap-2 px-2.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-[10px] sm:text-xs font-bold uppercase tracking-wider shrink-0 select-none shadow-xs">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                    </span>
                    <Megaphone className="w-3.5 h-3.5 shrink-0 hidden xs:inline" />
                    <span className="hidden sm:inline">Notice & Updates</span>
                    <span className="sm:hidden">Notice</span>
                </div>

                {/* Divider */}
                <div className="w-px h-3.5 sm:h-4 bg-border/70 shrink-0" />

                {/* Smooth Continuous Marquee */}
                <div
                    className="relative flex-1 overflow-hidden h-5 sm:h-6 min-w-0 select-none"
                    title="Hover to pause notice"
                >
                    <div className="flex animate-marquee gap-8 sm:gap-12 items-center h-full w-max hover:[animation-play-state:paused] cursor-default">
                        {marqueeItems.map((item, idx) => (
                            <div
                                key={`${item.id}-${idx}`}
                                className="flex items-center gap-2 shrink-0 group transition-opacity hover:opacity-100"
                            >
                                <span className="px-1.5 py-0.5 rounded text-[9px] sm:text-[10px] font-semibold bg-muted text-muted-foreground uppercase border border-border/60">
                                    {item.badge}
                                </span>
                                <span className="text-xs sm:text-sm font-medium text-foreground/90 group-hover:text-primary transition-colors">
                                    {item.text}
                                </span>
                                <span className="text-muted-foreground/40 text-xs select-none pl-2">✦</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Direct "Track Application" Quick Action */}
                <div className="shrink-0 pl-1">
                    <Link
                        href="/apply?tab=track"
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1.5 text-[11px] sm:text-xs font-semibold rounded-lg bg-primary/10 hover:bg-primary text-primary hover:text-primary-foreground border border-primary/25 transition-all duration-150 shadow-xs whitespace-nowrap active:scale-95"
                        title="Check your admission application status"
                    >
                        <Search className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                        <span className="hidden md:inline">Track Application</span>
                        <span className="md:hidden">Track Status</span>
                    </Link>
                </div>
            </div>
        </div>
    );
}
