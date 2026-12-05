import { usePage, Link } from '@inertiajs/react';
import {
    CreditCard,
    GraduationCap,
    ShieldCheck,
    ArrowRight,
    Search,
    Phone,
    Mail,
    MapPin,
    CheckCircle2,
    LogIn,
    LayoutDashboard,
} from 'lucide-react';
import PublicLayout from '@/layouts/public/public-layout';
import { PublicPageHero } from '@/components/landing/public-page-hero';
import { useInstitution } from '@/hooks/use-institution';
import { type SharedData } from '@/types';

const STUDENT_ROLES = ['student', 'candidate'];

export default function PublicFeePayment() {
    const { auth } = usePage<SharedData>().props;
    const { name, contact } = useInstitution();
    const isLoggedIn = Boolean(auth?.user);
    const portalHref =
        auth?.role && STUDENT_ROLES.includes(auth.role)
            ? '/student-portal/dashboard'
            : '/dashboard';

    const steps = [
        {
            num: '01',
            title: 'Sign In to Portal',
            desc: 'Use your registered Parent or Student credentials to view pending monthly, transport, or hostel dues.',
        },
        {
            num: '02',
            title: 'Verify Fee Breakdown',
            desc: 'Review itemized fee heads, applicable discounts, and due months before proceeding to checkout.',
        },
        {
            num: '03',
            title: 'Pay & Download Receipt',
            desc: 'Complete payment securely via UPI, Debit/Credit Card, or NetBanking and download your instant receipt.',
        },
    ];

    return (
        <PublicLayout
            title={`Pay Fees Online | ${name}`}
            description={`Pay school, hostel, transport, and admission fees online at ${name}.`}
        >
            <PublicPageHero
                badge="Secure Fee Portal"
                title="Online"
                highlight="Fee Payment"
                description={`Pay school tuition, transport, hostel, or admission application fees securely for ${name || 'our campus'}.`}
                breadcrumb="Pay Fees Online"
            />

            <section className="py-12 md:py-16 bg-slate-50/70 dark:bg-background">
                <div className="mx-auto max-w-[1440px] px-4 md:px-8 space-y-10">
                    {/* Logged-in quick banner */}
                    {isLoggedIn && (
                        <div className="bg-[#0F172A] text-white rounded-xl border-l-4 border-l-[#FACC15] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
                            <div>
                                <span className="inline-block px-2.5 py-0.5 rounded bg-[#FACC15] text-[#0F172A] text-[10px] font-extrabold uppercase tracking-wider mb-1.5">
                                    Signed In as {auth.user.name}
                                </span>
                                <h2 className="text-lg font-bold">
                                    Open your Portal to view due fees &amp; receipts
                                </h2>
                            </div>
                            <Link
                                href={portalHref}
                                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-bold transition-colors shrink-0"
                            >
                                <LayoutDashboard className="w-4 h-4" />
                                Go to Dashboard
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                    )}

                    {/* Main Options Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Card 1: Existing Student / Parent Fee Payment */}
                        <div className="bg-card border border-slate-200 dark:border-border border-t-[3px] border-t-[#DC2626] rounded-xl p-6 sm:p-8 shadow-xs flex flex-col justify-between">
                            <div>
                                <div className="w-12 h-12 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-900/40 text-[#DC2626] flex items-center justify-center mb-5">
                                    <CreditCard className="w-6 h-6" />
                                </div>
                                <span className="inline-block px-2.5 py-0.5 rounded bg-red-50 dark:bg-red-950/40 text-[#DC2626] text-[10px] font-bold uppercase tracking-wider mb-2">
                                    Existing Students &amp; Parents
                                </span>
                                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mb-3">
                                    School &amp; Hostel Fee Payment
                                </h2>
                                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
                                    Log in to your Parent or Student ERP account to check overdue balances, pay monthly or annual fees online, and download official fee receipts.
                                </p>
                                <ul className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 mb-6">
                                    <li className="flex items-center gap-2">
                                        <CheckCircle2 className="w-4 h-4 text-[#DC2626] shrink-0" />
                                        <span>UPI, Debit/Credit Cards &amp; NetBanking</span>
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircle2 className="w-4 h-4 text-[#DC2626] shrink-0" />
                                        <span>Instant digital receipt &amp; ledger history</span>
                                    </li>
                                </ul>
                            </div>

                            <Link
                                href={isLoggedIn ? portalHref : '/login'}
                                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-bold transition-colors"
                            >
                                <LogIn className="w-4 h-4" />
                                {isLoggedIn ? 'Open Fee Dashboard' : 'Login to Pay School Fees'}
                            </Link>
                        </div>

                        {/* Card 2: New Admission Application Fee */}
                        <div className="bg-card border border-slate-200 dark:border-border border-t-[3px] border-t-[#0F172A] rounded-xl p-6 sm:p-8 shadow-xs flex flex-col justify-between">
                            <div>
                                <div className="w-12 h-12 rounded-lg bg-slate-100 dark:bg-muted text-[#0F172A] dark:text-white flex items-center justify-center mb-5">
                                    <GraduationCap className="w-6 h-6" />
                                </div>
                                <span className="inline-block px-2.5 py-0.5 rounded bg-slate-100 dark:bg-muted text-slate-700 dark:text-slate-200 text-[10px] font-bold uppercase tracking-wider mb-2">
                                    New Admission Applicants
                                </span>
                                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mb-3">
                                    Admission Processing Fee
                                </h2>
                                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
                                    Already submitted an admission application? Track your form using your Application ID or Mobile Number &amp; OTP to complete pending application fee payment.
                                </p>
                                <ul className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 mb-6">
                                    <li className="flex items-center gap-2">
                                        <CheckCircle2 className="w-4 h-4 text-[#DC2626] shrink-0" />
                                        <span>No login needed — verify with Mobile &amp; OTP</span>
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircle2 className="w-4 h-4 text-[#DC2626] shrink-0" />
                                        <span>Download Acknowledgement Slip &amp; Admit Card</span>
                                    </li>
                                </ul>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-2.5">
                                <Link
                                    href="/apply?tab=track"
                                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-bold transition-colors"
                                >
                                    <Search className="w-4 h-4" />
                                    Track &amp; Pay
                                </Link>
                                <Link
                                    href="/apply"
                                    className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-lg border border-slate-300 dark:border-border hover:border-[#DC2626] hover:text-[#DC2626] text-sm font-bold transition-colors"
                                >
                                    New Form
                                </Link>
                            </div>
                        </div>

                        {/* Card 3: Fee Helpdesk & Offline Counter */}
                        <div className="bg-card border border-slate-200 dark:border-border border-t-[3px] border-t-[#DC2626] rounded-xl p-6 sm:p-8 shadow-xs flex flex-col justify-between">
                            <div>
                                <div className="w-12 h-12 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-900/40 text-[#DC2626] flex items-center justify-center mb-5">
                                    <ShieldCheck className="w-6 h-6" />
                                </div>
                                <span className="inline-block px-2.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300 text-[10px] font-bold uppercase tracking-wider mb-2">
                                    Accounts &amp; Helpdesk
                                </span>
                                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mb-3">
                                    Need Payment Assistance?
                                </h2>
                                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
                                    For fee structure queries, duplicate receipt requests, or offline cash/cheque payment at the school accounts counter, reach out to our office.
                                </p>
                                <div className="space-y-3 text-sm mb-6">
                                    {contact.phone && (
                                        <a
                                            href={`tel:${contact.phone.replace(/\s/g, '')}`}
                                            className="flex items-center gap-2.5 font-semibold text-slate-800 dark:text-slate-200 hover:text-[#DC2626]"
                                        >
                                            <Phone className="w-4 h-4 text-[#DC2626] shrink-0" />
                                            <span>{contact.phone}</span>
                                        </a>
                                    )}
                                    {contact.email && (
                                        <a
                                            href={`mailto:${contact.email}`}
                                            className="flex items-center gap-2.5 font-semibold text-slate-800 dark:text-slate-200 hover:text-[#DC2626] break-all"
                                        >
                                            <Mail className="w-4 h-4 text-[#DC2626] shrink-0" />
                                            <span>{contact.email}</span>
                                        </a>
                                    )}
                                    {contact.address && (
                                        <div className="flex items-start gap-2.5 text-slate-600 dark:text-slate-300">
                                            <MapPin className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                                            <span>{contact.address}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <Link
                                href="/contact"
                                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-slate-300 dark:border-border hover:border-[#DC2626] hover:text-[#DC2626] text-slate-800 dark:text-white text-sm font-bold transition-colors"
                            >
                                Contact Accounts Office
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                    </div>

                    {/* 3-Step Payment Flow */}
                    <div className="bg-card border border-slate-200 dark:border-border rounded-xl p-6 sm:p-8 shadow-xs">
                        <div className="mb-6">
                            <span className="text-[11px] font-bold text-[#DC2626] uppercase tracking-wider block mb-1">
                                Quick Guide
                            </span>
                            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                                How Online Fee Payment Works
                            </h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {steps.map((step) => (
                                <div key={step.num} className="flex items-start gap-4">
                                    <div className="w-10 h-10 rounded-lg bg-[#0F172A] text-[#FACC15] font-extrabold text-sm flex items-center justify-center shrink-0">
                                        {step.num}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-slate-900 dark:text-white mb-1">
                                            {step.title}
                                        </h4>
                                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                                            {step.desc}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
