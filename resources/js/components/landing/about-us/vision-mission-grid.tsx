import { Eye, Target, Award, CheckCircle2 } from 'lucide-react';
import { useInstitution } from '@/hooks/use-institution';

interface VisionMissionGridProps {
    vision?: string;
    mission?: string;
}

export function VisionMissionGrid({ vision, mission }: VisionMissionGridProps) {
    const { type } = useInstitution();
    const isSchool = type === 'school' || !type;

    const goals = isSchool
        ? [
              'Build strong academic concepts and competitive readiness from the foundational years.',
              'Inculcate discipline, moral values, and responsible citizenship.',
              'Encourage holistic growth across academics, sports, and co-curricular activities.',
              'Provide a safe, supportive campus for day scholars and residential learners.',
          ]
        : [
              'Promote student welfare and holistic intellectual development.',
              'Inculcate discipline and devotion for responsible citizenship.',
              'Deliver quality education grounded in strong conceptual mastery.',
              'Prepare students for competitive and career challenges ahead.',
          ];

    const defaultVision = isSchool
        ? 'To nurture confident, disciplined, and curious young learners by combining strong foundational academics, character building, and competitive exam guidance in a caring school environment.'
        : 'To be an institution of excellence where learners achieve their full academic, creative, and social potential as empowered and responsible citizens.';

    const defaultMission = isSchool
        ? 'To impart value-driven quality education with personal attention, structured mentoring, and modern teaching practices that help every child excel in school and beyond.'
        : 'To impart knowledge and practical skills with dedication, teamwork, and integrity so students achieve excellence in every sphere of life.';

    return (
        <section className="py-12 md:py-16 bg-slate-50/70 dark:bg-background relative overflow-hidden">
            <div className="max-w-[1440px] mx-auto px-4 md:px-8">
                <div className="max-w-2xl mb-8 md:mb-10">
                    <span className="inline-block px-3 py-1 mb-3 text-[11px] font-bold uppercase tracking-wider text-[#DC2626] bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 rounded-md">
                        Guiding Philosophy
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                        Vision, Mission &amp; Core Goals
                    </h2>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Vision Card */}
                    <div className="group p-6 sm:p-8 bg-card border border-slate-200 dark:border-border border-t-[3px] border-t-[#DC2626] rounded-xl shadow-xs hover:shadow-md transition-all">
                        <div className="w-11 h-11 bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-900/40 rounded-lg flex items-center justify-center text-[#DC2626] mb-5">
                            <Eye className="w-5 h-5" />
                        </div>
                        <h3 className="text-xl font-bold mb-3 text-slate-900 dark:text-white">Our Vision</h3>
                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                            {vision || defaultVision}
                        </p>
                    </div>

                    {/* Mission Card */}
                    <div className="group p-6 sm:p-8 bg-card border border-slate-200 dark:border-border border-t-[3px] border-t-[#DC2626] rounded-xl shadow-xs hover:shadow-md transition-all">
                        <div className="w-11 h-11 bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-900/40 rounded-lg flex items-center justify-center text-[#DC2626] mb-5">
                            <Target className="w-5 h-5" />
                        </div>
                        <h3 className="text-xl font-bold mb-3 text-slate-900 dark:text-white">Our Mission</h3>
                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                            {mission || defaultMission}
                        </p>
                    </div>

                    {/* Goals Card */}
                    <div className="group p-6 sm:p-8 bg-card border border-slate-200 dark:border-border border-t-[3px] border-t-[#DC2626] rounded-xl shadow-xs hover:shadow-md transition-all">
                        <div className="w-11 h-11 bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-900/40 rounded-lg flex items-center justify-center text-[#DC2626] mb-5">
                            <Award className="w-5 h-5" />
                        </div>
                        <h3 className="text-xl font-bold mb-3 text-slate-900 dark:text-white">Core Goals</h3>
                        <ul className="space-y-3">
                            {goals.map((goal, i) => (
                                <li key={i} className="flex gap-2.5 text-sm text-slate-600 dark:text-slate-300 leading-snug">
                                    <CheckCircle2 className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                                    <span>{goal}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </section>
    );
}
