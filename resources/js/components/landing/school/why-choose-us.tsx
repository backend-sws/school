import {
    Shield,
    BookOpen,
    Monitor,
    Trophy,
    Users,
    Heart,
} from 'lucide-react';

const USP_ITEMS = [
    {
        icon: BookOpen,
        title: 'Academic Excellence',
        description: 'Structured CBSE-aligned instruction with strong board results and entrance exam guidance.',
    },
    {
        icon: Shield,
        title: 'Safe Residential Campus',
        description: 'CCTV-monitored campus and supervised boarding hostel with strict child-safety protocols.',
    },
    {
        icon: Monitor,
        title: 'Smart Classrooms & Labs',
        description: 'Interactive teaching aids alongside well-equipped science, math, and computer labs.',
    },
    {
        icon: Trophy,
        title: 'Sports & Discipline',
        description: 'Daily physical training, dedicated sports coaches, and inter-school athletic events.',
    },
    {
        icon: Users,
        title: 'Experienced Faculty',
        description: 'Qualified mentors offering personal attention to both Day Scholars and Boarders.',
    },
    {
        icon: Heart,
        title: 'Values & Holistic Growth',
        description: 'Balanced focus on moral values, cultural activities, arts, and leadership skills.',
    },
];

/**
 * WhyChooseUs — Clean unified feature cards.
 */
export function WhyChooseUs() {
    return (
        <section className="py-6 sm:py-8">
            <div className="mb-5">
                <span className="text-[11px] font-bold text-[#DC2626] uppercase tracking-widest block mb-1">
                    Why Choose Us
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                    Everything Your Child Needs to Thrive
                </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {USP_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                        <article
                            key={item.title}
                            className="bg-card rounded-xl border border-slate-200 dark:border-border p-5 flex items-start gap-3.5 shadow-xs hover:shadow-md hover:border-[#DC2626]/30 transition-all"
                        >
                            <div className="p-2.5 rounded-lg bg-red-50 dark:bg-red-950/40 text-[#DC2626] shrink-0">
                                <Icon className="h-5 w-5" />
                            </div>
                            <div className="min-w-0">
                                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mb-1 tracking-tight">
                                    {item.title}
                                </h3>
                                <p className="text-xs sm:text-[13px] text-slate-600 dark:text-muted-foreground font-normal leading-relaxed">
                                    {item.description}
                                </p>
                            </div>
                        </article>
                    );
                })}
            </div>
        </section>
    );
}
