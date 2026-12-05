import { Calendar, Download, ArrowRight, CheckCircle2, Search } from 'lucide-react';
import { Link } from '@inertiajs/react';
import { useInstitution } from '@/hooks/use-institution';

interface AdmissionStep {
    step: number;
    title: string;
    description: string;
}

interface AdmissionDate {
    event: string;
    date: string;
}

interface AdmissionDownload {
    name: string;
    type: string;
    href: string;
}

interface AdmissionSectionProps {
    steps?: AdmissionStep[] | null;
    dates?: AdmissionDate[] | null;
    downloads?: AdmissionDownload[] | null;
}

export function AdmissionSection({ steps, dates, downloads }: AdmissionSectionProps) {
    const { type, name } = useInstitution();
    const isSchool = type === 'school' || !type;

    const admissionSteps: AdmissionStep[] =
        steps && steps.length > 0
            ? steps
            : [
                  {
                      step: 1,
                      title: 'Online Application',
                      description: `Fill out the online admission form for ${name || 'the school'} with student and guardian details.`,
                  },
                  {
                      step: 2,
                      title: 'Document Verification',
                      description: isSchool
                          ? 'Submit birth certificate, previous report card, transfer certificate (if applicable), and passport photo.'
                          : 'Upload required marksheets, ID proof, and photographs for verification.',
                  },
                  {
                      step: 3,
                      title: 'Interaction & Confirmation',
                      description: 'Complete student assessment / office verification and confirm admission with fee submission.',
                  },
              ];

    const validDownloads = (downloads || []).filter((d) => d.href && d.href !== '#');

    return (
        <div className="space-y-8">
            {/* Section Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <span className="inline-block px-3 py-1 mb-3 text-[11px] font-bold uppercase tracking-wider text-[#DC2626] bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 rounded-md">
                        Admission Process
                    </span>
                    <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">
                        Join {name || 'Our School'}
                    </h2>
                    <p className="text-slate-600 dark:text-slate-300 max-w-2xl text-sm sm:text-base">
                        Apply online in a few simple steps and track your application status anytime using your application number.
                    </p>
                </div>
                <div className="flex flex-wrap gap-3 shrink-0">
                    <Link
                        href="/apply?tab=track"
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white dark:bg-card border border-slate-300 dark:border-border text-slate-800 dark:text-white font-semibold text-sm rounded-lg hover:border-[#DC2626] hover:text-[#DC2626] transition-colors"
                    >
                        <Search className="w-4 h-4" />
                        Track Status
                    </Link>
                    <Link
                        href="/apply"
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold text-sm rounded-lg shadow-xs transition-colors"
                    >
                        Apply Online Now
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
            </div>

            {/* Steps Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {admissionSteps.map((item) => (
                    <div
                        key={item.step}
                        className="bg-card border border-slate-200 dark:border-border border-t-[3px] border-t-[#DC2626] rounded-xl p-6 shadow-xs"
                    >
                        <div className="flex items-start gap-4">
                            <div className="shrink-0 w-10 h-10 rounded-lg bg-[#0F172A] text-white flex items-center justify-center font-bold text-sm">
                                {item.step}
                            </div>
                            <div className="flex-1 min-w-0">
                                <h3 className="font-bold text-slate-900 dark:text-white mb-1">{item.title}</h3>
                                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{item.description}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Bottom Two Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Key Admission Checklist / Dates */}
                <div className="bg-card border border-slate-200 dark:border-border border-l-4 border-l-[#DC2626] rounded-xl p-6 shadow-xs">
                    <h3 className="font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-[#DC2626]" />
                        {dates && dates.length > 0 ? 'Important Admission Dates' : 'Required Documents Checklist'}
                    </h3>
                    {dates && dates.length > 0 ? (
                        <div className="space-y-3">
                            {dates.map((item, i) => (
                                <div key={i} className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-border/50 last:border-0 text-sm">
                                    <span className="text-slate-600 dark:text-slate-300">{item.event}</span>
                                    <span className="font-semibold text-slate-900 dark:text-white">{item.date}</span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                            {[
                                'Birth Certificate copy / Previous Class Marksheet',
                                'Transfer Certificate (TC) from previous school',
                                'Passport-size photographs of student & parents',
                                'Aadhaar Card copy of student and parent/guardian',
                            ].map((doc) => (
                                <li key={doc} className="flex items-start gap-2.5">
                                    <CheckCircle2 className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                                    <span>{doc}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* Downloads / Quick Portals */}
                <div className="bg-card border border-slate-200 dark:border-border border-l-4 border-l-[#0F172A] rounded-xl p-6 shadow-xs flex flex-col justify-between">
                    <div>
                        <h3 className="font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                            <Download className="w-5 h-5 text-[#DC2626]" />
                            {validDownloads.length > 0 ? 'Downloads & Resources' : 'Online Admission Portals'}
                        </h3>
                        {validDownloads.length > 0 ? (
                            <div className="space-y-2.5 mb-4">
                                {validDownloads.map((doc, i) => (
                                    <a
                                        key={i}
                                        href={doc.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-muted/30 hover:bg-red-50 dark:hover:bg-red-950/20 border border-slate-200/70 dark:border-border transition-colors group"
                                    >
                                        <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{doc.name}</span>
                                        <span className="text-xs font-semibold text-[#DC2626]">{doc.type} ↓</span>
                                    </a>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
                                Submit your online admission application digitally, upload required documents, or verify your application progress online.
                            </p>
                        )}
                    </div>

                    <div className="flex flex-wrap gap-3 pt-2">
                        <Link
                            href="/apply"
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-wider transition-colors"
                        >
                            Open Admission Form
                            <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                        <Link
                            href="/contact"
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-border text-slate-700 dark:text-slate-200 hover:border-[#DC2626] hover:text-[#DC2626] text-xs font-bold uppercase tracking-wider transition-colors"
                        >
                            Admission Helpdesk
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
