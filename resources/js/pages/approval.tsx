import { useInstitution } from '@/hooks/use-institution';
import PublicLayout from '@/layouts/public/public-layout';
import { PublicPageHero } from '@/components/landing/public-page-hero';
import { ApprovalContent } from '@/components/landing/approval/approval-content';
import { APPROVAL_SECTIONS, type ApprovalSection } from '@/constants';
import { Button } from '@/components/ui/button';
import { Link } from '@inertiajs/react';

interface PageProps {
    approvalSections?: ApprovalSection[];
}

export default function Approval({ approvalSections }: PageProps) {
    const { name, affiliation } = useInstitution();
    const sections = approvalSections && approvalSections.length > 0 ? approvalSections : APPROVAL_SECTIONS;

    return (
        <PublicLayout
            title={`Approvals & Recognitions | ${name}`}
            description={`Regulatory approvals and recognitions for ${name}. NAAC, UGC, university affiliation, and accreditation documents. ${affiliation}.`}
        >
            <PublicPageHero
                badge="Accreditation & Affiliation"
                title="Approvals &"
                highlight="Recognitions"
                description="We maintain high standards of academic quality through official certifications and affiliations."
                breadcrumb="Approvals"
            />

            {/* Content Section */}
            <section className="py-12 md:py-16">
                <div className="mx-auto max-w-[1440px] px-4 md:px-8 space-y-32">
                    <div className="space-y-24">
                        {sections.map((section: ApprovalSection) => (
                            <div key={section.id} id={section.id} className="scroll-mt-24">
                                <ApprovalContent section={section} />
                            </div>
                        ))}
                    </div>

                    {/* Help/Notice Card */}
                    <div className="bg-card border border-slate-200 dark:border-border border-t-[3px] border-t-[#DC2626] rounded-xl p-8 md:p-10 shadow-xs">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 max-w-5xl mx-auto">
                            <div className="space-y-2">
                                <h3 className="text-xl font-bold text-foreground">Need official verification?</h3>
                                <p className="text-sm text-muted-foreground max-w-xl leading-relaxed">
                                    If you require physical copies of these approvals or a certified verification from the principal&apos;s office, please visit our campus during office hours.
                                </p>
                            </div>
                            <Button asChild className="bg-[#DC2626] hover:bg-[#B91C1C] text-white shrink-0">
                                <Link href="/contact">Contact Office</Link>
                            </Button>
                        </div>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
