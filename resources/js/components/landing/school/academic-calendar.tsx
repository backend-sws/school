import { CalendarDays, MapPin } from 'lucide-react';
import type { WelcomePageProps } from '@/types/website';

interface AcademicCalendarProps {
    upcomingEvents?: WelcomePageProps['upcomingEvents'];
}

/**
 * AcademicCalendar — Unified clean event timeline cards.
 */
export function AcademicCalendar({ upcomingEvents }: AcademicCalendarProps) {
    const events = upcomingEvents?.slice(0, 6) ?? [];

    return (
        <section className="py-6 sm:py-8">
            <div className="mb-5">
                <span className="text-[11px] font-bold text-[#DC2626] uppercase tracking-widest block mb-1">
                    School Calendar
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                    Upcoming Events &amp; Activities
                </h2>
            </div>

            {events.length === 0 ? (
                <div className="bg-card rounded-xl border border-slate-200 dark:border-border p-8 text-center shadow-xs">
                    <CalendarDays className="h-9 w-9 text-[#DC2626]/50 mx-auto mb-2.5" />
                    <p className="text-sm text-muted-foreground font-medium">
                        No upcoming events scheduled right now. Check back soon for PTM &amp; exam dates.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {events.map((event, idx) => (
                        <article
                            key={idx}
                            className="bg-card rounded-xl border border-slate-200 dark:border-border border-t-[3px] border-t-[#DC2626] p-5 shadow-xs hover:shadow-md transition-all"
                        >
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-red-50 dark:bg-red-950/40 text-[#DC2626] text-[11px] font-bold uppercase mb-3">
                                <CalendarDays className="h-3.5 w-3.5" />
                                {event.event_date || 'TBD'}
                            </div>

                            <h3 className="text-sm sm:text-base font-bold text-foreground mb-1.5 tracking-tight line-clamp-2">
                                {event.title}
                            </h3>

                            {event.content && (
                                <p className="text-xs text-muted-foreground font-normal leading-relaxed line-clamp-2 mb-3">
                                    {event.content}
                                </p>
                            )}

                            {event.event_location && (
                                <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300 font-semibold">
                                    <MapPin className="h-3.5 w-3.5 text-[#DC2626] shrink-0" />
                                    <span>{event.event_location}</span>
                                </div>
                            )}
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}
