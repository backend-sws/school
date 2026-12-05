import { GraduationCap, Building, Info } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

type StaffType = 'teaching' | 'non-teaching';

interface StaffItem {
    name: string;
    designation: string;
    department?: string;
    qualification?: string;
    photo_url?: string | null;
}

interface StaffSectionProps {
    teachingStaff?: StaffItem[];
    nonTeachingStaff?: StaffItem[];
}

export function StaffSection({ teachingStaff, nonTeachingStaff }: StaffSectionProps) {
    const [staffType, setStaffType] = useState<StaffType>('teaching');

    const teaching = Array.isArray(teachingStaff) ? teachingStaff : [];
    const nonTeaching = Array.isArray(nonTeachingStaff) ? nonTeachingStaff : [];

    const activeList = staffType === 'teaching' ? teaching : nonTeaching;

    return (
        <div className="space-y-8">
            {/* Section Header */}
            <div>
                <span className="inline-block px-3 py-1 mb-3 text-[11px] font-bold uppercase tracking-wider text-[#DC2626] bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 rounded-md">
                    Our Team
                </span>
                <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">
                    Faculty &amp; Staff Directory
                </h2>
                <p className="text-slate-600 dark:text-slate-300 max-w-2xl text-sm sm:text-base">
                    Meet our dedicated educators and campus support team committed to student learning and care.
                </p>
            </div>

            {/* Toggle */}
            <div className="flex gap-2 p-1 bg-slate-100 dark:bg-muted/50 rounded-xl border border-slate-200 dark:border-border w-fit">
                <Button
                    variant={staffType === 'teaching' ? 'default' : 'ghost'}
                    onClick={() => setStaffType('teaching')}
                    className={`px-4 py-2 h-auto text-sm font-semibold rounded-lg transition-colors ${
                        staffType === 'teaching'
                            ? 'bg-[#DC2626] hover:bg-[#B91C1C] text-white'
                            : 'text-slate-700 dark:text-slate-300 hover:text-[#DC2626]'
                    }`}
                >
                    <GraduationCap className="w-4 h-4 inline mr-2" />
                    Teaching Faculty ({teaching.length})
                </Button>
                <Button
                    variant={staffType === 'non-teaching' ? 'default' : 'ghost'}
                    onClick={() => setStaffType('non-teaching')}
                    className={`px-4 py-2 h-auto text-sm font-semibold rounded-lg transition-colors ${
                        staffType === 'non-teaching'
                            ? 'bg-[#DC2626] hover:bg-[#B91C1C] text-white'
                            : 'text-slate-700 dark:text-slate-300 hover:text-[#DC2626]'
                    }`}
                >
                    <Building className="w-4 h-4 inline mr-2" />
                    Support Staff ({nonTeaching.length})
                </Button>
            </div>

            {/* Staff Grid / Empty State */}
            {activeList.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {activeList.map((staff, i) => (
                        <div
                            key={`${staff.name}-${i}`}
                            className="bg-card border border-slate-200 dark:border-border border-t-[3px] border-t-[#DC2626] rounded-xl p-5 shadow-xs"
                        >
                            <div className="flex items-start gap-4">
                                {staff.photo_url ? (
                                    <img
                                        src={staff.photo_url}
                                        alt={staff.name}
                                        className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-border shrink-0"
                                    />
                                ) : (
                                    <div className="w-12 h-12 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-900/40 flex items-center justify-center text-[#DC2626] font-bold text-lg shrink-0">
                                        {(staff.name || 'S').charAt(0).toUpperCase()}
                                    </div>
                                )}
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-bold text-slate-900 dark:text-white truncate">{staff.name}</h3>
                                    <p className="text-sm font-semibold text-[#DC2626]">{staff.designation}</p>
                                    {staff.department && (
                                        <p className="text-xs text-slate-500 mt-1">{staff.department}</p>
                                    )}
                                    {staff.qualification && (
                                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                                            {staff.qualification}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="bg-card border border-slate-200 dark:border-border border-l-4 border-l-[#DC2626] rounded-xl p-6 flex items-start gap-4">
                    <Info className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
                    <div className="text-sm text-slate-600 dark:text-slate-300">
                        <p className="font-semibold text-slate-900 dark:text-white mb-1">
                            {staffType === 'teaching' ? 'Teaching Faculty Directory' : 'Support Staff Directory'}
                        </p>
                        <p>
                            {staffType === 'teaching'
                                ? 'Active teaching staff records are synced automatically from the school HR directory.'
                                : 'No non-teaching support staff profiles are published right now.'}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
