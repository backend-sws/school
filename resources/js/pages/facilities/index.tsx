import { useInstitution } from '@/hooks/use-institution';
import PublicLayout from '@/layouts/public/public-layout';
import { PublicPageHero } from '@/components/landing/public-page-hero';
import { FacilitySection } from '@/components/landing/facilities/facility-section';
import { FACILITIES_LIST } from '@/constants';

interface Facility {
    id: string;
    name: string;
    icon: any;
    description: string;
    color?: string;
    features?: string[];
}

interface PageProps {
    facilities?: Facility[];
}

export default function Facilities({ facilities }: PageProps) {
    const { name, location, affiliation } = useInstitution();
    const items: Facility[] = facilities && facilities.length > 0 ? facilities : FACILITIES_LIST;

    return (
        <PublicLayout
            title={`Facilities & Services | ${name}`}
            description={`Campus facilities and services at ${name}, ${location}. Library, labs, hostel, sports, and student amenities. ${affiliation}.`}
        >
            <PublicPageHero
                badge="Campus Infrastructure"
                title="Facilities &"
                highlight="Services"
                description="Explore our safe campus, smart classrooms, modern laboratories, library, hostel, and transport amenities."
                breadcrumb="Facilities & Services"
                backgroundImage="https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=2070&auto=format&fit=crop"
            />

            {/* Facilities Grid */}
            <section className="py-12 md:py-16">
                <div className="mx-auto max-w-[1440px] px-4 md:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 auto-rows-fr">
                        {items.map((facility) => (
                            <FacilitySection
                                key={facility.id}
                                facility={facility}
                            />
                        ))}
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
