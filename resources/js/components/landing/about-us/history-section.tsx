import { History, Milestone, CalendarDays } from 'lucide-react';
import { useInstitution } from '@/hooks/use-institution';
import { htmlToPlainText } from '@/lib/utils';

interface HistorySectionProps {
    history?: string;
    image?: string;
    established?: string;
}

export function HistorySection({ history, image, established }: HistorySectionProps) {
    const { name: institutionName, type, location } = useInstitution();
    const isSchool = type === 'school' || !type;
    const estYear = established ? parseInt(established, 10) : NaN;
    const yearsSince = !Number.isNaN(estYear) && estYear > 1800 ? Math.max(1, new Date().getFullYear() - estYear) : null;
    const customHistory = htmlToPlainText(history)?.trim();

    const milestones = [
        {
            icon: History,
            title: 'Strong Foundations',
            body: `${established ? `Established in ${established}, ` : ''}${institutionName || 'our institution'}${location ? ` in ${location}` : ''} was founded with a commitment to disciplined academics and character formation.`,
        },
        {
            icon: Milestone,
            title: isSchool ? 'Academic & Entrance Excellence' : 'Academic Evolution',
            body: isSchool
                ? 'Alongside core school curricula, our structured mentoring prepares students for prestigious entrance examinations while nurturing confident communication and analytical thinking.'
                : 'Over the years, the institution has expanded its programs, faculty expertise, and student support systems to promote academic distinction.',
        },
        {
            icon: CalendarDays,
            title: 'Modern Learning Environment',
            body: 'Today, we blend interactive classrooms, digital campus management, and attentive mentorship while staying grounded in strong values and personal care.',
        },
    ];

    return (
        <section className="py-12 md:py-16 bg-white dark:bg-card overflow-hidden">
            <div className="max-w-[1440px] mx-auto px-4 md:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                    {/* Content Column */}
                    <div className="lg:col-span-7 order-2 lg:order-1">
                        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-[#DC2626] text-[11px] font-bold uppercase tracking-wider mb-4">
                            Our Journey
                        </span>

                        <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold mb-4 text-slate-900 dark:text-white tracking-tight leading-tight">
                            A Legacy of Learning{' '}
                            {established && (
                                <span className="text-[#DC2626]">Since {established}</span>
                            )}
                        </h2>

                        {customHistory && (
                            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed mb-6 p-4 rounded-xl bg-slate-50 dark:bg-muted/40 border border-slate-200 dark:border-border">
                                {customHistory}
                            </p>
                        )}

                        <div className="space-y-4 mt-6">
                            {milestones.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <div
                                        key={item.title}
                                        className="flex gap-4 p-4 sm:p-5 rounded-xl bg-slate-50/70 dark:bg-muted/30 border border-slate-200 dark:border-border border-l-4 border-l-[#DC2626]"
                                    >
                                        <div className="shrink-0 w-10 h-10 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-900/40 flex items-center justify-center text-[#DC2626]">
                                            <Icon className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
                                                {item.title}
                                            </h3>
                                            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                                                {item.body}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Image Column */}
                    <div className="lg:col-span-5 order-1 lg:order-2">
                        <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-border border-b-4 border-b-[#DC2626] shadow-md bg-slate-900">
                            <img
                                src={
                                    image ||
                                    'https://images.unsplash.com/photo-1580582932707-520aed937b7b?q=80&w=1466&auto=format&fit=crop'
                                }
                                alt={`${institutionName || 'Campus'} Journey`}
                                className="w-full aspect-[4/3] object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/90 via-[#0F172A]/25 to-transparent flex flex-col justify-end p-6 sm:p-8">
                                <span className="inline-block w-fit px-2.5 py-1 mb-2 text-[10px] font-extrabold uppercase tracking-wider bg-[#FACC15] text-[#0F172A] rounded">
                                    {established ? `Estd. ${established}` : 'Academic Excellence'}
                                </span>
                                <div className="text-2xl sm:text-3xl font-extrabold text-white">
                                    {yearsSince ? `${yearsSince}+ Years of Dedication` : 'Shaping Bright Futures'}
                                </div>
                                <div className="text-xs sm:text-sm font-medium text-slate-200 mt-1">
                                    Discipline, Values &amp; All-Round Student Growth
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
