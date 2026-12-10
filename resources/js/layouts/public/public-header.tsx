import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Link, usePage, router } from "@inertiajs/react";
import { useLayoutContext } from "@/lib/layout-resolver";
import { useInstitution } from "@/hooks/use-institution";
import AppLogoIcon from "@/components/app-logo-icon";
import { ThemeSettings } from "@/components/theme-settings";
import { login, dashboard, logout } from "@/routes";
import { type SharedData } from "@/types";
import { MobileNav } from "@/components/landing/welcome/MobileNav";
import { IconLink } from "@/components/ui/icon-link";
import {
    ChevronDown,
    Menu,
    X,
    ExternalLink,
    UserCog,
    Users,
    GraduationCap,
    Phone,
    Mail,
    LayoutDashboard,
    LogOut,
    Loader2,
    Search,
} from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import axios from "axios";

const STUDENT_ROLES = ["student", "candidate"];

/**
 * Public Header — shared across all public/website pages.
 *
 * Renders:
 * 1. Top utility bar (contact + utility links)
 * 2. Important links bar (desktop only)
 * 3. Main header (logo + login CTA)
 * 4. Navigation bar (institution-type-aware menu items)
 *
 * Navigation items come from `useLayoutContext().navItems` which
 * resolves per institution type (school/college/coaching/university).
 */
export function PublicHeader() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const { auth } = usePage<SharedData>().props;
    const { name, locationLine, contact, established, logoUrl } = useInstitution();
    const { institutionType, navItems, ctaLabel, isAdmissionOpen, topBarTag, utilityLinks, importantLinks } = useLayoutContext();
    const isLoggedIn = Boolean(auth?.user);

    const [feedbackOpen, setFeedbackOpen] = useState(false);
    const [feedbackForm, setFeedbackForm] = useState({
        name: "",
        mobile: "",
        email: "",
        subject: "",
        message: "",
    });
    const [feedbackErrors, setFeedbackErrors] = useState<Record<string, string>>({});
    const [feedbackSubmitting, setFeedbackSubmitting] = useState(false);

    const [grievanceOpen, setGrievanceOpen] = useState(false);
    const [grievanceForm, setGrievanceForm] = useState({
        name: "",
        mobile: "",
        email: "",
        category: "",
        subject: "",
        description: "",
    });
    const [grievanceErrors, setGrievanceErrors] = useState<Record<string, string>>({});
    const [grievanceSubmitting, setGrievanceSubmitting] = useState(false);

    const handleFeedbackSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setFeedbackErrors({});
        setFeedbackSubmitting(true);
        try {
            await axios.post("/api/v1/public/feedback", {
                ...feedbackForm,
                rating: 5,
            });
            toast.success("Feedback submitted successfully! Thank you.");
            setFeedbackForm({ name: "", mobile: "", email: "", subject: "", message: "" });
            setFeedbackOpen(false);
        } catch (error: any) {
            if (error.response?.status === 422) {
                const validationErrors = error.response.data.errors || {};
                const formattedErrors: Record<string, string> = {};
                Object.keys(validationErrors).forEach((key) => {
                    formattedErrors[key] = validationErrors[key][0];
                });
                setFeedbackErrors(formattedErrors);
                // Also show first error in toast
                const firstErrorKey = Object.keys(formattedErrors)[0];
                if (firstErrorKey) {
                    toast.error(formattedErrors[firstErrorKey]);
                }
            } else {
                const msg = error.response?.data?.message || "Failed to submit feedback.";
                toast.error(msg);
            }
        } finally {
            setFeedbackSubmitting(false);
        }
    };

    const handleGrievanceSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setGrievanceErrors({});
        setGrievanceSubmitting(true);
        try {
            await axios.post("/api/v1/public/grievances", grievanceForm);
            toast.success("Grievance ticket created successfully! We will address it promptly.");
            setGrievanceForm({ name: "", mobile: "", email: "", category: "", subject: "", description: "" });
            setGrievanceOpen(false);
        } catch (error: any) {
            if (error.response?.status === 422) {
                const validationErrors = error.response.data.errors || {};
                const formattedErrors: Record<string, string> = {};
                Object.keys(validationErrors).forEach((key) => {
                    formattedErrors[key] = validationErrors[key][0];
                });
                setGrievanceErrors(formattedErrors);
                // Also show first error in toast
                const firstErrorKey = Object.keys(formattedErrors)[0];
                if (firstErrorKey) {
                    toast.error(formattedErrors[firstErrorKey]);
                }
            } else {
                const msg = error.response?.data?.message || "Failed to submit grievance.";
                toast.error(msg);
            }
        } finally {
            setGrievanceSubmitting(false);
        }
    };

    const dashboardHref =
        auth?.role && STUDENT_ROLES.includes(auth.role)
            ? "/student-portal/dashboard"
            : dashboard();
    const contactLinks = [
        {
            icon: Phone,
            value: contact.phone || "",
            href: `tel:${(contact.phone || "").replace(/\s/g, "")}`,
            label: "Phone",
        },
        {
            icon: Mail,
            value: contact.email || "",
            href: `mailto:${contact.email || ""}`,
            label: "Email",
        },
    ];

    const schoolWords = name ? name.trim().split(/\s+/) : [];
    const lastWord = schoolWords.length > 1 ? schoolWords.pop() : '';
    const leadingName = schoolWords.join(' ');

    return (
        <>
            {/* Top Bar — Clean Dark Slate Strip */}
            <div className="relative z-20 bg-[#0F172A] text-slate-200 text-xs py-1.5 border-b border-slate-800">
                <div className="mx-auto max-w-[1440px] px-3 sm:px-4 md:px-8 flex flex-wrap items-center justify-between gap-2 sm:gap-4">
                    <div className="flex items-center gap-3 font-medium min-w-0">
                        {topBarTag && (
                            <span className="text-amber-300 font-semibold tracking-wide shrink-0">
                                {topBarTag}
                            </span>
                        )}
                        {established && (
                            <span className="text-slate-300 hidden sm:inline shrink-0">
                                Estd. {established}
                            </span>
                        )}
                        <div className="hidden md:flex items-center gap-4 min-w-0 text-slate-300">
                            {contactLinks.filter((l) => l.value).map((link) => (
                                <IconLink key={link.label} href={link.href} icon={link.icon} className="text-slate-300 hover:text-white">
                                    {link.value}
                                </IconLink>
                            ))}
                        </div>
                    </div>
                    <div className="flex items-center gap-3 font-medium shrink-0 text-slate-200">
                        <Link href="/fee-payment" className="text-amber-300 hover:text-amber-200 font-semibold text-[11px] transition-colors whitespace-nowrap">
                            Pay Fees Online
                        </Link>
                        {utilityLinks.map((link) => {
                            const isFeedback = link.label === "Feedback";
                            const isGrievance = link.label === "Grievance";
                            return (
                                <IconLink
                                    key={link.label}
                                    href={isFeedback || isGrievance ? "#" : link.href}
                                    icon={link.icon}
                                    className="text-slate-300 hover:text-white"
                                    onClick={
                                        isFeedback
                                            ? (e) => {
                                                  e.preventDefault();
                                                  setFeedbackOpen(true);
                                              }
                                            : isGrievance
                                            ? (e) => {
                                                  e.preventDefault();
                                                  setGrievanceOpen(true);
                                              }
                                            : undefined
                                    }
                                >
                                    <span className="hidden sm:inline">{link.label}</span>
                                </IconLink>
                            );
                        })}
                        <ThemeSettings />
                    </div>
                </div>
            </div>

            {/* Clean Single-Row Main Header (matches sleek white school navbar) */}
            <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-border bg-white/95 dark:bg-card/95 backdrop-blur-md shadow-xs">
                <div className="mx-auto max-w-[1440px] px-3 sm:px-4 md:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4 min-w-0">
                    {/* Brand Logo & Name */}
                    <Link
                        href="/"
                        className="flex items-center gap-2.5 sm:gap-3 group min-w-0 flex-1 xl:flex-none xl:shrink-0"
                    >
                        {logoUrl ? (
                            <div className="p-1 rounded-lg border border-slate-200 dark:border-border bg-white shrink-0">
                                <AppLogoIcon
                                    alt={`${name} Logo`}
                                    className="h-9 w-9 sm:h-11 sm:w-11 object-contain"
                                />
                            </div>
                        ) : (
                            <div className="h-9 w-9 sm:h-11 sm:w-11 rounded-lg bg-[#DC2626] text-white font-extrabold text-sm sm:text-base flex items-center justify-center shrink-0">
                                {(name || 'S').charAt(0).toUpperCase()}
                            </div>
                        )}
                        <div className="flex flex-col min-w-0">
                            <h1 className="text-sm sm:text-lg md:text-xl font-bold text-[#0F172A] dark:text-white leading-tight tracking-tight truncate">
                                {leadingName}{' '}
                                {lastWord && <span className="text-[#DC2626]">{lastWord}</span>}
                            </h1>
                            <span className="text-[9px] sm:text-[10px] text-slate-500 dark:text-muted-foreground font-semibold mt-0.5 uppercase tracking-widest truncate">
                                {locationLine || 'Shaping Future Leaders'}
                            </span>
                        </div>
                    </Link>

                    {/* Desktop Single-Row Navigation */}
                    <nav className="hidden xl:flex items-center gap-1">
                        {navItems.map((item) => (
                            <div key={item.title} className="relative group">
                                {item.children && item.children.length > 0 ? (
                                    <>
                                        <Button
                                            variant="ghost"
                                            className="flex items-center gap-1 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-[#DC2626] hover:bg-slate-50 dark:hover:bg-muted rounded-md h-auto whitespace-nowrap"
                                        >
                                            {item.title}
                                            <ChevronDown className="h-3.5 w-3.5 opacity-60" />
                                        </Button>
                                        <div className="absolute top-full left-0 pt-1.5 w-52 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-50">
                                            <div className="bg-card rounded-lg border border-slate-200 dark:border-border shadow-lg p-1.5 flex flex-col gap-0.5">
                                                {item.children.map((child) => (
                                                    <Link
                                                        key={child.title}
                                                        href={child.href}
                                                        className="block px-3 py-2 text-xs font-medium text-slate-700 dark:text-foreground hover:text-[#DC2626] hover:bg-red-50/60 dark:hover:bg-muted rounded transition-colors"
                                                    >
                                                        {child.title}
                                                    </Link>
                                                ))}
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <Link
                                        href={item.href || "#"}
                                        className="flex items-center px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-[#DC2626] rounded-md transition-colors whitespace-nowrap"
                                    >
                                        {item.title}
                                    </Link>
                                )}
                            </div>
                        ))}
                    </nav>

                    {/* Desktop Actions & Account */}
                    <div className="hidden xl:flex items-center gap-2 shrink-0">
                        <Button
                            asChild
                            variant="outline"
                            className="border-slate-300 dark:border-border text-slate-700 dark:text-slate-200 hover:border-[#DC2626] hover:text-[#DC2626] font-semibold px-3 py-2 text-xs rounded-md h-auto flex items-center gap-1.5"
                        >
                            <Link href="/apply?tab=track">
                                <Search className="w-3.5 h-3.5" />
                                <span>Track Status</span>
                            </Link>
                        </Button>
                        {isAdmissionOpen && (
                            <Button
                                asChild
                                className="bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold px-4 py-2 text-xs rounded-md h-auto uppercase tracking-wider shadow-xs"
                            >
                                <Link href="/apply">
                                    {ctaLabel || 'Apply Now'}
                                </Link>
                            </Button>
                        )}
                        <div className="relative group">
                            {isLoggedIn ? (
                                <>
                                    <Button
                                        type="button"
                                        aria-haspopup="true"
                                        aria-expanded="false"
                                        variant="outline"
                                        className="inline-flex items-center gap-1.5 rounded-md border-slate-300 px-3 py-2 text-xs font-semibold h-auto"
                                    >
                                        <span className="max-w-[100px] truncate">{auth.user.name}</span>
                                        <ChevronDown className="h-3.5 w-3.5 opacity-70 transition-transform duration-200 group-hover:rotate-180" />
                                    </Button>
                                    <div className="absolute top-full right-0 pt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 scale-95 group-hover:scale-100 origin-top-right">
                                        <div className="bg-card rounded-lg border border-border shadow-xl min-w-[220px] overflow-hidden">
                                            <div className="px-3 py-2 border-b border-border bg-muted/40">
                                                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                                    Account
                                                </p>
                                            </div>
                                            <div className="p-1.5">
                                                <Link
                                                    href={dashboardHref}
                                                    className="flex items-center gap-3 px-3 py-2.5 rounded-md text-left hover:bg-muted transition-colors"
                                                >
                                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-red-50 text-[#DC2626]">
                                                        <LayoutDashboard className="h-4 w-4" />
                                                    </span>
                                                    <div className="min-w-0">
                                                        <span className="block text-sm font-semibold text-foreground">
                                                            Dashboard
                                                        </span>
                                                        <span className="block text-xs text-muted-foreground">
                                                            Go to your dashboard
                                                        </span>
                                                    </div>
                                                </Link>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    onClick={() => router.post(logout.url())}
                                                    className="flex w-full items-center justify-start gap-3 px-3 py-2.5 rounded-md text-left hover:bg-red-50 dark:hover:bg-muted transition-colors text-foreground h-auto"
                                                >
                                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-red-100 text-[#DC2626]">
                                                        <LogOut className="h-4 w-4" />
                                                    </span>
                                                    <div className="min-w-0 text-left">
                                                        <span className="block text-sm font-semibold text-foreground">
                                                            Logout
                                                        </span>
                                                        <span className="block text-xs text-muted-foreground">
                                                            Sign out of your account
                                                        </span>
                                                    </div>
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <Button
                                    asChild
                                    variant="ghost"
                                    className="px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-[#DC2626] h-auto"
                                >
                                    <Link href={login()}>
                                        Sign In
                                    </Link>
                                </Button>
                            )}
                        </div>
                    </div>

                    {/* Mobile Menu Toggle */}
                    <div className="flex items-center gap-2 sm:gap-3 xl:hidden shrink-0">
                        <ThemeSettings />
                        <Button
                            type="button"
                            variant="ghost"
                            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                            aria-expanded={mobileMenuOpen}
                            className="p-2 rounded-md border border-slate-200 dark:border-border text-slate-700 dark:text-slate-200 hover:bg-slate-100 touch-manipulation h-auto"
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        >
                            {mobileMenuOpen ? (
                                <X className="h-5 w-5" />
                            ) : (
                                <Menu className="h-5 w-5" />
                            )}
                        </Button>
                    </div>
                </div>
            </header>

            <MobileNav isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

            {/* Feedback Modal */}
            <Dialog open={feedbackOpen} onOpenChange={setFeedbackOpen}>
                <DialogContent className="sm:max-w-[550px] p-6 gap-5 rounded-xl border border-slate-200 dark:border-border border-t-[3px] border-t-[#DC2626]">
                    <DialogHeader className="space-y-1.5 text-left">
                        <span className="inline-block w-fit px-2.5 py-0.5 rounded bg-red-50 dark:bg-red-950/40 text-[#DC2626] text-[10px] font-bold uppercase tracking-wider">
                            Feedback
                        </span>
                        <DialogTitle className="text-xl font-extrabold text-slate-900 dark:text-white">Share your Feedback</DialogTitle>
                        <DialogDescription className="text-sm text-slate-500">
                            We value your suggestions and feedback to improve our campus services.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleFeedbackSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <Label htmlFor="fb-name" className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                    Full Name <span className="text-[#DC2626]">*</span>
                                </Label>
                                <Input
                                    id="fb-name"
                                    placeholder="Parent / Student Name"
                                    value={feedbackForm.name}
                                    onChange={(e) => setFeedbackForm({ ...feedbackForm, name: e.target.value })}
                                    required
                                    className="h-10 rounded-lg bg-slate-50 dark:bg-background border-slate-200 focus-visible:ring-[#DC2626]/20 focus-visible:border-[#DC2626]"
                                />
                                {feedbackErrors.name && (
                                    <p className="text-xs text-destructive mt-1">{feedbackErrors.name}</p>
                                )}
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="fb-mobile" className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                    Mobile Number <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    id="fb-mobile"
                                    placeholder="9876543210"
                                    value={feedbackForm.mobile}
                                    onChange={(e) => setFeedbackForm({ ...feedbackForm, mobile: e.target.value })}
                                    required
                                    className="h-10 rounded-lg bg-background"
                                />
                                {feedbackErrors.mobile && (
                                    <p className="text-xs text-destructive mt-1">{feedbackErrors.mobile}</p>
                                )}
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="fb-email" className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                Email Address <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                id="fb-email"
                                type="email"
                                placeholder="john@example.com"
                                value={feedbackForm.email}
                                onChange={(e) => setFeedbackForm({ ...feedbackForm, email: e.target.value })}
                                required
                                className="h-10 rounded-lg bg-background w-full"
                            />
                            {feedbackErrors.email && (
                                <p className="text-xs text-destructive mt-1">{feedbackErrors.email}</p>
                            )}
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="fb-subject" className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                Subject <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                id="fb-subject"
                                placeholder="Brief summary of your submission"
                                value={feedbackForm.subject}
                                onChange={(e) => setFeedbackForm({ ...feedbackForm, subject: e.target.value })}
                                required
                                className="h-10 rounded-lg bg-background w-full"
                            />
                            {feedbackErrors.subject && (
                                <p className="text-xs text-destructive mt-1">{feedbackErrors.subject}</p>
                            )}
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="fb-message" className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                Message <span className="text-destructive">*</span>
                            </Label>
                            <Textarea
                                id="fb-message"
                                placeholder="Provide detailed information here..."
                                value={feedbackForm.message}
                                onChange={(e) => setFeedbackForm({ ...feedbackForm, message: e.target.value })}
                                required
                                className="min-h-[100px] rounded-lg bg-background w-full"
                            />
                            {feedbackErrors.message && (
                                <p className="text-xs text-destructive mt-1">{feedbackErrors.message}</p>
                            )}
                        </div>

                        <DialogFooter className="pt-2 sm:space-x-2 flex justify-end">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setFeedbackOpen(false)}
                                className="h-10 px-5 rounded-lg text-sm font-semibold border-slate-300 dark:border-border hover:bg-slate-100 dark:hover:bg-muted"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={feedbackSubmitting}
                                className="h-10 px-6 rounded-lg text-sm font-bold bg-[#DC2626] text-white hover:bg-[#B91C1C] flex items-center justify-center gap-2 transition-colors"
                            >
                                {feedbackSubmitting ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    "Submit Now"
                                )}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Grievance Modal */}
            <Dialog open={grievanceOpen} onOpenChange={setGrievanceOpen}>
                <DialogContent className="sm:max-w-[550px] p-6 gap-5 rounded-xl border border-slate-200 dark:border-border border-t-[3px] border-t-[#DC2626]">
                    <DialogHeader className="space-y-1.5 text-left">
                        <span className="inline-block w-fit px-2.5 py-0.5 rounded bg-red-50 dark:bg-red-950/40 text-[#DC2626] text-[10px] font-bold uppercase tracking-wider">
                            Grievance Cell
                        </span>
                        <DialogTitle className="text-xl font-extrabold text-slate-900 dark:text-white">Submit a Grievance</DialogTitle>
                        <DialogDescription className="text-sm text-slate-500">
                            Submit your concern and our administration team will address it promptly.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleGrievanceSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <Label htmlFor="gr-name" className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                    Full Name <span className="text-[#DC2626]">*</span>
                                </Label>
                                <Input
                                    id="gr-name"
                                    placeholder="Parent / Student Name"
                                    value={grievanceForm.name}
                                    onChange={(e) => setGrievanceForm({ ...grievanceForm, name: e.target.value })}
                                    required
                                    className="h-10 rounded-lg bg-slate-50 dark:bg-background border-slate-200 focus-visible:ring-[#DC2626]/20 focus-visible:border-[#DC2626]"
                                />
                                {grievanceErrors.name && (
                                    <p className="text-xs text-destructive mt-1">{grievanceErrors.name}</p>
                                )}
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="gr-mobile" className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                    Mobile Number
                                </Label>
                                <Input
                                    id="gr-mobile"
                                    placeholder="9876543210"
                                    value={grievanceForm.mobile}
                                    onChange={(e) => setGrievanceForm({ ...grievanceForm, mobile: e.target.value })}
                                    className="h-10 rounded-lg bg-background"
                                />
                                {grievanceErrors.mobile && (
                                    <p className="text-xs text-destructive mt-1">{grievanceErrors.mobile}</p>
                                )}
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="gr-email" className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                Email Address
                            </Label>
                            <Input
                                id="gr-email"
                                type="email"
                                placeholder="john@example.com"
                                value={grievanceForm.email}
                                onChange={(e) => setGrievanceForm({ ...grievanceForm, email: e.target.value })}
                                className="h-10 rounded-lg bg-background w-full"
                            />
                            {grievanceErrors.email && (
                                <p className="text-xs text-destructive mt-1">{grievanceErrors.email}</p>
                            )}
                        </div>

                        <div className="space-y-1.5 flex flex-col">
                            <Label htmlFor="gr-category" className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                                Category
                            </Label>
                            <Select
                                value={grievanceForm.category}
                                onValueChange={(val) => setGrievanceForm({ ...grievanceForm, category: val })}
                            >
                                <SelectTrigger className="h-10 rounded-lg bg-background w-full text-left">
                                    <SelectValue placeholder="Select Category" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Academic">Academic</SelectItem>
                                    <SelectItem value="Admissions">Admissions</SelectItem>
                                    <SelectItem value="Fee & Payments">Fee & Payments</SelectItem>
                                    <SelectItem value="Facilities & Infrastructure">Facilities & Infrastructure</SelectItem>
                                    <SelectItem value="Hostel & Mess">Hostel & Mess</SelectItem>
                                    <SelectItem value="Transport">Transport</SelectItem>
                                    <SelectItem value="Other">Other</SelectItem>
                                </SelectContent>
                            </Select>
                            {grievanceErrors.category && (
                                <p className="text-xs text-destructive mt-1">{grievanceErrors.category}</p>
                            )}
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="gr-subject" className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                Subject <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                id="gr-subject"
                                placeholder="Brief summary of your submission"
                                value={grievanceForm.subject}
                                onChange={(e) => setGrievanceForm({ ...grievanceForm, subject: e.target.value })}
                                required
                                className="h-10 rounded-lg bg-background w-full"
                            />
                            {grievanceErrors.subject && (
                                <p className="text-xs text-destructive mt-1">{grievanceErrors.subject}</p>
                            )}
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="gr-description" className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                Description <span className="text-destructive">*</span>
                            </Label>
                            <Textarea
                                id="gr-description"
                                placeholder="Provide detailed information here..."
                                value={grievanceForm.description}
                                onChange={(e) => setGrievanceForm({ ...grievanceForm, description: e.target.value })}
                                required
                                className="min-h-[100px] rounded-lg bg-background w-full"
                            />
                            {grievanceErrors.description && (
                                <p className="text-xs text-destructive mt-1">{grievanceErrors.description}</p>
                            )}
                        </div>

                        <DialogFooter className="pt-2 sm:space-x-2 flex justify-end">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setGrievanceOpen(false)}
                                className="h-10 px-5 rounded-lg text-sm font-semibold border-slate-300 dark:border-border hover:bg-slate-100 dark:hover:bg-muted"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={grievanceSubmitting}
                                className="h-10 px-6 rounded-lg text-sm font-bold bg-[#DC2626] text-white hover:bg-[#B91C1C] flex items-center justify-center gap-2 transition-colors"
                            >
                                {grievanceSubmitting ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    "Submit Now"
                                )}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}
