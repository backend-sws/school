import { usePage } from '@inertiajs/react';
import { useInstitution } from '@/hooks/use-institution';
import PublicLayout from '@/layouts/public/public-layout';
import { AboutHero } from '@/components/landing/about-us/about-hero';
import { VisionMissionGrid } from '@/components/landing/about-us/vision-mission-grid';
import { AboutPrincipalsDesk } from '@/components/landing/about-us/about-principals-desk';
import { HistorySection } from '@/components/landing/about-us/history-section';
import { AdministrationAffiliation } from '@/components/landing/about-us/administration-affiliation';
import { AboutContact } from '@/components/landing/about-us/about-contact';

interface AboutSettings {
    about_hero_title?: string;
    about_hero_subtitle?: string;
    about_hero_description?: string;
    about_vision?: string;
    about_mission?: string;
    about_history?: string;
    about_principal_name?: string;
    about_principal_designation?: string;
    about_principal_message?: string;
    about_principal_image?: string;
    about_history_image?: string;
    about_university_logo?: string;
    college_logo?: string;
}

interface CollegeDetails {
    name: string;
    location?: string;
    affiliation?: string;
    affiliation_no?: string;
    trust_name?: string;
    established?: string;
    contact?: {
        phone?: string;
        email?: string;
        address?: string;
    };
}

interface PageProps {
    aboutSettings?: AboutSettings;
    collegeDetails?: CollegeDetails;
}

export default function AboutUs() {
    const { aboutSettings, collegeDetails } = usePage<{ props: PageProps }>().props as unknown as PageProps;
    const institution = useInstitution();
    const established = collegeDetails?.established || institution.established;
    const affiliation = collegeDetails?.affiliation || institution.affiliation;
    const affiliationNo = collegeDetails?.affiliation_no || institution.affiliationNo;
    const trustName = collegeDetails?.trust_name || institution.trustName;

    return (
        <PublicLayout
            title={`About Us | ${institution.name}`}
            description={`Learn about ${institution.name}${institution.location ? `, ${institution.location}` : ''} – history, vision, mission, leadership, and governance.${established ? ` Established ${established}.` : ''}`}
        >
            {/* Hero Section */}
            <AboutHero
                title={aboutSettings?.about_hero_title}
                subtitle={aboutSettings?.about_hero_subtitle}
                description={aboutSettings?.about_hero_description}
            />

            {/* Vision & Mission Grid */}
            <div className="border-t border-border/60">
                <VisionMissionGrid
                    vision={aboutSettings?.about_vision}
                    mission={aboutSettings?.about_mission}
                />
            </div>

            {/* History & Legacy */}
            <div className="border-t border-border/60">
                <HistorySection
                    history={aboutSettings?.about_history}
                    image={aboutSettings?.about_history_image}
                    established={established}
                />
            </div>

            {/* Principal's Message */}
            <div className="border-t border-border/60">
                <AboutPrincipalsDesk
                    name={aboutSettings?.about_principal_name}
                    designation={aboutSettings?.about_principal_designation}
                    message={aboutSettings?.about_principal_message}
                    image={aboutSettings?.about_principal_image}
                />
            </div>

            {/* Governance, Affiliation & Faculty */}
            <div className="border-t border-border/60">
                <AdministrationAffiliation
                    universityLogo={aboutSettings?.about_university_logo}
                    collegeLogo={aboutSettings?.college_logo}
                    affiliation={affiliation}
                    affiliationNo={affiliationNo}
                    trustName={trustName}
                    established={established}
                />
            </div>

            {/* Contact & Inquiry */}
            <div className="border-t border-border/60">
                <AboutContact />
            </div>
        </PublicLayout>
    );
}
