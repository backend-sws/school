import { Quote } from 'lucide-react';
import { useInstitution } from '@/hooks/use-institution';
import { htmlToPlainText } from '@/lib/utils';

interface AboutPrincipalsDeskProps {
    name?: string;
    designation?: string;
    message?: string;
    image?: string;
}

export function AboutPrincipalsDesk({ name, designation, message, image }: AboutPrincipalsDeskProps) {
    const { name: institutionName, typeLabel } = useInstitution();

    const principalName = htmlToPlainText(name)?.trim() || 'Principal';
    const principalDesignation =
        htmlToPlainText(designation)?.trim() || `Principal, ${institutionName || typeLabel || 'Our Institution'}`;
    const principalMessage =
        htmlToPlainText(message)?.trim() ||
        `"Our mission is to cultivate a disciplined, inspiring learning atmosphere where every student develops strong academic clarity, confidence, and lifelong character."`;
    const principalImage =
        image?.trim() ||
        'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=800';

    return (
        <section className="py-12 md:py-16 bg-slate-50/70 dark:bg-background">
            <div className="max-w-[1440px] mx-auto px-4 md:px-8">
                <div className="bg-card border border-slate-200 dark:border-border border-t-[3px] border-t-[#DC2626] rounded-xl shadow-xs p-6 sm:p-8 lg:p-10">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                        {/* Image Column */}
                        <div className="lg:col-span-4">
                            <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-border bg-slate-100 aspect-[4/5] shadow-sm">
                                <img
                                    src={principalImage}
                                    alt={principalName}
                                    className="w-full h-full object-cover"
                                />
                                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0F172A]/90 via-[#0F172A]/50 to-transparent p-5">
                                    <div className="text-lg font-bold text-white leading-tight">
                                        {principalName}
                                    </div>
                                    <div className="text-xs font-semibold text-[#FACC15] mt-1">
                                        {principalDesignation}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Content Column */}
                        <div className="lg:col-span-8">
                            <span className="inline-block px-3 py-1 rounded-md bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-[#DC2626] text-[11px] font-bold uppercase tracking-wider mb-4">
                                Principal&apos;s Message
                            </span>

                            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold mb-6 text-slate-900 dark:text-white tracking-tight leading-tight">
                                Leading with <span className="text-[#DC2626]">Purpose &amp; Care</span>
                            </h2>

                            <div className="relative pl-5 border-l-4 border-[#DC2626] bg-slate-50 dark:bg-muted/30 rounded-r-xl p-5 sm:p-6 mb-6">
                                <Quote className="w-6 h-6 text-[#DC2626]/30 mb-2" />
                                <blockquote className="text-base sm:text-lg text-slate-700 dark:text-slate-200 font-medium italic leading-relaxed">
                                    {principalMessage}
                                </blockquote>
                            </div>

                            <div className="space-y-4 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                                <p>
                                    It is a privilege to welcome parents and learners to {institutionName || 'our campus'}. We focus on building curiosity, strong study habits, and ethical values alongside classroom achievement.
                                </p>
                                <p>
                                    With attentive faculty mentorship, structured assessments, and active parent communication, we ensure every student receives the guidance needed to grow with confidence.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
