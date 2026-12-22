import { useState, useEffect } from 'react';
import { Link } from 'lucide-react';

// Tab configuration
const ACADEMIC_TABS = [
    { id: 'admission', label: 'Admission', icon: 'ðŸ“‹' },
    { id: 'calendar', label: 'Calendar', icon: 'ðŸ“…' },
    { id: 'syllabus', label: 'Syllabus', icon: 'ðŸ“š' },
    { id: 'staff', label: 'Staff', icon: 'ðŸ‘¥' },
    { id: 'courses', label: 'Courses', icon: 'ðŸŽ“' },
    { id: 'policies', label: 'Policies', icon: 'ðŸ“œ' },
] as const;

type TabId = typeof ACADEMIC_TABS[number]['id'];

interface AcademicsTabsProps {
    activeTab: TabId;
    onTabChange: (tab: TabId) => void;
}

import { Button } from '@/components/ui/button';
import { useInstitution } from '@/hooks/use-institution';

export function AcademicsTabs({ activeTab, onTabChange }: AcademicsTabsProps) {
    const { type } = useInstitution();
    const isSchool = type === 'school' || !type;

    return (
        <div className="w-full overflow-x-auto scrollbar-thin">
            <div className="flex gap-2 p-1 bg-muted/50 rounded-xl border border-border/50 min-w-max">
                {ACADEMIC_TABS.map((tab) => (
                    <Button
                        key={tab.id}
                        variant={activeTab === tab.id ? 'default' : 'ghost'}
                        onClick={() => onTabChange(tab.id)}
                        className={`
                            flex items-center gap-2 px-4 py-2 rounded-md text-xs sm:text-sm font-semibold
                            transition-all duration-200 whitespace-nowrap h-auto
                            ${activeTab === tab.id
                                ? 'bg-primary hover:bg-primary/90 text-white'
                                : 'text-slate-600 dark:text-muted-foreground hover:text-primary hover:bg-white dark:hover:bg-muted'}
                        `}
                    >
                        <span className="text-base">{tab.icon}</span>
                        <span>{tab.id === 'courses' && isSchool ? 'Classes' : tab.label}</span>
                    </Button>
                ))}
            </div>
        </div>
    );
}

export { ACADEMIC_TABS };
export type { TabId };
