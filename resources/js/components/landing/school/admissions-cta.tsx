import { ArrowRight, Search } from 'lucide-react';
import { Link } from '@inertiajs/react';
import { useLayoutContext } from '@/lib/layout-resolver';

/**
 * AdmissionsCTA — Clean Dark Slate + Crimson Red Banner.
 */
export function AdmissionsCTA() {
    const { isAdmissionOpen } = useLayoutContext();
    const currentYear = new Date().getFullYear();
    const nextYear = currentYear + 1;
    const sessionLabel = `${currentYear}–${String(nextYear).slice(-2)}`;

    return (
        <section className="py-6 sm:py-9">
            <div className="bg-[#0F172A] relative rounded-xl overflow-hidden border-t-4 border-t-[#DC2626] shadow-md px-6 py-8 sm:px-10 sm:py-11">
                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="text-center md:text-left">
                        <span className="inline-block px-3 py-1 mb-3 text-[10px] font-bold tracking-widest uppercase bg-[#FACC15] text-[#0F172A] rounded">
                            {isAdmissionOpen ? `Admissions Open ${sessionLabel}` : 'Admissions Currently Closed'}
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mb-2">
                            Shape Your Child&apos;s Future With Us
                        </h2>
                        <p className="text-sm sm:text-base text-slate-300 font-normal max-w-xl">
                            Applications invited for Nursery to Class XII, plus Special Entrance Preparation for Sainik School, Navodaya &amp; R.K. Mission.
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 shrink-0">
                        {isAdmissionOpen && (
                            <Link
                                href="/apply"
                                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors group"
                            >
                                <span>Apply Now</span>
                                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                            </Link>
                        )}
                        <Link
                            href="/apply?tab=track"
                            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-white hover:bg-slate-100 text-[#0F172A] text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors"
                        >
                            <Search className="h-4 w-4 text-[#DC2626]" />
                            <span>Track Status</span>
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}
