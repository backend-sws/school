import { Calendar, ExternalLink, Info } from 'lucide-react';
import { Link } from '@inertiajs/react';
import { useInstitution } from '@/hooks/use-institution';

interface CalendarMonthItem {
    month: string;
    events: string[];
}

interface CalendarSectionProps {
    events?: CalendarMonthItem[];
    sessionName?: string;
}

export function CalendarSection({ events, sessionName }: CalendarSectionProps) {
    const { name, type, affiliation } = useInstitution();
    const isSchool = type === 'school' || !type;
    const eventList = Array.isArray(events) ? events : [];

    return (
        <div className="space-y-8">
            {/* Section Header */}
            <div>
                <span className="inline-block px-3 py-1 mb-3 text-[11px] font-bold uppercase tracking-wider text-[#DC2626] bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 rounded-md">
                    Academic Calendar
                </span>
                <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">
                    {sessionName ? `Session ${sessionName}` : 'Current Academic Session'}
                </h2>
                <p className="text-slate-600 dark:text-slate-300 max-w-2xl text-sm sm:text-base">
                    Stay updated with scheduled school events, assessments, parent-teacher meetings, and holidays.
                </p>
            </div>

            {/* Banner */}
            <div className="bg-card border border-slate-200 dark:border-border border-l-4 border-l-[#DC2626] rounded-xl p-6 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h3 className="font-bold text-slate-900 dark:text-white mb-1">
                            {isSchool ? `${name || 'School'} Academic Schedule` : 'Academic Calendar & Schedule'}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-300">
                            {isSchool
                                ? 'Events below update automatically from published campus events & notices.'
                                : `Schedule updates${affiliation ? ` for ${affiliation}` : ''} appear here automatically as published.`}
                        </p>
                    </div>
                    <Link
                        href="/contact"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-[#DC2626] text-white rounded-lg text-sm font-semibold hover:bg-[#B91C1C] transition-colors shrink-0"
                    >
                        <ExternalLink className="w-4 h-4" />
                        Contact Academic Office
                    </Link>
                </div>
            </div>

            {/* Calendar Grid */}
            {eventList.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {eventList.map((item) => (
                        <div
                            key={item.month}
                            className="bg-card border border-slate-200 dark:border-border border-t-[3px] border-t-[#DC2626] rounded-xl p-5 shadow-xs"
                        >
                            <div className="flex items-center gap-3 mb-3 pb-2.5 border-b border-slate-100 dark:border-border">
                                <div className="w-10 h-10 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-900/40 flex items-center justify-center shrink-0">
                                    <Calendar className="w-5 h-5 text-[#DC2626]" />
                                </div>
                                <h3 className="font-bold text-slate-900 dark:text-white">{item.month}</h3>
                            </div>
                            <ul className="space-y-2">
                                {(item.events || []).map((event: string, i: number) => (
                                    <li key={i} className="text-sm text-slate-600 dark:text-slate-300 flex items-start gap-2">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626] mt-2 shrink-0" />
                                        <span>{event}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="bg-card border border-slate-200 dark:border-border border-l-4 border-l-[#0F172A] rounded-xl p-6 flex items-start gap-4">
                    <Info className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
                    <div className="text-sm text-slate-600 dark:text-slate-300">
                        <p className="font-semibold text-slate-900 dark:text-white mb-1">
                            Upcoming Events &amp; Exam Dates
                        </p>
                        <p>
                            Scheduled calendar events from the Notice Board will appear here automatically. Visit the <Link href="/" className="text-[#DC2626] font-semibold hover:underline">Notice Board</Link> for latest circulars.
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
