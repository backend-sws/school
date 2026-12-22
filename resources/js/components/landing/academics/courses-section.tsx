import { Clock, ArrowRight, BookOpen, Info } from 'lucide-react';
import { Link } from '@inertiajs/react';
import { useInstitution } from '@/hooks/use-institution';

interface CourseItem {
    degree: string;
    name: string;
    duration: string;
    streams: string[];
    eligibility: string;
}

interface CoursesSectionProps {
    courses?: CourseItem[];
}

export function CoursesSection({ courses }: CoursesSectionProps) {
    const { type } = useInstitution();
    const isSchool = type === 'school' || !type;
    const courseList = Array.isArray(courses) ? courses : [];

    return (
        <div className="space-y-8">
            {/* Section Header */}
            <div>
                <span className="inline-block px-3 py-1 mb-3 text-[11px] font-bold uppercase tracking-wider text-[#DC2626] bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 rounded-md">
                    {isSchool ? 'Academic Classes' : 'Programs Offered'}
                </span>
                <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">
                    {isSchool ? 'Classes & Academic Programs' : 'Academic Courses & Programs'}
                </h2>
                <p className="text-slate-600 dark:text-slate-300 max-w-2xl text-sm sm:text-base">
                    {isSchool
                        ? 'Browse active school classes, subjects taught, and academic streams configured for the current session.'
                        : 'Explore active courses, subject combinations, and admission criteria.'}
                </p>
            </div>

            {courseList.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {courseList.map((course, idx) => (
                        <div
                            key={`${course.degree}-${course.name}-${idx}`}
                            className="bg-card border border-slate-200 dark:border-border border-t-[3px] border-t-[#DC2626] rounded-xl p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                        >
                            <div>
                                <div className="flex items-center gap-3.5 mb-4 pb-3 border-b border-slate-100 dark:border-border">
                                    <div className="min-w-12 h-11 px-2.5 rounded-lg bg-[#0F172A] text-white flex items-center justify-center font-bold text-xs uppercase tracking-wider shrink-0">
                                        {course.degree || <BookOpen className="w-4 h-4" />}
                                    </div>
                                    <div className="min-w-0">
                                        <h3 className="font-bold text-slate-900 dark:text-white truncate">{course.name}</h3>
                                        <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                                            <Clock className="w-3.5 h-3.5 text-[#DC2626]" />
                                            <span>{course.duration}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-3 mb-5">
                                    {course.streams && course.streams.length > 0 && (
                                        <div>
                                            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                                                Subjects Included
                                            </span>
                                            <div className="flex flex-wrap gap-1.5 mt-2">
                                                {course.streams.map((stream, i) => (
                                                    <span
                                                        key={i}
                                                        className="px-2.5 py-0.5 text-xs font-medium rounded-md bg-slate-100 dark:bg-muted text-slate-700 dark:text-slate-200 border border-slate-200/60 dark:border-border"
                                                    >
                                                        {stream}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                    <div>
                                        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                                            {isSchool ? 'Wing / Criteria' : 'Eligibility'}
                                        </span>
                                        <p className="text-sm font-medium text-slate-800 dark:text-slate-200 mt-1">
                                            {course.eligibility}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <Link
                                href="/apply"
                                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#DC2626] hover:text-[#B91C1C] transition-colors"
                            >
                                Apply Now
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="bg-card border border-slate-200 dark:border-border border-l-4 border-l-[#DC2626] rounded-xl p-6 flex items-start gap-4">
                    <Info className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
                    <div className="text-sm text-slate-600 dark:text-slate-300">
                        <p className="font-semibold text-slate-900 dark:text-white mb-1">
                            Active Classes &amp; Courses
                        </p>
                        <p>
                            Class and program listings are dynamically loaded from institution academic setup. Visit the <Link href="/apply" className="text-[#DC2626] font-semibold hover:underline">Admission Portal</Link> or <Link href="/contact" className="text-[#DC2626] font-semibold hover:underline">Contact Office</Link> for seat availability.
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
