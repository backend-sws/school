import type { PropsWithChildren } from "react";
import { useMemo } from "react";
import { PublicHeader } from "./public-header";
import { PublicFooter } from "./public-footer";
import { Head } from "@inertiajs/react";
import { useLayoutContext } from "@/lib/layout-resolver";
import { useInstitution } from "@/hooks/use-institution";
import { brandColorOverrides } from "@/lib/utils/color";
import { PublicWebsiteProvider } from "@/providers/PublicWebsiteProvider";
import { Phone, MessageCircle } from "lucide-react";

interface PublicLayoutProps {
    /** Page title for browser tab */
    title?: string;
    /** Optional meta description */
    description?: string;
}

/**
 * PublicLayout â€” the wrapper for all public/website pages.
 *
 * Wraps children with PublicWebsiteProvider so all public pages
 * can consume website builder config (section order, etc.) from context.
 * Theme is applied globally via data-theme attribute (brand-palettes.css).
 */
export default function PublicLayout({
    children,
    title,
    description,
}: PropsWithChildren<PublicLayoutProps>) {
    const { brandColor } = useLayoutContext();
    const { contact } = useInstitution();

    const cleanPhone = (contact.phone || '').replace(/[^\d+]/g, '');
    const waDigits = cleanPhone.replace(/^\+/, '');
    const waNumber = waDigits.length === 10 ? `91${waDigits}` : waDigits;

    const brandStyle = useMemo(
        () => (brandColor ? brandColorOverrides(brandColor) : undefined),
        [brandColor],
    );

    return (
        <PublicWebsiteProvider>
            {title && (
                <Head>
                    <title>{title}</title>
                    {description && <meta name="description" content={description} />}
                </Head>
            )}
            <div
                className="h-full overflow-y-auto overflow-x-hidden bg-background text-foreground selection:bg-primary/10 selection:text-primary relative"
                style={brandStyle as React.CSSProperties | undefined}
            >
                <div className="min-h-full flex flex-col">
                    <div className="print:hidden">
                        <PublicHeader />
                    </div>
                    <main className="flex-1 relative">{children}</main>
                    <div className="print:hidden">
                        <PublicFooter />
                    </div>
                </div>

                {/* Floating Quick Contact Actions (WhatsApp + Call) */}
                {cleanPhone && (
                    <div className="fixed bottom-5 right-4 sm:right-6 z-40 flex flex-col gap-2.5 print:hidden">
                        {waNumber.length >= 10 && (
                            <a
                                href={`https://wa.me/${waNumber}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Chat on WhatsApp"
                                title="Chat on WhatsApp"
                                className="w-11 h-11 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105"
                            >
                                <MessageCircle className="w-5 h-5" />
                            </a>
                        )}
                        <a
                            href={`tel:${cleanPhone}`}
                            aria-label="Call School Office"
                            title={`Call ${contact.phone}`}
                            className="w-11 h-11 rounded-full bg-primary hover:bg-primary/90 text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105"
                        >
                            <Phone className="w-5 h-5" />
                        </a>
                    </div>
                )}
            </div>
        </PublicWebsiteProvider>
    );
}

