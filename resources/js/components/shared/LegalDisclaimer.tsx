import { Link } from '@inertiajs/react';
import { cn } from '@/lib/utils';

interface LegalDisclaimerProps {
    className?: string;
    hideBorder?: boolean;
}

/**
 * Standardized legal disclaimer for authentication and onboarding flows.
 */
export function LegalDisclaimer({ className, hideBorder = false }: LegalDisclaimerProps) {
    return (
        <div
            className={cn(
                !hideBorder && 'pt-3 border-t border-slate-200 dark:border-border',
                className
            )}
        >
            <p className="text-center text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                By continuing, you agree to our{' '}
                <Link
                    href="/terms"
                    className="text-[#DC2626] hover:underline font-semibold"
                >
                    Terms &amp; Conditions
                </Link>{' '}
                &amp;{' '}
                <Link
                    href="/privacy"
                    className="text-[#DC2626] hover:underline font-semibold"
                >
                    Privacy Policy
                </Link>
            </p>
        </div>
    );
}
