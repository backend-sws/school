import { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import type { Slider } from '@/types/website';
import { cn, htmlToPlainText } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import R2Api from '@/lib/api/r2Api';
import { useInstitution } from '@/hooks/use-institution';
import { useLayoutContext } from '@/lib/layout-resolver';
import { ArrowRight, BookOpen, ChevronLeft, ChevronRight, GraduationCap, Image as ImageIcon, Search } from 'lucide-react';

const DEFAULT_SLIDES = [
    {
        title: '',
        desc: '',
        ctaCaption: 'Apply Online',
        ctaUrl: '/apply',
        image: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=2070&auto=format&fit=crop',
    },
    {
        title: 'Day Scholar & Residential Campus',
        desc: 'Safe hostel campus, disciplined routine, smart classrooms, and personal mentoring for overall student growth.',
        ctaCaption: 'Explore Facilities',
        ctaUrl: '/facilities',
        image: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?q=80&w=2070&auto=format&fit=crop',
    },
    {
        title: 'Sainik, Navodaya & R.K. Mission Prep',
        desc: 'Dedicated entrance coaching alongside strong CBSE/NCERT school curriculum from foundational classes to Class XII.',
        ctaCaption: 'View Academics',
        ctaUrl: '/academics',
        image: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=2070&auto=format&fit=crop',
    },
];

interface HeroSliderProps {
    sliders?: Slider[];
}

function mapSlidersToSlides(sliders: Slider[]) {
    return sliders.map((s) => ({
        title: htmlToPlainText(s.title ?? ''),
        desc: htmlToPlainText(s.description ?? ''),
        ctaCaption: s.button_caption ? htmlToPlainText(s.button_caption) : '',
        ctaUrl: s.button_url?.trim() || '',
        image: s.image_url ?? '',
    }));
}

const QUICK_STRIP_ITEMS = [
    {
        title: 'Admission',
        subtitle: 'Start Journey',
        href: '/apply',
        icon: GraduationCap,
    },
    {
        title: 'Academics',
        subtitle: 'Curriculum',
        href: '/academics',
        icon: BookOpen,
    },
    {
        title: 'Track Status',
        subtitle: 'Application & OTP',
        href: '/apply?tab=track',
        icon: Search,
    },
    {
        title: 'Gallery',
        subtitle: 'Campus Life',
        href: '/gallery',
        icon: ImageIcon,
    },
];

export function HeroSlider({ sliders = [] }: HeroSliderProps) {
    const { name } = useInstitution();
    const { isAdmissionOpen } = useLayoutContext();
    const quickStripItems = isAdmissionOpen
        ? QUICK_STRIP_ITEMS
        : QUICK_STRIP_ITEMS.filter((item) => item.href !== '/apply');
    const currentYear = new Date().getFullYear();
    const nextYearShort = String(currentYear + 1).slice(-2);

    const hasCustomSlides = sliders.length > 0;
    const slides = useMemo(
        () => (hasCustomSlides ? mapSlidersToSlides(sliders) : DEFAULT_SLIDES),
        [hasCustomSlides, sliders]
    );
    const [currentSlide, setCurrentSlide] = useState(0);

    useEffect(() => {
        if (slides.length <= 1) return;
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % slides.length);
        }, 5000);
        return () => clearInterval(timer);
    }, [slides.length]);

    const activeSlide = slides[currentSlide];
    const activeImageSrc =
        hasCustomSlides && activeSlide?.image
            ? R2Api.imageSrc(activeSlide.image)
            : activeSlide?.image || DEFAULT_SLIDES[0].image;

    return (
        <section className="relative pb-6 sm:pb-8">
            {hasCustomSlides ? (
                <>
                    {/* Full-width edge-to-edge uncropped responsive banner for CMS uploaded school banners */}
                    <div className="relative w-full bg-[#0F172A] overflow-hidden">
                        <img
                            src={activeImageSrc}
                            alt={activeSlide?.title || `${name} Banner`}
                            className="block w-full h-auto transition-opacity duration-500"
                        />

                        {/* Prev / Next Controls + Dots (when multiple CMS slides exist) */}
                        {slides.length > 1 && (
                            <div className="absolute bottom-3 right-3 sm:right-6 z-20 flex items-center gap-2 bg-black/45 backdrop-blur-xs px-2.5 py-1.5 rounded-full">
                                <div className="flex gap-1.5 mr-1">
                                    {slides.map((_, idx) => (
                                        <button
                                            key={idx}
                                            type="button"
                                            onClick={() => setCurrentSlide(idx)}
                                            className={cn(
                                                'h-2 rounded-full transition-all',
                                                currentSlide === idx ? 'w-6 bg-[#DC2626]' : 'w-2 bg-white/60 hover:bg-white'
                                            )}
                                            aria-label={`Slide ${idx + 1}`}
                                        />
                                    ))}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)}
                                    className="w-7 h-7 rounded-full bg-black/40 hover:bg-[#DC2626] text-white flex items-center justify-center transition-colors"
                                    aria-label="Previous Slide"
                                >
                                    <ChevronLeft className="w-4 h-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setCurrentSlide((prev) => (prev + 1) % slides.length)}
                                    className="w-7 h-7 rounded-full bg-black/40 hover:bg-[#DC2626] text-white flex items-center justify-center transition-colors"
                                    aria-label="Next Slide"
                                >
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Crisp Institutional Caption & CTA Strip below banner (never covers banner artwork) */}
                    <div className="bg-[#0F172A] border-t border-slate-800 border-b-[3px] border-b-[#DC2626] text-white">
                        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-10 py-4 sm:py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                            <div className="space-y-1.5 min-w-0">
                                {isAdmissionOpen && (
                                    <span className="inline-block px-2.5 py-0.5 rounded bg-[#FACC15] text-[#0F172A] text-[10px] font-extrabold uppercase tracking-wider">
                                        Admissions Open {currentYear}–{nextYearShort}
                                    </span>
                                )}
                                <h2 className="text-lg sm:text-xl md:text-2xl font-extrabold text-white tracking-tight leading-snug">
                                    {activeSlide?.title || name}
                                </h2>
                                {activeSlide?.desc && (
                                    <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
                                        {activeSlide.desc}
                                    </p>
                                )}
                            </div>

                            <div className={cn(
                                'grid gap-2.5 sm:gap-3 shrink-0 w-full lg:w-auto sm:flex sm:flex-wrap items-center',
                                isAdmissionOpen ? 'grid-cols-2' : 'grid-cols-1'
                            )}>
                                {isAdmissionOpen && (
                                    <Button
                                        asChild
                                        className="px-4 py-2.5 text-xs sm:text-sm font-bold bg-[#DC2626] hover:bg-[#B91C1C] text-white rounded-md shadow-xs h-auto"
                                    >
                                        <Link href={activeSlide?.ctaUrl || '/apply'} className="inline-flex items-center justify-center gap-2">
                                            <span>{activeSlide?.ctaCaption || 'Apply Online'}</span>
                                            <ArrowRight className="w-4 h-4 shrink-0" />
                                        </Link>
                                    </Button>
                                )}
                                <Button
                                    asChild
                                    variant="outline"
                                    className="px-4 py-2.5 text-xs sm:text-sm font-bold bg-white hover:bg-slate-100 text-[#0F172A] border-white rounded-md shadow-xs h-auto"
                                >
                                    <Link href="/apply?tab=track" className="inline-flex items-center justify-center gap-2">
                                        <Search className="w-4 h-4 text-[#DC2626] shrink-0" />
                                        <span>Track Status</span>
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    </div>
                </>
            ) : (
                /* Photographic Fallback Carousel (when no custom banner images are uploaded) */
                <div className="relative w-full min-h-[380px] sm:h-[470px] md:h-[510px] overflow-hidden bg-[#0F172A]">
                    {slides.map((slide, idx) => (
                        <div
                            key={idx}
                            className={cn(
                                'absolute inset-0 transition-opacity duration-700 ease-in-out',
                                currentSlide === idx ? 'opacity-100 z-0' : 'opacity-0 z-0 pointer-events-none'
                            )}
                        >
                            <img
                                src={slide.image || DEFAULT_SLIDES[0].image}
                                alt={slide.title || `${name} Campus`}
                                className="w-full h-full object-cover object-center"
                            />
                        </div>
                    ))}

                    <div className="absolute inset-0 bg-gradient-to-r from-[#0F172A]/90 via-[#0F172A]/75 to-[#0F172A]/50 z-10" />

                    <div className="relative z-20 mx-auto max-w-[1440px] h-full px-4 sm:px-6 md:px-10 flex flex-col justify-center pb-12 sm:pb-16">
                        <div className="max-w-2xl space-y-3 sm:space-y-4">
                            {isAdmissionOpen && (
                                <span className="inline-block px-3 py-1 rounded bg-[#FACC15] text-[#0F172A] text-[10px] sm:text-xs font-extrabold uppercase tracking-wider">
                                    Admissions Open {currentYear}–{nextYearShort}
                                </span>
                            )}

                            {activeSlide?.title ? (
                                <>
                                    <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.08]">
                                        {activeSlide.title}
                                    </h2>
                                    {activeSlide.desc && (
                                        <p className="text-sm sm:text-base md:text-lg text-slate-200 font-normal leading-relaxed max-w-xl">
                                            {activeSlide.desc}
                                        </p>
                                    )}
                                </>
                            ) : (
                                <>
                                    <h2 className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-white tracking-tight leading-[1.05]">
                                        Excellence in <br />
                                        <span className="text-[#EF4444]">Education</span>
                                    </h2>
                                    <p className="text-sm sm:text-base md:text-lg text-slate-200 font-normal leading-relaxed max-w-xl">
                                        We don&apos;t just teach; we inspire. Join {name} for a holistic learning experience that blends discipline, values, and modern academics.
                                    </p>
                                </>
                            )}

                            <div className="flex flex-wrap items-center gap-3 pt-2">
                                {isAdmissionOpen && (
                                    <Button
                                        asChild
                                        className="px-5 py-2.5 sm:px-6 sm:py-3 text-xs sm:text-sm font-bold bg-[#DC2626] hover:bg-[#B91C1C] text-white rounded-md shadow-md h-auto"
                                    >
                                        <Link href={activeSlide?.ctaUrl || '/apply'} className="inline-flex items-center gap-2">
                                            <span>{activeSlide?.ctaCaption || 'Apply Online'}</span>
                                            <ArrowRight className="w-4 h-4" />
                                        </Link>
                                    </Button>
                                )}
                                <Button
                                    asChild
                                    variant="outline"
                                    className="px-5 py-2.5 sm:px-6 sm:py-3 text-xs sm:text-sm font-bold bg-white hover:bg-slate-100 text-[#0F172A] border-white rounded-md shadow-md h-auto"
                                >
                                    <Link href="/apply?tab=track" className="inline-flex items-center gap-2">
                                        <Search className="w-4 h-4 text-[#DC2626]" />
                                        <span>Track Application</span>
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    </div>

                    {slides.length > 1 && (
                        <div className="absolute bottom-16 right-4 sm:right-8 z-20 flex items-center gap-3">
                            <div className="flex gap-1.5 mr-1">
                                {slides.map((_, idx) => (
                                    <button
                                        key={idx}
                                        type="button"
                                        onClick={() => setCurrentSlide(idx)}
                                        className={cn(
                                            'h-2 rounded-full transition-all',
                                            currentSlide === idx ? 'w-7 bg-[#DC2626]' : 'w-2 bg-white/50 hover:bg-white'
                                        )}
                                        aria-label={`Slide ${idx + 1}`}
                                    />
                                ))}
                            </div>
                            <button
                                type="button"
                                onClick={() => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)}
                                className="w-8 h-8 rounded-full bg-black/40 hover:bg-[#DC2626] text-white flex items-center justify-center transition-colors border border-white/20"
                                aria-label="Previous Slide"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() => setCurrentSlide((prev) => (prev + 1) % slides.length)}
                                className="w-8 h-8 rounded-full bg-black/40 hover:bg-[#DC2626] text-white flex items-center justify-center transition-colors border border-white/20"
                                aria-label="Next Slide"
                            >
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* 4-Card Quick Strip */}
            <div className={cn('relative z-30 mx-auto max-w-5xl px-3 sm:px-6', hasCustomSlides ? 'mt-4 sm:mt-5' : '-mt-6 sm:-mt-12')}>
                <div className={cn(
                    'bg-slate-200 dark:bg-border rounded-xl shadow-lg border border-slate-200 dark:border-border border-t-[3px] border-t-[#DC2626] grid gap-px overflow-hidden',
                    isAdmissionOpen ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-1 sm:grid-cols-3'
                )}>
                    {quickStripItems.map((item) => {
                        const Icon = item.icon;
                        return (
                            <Link
                                key={item.title}
                                href={item.href}
                                className="group bg-white dark:bg-card flex flex-col items-center justify-center text-center py-4 px-3 sm:py-5 sm:px-4 hover:bg-slate-50 dark:hover:bg-muted/40 transition-colors"
                            >
                                <div className="mb-2 p-2 rounded-lg bg-red-50 dark:bg-red-950/40 text-[#DC2626] group-hover:scale-105 transition-transform">
                                    <Icon className="w-5 h-5" />
                                </div>
                                <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white group-hover:text-[#DC2626] transition-colors">
                                    {item.title}
                                </span>
                                <span className="text-[11px] text-slate-500 dark:text-muted-foreground mt-0.5">
                                    {item.subtitle}
                                </span>
                            </Link>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
