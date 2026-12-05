import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    BookOpen,
    Building2,
    FileText,
    GraduationCap,
    Home,
    ShieldCheck,
} from 'lucide-react';
import PublicLayout from '@/layouts/public/public-layout';
import { PublicPageHero } from '@/components/landing/public-page-hero';
import { useInstitution } from '@/hooks/use-institution';

const SITEMAP_GROUPS = [
    {
        title: 'Main Website',
        icon: Home,
        links: [
            { label: 'Home Page', href: '/' },
            { label: 'About Us & Legacy', href: '/about-us' },
            { label: 'Affiliation & Governance', href: '/about-us#affiliation' },
            { label: 'Photo Gallery', href: '/gallery' },
            { label: 'Contact Office', href: '/contact' },
        ],
    },
    {
        title: 'Admissions & Fees',
        icon: GraduationCap,
        links: [
            { label: 'Online Admission Form', href: '/apply' },
            { label: 'Track Application Status', href: '/apply?tab=track' },
            { label: 'Admission Process', href: '/academics#admission' },
            { label: 'Pay Fees Online', href: '/fee-payment' },
            { label: 'Approvals & Recognitions', href: '/approval' },
        ],
    },
    {
        title: 'Academics & Classes',
        icon: BookOpen,
        links: [
            { label: 'Academic Calendar', href: '/academics#calendar' },
            { label: 'Class-wise Syllabus', href: '/academics#syllabus' },
            { label: 'Faculty Directory', href: '/academics#staff' },
            { label: 'Classes & Programs', href: '/academics#courses' },
            { label: 'School Rules & Policies', href: '/academics#policies' },
        ],
    },
    {
        title: 'Campus Facilities',
        icon: Building2,
        links: [
            { label: 'All Facilities Overview', href: '/facilities' },
            { label: 'Central Library', href: '/facilities#central-library' },
            { label: 'Computer Center', href: '/facilities#computer-center' },
            { label: 'Science Laboratories', href: '/facilities#science-lab' },
            { label: 'School Transport', href: '/facilities#transport' },
            { label: 'Sports & Hostels', href: '/facilities#sports-facilities' },
        ],
    },
    {
        title: 'Portals & Account Access',
        icon: ShieldCheck,
        links: [
            { label: 'Parent / Student / Staff Login', href: '/login' },
            { label: 'Forgot Password', href: '/forgot-password' },
            { label: 'Verify Account via OTP', href: '/verify-account' },
        ],
    },
    {
        title: 'Legal & Policies',
        icon: FileText,
        links: [
            { label: 'Privacy Policy', href: '/privacy' },
            { label: 'Terms & Conditions', href: '/terms' },
            { label: 'Sitemap', href: '/sitemap' },
        ],
    },
];

export default function Sitemap() {
    const { name } = useInstitution();

    return (
        <PublicLayout
            title={`Sitemap | ${name}`}
            description={`Complete directory of pages and portals on ${name} website.`}
        >
            <PublicPageHero
                badge="Directory"
                title="Website"
                highlight="Sitemap"
                description={`Quick directory of every public page, admission service, campus resource, and portal at ${name || 'our institution'}.`}
                breadcrumb="Sitemap"
            />

            <section className="py-12 md:py-16 bg-slate-50/70 dark:bg-background">
                <div className="mx-auto max-w-[1440px] px-4 md:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {SITEMAP_GROUPS.map((group) => {
                            const Icon = group.icon;
                            return (
                                <div
                                    key={group.title}
                                    className="bg-card border border-slate-200 dark:border-border border-t-[3px] border-t-[#DC2626] rounded-xl p-6 shadow-xs"
                                >
                                    <div className="flex items-center gap-3 mb-4 pb-3 border-b border-slate-100 dark:border-border">
                                        <div className="w-10 h-10 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-900/40 text-[#DC2626] flex items-center justify-center shrink-0">
                                            <Icon className="w-5 h-5" />
                                        </div>
                                        <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                                            {group.title}
                                        </h2>
                                    </div>
                                    <ul className="space-y-2.5">
                                        {group.links.map((item) => (
                                            <li key={item.href}>
                                                <Link
                                                    href={item.href}
                                                    className="group flex items-center justify-between text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-[#DC2626] transition-colors"
                                                >
                                                    <span>{item.label}</span>
                                                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#DC2626] group-hover:translate-x-0.5 transition-all" />
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
