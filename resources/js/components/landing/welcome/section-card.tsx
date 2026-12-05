import { ViewAllButton } from './view-all-button';
import { ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ReactNode } from 'react';

export type SectionCardAccent = 'crimson' | 'indigo' | 'emerald' | 'amber';

interface SectionCardProps {
    title: string;
    subtitle?: string;
    icon?: ReactNode;
    iconBgClass?: string;
    actionHref?: string;
    footerLabel?: string;
    footerHref?: string;
    footerVariant?: 'glass' | 'link';
    accent?: SectionCardAccent;
    children: ReactNode;
    className?: string;
}

export function SectionCard({
    title,
    subtitle,
    icon,
    iconBgClass,
    actionHref,
    footerLabel,
    footerHref,
    footerVariant = 'link',
    accent = 'crimson',
    children,
    className,
}: SectionCardProps) {
    const isDarkHeader = accent === 'indigo';

    return (
        <article
            className={cn(
                "relative group bg-card rounded-xl border border-slate-200 dark:border-border shadow-xs hover:shadow-md transition-shadow flex flex-col min-h-[280px] h-auto md:h-[450px] overflow-hidden",
                className
            )}
        >
            {/* Unified Clean Header */}
            <div
                className={cn(
                    "px-4 py-3.5 sm:px-5 flex items-center justify-between shrink-0 border-b",
                    isDarkHeader
                        ? "bg-[#0F172A] text-white border-slate-800"
                        : "bg-white dark:bg-card text-slate-900 dark:text-white border-slate-200 dark:border-border border-t-[3px] border-t-[#DC2626]"
                )}
            >
                <div className="flex items-center gap-3 min-w-0">
                    {icon && (
                        <div
                            className={cn(
                                "w-9 h-9 rounded-lg flex items-center justify-center shrink-0",
                                iconBgClass ||
                                    (isDarkHeader
                                        ? "bg-white/10 text-white"
                                        : "bg-red-50 dark:bg-red-950/40 text-[#DC2626]")
                            )}
                        >
                            {icon}
                        </div>
                    )}
                    <div className="flex flex-col min-w-0">
                        <h3 className="text-sm sm:text-base font-bold tracking-tight leading-tight truncate">
                            {title}
                        </h3>
                        {subtitle && (
                            <p
                                className={cn(
                                    "text-[11px] font-medium truncate",
                                    isDarkHeader ? "text-slate-300" : "text-slate-500 dark:text-muted-foreground"
                                )}
                            >
                                {subtitle}
                            </p>
                        )}
                    </div>
                </div>
                {actionHref && (
                    <a
                        href={actionHref}
                        className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-muted transition-colors shrink-0"
                        aria-label={`Open ${title}`}
                    >
                        <ExternalLink className="h-3.5 w-3.5 opacity-60" />
                    </a>
                )}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto min-h-0 relative z-10 scrollbar-none p-2">
                {children}
            </div>

            {/* Clean Footer */}
            {footerLabel && (
                <div
                    className={cn(
                        "shrink-0 bg-slate-50/70 dark:bg-muted/30 border-t border-slate-200 dark:border-border",
                        footerVariant === 'glass' ? "p-3" : "p-2.5 flex justify-center"
                    )}
                >
                    <ViewAllButton
                        label={footerLabel}
                        href={footerHref}
                        variant={footerVariant === 'glass' ? 'subtle' : 'link'}
                        className="font-bold text-xs text-[#DC2626] hover:text-[#B91C1C]"
                    />
                </div>
            )}
        </article>
    );
}
