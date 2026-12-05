import { usePage } from '@inertiajs/react';
import { DEPARTMENT_CATEGORIES, ALL_DEPARTMENTS } from '@/constants';
import { useInstitution } from '@/hooks/use-institution';
import PublicLayout from '@/layouts/public/public-layout';
import { PublicPageHero } from '@/components/landing/public-page-hero';
import { DepartmentSection } from '@/components/landing/departments/department-section';
import Each from '@/components/Each';

interface DepartmentCategory {
    id: string;
    name: string;
    description: string;
    icon: string;
    color: string;
}

interface Department {
    id: string;
    name: string;
    shortName: string;
    description: string;
    faculty: { name: string; designation: string }[];
}

interface DepartmentsByCategory {
    [key: string]: Department[];
}

interface PageProps {
    departmentCategories?: DepartmentCategory[];
    departments?: DepartmentsByCategory;
}

export default function Departments() {
    const { departmentCategories, departments } = usePage<{ props: PageProps }>().props as unknown as PageProps;
    const { name, location, affiliation } = useInstitution();

    // Fallback to constants if backend data not available
    const categories = departmentCategories || DEPARTMENT_CATEGORIES;
    const allDepts = departments || ALL_DEPARTMENTS;

    return (
        <PublicLayout
            title={`Departments | ${name}`}
            description={`Academic departments and programs at ${name}, ${location}. Explore faculty, courses, and disciplines. ${affiliation}.`}
        >
            <PublicPageHero
                badge="Our Academic Divisions"
                title="Academic"
                highlight="Departments"
                description="Explore our diverse range of academic streams and qualified faculty dedicated to student success."
                breadcrumb="Departments"
                backgroundImage="https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=2070&auto=format&fit=crop"
            />

            {/* Department Sections */}
            <section className="py-12 md:py-16">
                <div className="mx-auto max-w-[1440px] px-4 md:px-8 space-y-16">
                    <Each
                        of={categories}
                        keyExtractor={(category) => String(category.id)}
                        render={(category) => (
                            <DepartmentSection
                                key={category.id}
                                category={category}
                                departments={allDepts[category.id as keyof typeof allDepts] || []}
                            />
                        )}
                    />
                </div>
            </section>
        </PublicLayout>
    );
}
