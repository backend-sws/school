import { Check, Library, Monitor, Dumbbell, Building, Trophy, Wifi, Bus, FlaskConical, type LucideIcon } from 'lucide-react';

// Facility interface for backend or static fallback data
interface Facility {
    id: string;
    name: string;
    icon: string | LucideIcon;
    description: string;
    color?: string;
    features?: string[];
}

// Icon mapping for dynamic icon rendering
const iconMap: Record<string, LucideIcon> = {
    Library,
    Monitor,
    Dumbbell,
    Building,
    Trophy,
    Wifi,
    Bus,
    FlaskConical,
};

interface FacilitySectionProps {
    facility: Facility;
}

export function FacilitySection({ facility }: FacilitySectionProps) {
    const Icon = typeof facility.icon === 'string'
        ? (iconMap[facility.icon] || Library)
        : (facility.icon || Library);

    return (
        <section id={facility.id} className="scroll-mt-24 h-full">
            <div className="bg-card rounded-xl border border-slate-200 dark:border-border border-t-[3px] border-t-[#DC2626] h-full overflow-hidden group hover:shadow-md transition-all duration-200">
                <div className="p-6 flex flex-col h-full">
                    {/* Icon and Title Row */}
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 rounded-lg bg-red-50 dark:bg-red-950/40 text-[#DC2626] flex items-center justify-center shrink-0">
                            <Icon className="w-6 h-6" />
                        </div>
                        <h3 className="text-lg font-bold text-foreground group-hover:text-[#DC2626] transition-colors">
                            {facility.name}
                        </h3>
                    </div>

                    {/* Description */}
                    <p className="text-sm text-muted-foreground leading-relaxed mb-5 flex-grow">
                        {facility.description}
                    </p>

                    {/* Features - Fixed height section */}
                    {facility.features && facility.features.length > 0 && (
                        <div className="pt-4 border-t border-border/50">
                            <div className="flex flex-wrap gap-2">
                                {facility.features.map((feature, idx) => (
                                    <span
                                        key={idx}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-full bg-muted/50 text-muted-foreground font-medium hover:bg-primary/10 hover:text-primary transition-colors"
                                    >
                                        <Check className="w-3 h-3 text-primary" />
                                        {feature}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
