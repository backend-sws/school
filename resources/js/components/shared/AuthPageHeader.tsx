import { type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface AuthPageHeaderProps {
    title: string;
    description?: ReactNode;
    className?: string;
}

/**
 * Standardized header for auth and onboarding pages.
 */
export function AuthPageHeader({ title, description, className }: AuthPageHeaderProps) {
    return (
        <div className={cn('space-y-1.5 border-l-4 border-[#DC2626] pl-4', className)}>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
                {title}
            </h1>
            {description && (
                <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-300 leading-relaxed">
                    {description}
                </p>
            )}
        </div>
    );
}
