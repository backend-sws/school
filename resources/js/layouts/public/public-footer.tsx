import { useLayoutContext } from "@/lib/layout-resolver";
import { useInstitution } from "@/hooks/use-institution";
import AppLogoIcon from "@/components/app-logo-icon";
import { Building, Phone, Mail, ExternalLink, ArrowRight, MapPin } from "lucide-react";
import { Link, usePage } from "@inertiajs/react";
import { type SharedData } from "@/types";

/**
 * Public Footer — Clean Dark Slate + Crimson Red Institutional Footer.
 */
export function PublicFooter() {
    const { name, locationLine, contact, established, logoUrl } = useInstitution();
    const { props } = usePage<SharedData>();
    const branding = props.branding;
    const {
        footerSections,
        importantLinks,
        footerDescription,
        privacyPolicyUrl,
        termsOfServiceUrl,
        sitemapUrl,
    } = useLayoutContext();

    const description =
        footerDescription ||
        `${name} — committed to academic discipline, holistic child development, and lifelong learning.`;

    return (
        <footer className="relative bg-[#0F172A] text-slate-100 mt-10 border-t-[3px] border-[#DC2626]">
            <div className="mx-auto max-w-[1440px] px-3 sm:px-4 md:px-6 lg:px-8 pt-10 sm:pt-12 pb-8 relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-10 pb-10 border-b border-slate-800">
                    {/* Brand Info */}
                    <div className="md:col-span-4 space-y-4">
                        <div className="flex items-center gap-3.5">
                            {logoUrl ? (
                                <div className="p-2 rounded-lg bg-white border border-slate-200 shrink-0">
                                    <AppLogoIcon
                                        alt={`${name} Logo`}
                                        className="h-10 w-10 sm:h-11 sm:w-11 object-contain"
                                    />
                                </div>
                            ) : (
                                <div className="h-11 w-11 rounded-lg bg-[#DC2626] text-white font-extrabold text-lg flex items-center justify-center shrink-0">
                                    {(name || 'S').charAt(0).toUpperCase()}
                                </div>
                            )}
                            <div className="min-w-0">
                                <h4 className="font-bold text-base sm:text-lg text-white leading-tight tracking-tight">
                                    {name}
                                </h4>
                                <p className="text-[11px] text-amber-300 font-semibold mt-1 uppercase tracking-wider">
                                    {locationLine || 'Shaping Future Leaders'}
                                </p>
                                {established && (
                                    <span className="inline-block mt-1 px-2 py-0.5 rounded bg-slate-800 text-slate-200 text-[10px] font-semibold uppercase tracking-wider">
                                        Estd. {established}
                                    </span>
                                )}
                            </div>
                        </div>
                        <p className="text-xs sm:text-[13px] text-slate-300 font-normal leading-relaxed max-w-sm">
                            {description}
                        </p>
                    </div>

                    {/* Dynamic footer sections */}
                    <div className="md:col-span-4 grid grid-cols-2 gap-6">
                        {footerSections.slice(0, 2).map((section) => (
                            <div key={section.title}>
                                <h4 className="font-bold text-white text-xs uppercase tracking-widest mb-4 pb-2 border-b border-slate-800">
                                    {section.title}
                                </h4>
                                <ul className="space-y-2.5 text-slate-300">
                                    {section.links.map((link) => (
                                        <li key={link.title}>
                                            <a
                                                href={link.href}
                                                className="group flex items-center gap-2 text-xs sm:text-[13px] font-medium hover:text-white transition-colors"
                                            >
                                                <ArrowRight className="h-3 w-3 text-[#DC2626] shrink-0 transition-transform group-hover:translate-x-0.5" />
                                                <span>{link.title}</span>
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>

                    {/* Contact Box */}
                    <div className="md:col-span-4 bg-slate-900 border border-slate-800 p-5 sm:p-6 rounded-xl">
                        <h4 className="font-bold text-white text-xs uppercase tracking-widest mb-4 pb-2 border-b border-slate-800">
                            Contact Us
                        </h4>
                        <ul className="space-y-3.5">
                            {contact.address && (
                                <li className="flex items-start gap-3">
                                    <div className="p-2 rounded bg-[#DC2626] text-white shrink-0">
                                        <Building className="h-4 w-4" />
                                    </div>
                                    <span className="text-xs sm:text-[13px] font-medium text-slate-200 leading-relaxed pt-0.5">
                                        {contact.address}
                                    </span>
                                </li>
                            )}
                            {contact.phone && (
                                <li>
                                    <a
                                        href={`tel:${contact.phone.replace(/\s/g, '')}`}
                                        className="flex items-center gap-3 group"
                                    >
                                        <div className="p-2 rounded bg-slate-800 text-slate-200 shrink-0 group-hover:bg-[#DC2626] group-hover:text-white transition-colors">
                                            <Phone className="h-4 w-4" />
                                        </div>
                                        <span className="text-xs sm:text-[13px] font-semibold text-slate-200 group-hover:text-white transition-colors break-all">
                                            {contact.phone}
                                        </span>
                                    </a>
                                </li>
                            )}
                            {contact.email && (
                                <li>
                                    <a
                                        href={`mailto:${contact.email}`}
                                        className="flex items-center gap-3 group"
                                    >
                                        <div className="p-2 rounded bg-slate-800 text-slate-200 shrink-0 group-hover:bg-[#DC2626] group-hover:text-white transition-colors">
                                            <Mail className="h-4 w-4" />
                                        </div>
                                        <span className="text-xs sm:text-[13px] font-semibold text-slate-200 group-hover:text-white transition-colors break-all">
                                            {contact.email}
                                        </span>
                                    </a>
                                </li>
                            )}
                        </ul>
                    </div>
                </div>

                {/* Vital Portals */}
                {importantLinks.length > 0 && (
                    <div className="mb-8">
                        <div className="flex items-center gap-2 mb-3">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                                Vital Portals
                            </span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                            {importantLinks.map((link) => (
                                <a
                                    key={link.title}
                                    href={link.url}
                                    target={link.url.startsWith('/') ? undefined : '_blank'}
                                    rel={link.url.startsWith('/') ? undefined : 'noopener noreferrer'}
                                    className="inline-flex items-center justify-between px-3 py-2 text-[11px] font-semibold bg-slate-900 border border-slate-800 rounded-md text-slate-300 hover:border-[#DC2626] hover:text-white transition-colors uppercase tracking-wide group"
                                >
                                    <span className="line-clamp-1 min-w-0">{link.title}</span>
                                    {!link.url.startsWith('/') && (
                                        <ExternalLink className="h-3 w-3 opacity-60 group-hover:opacity-100 shrink-0 ml-1" />
                                    )}
                                </a>
                            ))}
                        </div>
                    </div>
                )}

                {/* Bottom Bar */}
                <div className="pt-5 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4 text-[11px] text-slate-400 font-medium tracking-wide text-center md:text-left">
                    <p>
                        © {new Date().getFullYear()} {name}. All Rights Reserved.
                        {branding?.powered_by && (
                            <>
                                <span className="mx-2 text-slate-700">|</span>
                                <span>Powered by </span>
                                <a
                                    href={branding.powered_by_url || "#"}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-white hover:underline"
                                >
                                    {branding.powered_by}
                                </a>
                            </>
                        )}
                        {branding?.designed_by && (
                            <>
                                <span className="mx-2 text-slate-700">|</span>
                                <span>Designed by </span>
                                <a
                                    href={branding.designed_by_url || "#"}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-white hover:underline"
                                >
                                    {branding.designed_by}
                                </a>
                            </>
                        )}
                    </p>
                    <div className="flex flex-wrap justify-center gap-6">
                        <Link href={privacyPolicyUrl} className="hover:text-white transition-colors">
                            Privacy Policy
                        </Link>
                        <Link href={termsOfServiceUrl} className="hover:text-white transition-colors">
                            Terms of Service
                        </Link>
                        <Link href={sitemapUrl} className="hover:text-white transition-colors">
                            Sitemap
                        </Link>
                    </div>
                </div>
            </div>

            {(contact.address || locationLine) && (
                <div className="bg-[#DC2626] text-white py-2 px-4">
                    <div className="mx-auto max-w-[1440px] flex items-center justify-center gap-2 text-xs font-semibold tracking-wide text-center">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        <span>{contact.address || locationLine}</span>
                    </div>
                </div>
            )}
        </footer>
    );
}
