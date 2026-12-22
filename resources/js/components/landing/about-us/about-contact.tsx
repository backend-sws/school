import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, Loader2 } from 'lucide-react';
import { useInstitution } from '@/hooks/use-institution';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import axios from 'axios';

export function AboutContact() {
    const { contact } = useInstitution();
    const [formData, setFormData] = useState({
        name: '',
        mobile: '',
        message: '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!formData.name.trim() || !formData.message.trim()) {
            toast.error('Please enter your name and message.');
            return;
        }

        setIsSubmitting(true);
        axios
            .post('/api/v1/public/contact', {
                name: formData.name.trim(),
                mobile: formData.mobile.trim() || undefined,
                subject: 'Quick Inquiry (About Us)',
                message: formData.message.trim(),
            })
            .then(() => {
                toast.success('Inquiry sent successfully! Our office will contact you soon.');
                setFormData({ name: '', mobile: '', message: '' });
            })
            .catch((err) => {
                toast.error(err.response?.data?.message || 'Unable to send inquiry right now. Please try again.');
            })
            .finally(() => {
                setIsSubmitting(false);
            });
    };

    return (
        <section className="py-12 md:py-16 bg-slate-50/70 dark:bg-background">
            <div className="max-w-[1440px] mx-auto px-4 md:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                    {/* Left: Contact Info */}
                    <div className="lg:col-span-6">
                        <span className="inline-block px-3 py-1 rounded-md bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-[#DC2626] text-[11px] font-bold uppercase tracking-wider mb-4">
                            Connect With Us
                        </span>
                        <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold mb-4 text-slate-900 dark:text-white tracking-tight leading-tight">
                            Have Questions? <br />
                            <span className="text-[#DC2626]">We&apos;re Here to Help.</span>
                        </h2>
                        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mb-8 max-w-lg leading-relaxed">
                            Whether you are a prospective parent, student, or visitor, our admission and office team welcomes your questions and campus visit requests.
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="p-5 rounded-xl bg-card border border-slate-200 dark:border-border border-t-[3px] border-t-[#DC2626] shadow-xs">
                                <div className="w-10 h-10 bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-900/40 rounded-lg flex items-center justify-center text-[#DC2626] mb-3">
                                    <Phone className="w-5 h-5" />
                                </div>
                                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                                    Call Us
                                </div>
                                <div className="text-sm font-bold text-slate-900 dark:text-white break-words">
                                    {contact.phone || 'Available at Campus Office'}
                                </div>
                            </div>

                            <div className="p-5 rounded-xl bg-card border border-slate-200 dark:border-border border-t-[3px] border-t-[#DC2626] shadow-xs">
                                <div className="w-10 h-10 bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-900/40 rounded-lg flex items-center justify-center text-[#DC2626] mb-3">
                                    <Mail className="w-5 h-5" />
                                </div>
                                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                                    Email Us
                                </div>
                                <div className="text-sm font-bold text-slate-900 dark:text-white break-all">
                                    {contact.email || 'Reach via Inquiry Form'}
                                </div>
                            </div>

                            <div className="p-5 rounded-xl bg-card border border-slate-200 dark:border-border border-t-[3px] border-t-[#0F172A] shadow-xs sm:col-span-2">
                                <div className="w-10 h-10 bg-slate-100 dark:bg-muted rounded-lg flex items-center justify-center text-[#0F172A] dark:text-white mb-3">
                                    <MapPin className="w-5 h-5" />
                                </div>
                                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                                    Visit Us
                                </div>
                                <div className="text-sm font-bold text-slate-900 dark:text-white">
                                    {contact.address || 'Campus address updated at school office'}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right: Quick Inquiry Form */}
                    <div className="lg:col-span-6 bg-card border border-slate-200 dark:border-border border-t-[3px] border-t-[#DC2626] rounded-xl shadow-xs p-6 sm:p-8 lg:p-10">
                        <h3 className="text-xl sm:text-2xl font-extrabold mb-2 text-slate-900 dark:text-white">
                            Quick Inquiry
                        </h3>
                        <p className="text-sm text-slate-500 mb-6">
                            Send your admission or general query and we will get back shortly.
                        </p>
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label
                                        htmlFor="about-inquiry-name"
                                        className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                                    >
                                        Full Name
                                    </label>
                                    <input
                                        id="about-inquiry-name"
                                        type="text"
                                        required
                                        value={formData.name}
                                        onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                                        className="w-full bg-slate-50 dark:bg-muted/30 border border-slate-200 dark:border-border rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#DC2626]/20 focus:border-[#DC2626] transition-all"
                                        placeholder="Parent / Student Name"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label
                                        htmlFor="about-inquiry-mobile"
                                        className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                                    >
                                        Mobile No.
                                    </label>
                                    <input
                                        id="about-inquiry-mobile"
                                        type="tel"
                                        value={formData.mobile}
                                        onChange={(e) => setFormData((prev) => ({ ...prev, mobile: e.target.value }))}
                                        className="w-full bg-slate-50 dark:bg-muted/30 border border-slate-200 dark:border-border rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#DC2626]/20 focus:border-[#DC2626] transition-all"
                                        placeholder="+91 98765 43210"
                                    />
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <label
                                    htmlFor="about-inquiry-message"
                                    className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                                >
                                    Your Message
                                </label>
                                <textarea
                                    id="about-inquiry-message"
                                    rows={4}
                                    required
                                    value={formData.message}
                                    onChange={(e) => setFormData((prev) => ({ ...prev, message: e.target.value }))}
                                    className="w-full bg-slate-50 dark:bg-muted/30 border border-slate-200 dark:border-border rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#DC2626]/20 focus:border-[#DC2626] transition-all resize-none"
                                    placeholder="How can we help you?"
                                />
                            </div>
                            <Button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full h-11 bg-[#DC2626] hover:bg-[#B91C1C] text-white rounded-lg font-bold text-sm gap-2 transition-colors"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        Sending...
                                    </>
                                ) : (
                                    <>
                                        Send Message
                                        <Send className="w-4 h-4" />
                                    </>
                                )}
                            </Button>
                        </form>
                    </div>
                </div>
            </div>
        </section>
    );
}
