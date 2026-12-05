import { Link } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';
import { ReactNode } from 'react';

interface PublicPageHeroProps {
    badge: string;
    title: string;
    highlight?: string;
    description?: string;
    breadcrumb: string;
    backgroundImage?: string;
    children?: ReactNode;
}

const DEFAULT_SUBPAGE_IMAGE =
    'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=2070&auto=format&fit=crop';

/**
 * PublicPageHero — Shared photographic Dark Slate & Crimson banner for all public subpages,
 * matching the homepage Hero section aesthetic.
 */
export function PublicPageHero({
    badge,
    title,
    highlight,
    description,
    breadcrumb,
    backgroundImage = DEFAULT_SUBPAGE_IMAGE,
    children,
}: PublicPageHeroProps) {
    return (
        <section className="relative py-12 sm:py-16 md:py-20 bg-[#0F172A] border-b-[3px] border-[#DC2626] overflow-hidden print:hidden">
            {/* Background Image + Translucent Navy Overlay */}
            <img
                src={backgroundImage}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0F172A]/95 via-[#0F172A]/85 to-[#0F172A]/75" />

            <div className="relative z-10 mx-auto max-w-[1440px] px-4 md:px-8 text-center">
                <span className="inline-block px-3 py-1 mb-4 text-[10px] sm:text-xs font-extrabold tracking-wider text-[#0F172A] uppercase bg-[#FACC15] rounded">
                    {badge}
                </span>

                <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-tight mb-4">
                    {title}{' '}
                    {highlight && <span className="text-[#EF4444]">{highlight}</span>}
                </h1>

                {description && (
                    <p className="text-sm sm:text-base md:text-lg text-slate-200 max-w-2xl mx-auto mb-6 leading-relaxed">
                        {description}
                    </p>
                )}

                {children}

                <nav
                    aria-label="Breadcrumb"
                    className="flex justify-center items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300 mt-4"
                >
                    <Link href="/" className="hover:text-[#FACC15] transition-colors">
                        Home
                    </Link>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                    <span className="text-white">{breadcrumb}</span>
                </nav>
            </div>
        </section>
    );
}
