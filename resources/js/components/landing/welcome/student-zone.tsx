import { Link } from '@inertiajs/react';
import { Users, FileText, GraduationCap, BookOpen, ClipboardList, ArrowRight } from 'lucide-react';
import { SectionCard } from './section-card';

const STUDENT_TILES = [
    { icon: FileText, label: 'Results', href: '/academics' },
    { icon: GraduationCap, label: 'Alumni', href: '/about-us' },
    { icon: BookOpen, label: 'Syllabus', href: '/academics#syllabus' },
    { icon: ClipboardList, label: 'Exams', href: '/academics#calendar' },
];

export function StudentZone() {
    return (
        <SectionCard
            title="Student Zone"
            subtitle="Academic resources & portal"
            icon={<Users className="h-5 w-5" />}
            accent="indigo"
        >
            <div className="p-3 sm:p-4 h-full flex flex-col justify-between gap-4">
                <Link
                    href="/login"
                    className="flex items-center justify-between w-full py-3 px-4 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white shrink-0 group transition-colors shadow-xs"
                >
                    <span className="text-xs font-bold uppercase tracking-wider">Open Student Portal</span>
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform shrink-0" />
                </Link>

                <div className="grid grid-cols-2 gap-3 flex-1 items-stretch">
                    {STUDENT_TILES.map((item) => (
                        <Link
                            key={item.label}
                            href={item.href}
                            className="flex flex-col items-center justify-center gap-2 p-3 rounded-lg border border-slate-200 dark:border-border bg-slate-50/70 dark:bg-muted/30 hover:border-[#DC2626]/50 hover:bg-red-50/30 dark:hover:bg-muted transition-all group"
                        >
                            <div className="w-10 h-10 rounded-lg bg-red-50 dark:bg-red-950/40 text-[#DC2626] flex items-center justify-center">
                                <item.icon className="h-5 w-5" />
                            </div>
                            <span className="text-xs font-semibold text-foreground group-hover:text-[#DC2626] tracking-wide text-center leading-tight">
                                {item.label}
                            </span>
                        </Link>
                    ))}
                </div>
            </div>
        </SectionCard>
    );
}
