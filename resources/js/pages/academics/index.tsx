import { useState, useEffect, useRef } from 'react';
import { usePage } from '@inertiajs/react';
import { useInstitution } from '@/hooks/use-institution';
import PublicLayout from '@/layouts/public/public-layout';
import { PublicPageHero } from '@/components/landing/public-page-hero';
import { AcademicsTabs, ACADEMIC_TABS, type TabId } from '@/components/landing/academics/academics-tabs';
import { AdmissionSection } from '@/components/landing/academics/admission-section';
import { CalendarSection } from '@/components/landing/academics/calendar-section';
import { SyllabusSection } from '@/components/landing/academics/syllabus-section';
import { StaffSection } from '@/components/landing/academics/staff-section';
import { CoursesSection } from '@/components/landing/academics/courses-section';
import { PoliciesSection } from '@/components/landing/academics/policies-section';

interface AcademicsSettings {
    current_session?: string;
    admission_steps?: any[];
    admission_dates?: any[];
    admission_downloads?: any[];
    academic_events?: any[];
    teaching_staff?: any[];
    non_teaching_staff?: any[];
    disciplinary_rules?: string[];
    anti_ragging_policies?: string[];
    anti_ragging_helpline?: string;
    attendance_policies?: any[];
    syllabus_departments?: any[];
    courses_list?: any[];
}

interface PageProps {
    academicsSettings?: AcademicsSettings;
}

export default function Academics() {
    const { academicsSettings } = usePage<{ props: PageProps }>().props as unknown as PageProps;
    const { name, affiliation } = useInstitution();

    const [activeTab, setActiveTab] = useState<TabId>('admission');
    const tabsSectionRef = useRef<HTMLElement>(null);

    const scrollToTabs = () => {
        tabsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    useEffect(() => {
        const hash = window.location.hash.replace('#', '') as TabId;
        if (hash && ACADEMIC_TABS.some(tab => tab.id === hash)) {
            setActiveTab(hash);
            setTimeout(scrollToTabs, 100);
        }

        const handleHashChange = () => {
            const newHash = window.location.hash.replace('#', '') as TabId;
            if (newHash && ACADEMIC_TABS.some(tab => tab.id === newHash)) {
                setActiveTab(newHash);
                scrollToTabs();
            }
        };

        window.addEventListener('hashchange', handleHashChange);
        return () => window.removeEventListener('hashchange', handleHashChange);
    }, []);

    const handleTabChange = (tab: TabId) => {
        setActiveTab(tab);
        window.history.replaceState(null, '', `#${tab}`);
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'admission':
                return (
                    <AdmissionSection
                        steps={academicsSettings?.admission_steps}
                        dates={academicsSettings?.admission_dates}
                        downloads={academicsSettings?.admission_downloads}
                    />
                );
            case 'calendar':
                return (
                    <CalendarSection
                        events={academicsSettings?.academic_events}
                        sessionName={academicsSettings?.current_session}
                    />
                );
            case 'syllabus':
                return <SyllabusSection departments={academicsSettings?.syllabus_departments} />;
            case 'staff':
                return (
                    <StaffSection
                        teachingStaff={academicsSettings?.teaching_staff}
                        nonTeachingStaff={academicsSettings?.non_teaching_staff}
                    />
                );
            case 'courses':
                return <CoursesSection courses={academicsSettings?.courses_list} />;
            case 'policies':
                return (
                    <PoliciesSection
                        rules={academicsSettings?.disciplinary_rules}
                        antiRagging={academicsSettings?.anti_ragging_policies}
                        helpline={academicsSettings?.anti_ragging_helpline}
                        attendance={academicsSettings?.attendance_policies}
                    />
                );
            default:
                return <AdmissionSection />;
        }
    };

    return (
        <PublicLayout
            title={`Academics | ${name}`}
            description={`Academics at ${name} – admissions, courses, syllabus, faculty, and academic policies. ${affiliation}.`}
        >
            <PublicPageHero
                badge="Academic Excellence"
                title="Academics &"
                highlight="Curriculum"
                description="Everything you need to know about admissions, classes, syllabus, faculty, and academic policies."
                breadcrumb="Academics"
                backgroundImage="https://images.unsplash.com/photo-1498243639359-2ceece460004?q=80&w=2070&auto=format&fit=crop"
            />

            {/* Tabs Navigation */}
            <section ref={tabsSectionRef} className="sticky top-0 z-20 bg-background/95 backdrop-blur-sm border-b border-border/50">
                <div className="mx-auto max-w-[1440px] px-4 md:px-8 py-4">
                    <AcademicsTabs activeTab={activeTab} onTabChange={handleTabChange} />
                </div>
            </section>

            {/* Content Section */}
            <section className="py-12 md:py-16">
                <div className="mx-auto max-w-[1440px] px-4 md:px-8">
                    {renderContent()}
                </div>
            </section>
        </PublicLayout>
    );
}
