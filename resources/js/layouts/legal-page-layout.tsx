import ReactMarkdown from 'react-markdown';
import { cn } from '@/lib/utils';
import PublicLayout from '@/layouts/public/public-layout';
import { PublicPageHero } from '@/components/landing/public-page-hero';
import { useInstitution } from '@/hooks/use-institution';

interface LegalPageLayoutProps {
    /** Page title for <Head> */
    title: string;
    /** Raw markdown string from the backend */
    content: string;
    /** Extra wrapper class */
    className?: string;
}

/**
 * Reusable layout for legal/policy pages inside the full website PublicLayout.
 */
export default function LegalPageLayout({
    title,
    content,
    className,
}: LegalPageLayoutProps) {
    const { name } = useInstitution();
    const words = title.trim().split(/\s+/);
    const lastWord = words.length > 1 ? words.pop() : undefined;
    const leadingTitle = words.join(' ');

    return (
        <PublicLayout
            title={`${title}${name ? ` | ${name}` : ''}`}
            description={`${title} for ${name || 'our institution'}.`}
        >
            <PublicPageHero
                badge="Legal & Policy"
                title={leadingTitle}
                highlight={lastWord}
                breadcrumb={title}
            />

            <section className={cn('py-10 sm:py-14 bg-slate-50/70 dark:bg-background', className)}>
                <div className="mx-auto w-full max-w-4xl px-4 sm:px-6">
                    <div className="bg-white dark:bg-card rounded-xl border border-slate-200 dark:border-border border-t-4 border-t-[#DC2626] shadow-xs p-6 sm:p-10">
                        <article className="prose prose-slate dark:prose-invert prose-headings:font-extrabold prose-headings:tracking-tight prose-h1:text-2xl sm:prose-h1:text-3xl prose-h1:mb-4 prose-h2:text-lg sm:prose-h2:text-xl prose-h2:mt-8 prose-h2:mb-3 prose-h3:text-base prose-h3:mt-5 prose-p:text-sm prose-p:leading-relaxed prose-p:text-slate-600 dark:prose-p:text-slate-300 prose-li:text-sm prose-li:text-slate-600 dark:prose-li:text-slate-300 prose-strong:text-slate-900 dark:prose-strong:text-white prose-a:text-[#DC2626] max-w-none">
                            <ReactMarkdown>{content}</ReactMarkdown>
                        </article>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
