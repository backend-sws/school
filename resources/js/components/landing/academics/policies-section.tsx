import { Shield, AlertTriangle, FileText, Phone } from 'lucide-react';
import { useInstitution } from '@/hooks/use-institution';

interface AttendancePolicyItem {
    threshold: string;
    label: string;
    variant: 'primary' | 'warning' | 'destructive';
}

interface PoliciesSectionProps {
    rules?: string[] | null;
    antiRagging?: string[] | null;
    helpline?: string | null;
    attendance?: AttendancePolicyItem[] | null;
}

export function PoliciesSection({ rules, antiRagging, helpline, attendance }: PoliciesSectionProps) {
    const { type, contact } = useInstitution();
    const isSchool = type === 'school' || !type;

    const conductRules =
        rules && rules.length > 0
            ? rules
            : isSchool
              ? [
                    'Neat and prescribed school uniform is mandatory on all working days',
                    'Students must carry their school ID card and diary daily',
                    'Regular punctuality and minimum 75% attendance are required',
                    'Mobile phones and unauthorized electronic gadgets are prohibited on campus',
                    'Respect towards teachers, peers, and school property is expected at all times',
                ]
              : [
                    'Proper institutional dress code is mandatory',
                    'Minimum 75% attendance required for examinations',
                    'Identity card must be worn at all times',
                    'Mobile phones prohibited inside classrooms',
                ];

    const safetyPoints =
        antiRagging && antiRagging.length > 0
            ? antiRagging
            : [
                  'Zero tolerance towards bullying, harassment, or ragging',
                  'Safe, supervised campus and transport monitoring',
                  'Immediate disciplinary action and parent notification on violations',
              ];

    const supportHelpline = helpline || contact.phone || 'Contact School Office';

    const attendancePolicies: AttendancePolicyItem[] =
        attendance && attendance.length > 0
            ? attendance
            : [
                  { threshold: '75%+', label: 'Minimum attendance required for annual promotion', variant: 'primary' },
                  { threshold: '65-74%', label: 'Considered only with verified medical documentation', variant: 'warning' },
                  { threshold: '<65%', label: 'Mandatory parent review & special clearance needed', variant: 'destructive' },
              ];

    return (
        <div className="space-y-8">
            {/* Section Header */}
            <div>
                <span className="inline-block px-3 py-1 mb-3 text-[11px] font-bold uppercase tracking-wider text-[#DC2626] bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 rounded-md">
                    Rules &amp; Policies
                </span>
                <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">
                    {isSchool ? 'School Discipline & Safety Code' : 'Code of Conduct'}
                </h2>
                <p className="text-slate-600 dark:text-slate-300 max-w-2xl text-sm sm:text-base">
                    Guidelines designed to maintain a safe, respectful, and focused academic campus for every student.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Student Safety & Zero-Tolerance Policy */}
                <div className="bg-card border border-slate-200 dark:border-border rounded-xl p-6 border-l-4 border-l-[#DC2626] shadow-xs">
                    <div className="flex items-start gap-4">
                        <div className="w-11 h-11 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-900/40 flex items-center justify-center shrink-0">
                            <Shield className="w-5 h-5 text-[#DC2626]" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <h3 className="font-bold text-slate-900 dark:text-white mb-2">
                                {isSchool ? 'Student Safety & Zero-Tolerance Policy' : 'Anti-Ragging & Safety Policy'}
                            </h3>
                            <p className="text-sm text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
                                Bullying, ragging, or misconduct of any form is strictly prohibited across campus and school transport. Student safety is our highest priority.
                            </p>
                            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                                {safetyPoints.map((point, i) => (
                                    <li key={i} className="flex items-start gap-2">
                                        <AlertTriangle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                                        <span>{point}</span>
                                    </li>
                                ))}
                            </ul>
                            <div className="mt-5 p-3.5 bg-slate-50 dark:bg-muted/40 border border-slate-200 dark:border-border rounded-lg">
                                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                                    {isSchool ? 'Campus Safety Helpline' : 'Anti-Ragging Helpline'}
                                </p>
                                <span className="text-sm text-[#DC2626] font-bold inline-flex items-center gap-1.5">
                                    <Phone className="w-4 h-4" />
                                    {supportHelpline}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Disciplinary Rules */}
                <div className="bg-card border border-slate-200 dark:border-border rounded-xl p-6 border-l-4 border-l-[#0F172A] shadow-xs">
                    <div className="flex items-start gap-4">
                        <div className="w-11 h-11 rounded-lg bg-slate-100 dark:bg-muted flex items-center justify-center shrink-0">
                            <FileText className="w-5 h-5 text-[#0F172A] dark:text-white" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <h3 className="font-bold text-slate-900 dark:text-white mb-2">Disciplinary Rules</h3>
                            <p className="text-sm text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
                                Students are expected to uphold high standards of punctuality, courtesy, and campus decorum.
                            </p>
                            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                                {conductRules.map((rule, i) => (
                                    <li key={i} className="flex items-start gap-2.5">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626] mt-2 shrink-0" />
                                        <span>{rule}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>

            {/* Attendance Policy */}
            <div className="bg-slate-50 dark:bg-muted/30 border border-slate-200 dark:border-border rounded-xl p-6">
                <h3 className="font-bold text-slate-900 dark:text-white mb-4">Attendance Policy</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {attendancePolicies.map((policy, i) => (
                        <div key={i} className="p-4 bg-card rounded-xl border border-slate-200 dark:border-border shadow-xs">
                            <div
                                className={`text-2xl font-extrabold mb-1 ${
                                    policy.variant === 'primary'
                                        ? 'text-[#0F172A] dark:text-white'
                                        : policy.variant === 'warning'
                                          ? 'text-amber-600'
                                          : 'text-[#DC2626]'
                                }`}
                            >
                                {policy.threshold}
                            </div>
                            <p className="text-sm text-slate-600 dark:text-slate-300">{policy.label}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
