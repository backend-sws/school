import { BookOpen, Download, CheckCircle2, Info } from 'lucide-react';
import { useInstitution } from '@/hooks/use-institution';

type SubjectItem = string | { name: string; code?: string; url?: string };

interface SyllabusDepartment {
    name: string;
    code?: string;
    subjects: SubjectItem[];
    download_url?: string;
}

interface SyllabusSectionProps {
    departments?: SyllabusDepartment[];
}

export function SyllabusSection({ departments }: SyllabusSectionProps) {
    const { type, affiliation } = useInstitution();
    const isSchool = type === 'school' || !type;
    const syllabusDepartments = Array.isArray(departments) ? departments : [];

    return (
        <div className="space-y-8">
            {/* Section Header */}
            <div>
                <span className="inline-block px-3 py-1 mb-3 text-[11px] font-bold uppercase tracking-wider text-[#DC2626] bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 rounded-md">
                    Syllabus &amp; Curriculum
                </span>
                <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">
                    {isSchool ? 'Class-wise Curricula & Subjects' : 'Course Curricula'}
                </h2>
                <p className="text-slate-600 dark:text-slate-300 max-w-2xl text-sm sm:text-base">
                    {isSchool
                        ? 'Explore the class-wise curriculum and subjects taught across primary, middle, secondary, and competitive preparation batches.'
                        : `Explore the subject curriculum across academic programs${affiliation ? ` as prescribed by ${affiliation}` : ''}.`}
                </p>
            </div>

            {syllabusDepartments.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {syllabusDepartments.map((dept) => (
                        <div
                            key={dept.name}
                            className="bg-card border border-slate-200 dark:border-border border-t-[3px] border-t-[#DC2626] rounded-xl p-6 shadow-xs flex flex-col justify-between"
                        >
                            <div>
                                <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100 dark:border-border">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-10 h-10 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-900/40 flex items-center justify-center shrink-0">
                                            <BookOpen className="w-5 h-5 text-[#DC2626]" />
                                        </div>
                                        <h3 className="font-bold text-slate-900 dark:text-white truncate">{dept.name}</h3>
                                    </div>
                                    {dept.code && (
                                        <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-slate-100 dark:bg-muted text-slate-700 dark:text-slate-300 shrink-0">
                                            {dept.code}
                                        </span>
                                    )}
                                </div>

                                <ul className="space-y-2.5 mb-4">
                                    {(dept.subjects || []).map((subject, i) => {
                                        const label = typeof subject === 'string' ? subject : subject.name;
                                        const hasFile = typeof subject !== 'string' && subject.url && subject.url !== '#';

                                        return (
                                            <li
                                                key={i}
                                                className="text-sm text-slate-600 dark:text-slate-300 flex items-center justify-between gap-2"
                                            >
                                                <span className="flex items-center gap-2 min-w-0">
                                                    <CheckCircle2 className="w-3.5 h-3.5 text-[#DC2626] shrink-0" />
                                                    <span className="truncate">{label}</span>
                                                </span>
                                                {hasFile && typeof subject !== 'string' && (
                                                    <a
                                                        href={subject.url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-[#DC2626] hover:text-[#B91C1C] shrink-0"
                                                        aria-label={`Download ${label} syllabus`}
                                                    >
                                                        <Download className="w-3.5 h-3.5" />
                                                    </a>
                                                )}
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>

                            {dept.download_url && dept.download_url !== '#' && (
                                <a
                                    href={dept.download_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#DC2626] hover:underline pt-2 border-t border-slate-100 dark:border-border"
                                >
                                    <Download className="w-4 h-4" />
                                    Download Syllabus PDF
                                </a>
                            )}
                        </div>
                    ))}
                </div>
            ) : (
                <div className="bg-card border border-slate-200 dark:border-border border-l-4 border-l-[#DC2626] rounded-xl p-6 flex items-start gap-4">
                    <Info className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
                    <div className="text-sm text-slate-600 dark:text-slate-300">
                        <p className="font-semibold text-slate-900 dark:text-white mb-1">
                            Curriculum &amp; Subjects
                        </p>
                        <p>
                            Class-wise subjects and syllabus structure sync automatically from active classes and subjects. Please contact the Academic Office for detailed class-wise booklists.
                        </p>
                    </div>
                </div>
            )}

            {/* Note */}
            <div className="bg-slate-50 dark:bg-muted/30 border border-slate-200 dark:border-border rounded-xl p-4 text-sm text-slate-600 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-white">Note:</strong> Curriculum is reviewed periodically in line with academic guidelines. Contact the Academic Coordinator or log in to the ERP Portal for detailed chapter plans.
            </div>
        </div>
    );
}
