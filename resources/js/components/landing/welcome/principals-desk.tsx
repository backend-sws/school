import { MessageSquare, ArrowRight } from 'lucide-react';
import type { LandingSettings } from '@/types/website';
import { htmlToPlainText } from '@/lib/utils';
import R2Api from '@/lib/api/r2Api';
import { Link } from '@inertiajs/react';

const DEFAULT_NAME = 'Prof. Name Surname';
const DEFAULT_DESIGNATION = 'Principal';
const DEFAULT_MESSAGE =
    '"Our mission is to cultivate a disciplined, inspiring learning atmosphere that builds strong academic foundations, competitive confidence, and lifelong character."';
const DEFAULT_PRINCIPAL_PHOTO =
    'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=600';

interface PrincipalsDeskProps {
    landingSettings?: LandingSettings;
}

export function PrincipalsDesk({ landingSettings = {} }: PrincipalsDeskProps) {
    const name = htmlToPlainText(landingSettings.principal_name)?.trim() || DEFAULT_NAME;
    const message = htmlToPlainText(landingSettings.principal_message) || DEFAULT_MESSAGE;
    const rawPhoto = landingSettings.principal_photo?.trim();
    const photo = rawPhoto ? R2Api.imageSrc(rawPhoto) : DEFAULT_PRINCIPAL_PHOTO;

    return (
        <section className="py-5 sm:py-7">
            <article className="bg-card rounded-xl border border-slate-200 dark:border-border border-l-4 border-l-[#DC2626] shadow-xs overflow-hidden">
                <div className="p-5 sm:p-7 md:p-8 flex flex-col md:flex-row items-center md:items-start gap-6">
                    {/* Framed Portrait Image */}
                    <div className="shrink-0 flex flex-col items-center md:items-start">
                        <div className="h-28 w-28 sm:h-32 sm:w-32 rounded-xl overflow-hidden border border-slate-200 dark:border-border shadow-sm bg-slate-100">
                            <img
                                src={photo}
                                alt={name}
                                className="h-full w-full object-cover"
                            />
                        </div>
                        <div className="mt-3 text-center md:text-left">
                            <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-tight">
                                {name}
                            </p>
                            <p className="text-xs text-[#DC2626] font-semibold mt-0.5">
                                {DEFAULT_DESIGNATION}
                            </p>
                        </div>
                    </div>

                    {/* Message Content */}
                    <div className="flex-1 flex flex-col justify-between gap-4 min-w-0">
                        <div className="flex items-center gap-2">
                            <span className="p-1.5 rounded-md bg-red-50 dark:bg-red-950/40 text-[#DC2626]">
                                <MessageSquare className="h-4 w-4" />
                            </span>
                            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                                Message from the Principal&apos;s Desk
                            </h3>
                        </div>

                        <blockquote className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed italic">
                            {message}
                        </blockquote>

                        <div className="flex justify-end pt-1">
                            <Link
                                href="/about-us"
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#DC2626] hover:text-[#B91C1C] uppercase tracking-wider transition-colors"
                            >
                                <span>Read Full Message</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>
                    </div>
                </div>
            </article>
        </section>
    );
}
