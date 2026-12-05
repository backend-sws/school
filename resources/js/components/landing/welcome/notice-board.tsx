import { useMemo, useState } from 'react';
import { Bell, ArrowRight, CalendarDays } from 'lucide-react';
import { cn, htmlToPlainText } from '@/lib/utils';
import type { NewsPreview, EventPreview } from '@/types/website';
import { SectionCard } from './section-card';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

interface NoticeBoardProps {
    newsPreview?: NewsPreview[];
    upcomingEvents?: EventPreview[];
}

interface NoticeItem {
    id: string;
    title: string;
    description: string;
    day: string;
    month: string;
    category: string;
    isNew: boolean;
}

const DEFAULT_SCHOOL_NOTICES: NoticeItem[] = [
    {
        id: 'default-1',
        title: 'Admissions Open for Session 2026–27 (Nursery to Class XII)',
        description: 'Online registration forms and prospectus enquiries are open for Day Scholars and Boarding students. Apply online via the Admission Portal.',
        day: '01',
        month: 'NEW',
        category: 'Admissions',
        isNew: true,
    },
    {
        id: 'default-2',
        title: 'Special Coaching Batches: Sainik, Navodaya & R.K. Mission',
        description: 'Foundation and entrance preparation batches for Sainik School, JNV, R.K. Mission, and Simultala Awasiya are running with weekly mock tests.',
        day: '15',
        month: 'INFO',
        category: 'Notices',
        isNew: true,
    },
    {
        id: 'default-3',
        title: 'Parent-Teacher Interaction & Periodic Assessment Schedule',
        description: 'Monthly progress reviews and periodic unit test schedules are shared with parents via SMS and Parent Login.',
        day: '20',
        month: 'ACAD',
        category: 'Exams',
        isNew: false,
    },
];

function formatNoticeDate(dateStr?: string | null): { day: string; month: string; isNew: boolean } {
    if (!dateStr) {
        return { day: 'NEW', month: 'INFO', isNew: true };
    }
    const parsed = new Date(dateStr);
    if (Number.isNaN(parsed.getTime())) {
        return { day: 'NEW', month: 'INFO', isNew: true };
    }
    const day = String(parsed.getDate()).padStart(2, '0');
    const month = parsed.toLocaleString('en-US', { month: 'short' }).toUpperCase();
    const diffDays = (Date.now() - parsed.getTime()) / (1000 * 60 * 60 * 24);
    return { day, month, isNew: diffDays <= 14 };
}

export function NoticeBoard({ newsPreview = [], upcomingEvents = [] }: NoticeBoardProps) {
    const [activeTab, setActiveTab] = useState<'all' | 'exams' | 'admissions'>('all');
    const [selectedNotice, setSelectedNotice] = useState<NoticeItem | null>(null);

    const allNotices = useMemo<NoticeItem[]>(() => {
        const merged: Array<NewsPreview | EventPreview> = [...(newsPreview || []), ...(upcomingEvents || [])];
        const seenIds = new Set<number | string>();
        const list: NoticeItem[] = [];

        for (const item of merged) {
            if (!item || seenIds.has(item.id)) continue;
            seenIds.add(item.id);

            const dateValue = 'event_date' in item ? item.event_date || item.created_at : item.created_at;
            const { day, month, isNew } = formatNoticeDate(dateValue);
            const rawType = item.news_types?.[0] || item.news_for || 'Notice';

            list.push({
                id: String(item.id),
                title: htmlToPlainText(item.title) || 'Campus Notice',
                description: htmlToPlainText(item.content) || 'Official campus circular and update.',
                day,
                month,
                category: rawType,
                isNew,
            });
        }

        return list.length > 0 ? list.slice(0, 8) : DEFAULT_SCHOOL_NOTICES;
    }, [newsPreview, upcomingEvents]);

    const filteredNotices = useMemo(() => {
        if (activeTab === 'all') return allNotices;
        const filtered = allNotices.filter((n) => {
            const hay = `${n.category} ${n.title}`.toLowerCase();
            if (activeTab === 'exams') {
                return hay.includes('exam') || hay.includes('event') || hay.includes('test') || hay.includes('result') || hay.includes('calendar');
            }
            return hay.includes('admission') || hay.includes('apply') || hay.includes('form') || hay.includes('batch');
        });
        return filtered.length > 0 ? filtered : allNotices;
    }, [activeTab, allNotices]);

    return (
        <>
            <SectionCard
                title="Notice Board"
                subtitle="Official circulars & updates"
                icon={<Bell className="h-5 w-5" />}
                accent="crimson"
                footerLabel="View Academic Calendar"
                footerHref="/academics#calendar"
            >
                <div className="flex flex-col h-full">
                    {/* Filter Tabs */}
                    <div className="px-2 pt-1.5 pb-1 shrink-0">
                        <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-muted rounded-lg">
                            {[
                                { id: 'all', label: 'Notices' },
                                { id: 'exams', label: 'Exams' },
                                { id: 'admissions', label: 'Admissions' },
                            ].map((tab) => {
                                const active = activeTab === tab.id;
                                return (
                                    <Button
                                        key={tab.id}
                                        type="button"
                                        variant="ghost"
                                        className={cn(
                                            'py-1.5 text-[11px] font-bold rounded-md transition-colors h-auto',
                                            active
                                                ? 'bg-[#DC2626] text-white shadow-xs hover:bg-[#DC2626]'
                                                : 'text-slate-600 dark:text-muted-foreground hover:bg-white'
                                        )}
                                        onClick={() => setActiveTab(tab.id as 'all' | 'exams' | 'admissions')}
                                    >
                                        {tab.label}
                                    </Button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Notice List */}
                    <div className="flex-1 overflow-y-auto px-2 py-2 space-y-2 scrollbar-none">
                        {filteredNotices.map((notice) => (
                            <button
                                key={notice.id}
                                type="button"
                                onClick={() => setSelectedNotice(notice)}
                                className={cn(
                                    'w-full text-left flex items-center gap-3 p-2.5 rounded-lg border transition-colors group cursor-pointer',
                                    notice.isNew
                                        ? 'border-red-200 bg-red-50/40 dark:bg-red-950/15 hover:border-[#DC2626]/50'
                                        : 'border-slate-200 dark:border-border hover:border-[#DC2626]/40 hover:bg-slate-50 dark:hover:bg-muted/50'
                                )}
                            >
                                <div
                                    className={cn(
                                        'w-11 h-11 rounded-md flex flex-col items-center justify-center shrink-0',
                                        notice.isNew ? 'bg-[#DC2626] text-white' : 'bg-[#0F172A] text-white'
                                    )}
                                >
                                    <span className="text-[8px] font-bold uppercase tracking-tight opacity-85 leading-none mb-0.5">
                                        {notice.month}
                                    </span>
                                    <span className="text-xs font-extrabold leading-none">
                                        {notice.day}
                                    </span>
                                </div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-0.5">
                                        <h4 className="text-xs sm:text-[13px] font-semibold text-foreground group-hover:text-[#DC2626] transition-colors line-clamp-1 leading-tight">
                                            {notice.title}
                                        </h4>
                                        {notice.isNew && (
                                            <span className="shrink-0 px-1.5 py-0.5 rounded bg-[#DC2626] text-[8px] font-bold text-white uppercase tracking-wider">
                                                New
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-[10px] text-muted-foreground font-medium truncate">
                                        {notice.category}
                                    </p>
                                </div>

                                <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-[#DC2626] transition-transform group-hover:translate-x-0.5 shrink-0" />
                            </button>
                        ))}
                    </div>
                </div>
            </SectionCard>

            {/* Notice Detail Dialog */}
            <Dialog open={Boolean(selectedNotice)} onOpenChange={(open) => !open && setSelectedNotice(null)}>
                <DialogContent className="sm:max-w-[520px] p-6 gap-4 rounded-xl border border-slate-200 dark:border-border border-t-[3px] border-t-[#DC2626]">
                    <DialogHeader className="text-left space-y-2">
                        <div className="flex items-center gap-2">
                            <span className="inline-block px-2.5 py-0.5 rounded bg-red-50 dark:bg-red-950/40 text-[#DC2626] text-[10px] font-bold uppercase tracking-wider">
                                {selectedNotice?.category || 'Notice'}
                            </span>
                            {selectedNotice && (
                                <span className="inline-flex items-center gap-1 text-xs text-slate-500 font-medium">
                                    <CalendarDays className="w-3.5 h-3.5 text-[#DC2626]" />
                                    {selectedNotice.day} {selectedNotice.month}
                                </span>
                            )}
                        </div>
                        <DialogTitle className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white leading-snug">
                            {selectedNotice?.title}
                        </DialogTitle>
                        <DialogDescription className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed pt-1 whitespace-pre-line">
                            {selectedNotice?.description}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex justify-end pt-2">
                        <Button
                            type="button"
                            onClick={() => setSelectedNotice(null)}
                            className="bg-[#DC2626] hover:bg-[#B91C1C] text-white font-semibold px-5 rounded-lg"
                        >
                            Close
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
