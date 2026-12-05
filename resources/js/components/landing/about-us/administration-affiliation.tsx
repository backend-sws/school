import { ShieldCheck, Users, GraduationCap, Building2, Award } from 'lucide-react';
import { useInstitution } from '@/hooks/use-institution';
import AppLogoIcon from '@/components/app-logo-icon';

interface AdministrationAffiliationProps {
    universityLogo?: string;
    collegeLogo?: string;
    affiliation?: string;
    affiliationNo?: string;
    trustName?: string;
    established?: string;
}

export function AdministrationAffiliation({
    universityLogo,
    collegeLogo,
    affiliation,
    affiliationNo,
    trustName,
    established,
}: AdministrationAffiliationProps) {
    const {
        name,
        logoUrl,
        type,
        typeLabel,
        affiliation: instAffiliation,
        affiliationNo: instAffiliationNo,
        trustName: instTrustName,
        established: instEstablished,
    } = useInstitution();

    const isSchool = type === 'school' || !type;
    const effectiveAffiliation = affiliation || instAffiliation || '';
    const effectiveAffiliationNo = affiliationNo || instAffiliationNo || '';
    const effectiveTrust = trustName || instTrustName || '';
    const effectiveEstablished = established || instEstablished || '';

    const summaryText = effectiveAffiliation
        ? `${name || 'Our institution'} is affiliated with ${effectiveAffiliation}${effectiveAffiliationNo ? ` (Affiliation No. ${effectiveAffiliationNo})` : ''}. We follow structured academic benchmarks, disciplined administration, and transparent evaluation practices.`
        : isSchool
            ? `${name || 'Our school'} follows recognized academic curriculum standards${effectiveAffiliationNo ? ` (Affiliation No. ${effectiveAffiliationNo})` : ''} with dedicated faculty governance, continuous assessment, and holistic student care.`
            : `${name || 'Our institution'} upholds recognized academic standards${effectiveAffiliationNo ? ` (Registration / Affiliation No. ${effectiveAffiliationNo})` : ''}, structured faculty leadership, and student-focused governance.`;

    const recognitionHeading = effectiveAffiliation
        ? effectiveAffiliation
        : isSchool
            ? 'Recognized School Curriculum & Academic Standards'
            : `${typeLabel || 'Institution'} Academic Governance`;

    return (
        <section className="py-12 md:py-16 bg-white dark:bg-card overflow-hidden" id="affiliation">
            <div className="max-w-[1440px] mx-auto px-4 md:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
                    {/* Primary Affiliation & Governance Card */}
                    <div className="lg:col-span-7 bg-card border border-slate-200 dark:border-border border-t-[3px] border-t-[#DC2626] rounded-xl shadow-xs p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
                        <div>
                            <div className="flex items-center gap-4 mb-6">
                                <div className="w-16 h-16 bg-slate-50 dark:bg-muted rounded-xl flex items-center justify-center overflow-hidden border border-slate-200 dark:border-border shrink-0 p-1.5">
                                    {collegeLogo ? (
                                        <img src={collegeLogo} alt={name || 'Institution Logo'} className="w-full h-full object-contain" />
                                    ) : logoUrl ? (
                                        <AppLogoIcon alt={name || 'Institution Logo'} className="w-full h-full object-contain" />
                                    ) : (
                                        <ShieldCheck className="w-8 h-8 text-[#DC2626]" />
                                    )}
                                </div>
                                <div>
                                    <span className="inline-block px-2.5 py-0.5 rounded bg-red-50 dark:bg-red-950/40 text-[#DC2626] text-[10px] font-bold uppercase tracking-wider mb-1.5">
                                        Governance &amp; Recognition
                                    </span>
                                    <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                                        {isSchool ? 'Affiliation & Administration' : 'Institutional Affiliation'}
                                    </h3>
                                </div>
                            </div>

                            <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base mb-6 leading-relaxed">
                                {summaryText}
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                            <div className="flex items-center gap-3.5 p-4 rounded-xl bg-slate-50 dark:bg-muted/40 border border-slate-200 dark:border-border">
                                <div className="w-11 h-11 bg-white dark:bg-background rounded-lg flex items-center justify-center border border-slate-200 dark:border-border overflow-hidden shrink-0">
                                    {universityLogo ? (
                                        <img
                                            src={universityLogo}
                                            alt="Affiliation Body Logo"
                                            className="w-full h-full object-contain p-1"
                                        />
                                    ) : (
                                        <Building2 className="w-5 h-5 text-[#DC2626]" />
                                    )}
                                </div>
                                <div className="min-w-0">
                                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#DC2626]">
                                        {isSchool ? 'Academic Affiliation' : 'Affiliating Body'}
                                    </div>
                                    <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                                        {recognitionHeading}
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-3.5 p-4 rounded-xl bg-slate-50 dark:bg-muted/40 border border-slate-200 dark:border-border">
                                <div className="w-11 h-11 bg-white dark:bg-background rounded-lg flex items-center justify-center border border-slate-200 dark:border-border shrink-0">
                                    <Award className="w-5 h-5 text-[#DC2626]" />
                                </div>
                                <div className="min-w-0">
                                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#DC2626]">
                                        {effectiveAffiliationNo ? 'Affiliation No.' : 'Campus Status'}
                                    </div>
                                    <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                                        {effectiveAffiliationNo || (effectiveEstablished ? `Established ${effectiveEstablished}` : 'Active Campus')}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Administration Highlights */}
                    <div className="lg:col-span-5 flex flex-col gap-4 justify-between">
                        <div className="p-6 bg-slate-50/70 dark:bg-muted/30 rounded-xl border border-slate-200 dark:border-border border-l-4 border-l-[#DC2626]">
                            <div className="flex items-center gap-3.5 mb-2.5">
                                <div className="w-10 h-10 bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-900/40 rounded-lg flex items-center justify-center text-[#DC2626]">
                                    <Users className="w-5 h-5" />
                                </div>
                                <h4 className="font-bold text-base text-slate-900 dark:text-white">
                                    Governing Body &amp; Management
                                </h4>
                            </div>
                            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                                {effectiveTrust
                                    ? `Managed under ${effectiveTrust}, bringing together experienced academic leaders and administrators dedicated to quality education.`
                                    : 'Guided by a dedicated management committee of educators and academic leaders committed to transparent school administration.'}
                            </p>
                        </div>

                        <div className="p-6 bg-slate-50/70 dark:bg-muted/30 rounded-xl border border-slate-200 dark:border-border border-l-4 border-l-[#DC2626]">
                            <div className="flex items-center gap-3.5 mb-2.5">
                                <div className="w-10 h-10 bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-900/40 rounded-lg flex items-center justify-center text-[#DC2626]">
                                    <GraduationCap className="w-5 h-5" />
                                </div>
                                <h4 className="font-bold text-base text-slate-900 dark:text-white">
                                    Faculty Strength
                                </h4>
                            </div>
                            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                                {isSchool
                                    ? 'Qualified subject teachers and mentors specializing in foundational classes, middle schooling, and Sainik, Navodaya & R.K. Mission entrance preparation.'
                                    : 'Experienced, qualified faculty committed to interactive instruction, academic mentoring, and student success.'}
                            </p>
                        </div>

                        <div className="p-6 bg-[#0F172A] text-white rounded-xl border border-[#0F172A] shadow-xs">
                            <div className="text-[11px] font-bold uppercase tracking-wider text-[#FACC15] mb-1">
                                Student-First Culture
                            </div>
                            <p className="text-sm text-slate-200 leading-relaxed">
                                Safe campus supervision, regular parent updates, and personal mentorship ensure balanced growth for every learner.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
