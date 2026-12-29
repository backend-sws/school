import React, { useState, useEffect, useRef } from "react";
import { Head, Link } from "@inertiajs/react";
import axios from "axios";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import PublicLayout from "@/layouts/public/public-layout";
import { useInstitution } from "@/hooks/use-institution";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FileUpload } from "@/components/ui/file-upload";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EntranceExamAdmitCard, triggerAdmitCardPrint } from "@/components/admission/EntranceExamAdmitCard";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  GraduationCap,
  User,
  Users,
  MapPin,
  FileText,
  UploadCloud,
  CheckCircle2,
  Clock,
  XCircle,
  Search,
  Copy,
  Printer,
  ArrowRight,
  RefreshCw,
  Phone,
  Mail,
  Calendar,
  ShieldCheck,
  Building,
  Sparkles,
  Loader2,
  AlertCircle,
  IndianRupee,
  CreditCard,
  Lock,
  KeyRound,
  Coins,
  FileBadge,
  Download,
  AlertTriangle,
  ExternalLink,
} from "lucide-react";

interface OptionStream {
  id: number;
  name: string;
  code?: string;
  main_stream_id?: number;
}

interface OptionSession {
  id: number;
  name: string;
  is_current?: boolean;
  start_year?: number;
  end_year?: number;
}

interface FeeSettings {
  fee_enabled: boolean;
  fee_amount: number;
  gateway_enabled: boolean;
  razorpay_key: string | null;
}

interface AdmissionOptions {
  institution: {
    id: number;
    name: string;
    code?: string;
    city?: string;
    state?: string;
    address?: string;
    phone?: string;
    email?: string;
    logo_url?: string | null;
    header_url?: string | null;
  };
  header_url?: string | null;
  session: OptionSession | null;
  sessions?: OptionSession[];
  fee_settings?: FeeSettings;
  admission_open?: boolean;
  streams: OptionStream[];
  categories: string[];
  genders: string[];
  blood_groups: string[];
  religions: string[];
}

interface SubmissionSuccessData {
  application_no?: string;
  application_id?: string;
  applicant_name: string;
  father_name?: string;
  mother_name?: string;
  dob?: string;
  gender?: string;
  category?: string;
  stream_name: string;
  session_name: string;
  mobile: string;
  email?: string;
  application_fee?: number;
  payment_status?: string;
  gateway_enabled?: boolean;
  razorpay_order?: any;
  submitted_at: string;
  process_status?: string;
  header_url?: string | null;
}

interface TrackTimelineStep {
  title: string;
  description: string;
  date?: string;
  status: "completed" | "current" | "upcoming" | "failed" | "warning";
}

interface AdmitCardData {
  institution_name: string;
  institution_code?: string;
  institution_address?: string;
  institution_logo?: string;
  header_url?: string | null;
  footer_url?: string | null;
  signature_url?: string | null;
  application_no: string;
  roll_no: string;
  applicant_name: string;
  father_name: string;
  mother_name?: string;
  dob: string;
  gender: string;
  category?: string;
  class_name: string;
  session_name: string;
  photo_url?: string;
  exam_title: string;
  exam_center: string;
  exam_datetime: string;
  exam_reporting_time: string;
  exam_instructions?: string;
}

const R2_BASE_URL = "https://pub-c69ddc385fea45b58138acee59287fd4.r2.dev";

function formatDisplayDate(val?: string | null): string {
  if (!val) return "—";
  try {
    const clean = val.includes("T") ? val : val.replace(" ", "T");
    const d = new Date(clean);
    if (!isNaN(d.getTime())) {
      const day = String(d.getDate()).padStart(2, "0");
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const year = d.getFullYear();
      return `${day}/${month}/${year}`;
    }
  } catch (e) {}
  return val;
}

function resolveAssetUrl(src?: string | null): string {
  if (!src) return "";
  const s = String(src).trim();
  if (
    s.startsWith("http://") ||
    s.startsWith("https://") ||
    s.startsWith("data:") ||
    s.startsWith("blob:")
  ) {
    return s;
  }
  return `${R2_BASE_URL}/${s.replace(/^\/+/, "")}`;
}

export default function ApplyPage() {
  const institution = useInstitution();
  const [activeTab, setActiveTab] = useState<"apply" | "track">(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("tab") === "track" || window.location.hash === "#track") {
        return "track";
      }
    }
    return "apply";
  });

  // Listen to popstate or direct URL changes
  useEffect(() => {
    const handleUrlTab = () => {
      const params = new URLSearchParams(window.location.search);
      if (params.get("tab") === "track" || window.location.hash === "#track") {
        setActiveTab("track");
      } else if (params.get("tab") === "apply") {
        setActiveTab("apply");
      }
    };
    window.addEventListener("popstate", handleUrlTab);
    return () => window.removeEventListener("popstate", handleUrlTab);
  }, []);

  // Options from API
  const [options, setOptions] = useState<AdmissionOptions | null>(null);
  const [loadingOptions, setLoadingOptions] = useState(true);

  // Form State
  const [form, setForm] = useState({
    // Academic
    stream_id: "",
    session_id: "",

    // Identity
    applicant_name: "",
    dob: "",
    gender: "Male",
    category: "General",
    caste: "",
    religion: "Hindu",
    nationality: "Indian",
    blood_group: "",
    aadhaar_no: "",

    // Contact
    mobile: "",
    email: "",

    // Parents / Guardian
    father_name: "",
    father_mobile: "",
    father_occupation: "",
    father_qualification: "",
    mother_name: "",
    mother_occupation: "",

    // Previous Academic
    previous_school_name: "",
    previous_board: "",
    previous_marks: "",
    has_tc: false,

    // Address
    address_line1: "",
    address_line2: "",
    city: "",
    state: "",
    pincode: "",
    permanent_same_as_correspondence: true,
    perm_address_line1: "",
    perm_address_line2: "",
    perm_city: "",
    perm_state: "",
    perm_pincode: "",

    // Services
    transport_required: false,
    hostel_required: false,

    // Uploaded Documents (Cloudflare R2 Paths)
    photo: "",
    document_marksheet: "",
    document_tc: "",
    document_aadhaar: "",

    // Declaration
    declaration_accepted: false,
  });

  // Files
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [marksheetFile, setMarksheetFile] = useState<File | null>(null);
  const [tcFile, setTcFile] = useState<File | null>(null);
  const [aadhaarFile, setAadhaarFile] = useState<File | null>(null);

  // UI States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submissionSuccess, setSubmissionSuccess] = useState<SubmissionSuccessData | null>(null);
  const [slipHeaderFailed, setSlipHeaderFailed] = useState(false);

  // Resolved header banner URL for the Acknowledgement Slip
  const rawSlipHeader =
    submissionSuccess?.header_url ||
    options?.institution?.header_url ||
    (options as any)?.header_url;
  const resolvedSlipHeaderUrl = !slipHeaderFailed && rawSlipHeader ? resolveAssetUrl(rawSlipHeader) : null;

  // Tracking Flow State
  const [trackStep, setTrackStep] = useState<"input" | "otp" | "dashboard">("input");
  const [trackQuery, setTrackQuery] = useState("");
  const [trackOtp, setTrackOtp] = useState("");
  const [maskedMobile, setMaskedMobile] = useState("");
  const [resolvedAppNo, setResolvedAppNo] = useState("");
  const [demoOtp, setDemoOtp] = useState<string | null>(null);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [otpTimer, setOtpTimer] = useState(600);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Track Result & Modal
  const [trackResult, setTrackResult] = useState<any>(null);
  const [showAdmitCardModal, setShowAdmitCardModal] = useState(false);

  // Countdown timer for OTP
  useEffect(() => {
    let interval: any = null;
    if (trackStep === "otp" && otpTimer > 0) {
      interval = setInterval(() => setOtpTimer((t) => t - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [trackStep, otpTimer]);

  useEffect(() => {
    let interval: any = null;
    if (resendCooldown > 0) {
      interval = setInterval(() => setResendCooldown((t) => t - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [resendCooldown]);

  // Load admission options
  useEffect(() => {
    let isMounted = true;
    axios
      .get("/api/v1/public/admission/options")
      .then((res) => {
        if (!isMounted) return;
        const data = res.data?.data as AdmissionOptions;
        setOptions(data);
        const defaultSessionId = data?.session?.id || data?.sessions?.[0]?.id;
        if (defaultSessionId) {
          setForm((prev) => ({ ...prev, session_id: String(defaultSessionId) }));
        }
      })
      .catch((err) => {
        console.error("Failed to load admission options:", err);
      })
      .finally(() => {
        if (isMounted) setLoadingOptions(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Handle Form Change
  const handleChange = (field: string, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  // Submit Form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrors({});

    // Client-side quick validations
    const errors: Record<string, string> = {};
    if (!form.applicant_name.trim()) errors.applicant_name = "Student full name is required.";
    if (!form.dob) errors.dob = "Date of birth is required.";
    if (!form.gender) errors.gender = "Gender is required.";
    if (!form.mobile.trim()) errors.mobile = "Mobile number is required.";
    if (!form.father_name.trim()) errors.father_name = "Father / Guardian name is required.";
    if (!form.mother_name.trim()) errors.mother_name = "Mother's name is required.";
    if (!form.email.trim()) {
      errors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errors.email = "Please enter a valid email address.";
    }
    if (!form.stream_id) errors.stream_id = "Please select the class or course applying for.";
    if (!form.session_id) errors.session_id = "Please select an academic session.";
    if (!form.address_line1.trim()) errors.address_line1 = "Address line 1 is required.";
    if (!form.city.trim()) errors.city = "City is required.";
    if (!form.state.trim()) errors.state = "State is required.";
    if (!form.pincode.trim()) errors.pincode = "Pincode is required.";
    if (form.aadhaar_no && form.aadhaar_no.replace(/\D/g, "").length !== 12) {
      errors.aadhaar_no = "Aadhaar number must be exactly 12 digits.";
    }
    if (!form.declaration_accepted) errors.declaration_accepted = "Please accept the declaration to submit.";

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      const firstKey = Object.keys(errors)[0];
      toast.error(errors[firstKey]);
      const el = document.getElementById(`field-${firstKey}`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, val]) => {
        if (val !== null && val !== undefined) {
          if (typeof val === "boolean") {
            formData.append(key, val ? "1" : "0");
          } else {
            formData.append(key, String(val));
          }
        }
      });

      if (form.photo) formData.set("photo", form.photo);
      else if (photoFile) formData.set("photo", photoFile);

      if (form.document_marksheet) formData.set("document_marksheet", form.document_marksheet);
      else if (marksheetFile) formData.set("document_marksheet", marksheetFile);

      if (form.document_tc) formData.set("document_tc", form.document_tc);
      else if (tcFile) formData.set("document_tc", tcFile);

      if (form.document_aadhaar) formData.set("document_aadhaar", form.document_aadhaar);
      else if (aadhaarFile) formData.set("document_aadhaar", aadhaarFile);

      const res = await axios.post("/api/v1/public/admission/apply", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const successData = res.data?.data as SubmissionSuccessData;
      successData.application_id = successData.application_no || successData.application_id || "";
      successData.father_name = successData.father_name || form.father_name;
      successData.mother_name = successData.mother_name || form.mother_name;
      successData.dob = successData.dob || form.dob;
      successData.gender = successData.gender || form.gender;
      successData.category = successData.category || form.category;
      successData.email = successData.email || form.email;
      setSubmissionSuccess(successData);
      toast.success("Application submitted successfully!");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: any) {
      if (err.response?.status === 422) {
        const valErrors = err.response.data?.errors || {};
        const formatted: Record<string, string> = {};
        Object.keys(valErrors).forEach((k) => {
          formatted[k] = valErrors[k][0];
        });
        setFormErrors(formatted);
        const first = Object.keys(formatted)[0];
        toast.error(formatted[first] || "Please check the highlighted fields.");
      } else {
        const msg = err.response?.data?.message || "Failed to submit application. Please try again.";
        toast.error(msg);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Launch Razorpay Checkout
  const handleRazorpayPay = (data: SubmissionSuccessData) => {
    const key = options?.fee_settings?.razorpay_key;
    if (!key) {
      toast.error("Razorpay gateway is not enabled by the institution.");
      return;
    }

    const appNo = data.application_no || data.application_id || "";
    const amount = Number(data.application_fee || options?.fee_settings?.fee_amount || 0);

    const launch = () => {
      const razorpayOptions = {
        key: key,
        amount: data.razorpay_order?.amount || Math.round(amount * 100),
        currency: "INR",
        name: institution?.name || "School Admission",
        description: `Admission Application Fee - ${appNo}`,
        order_id: data.razorpay_order?.order_id,
        prefill: {
          name: data.applicant_name,
          contact: data.mobile,
        },
        theme: {
          color: "#2563eb",
        },
        handler: async (response: any) => {
          try {
            await axios.post("/api/v1/public/admission/verify-payment", {
              application_no: appNo,
              razorpay_order_id: response.razorpay_order_id || data.razorpay_order?.order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            toast.success("Payment verified successfully! Application fee received.");
            setSubmissionSuccess((prev) => (prev ? { ...prev, payment_status: "paid" } : null));
          } catch (err: any) {
            toast.error(err.response?.data?.message || "Payment verification failed. Please check with school counter.");
          }
        },
        modal: {
          ondismiss: () => {
            toast.info("Payment window closed. You can pay later at the school admission counter.");
          },
        },
      };

      const rzp = new (window as any).Razorpay(razorpayOptions);
      rzp.open();
    };

    if (typeof (window as any).Razorpay === "undefined") {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.onload = launch;
      script.onerror = () => toast.error("Could not load Razorpay checkout SDK.");
      document.body.appendChild(script);
    } else {
      launch();
    }
  };

  // Send OTP
  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!trackQuery.trim()) {
      toast.error("Please enter your Application Reference ID or registered Mobile number.");
      return;
    }

    setIsSendingOtp(true);
    try {
      const res = await axios.post("/api/v1/public/admission/track/send-otp", {
        query: trackQuery.trim(),
      });

      const data = res.data?.data;
      setMaskedMobile(data?.mobile_masked || "");
      setResolvedAppNo(data?.application_no || trackQuery.trim());
      setDemoOtp(data?.demo_otp || null);
      setTrackStep("otp");
      setOtpTimer(600);
      setResendCooldown(60);
      toast.success(res.data?.message || "OTP sent successfully to registered mobile.");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "No application found matching these details.");
    } finally {
      setIsSendingOtp(false);
    }
  };

  // Verify OTP
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackOtp.trim() || trackOtp.trim().length < 6) {
      toast.error("Please enter the 6-digit verification OTP.");
      return;
    }

    setIsVerifyingOtp(true);
    try {
      const res = await axios.post("/api/v1/public/admission/track/verify-otp", {
        application_no: resolvedAppNo,
        otp: trackOtp.trim(),
      });

      setTrackResult(res.data?.data);
      setTrackStep("dashboard");
      toast.success("Identity verified! Application details loaded.");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Invalid or expired OTP. Please try again.");
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleResetTrack = () => {
    setTrackStep("input");
    setTrackQuery("");
    setTrackOtp("");
    setMaskedMobile("");
    setResolvedAppNo("");
    setDemoOtp(null);
    setTrackResult(null);
  };

  const copyAppId = () => {
    const id = submissionSuccess?.application_no || submissionSuccess?.application_id;
    if (id) {
      navigator.clipboard.writeText(id);
      toast.success("Application Reference ID copied to clipboard!");
    }
  };

  // Isolated iframe-based printing function for Application Acknowledgement Slip
  const triggerPrintSlip = () => {
    const elem = document.getElementById("admission-acknowledgement-slip");
    if (!elem) {
      window.print();
      return;
    }

    const existingFrame = document.getElementById("admission-slip-print-frame");
    if (existingFrame) existingFrame.remove();

    const iframe = document.createElement("iframe");
    iframe.id = "admission-slip-print-frame";
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    iframe.style.zIndex = "-9999";
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) {
      window.print();
      return;
    }

    // Collect stylesheets
    const styles = Array.from(document.querySelectorAll("link[rel='stylesheet'], style"))
      .map((s) => s.outerHTML)
      .join("\n");

    doc.open();
    doc.write(`
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>Admission_Acknowledgement_${submissionSuccess?.application_id || "Slip"}</title>
          ${styles}
          <style>
            @page {
              size: A4 portrait;
              margin: 8mm 10mm;
            }
            *, *::before, *::after {
              box-sizing: border-box;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            html, body {
              margin: 0 !important;
              padding: 0 !important;
              background: #ffffff !important;
              color: #0f172a !important;
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif !important;
            }
            #print-slip-root {
              width: 100% !important;
              max-width: 100% !important;
              margin: 0 auto !important;
              padding: 0 !important;
              background: #ffffff !important;
            }
            .print\\:hidden, button {
              display: none !important;
            }
          </style>
        </head>
        <body>
          <div id="print-slip-root">
            ${elem.outerHTML}
          </div>
        </body>
      </html>
    `);
    doc.close();

    const doPrint = () => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch (e) {
        console.error("Print slip frame error:", e);
        window.print();
      }
    };

    const images = iframe.contentWindow?.document.querySelectorAll("img") || [];
    let loadedCount = 0;
    const totalImages = images.length;

    if (totalImages === 0) {
      setTimeout(doPrint, 250);
    } else {
      let fired = false;
      const onImgDone = () => {
        loadedCount++;
        if (loadedCount >= totalImages && !fired) {
          fired = true;
          setTimeout(doPrint, 150);
        }
      };
      images.forEach((img: any) => {
        if (img.complete) {
          onImgDone();
        } else {
          img.onload = onImgDone;
          img.onerror = onImgDone;
        }
      });
      // Safety timeout if an image stalls
      setTimeout(() => {
        if (!fired) {
          fired = true;
          doPrint();
        }
      }, 750);
    }
  };

  return (
    <PublicLayout
      title={`Online Admission Form | ${institution?.name || "School ERP"}`}
      description="Apply online for school/college admission. Fast, paperless application submission."
    >
      <style>{`
        @media print {
          /* Hide all headers, navigation, tabs, hero banner, buttons and footers from printing */
          header, nav, footer, .public-header, .site-header, .site-footer, .print\\:hidden {
            display: none !important;
          }
          body {
            background: #ffffff !important;
            color: #000000 !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          #admission-acknowledgement-slip {
            border: 2px solid #0f172a !important;
            box-shadow: none !important;
            margin: 0 !important;
            width: 100% !important;
            padding: 16px !important;
            background: #ffffff !important;
          }
        }
      `}</style>

      {/* Hero Header Banner matching Landing Page */}
      <section className="relative py-10 sm:py-14 bg-[#0F172A] border-b-[3px] border-primary overflow-hidden print:hidden">
        <img
          src="https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=2070&auto=format&fit=crop"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0F172A]/95 via-[#0F172A]/85 to-[#0F172A]/75" />

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-[#FACC15] text-[#0F172A] text-[10px] sm:text-xs font-extrabold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Admissions Open {options?.session?.name ? `• Session ${options.session.name}` : ""}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Online Admission <span className="text-primary">Portal</span>
          </h1>
          <p className="text-slate-200 text-xs sm:text-sm max-w-2xl mx-auto">
            Welcome to <span className="font-semibold text-white">{institution?.name || "our institution"}</span>.
            Submit a new admission application or track an existing application with Mobile &amp; OTP.
          </p>

          {/* Navigation Tabs (Apply vs Track) */}
          <div className="flex justify-center pt-2">
            <div className="inline-flex rounded-lg p-1 bg-white/10 border border-white/15 backdrop-blur-sm">
              <button
                type="button"
                onClick={() => {
                  setActiveTab("apply");
                  if (typeof window !== "undefined") {
                    window.history.replaceState(null, "", "/apply");
                  }
                }}
                className={`px-5 py-2 rounded-md text-xs sm:text-sm font-bold transition-all ${
                  activeTab === "apply"
                    ? "bg-primary text-white shadow-sm"
                    : "text-slate-200 hover:text-white"
                }`}
              >
                New Application
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("track");
                  if (typeof window !== "undefined") {
                    window.history.replaceState(null, "", "/apply?tab=track");
                  }
                }}
                className={`px-5 py-2 rounded-md text-xs sm:text-sm font-bold transition-all ${
                  activeTab === "track"
                    ? "bg-primary text-white shadow-sm"
                    : "text-slate-200 hover:text-white"
                }`}
              >
                Track Application Status
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="bg-slate-50/70 dark:bg-background py-8 sm:py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto space-y-8">

          {/* ═══════════════════════════════════════════════════════════════
              TAB 1: APPLY (NEW APPLICATION)
             ═══════════════════════════════════════════════════════════════ */}
          {activeTab === "apply" && (
            <>
              {submissionSuccess ? (
                <div className="space-y-6">
                  {/* Action Toolbar on Screen (Hidden during print) */}
                  <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-card border border-border shadow-sm print:hidden">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-bold text-sm text-foreground">Application Registered Successfully!</h3>
                        <p className="text-xs text-muted-foreground">Print or download your official admission acknowledgement slip below.</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        onClick={copyAppId}
                        variant="outline"
                        className="h-10 px-3.5 rounded-xl text-xs font-semibold gap-1.5"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        Copy Reference ID
                      </Button>
                      <Button
                        type="button"
                        onClick={triggerPrintSlip}
                        className="h-10 px-4 rounded-xl bg-primary hover:bg-primary/90 text-white font-semibold gap-2 shadow-sm"
                      >
                        <Printer className="w-4 h-4" />
                        Print Acknowledgement Slip
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => {
                          setSubmissionSuccess(null);
                          setForm((prev) => ({
                            ...prev,
                            applicant_name: "",
                            dob: "",
                            mobile: "",
                            email: "",
                            father_name: "",
                            father_mobile: "",
                            previous_school_name: "",
                            previous_marks: "",
                          }));
                        }}
                        className="h-10 px-3.5 rounded-xl text-xs font-semibold gap-1.5 text-muted-foreground hover:text-foreground"
                      >
                        Submit Another
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>

                  {/* Online Payment Card if applicable (Hidden during print) */}
                  {submissionSuccess.application_fee && submissionSuccess.application_fee > 0 && submissionSuccess.payment_status !== "paid" && submissionSuccess.gateway_enabled && submissionSuccess.razorpay_order && (
                    <div className="p-4 rounded-xl bg-primary/10 border border-primary/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
                      <div>
                        <p className="font-bold text-sm text-foreground">Application Processing Fee: ₹{submissionSuccess.application_fee}</p>
                        <p className="text-xs text-muted-foreground">Pay online now via UPI, Cards, NetBanking, or pay cash offline at school desk.</p>
                      </div>
                      <Button
                        type="button"
                        onClick={() => handleRazorpayPay(submissionSuccess)}
                        className="h-10 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold gap-2 shadow-md shrink-0"
                      >
                        <CreditCard className="w-4 h-4" />
                        Pay ₹{submissionSuccess.application_fee} Online Now
                      </Button>
                    </div>
                  )}

                  {/* ══════════════════════════════════════════════════════════
                      THE OFFICIAL PRINTABLE APPLICATION ACKNOWLEDGEMENT SLIP
                     ══════════════════════════════════════════════════════════ */}
                  <div
                    id="admission-acknowledgement-slip"
                    className="bg-white text-slate-900 border-2 border-slate-900 rounded-none p-6 sm:p-8 font-sans shadow-md relative max-w-4xl mx-auto space-y-6"
                    style={{ color: "#0f172a" }}
                  >
                    {/* Watermark */}
                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-[0.03] overflow-hidden select-none z-0">
                      <span className="text-6xl sm:text-7xl font-black uppercase tracking-widest text-slate-900 -rotate-25 whitespace-nowrap">
                        {institution?.name || "OFFICIAL ACKNOWLEDGEMENT"}
                      </span>
                    </div>

                    {/* 1. Header / Letterhead */}
                    {resolvedSlipHeaderUrl ? (
                      <div className="relative z-10 space-y-3">
                        <div className="w-full border-b-2 border-slate-900 pb-2 bg-white">
                          <img
                            src={resolvedSlipHeaderUrl}
                            alt={institution?.name || "Institution Letterhead"}
                            className="w-full h-auto block rounded-none"
                            onError={() => setSlipHeaderFailed(true)}
                          />
                        </div>
                        <div className="text-center">
                          <div className="inline-block bg-slate-900 text-white text-[11px] font-black uppercase tracking-widest px-4 py-1">
                            ONLINE ADMISSION APPLICATION ACKNOWLEDGEMENT SLIP • {submissionSuccess.session_name || options?.session?.name || "2026-2027"}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="relative z-10 text-center pb-4 border-b-2 border-slate-900 space-y-1">
                        <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-slate-950">
                          {institution?.name || "PRADYUMAN DREAMNEST SCHOOL"}
                        </h1>
                        <div className="text-[11px] font-semibold text-slate-600 flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5">
                          {institution?.code && <span>Affiliation / Code: {institution.code}</span>}
                          {institution?.city && <span>Campus: {institution.city}, {institution.state}</span>}
                          {institution?.phone && <span>Helpline: {institution.phone}</span>}
                          {institution?.email && <span>Email: {institution.email}</span>}
                        </div>
                        <div className="pt-2">
                          <div className="inline-block bg-slate-900 text-white text-[11px] font-black uppercase tracking-widest px-4 py-1">
                            ONLINE ADMISSION APPLICATION ACKNOWLEDGEMENT SLIP • {submissionSuccess.session_name || options?.session?.name || "2026-2027"}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 2. Application Reference Banner Box */}
                    <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 bg-slate-50 border border-slate-300 text-xs">
                      <div className="sm:col-span-2 space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                          Application Reference Number (Form ID)
                        </span>
                        <div className="flex items-center gap-3">
                          <span className="text-xl sm:text-2xl font-mono font-black text-slate-950 tracking-wider">
                            {submissionSuccess.application_id || submissionSuccess.application_no}
                          </span>
                          <span className="inline-block px-2 py-0.5 bg-amber-100 text-amber-800 border border-amber-300 text-[10px] font-bold rounded">
                            PROVISIONAL • PENDING REVIEW
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500">
                          Quote this Application ID for tracking status and entrance assessment admit card.
                        </p>
                      </div>
                      <div className="sm:border-l border-slate-200 sm:pl-3 space-y-1 sm:text-right">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                          Submission Date & Time
                        </span>
                        <span className="text-xs font-semibold text-slate-900 block font-mono">
                          {submissionSuccess.submitted_at || new Date().toLocaleString()}
                        </span>
                        <span className="text-[10px] text-slate-500 block">
                          Submission Mode: Online Public Portal
                        </span>
                      </div>
                    </div>

                    {/* 3. Candidate & Academic Particulars Table */}
                    <div className="relative z-10 space-y-1.5">
                      <span className="text-[10.5px] font-black uppercase text-slate-900 tracking-wider block">
                        Candidate & Academic Registration Details
                      </span>
                      <table className="w-full border-collapse border border-slate-300 text-xs">
                        <tbody>
                          <tr className="border-b border-slate-200">
                            <td className="w-1/4 p-2 bg-slate-100 font-bold text-slate-700">Candidate Full Name:</td>
                            <td className="w-1/4 p-2 font-black text-slate-900 uppercase">{submissionSuccess.applicant_name}</td>
                            <td className="w-1/4 p-2 bg-slate-100 font-bold text-slate-700">Applying For Class / Stream:</td>
                            <td className="w-1/4 p-2 font-bold text-slate-900">{submissionSuccess.stream_name}</td>
                          </tr>
                          <tr className="border-b border-slate-200">
                            <td className="p-2 bg-slate-100 font-bold text-slate-700">Academic Session:</td>
                            <td className="p-2 font-bold text-slate-900">{submissionSuccess.session_name || options?.session?.name || "2026-2027"}</td>
                            <td className="p-2 bg-slate-100 font-bold text-slate-700">Registered Mobile:</td>
                            <td className="p-2 font-mono font-bold text-slate-900">{submissionSuccess.mobile}</td>
                          </tr>
                          <tr className="border-b border-slate-200">
                            <td className="p-2 bg-slate-100 font-bold text-slate-700">Father / Guardian Name:</td>
                            <td className="p-2 font-semibold text-slate-900">{submissionSuccess.father_name || form.father_name || "—"}</td>
                            <td className="p-2 bg-slate-100 font-bold text-slate-700">Mother's Name:</td>
                            <td className="p-2 font-semibold text-slate-900">{submissionSuccess.mother_name || form.mother_name || "—"}</td>
                          </tr>
                          <tr className="border-b border-slate-200">
                            <td className="p-2 bg-slate-100 font-bold text-slate-700">Date of Birth & Gender:</td>
                            <td className="p-2 font-semibold text-slate-900">
                              {formatDisplayDate(submissionSuccess.dob || form.dob)}
                              {(submissionSuccess.gender || form.gender) ? ` • ${submissionSuccess.gender || form.gender}` : ""}
                            </td>
                            <td className="p-2 bg-slate-100 font-bold text-slate-700">Social Category / Email:</td>
                            <td className="p-2 font-semibold text-slate-900">
                              {submissionSuccess.category || form.category || "General"}
                              {(submissionSuccess.email || form.email) ? ` • ${submissionSuccess.email || form.email}` : ""}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    {/* 4. Application Processing Fee Summary */}
                    <div className="relative z-10 p-3 bg-slate-50 border border-slate-300 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-700">Application Processing Fee:</span>
                        <span className="font-black text-sm text-slate-900">
                          {submissionSuccess.application_fee && submissionSuccess.application_fee > 0
                            ? `₹${submissionSuccess.application_fee}`
                            : "Free (No Fee Applicable)"}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-700">Fee Status:</span>
                        {submissionSuccess.payment_status === "paid" ? (
                          <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold text-[10px] rounded">
                            PAID (ONLINE TRANSACTION VERIFIED)
                          </span>
                        ) : submissionSuccess.application_fee && submissionSuccess.application_fee > 0 ? (
                          <span className="px-2 py-0.5 bg-amber-100 text-amber-800 border border-amber-300 font-bold text-[10px] rounded">
                            PAYABLE AT SCHOOL ADMISSION COUNTER
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 bg-slate-200 text-slate-800 font-bold text-[10px] rounded">
                            EXEMPTED / FREE
                          </span>
                        )}
                      </div>
                    </div>

                    {/* 5. Instructions & Important Notes */}
                    <div className="relative z-10 p-3 bg-slate-50 border border-slate-300 space-y-1">
                      <span className="text-[10px] font-black uppercase text-slate-900 tracking-wider block underline">
                        Important Instructions for Candidate / Guardian:
                      </span>
                      <ol className="text-[10px] text-slate-700 list-decimal pl-4 space-y-1 leading-relaxed">
                        <li>
                          This acknowledgement confirms provisional online submission of your admission application for Session <strong>{submissionSuccess.session_name || "2026-2027"}</strong>.
                        </li>
                        <li>
                          Please preserve this slip and quote <strong>Application ID {submissionSuccess.application_id || submissionSuccess.application_no}</strong> for all queries, status tracking, entrance test, and interview.
                        </li>
                        <li>
                          Produce original documents (Date of Birth proof, Aadhaar Card, Previous Class Marksheet, Transfer Certificate) along with 2 recent passport-size photographs during physical counseling/verification.
                        </li>
                        <li>
                          Submission of this form does not guarantee confirmed admission. Admission is strictly subject to merit, seat quota, and institutional verification guidelines.
                        </li>
                      </ol>
                    </div>

                    {/* Footer note */}
                    <div className="relative z-10 text-center pt-3 border-t border-slate-200 text-[9.5px] text-slate-500">
                      * This is an official computer-generated provisional acknowledgement issued by {institution?.name || "Institution Admission Portal"}.
                    </div>
                  </div>
                </div>
              ) : (
                /* The Online Application Form */
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Card 1: Academic Choice */}
                  <Card className="rounded-2xl border-border shadow-sm">
                    <CardHeader className="pb-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-primary/10 text-primary">
                          <GraduationCap className="w-5 h-5" />
                        </div>
                        <div>
                          <CardTitle className="text-lg sm:text-xl">Academic Program</CardTitle>
                          <CardDescription>Select the class or stream you are applying for</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1.5" id="field-stream_id">
                          <Label htmlFor="stream_id" className="text-xs font-semibold">
                            Applying For Class / Stream <span className="text-destructive">*</span>
                          </Label>
                          <Select
                            value={form.stream_id}
                            onValueChange={(val) => handleChange("stream_id", val)}
                            disabled={loadingOptions}
                          >
                            <SelectTrigger className="h-11 rounded-xl">
                              <SelectValue placeholder={loadingOptions ? "Loading classes..." : "Select Class / Stream"} />
                            </SelectTrigger>
                            <SelectContent>
                              {options?.streams?.map((st) => (
                                <SelectItem key={st.id} value={String(st.id)}>
                                  {st.name} {st.code ? `(${st.code})` : ""}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {formErrors.stream_id && (
                            <p className="text-xs text-destructive">{formErrors.stream_id}</p>
                          )}
                        </div>

                        <div className="space-y-1.5" id="field-session_id">
                          <Label className="text-xs font-semibold">
                            Academic Session <span className="text-destructive">*</span>
                          </Label>
                          <Select
                            value={form.session_id ? String(form.session_id) : ""}
                            onValueChange={(val) => handleChange("session_id", val)}
                          >
                            <SelectTrigger className="h-11 rounded-xl text-xs font-medium">
                              <SelectValue placeholder="Select Academic Session" />
                            </SelectTrigger>
                            <SelectContent>
                              {options?.sessions && options.sessions.length > 0 ? (
                                options.sessions.map((s) => (
                                  <SelectItem key={s.id} value={String(s.id)}>
                                    <span className="font-semibold">{s.name}</span>
                                    {s.is_current ? (
                                      <span className="ml-2 text-[11px] text-primary font-medium">(Current Session)</span>
                                    ) : s.start_year && s.start_year >= 2026 ? (
                                      <span className="ml-2 text-[11px] text-muted-foreground font-medium">(Upcoming Session)</span>
                                    ) : null}
                                  </SelectItem>
                                ))
                              ) : options?.session ? (
                                <SelectItem value={String(options.session.id)}>
                                  <span className="font-semibold">{options.session.name}</span>
                                  {options.session.is_current ? (
                                    <span className="ml-2 text-[11px] text-primary font-medium">(Current Session)</span>
                                  ) : null}
                                </SelectItem>
                              ) : (
                                <SelectItem value="none" disabled>
                                  No Active Sessions Found
                                </SelectItem>
                              )}
                            </SelectContent>
                          </Select>
                          {formErrors.session_id && (
                            <p className="text-xs text-destructive">{formErrors.session_id}</p>
                          )}
                        </div>

                        {options?.fee_settings?.fee_enabled && (
                          <div className="md:col-span-2 p-3.5 rounded-xl border border-primary/20 bg-primary/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <Coins className="w-4 h-4 text-primary shrink-0" />
                              <span className="text-xs font-bold text-foreground">
                                Application Processing Charge: ₹{options.fee_settings.fee_amount}
                              </span>
                            </div>
                            <Badge variant="outline" className="text-[11px] font-semibold border-primary/30 text-primary w-fit">
                              {options.fee_settings.gateway_enabled
                                ? "Online Payment (Razorpay) Available"
                                : "Payable Offline at School Counter"}
                            </Badge>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Card 2: Student Personal Information */}
                  <Card className="rounded-2xl border-border shadow-sm">
                    <CardHeader className="pb-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-primary/10 text-primary">
                          <User className="w-5 h-5" />
                        </div>
                        <div>
                          <CardTitle className="text-lg sm:text-xl">Student Information</CardTitle>
                          <CardDescription>Personal details of the student applicant</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                        <div className="space-y-1.5 sm:col-span-2 md:col-span-1" id="field-applicant_name">
                          <Label htmlFor="applicant_name" className="text-xs font-semibold">
                            Full Name <span className="text-destructive">*</span>
                          </Label>
                          <Input
                            id="applicant_name"
                            placeholder="Student's official name"
                            value={form.applicant_name}
                            onChange={(e) => handleChange("applicant_name", e.target.value)}
                            className="h-11 rounded-xl"
                            required
                          />
                          {formErrors.applicant_name && (
                            <p className="text-xs text-destructive">{formErrors.applicant_name}</p>
                          )}
                        </div>

                        <div className="space-y-1.5" id="field-dob">
                          <Label htmlFor="dob" className="text-xs font-semibold">
                            Date of Birth <span className="text-destructive">*</span>
                          </Label>
                          <Input
                            id="dob"
                            type="date"
                            value={form.dob}
                            onChange={(e) => handleChange("dob", e.target.value)}
                            onClick={(e) => {
                              try {
                                (e.currentTarget as any).showPicker?.();
                              } catch (err) {}
                            }}
                            className="h-11 rounded-xl cursor-pointer"
                            required
                          />
                          {formErrors.dob && (
                            <p className="text-xs text-destructive">{formErrors.dob}</p>
                          )}
                        </div>

                        <div className="space-y-1.5" id="field-gender">
                          <Label htmlFor="gender" className="text-xs font-semibold">
                            Gender <span className="text-destructive">*</span>
                          </Label>
                          <Select
                            value={form.gender}
                            onValueChange={(val) => handleChange("gender", val)}
                          >
                            <SelectTrigger className="h-11 rounded-xl">
                              <SelectValue placeholder="Select gender" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Male">Male</SelectItem>
                              <SelectItem value="Female">Female</SelectItem>
                              <SelectItem value="Other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                          {formErrors.gender && (
                            <p className="text-xs text-destructive">{formErrors.gender}</p>
                          )}
                        </div>

                        <div className="space-y-1.5">
                          <Label htmlFor="category" className="text-xs font-semibold">Category</Label>
                          <Select
                            value={form.category}
                            onValueChange={(val) => handleChange("category", val)}
                          >
                            <SelectTrigger className="h-11 rounded-xl">
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                            <SelectContent>
                              {(options?.categories || ["General", "OBC", "SC", "ST", "EWS"]).map((cat) => (
                                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-1.5">
                          <Label htmlFor="blood_group" className="text-xs font-semibold">Blood Group</Label>
                          <Select
                            value={form.blood_group}
                            onValueChange={(val) => handleChange("blood_group", val)}
                          >
                            <SelectTrigger className="h-11 rounded-xl">
                              <SelectValue placeholder="Select blood group" />
                            </SelectTrigger>
                            <SelectContent>
                              {(options?.blood_groups || ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]).map((bg) => (
                                <SelectItem key={bg} value={bg}>{bg}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-1.5" id="field-aadhaar_no">
                          <Label htmlFor="aadhaar_no" className="text-xs font-semibold">Aadhaar Number (12 Digits)</Label>
                          <Input
                            id="aadhaar_no"
                            placeholder="12-digit Aadhaar number"
                            maxLength={12}
                            value={form.aadhaar_no}
                            onChange={(e) => {
                              const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 12);
                              handleChange("aadhaar_no", digitsOnly);
                            }}
                            className="h-11 rounded-xl"
                          />
                          {formErrors.aadhaar_no && (
                            <p className="text-xs text-destructive">{formErrors.aadhaar_no}</p>
                          )}
                        </div>

                        <div className="space-y-1.5">
                          <Label htmlFor="religion" className="text-xs font-semibold">Religion</Label>
                          <Select
                            value={form.religion}
                            onValueChange={(val) => handleChange("religion", val)}
                          >
                            <SelectTrigger className="h-11 rounded-xl">
                              <SelectValue placeholder="Select religion" />
                            </SelectTrigger>
                            <SelectContent>
                              {(options?.religions || ["Hindu", "Islam", "Christian", "Sikh", "Buddhist", "Jain", "Parsi", "Jewish", "Other"]).map((rel) => (
                                <SelectItem key={rel} value={rel}>{rel}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-1.5">
                          <Label htmlFor="caste" className="text-xs font-semibold">Caste / Sub-caste</Label>
                          <Input
                            id="caste"
                            placeholder="Optional"
                            value={form.caste}
                            onChange={(e) => handleChange("caste", e.target.value)}
                            className="h-11 rounded-xl"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <Label htmlFor="nationality" className="text-xs font-semibold">Nationality</Label>
                          <Select
                            value={form.nationality}
                            onValueChange={(val) => handleChange("nationality", val)}
                          >
                            <SelectTrigger className="h-11 rounded-xl">
                              <SelectValue placeholder="Select nationality" />
                            </SelectTrigger>
                            <SelectContent>
                              {["Indian", "NRI"].map((nat) => (
                                <SelectItem key={nat} value={nat}>{nat}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Card 3: Contact & Parent / Guardian Details */}
                  <Card className="rounded-2xl border-border shadow-sm">
                    <CardHeader className="pb-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-primary/10 text-primary">
                          <Users className="w-5 h-5" />
                        </div>
                        <div>
                          <CardTitle className="text-lg sm:text-xl">Parent / Guardian & Contact</CardTitle>
                          <CardDescription>Guardian information and contact details for communication</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5" id="field-father_name">
                          <Label htmlFor="father_name" className="text-xs font-semibold">
                            Father / Guardian Name <span className="text-destructive">*</span>
                          </Label>
                          <Input
                            id="father_name"
                            placeholder="Father or primary guardian"
                            value={form.father_name}
                            onChange={(e) => handleChange("father_name", e.target.value)}
                            className="h-11 rounded-xl"
                            required
                          />
                          {formErrors.father_name && (
                            <p className="text-xs text-destructive">{formErrors.father_name}</p>
                          )}
                        </div>

                        <div className="space-y-1.5">
                          <Label htmlFor="father_mobile" className="text-xs font-semibold">
                            Father / Guardian Mobile
                          </Label>
                          <Input
                            id="father_mobile"
                            placeholder="10-digit mobile number"
                            maxLength={15}
                            value={form.father_mobile}
                            onChange={(e) => handleChange("father_mobile", e.target.value)}
                            className="h-11 rounded-xl"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <Label htmlFor="father_occupation" className="text-xs font-semibold">
                            Father's Occupation
                          </Label>
                          <Input
                            id="father_occupation"
                            placeholder="e.g. Business, Service, Farmer"
                            value={form.father_occupation}
                            onChange={(e) => handleChange("father_occupation", e.target.value)}
                            className="h-11 rounded-xl"
                          />
                        </div>

                        <div className="space-y-1.5" id="field-mother_name">
                          <Label htmlFor="mother_name" className="text-xs font-semibold">
                            Mother's Name <span className="text-destructive">*</span>
                          </Label>
                          <Input
                            id="mother_name"
                            placeholder="Mother's full name"
                            value={form.mother_name}
                            onChange={(e) => handleChange("mother_name", e.target.value)}
                            className={cn("h-11 rounded-xl", formErrors.mother_name && "border-destructive")}
                            required
                          />
                          {formErrors.mother_name && (
                            <p className="text-xs text-destructive">{formErrors.mother_name}</p>
                          )}
                        </div>

                        <div className="space-y-1.5" id="field-mobile">
                          <Label htmlFor="mobile" className="text-xs font-semibold">
                            Student / Primary Mobile Number <span className="text-destructive">*</span>
                          </Label>
                          <Input
                            id="mobile"
                            placeholder="10-digit primary mobile number"
                            maxLength={15}
                            value={form.mobile}
                            onChange={(e) => handleChange("mobile", e.target.value)}
                            className="h-11 rounded-xl"
                            required
                          />
                          {formErrors.mobile && (
                            <p className="text-xs text-destructive">{formErrors.mobile}</p>
                          )}
                        </div>

                        <div className="space-y-1.5" id="field-email">
                          <Label htmlFor="email" className="text-xs font-semibold">
                            Email Address <span className="text-destructive">*</span>
                          </Label>
                          <Input
                            id="email"
                            type="email"
                            placeholder="For receiving admission receipt & updates"
                            value={form.email}
                            onChange={(e) => handleChange("email", e.target.value)}
                            className={cn("h-11 rounded-xl", formErrors.email && "border-destructive")}
                            required
                          />
                          {formErrors.email && (
                            <p className="text-xs text-destructive">{formErrors.email}</p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Card 4: Address Details */}
                  <Card className="rounded-2xl border-border shadow-sm">
                    <CardHeader className="pb-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-primary/10 text-primary">
                          <MapPin className="w-5 h-5" />
                        </div>
                        <div>
                          <CardTitle className="text-lg sm:text-xl">Residential Address</CardTitle>
                          <CardDescription>Correspondence and permanent residential address</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-1.5" id="field-address_line1">
                        <Label htmlFor="address_line1" className="text-xs font-semibold">
                          Address Line 1 <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          id="address_line1"
                          placeholder="House No., Street, Landmark, Village/Town"
                          value={form.address_line1}
                          onChange={(e) => handleChange("address_line1", e.target.value)}
                          className="h-11 rounded-xl"
                          required
                        />
                        {formErrors.address_line1 && (
                          <p className="text-xs text-destructive">{formErrors.address_line1}</p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="address_line2" className="text-xs font-semibold">
                          Address Line 2 (Optional)
                        </Label>
                        <Input
                          id="address_line2"
                          placeholder="Area, Post Office, Police Station"
                          value={form.address_line2}
                          onChange={(e) => handleChange("address_line2", e.target.value)}
                          className="h-11 rounded-xl"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="space-y-1.5" id="field-city">
                          <Label htmlFor="city" className="text-xs font-semibold">
                            City / District <span className="text-destructive">*</span>
                          </Label>
                          <Input
                            id="city"
                            placeholder="City / District"
                            value={form.city}
                            onChange={(e) => handleChange("city", e.target.value)}
                            className="h-11 rounded-xl"
                            required
                          />
                          {formErrors.city && (
                            <p className="text-xs text-destructive">{formErrors.city}</p>
                          )}
                        </div>

                        <div className="space-y-1.5" id="field-state">
                          <Label htmlFor="state" className="text-xs font-semibold">
                            State <span className="text-destructive">*</span>
                          </Label>
                          <Input
                            id="state"
                            placeholder="State"
                            value={form.state}
                            onChange={(e) => handleChange("state", e.target.value)}
                            className="h-11 rounded-xl"
                            required
                          />
                          {formErrors.state && (
                            <p className="text-xs text-destructive">{formErrors.state}</p>
                          )}
                        </div>

                        <div className="space-y-1.5" id="field-pincode">
                          <Label htmlFor="pincode" className="text-xs font-semibold">
                            Pincode <span className="text-destructive">*</span>
                          </Label>
                          <Input
                            id="pincode"
                            placeholder="6-digit Pincode"
                            maxLength={10}
                            value={form.pincode}
                            onChange={(e) => handleChange("pincode", e.target.value)}
                            className="h-11 rounded-xl"
                            required
                          />
                          {formErrors.pincode && (
                            <p className="text-xs text-destructive">{formErrors.pincode}</p>
                          )}
                        </div>
                      </div>

                      <div className="pt-2">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="perm_same"
                            checked={form.permanent_same_as_correspondence}
                            onCheckedChange={(checked) =>
                              handleChange("permanent_same_as_correspondence", Boolean(checked))
                            }
                          />
                          <Label htmlFor="perm_same" className="text-xs sm:text-sm font-medium cursor-pointer">
                            Permanent address is the same as correspondence address
                          </Label>
                        </div>
                      </div>

                      {/* If permanent address is different */}
                      {!form.permanent_same_as_correspondence && (
                        <div className="p-4 rounded-xl border border-dashed border-border bg-muted/20 space-y-4 animate-in fade-in-50">
                          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                            Permanent Address
                          </span>
                          <div className="space-y-1.5">
                            <Label htmlFor="perm_address_line1" className="text-xs font-semibold">
                              Permanent Address Line 1
                            </Label>
                            <Input
                              id="perm_address_line1"
                              placeholder="House No, Street"
                              value={form.perm_address_line1}
                              onChange={(e) => handleChange("perm_address_line1", e.target.value)}
                              className="h-11 rounded-xl"
                            />
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="space-y-1.5">
                              <Label className="text-xs font-semibold">City</Label>
                              <Input
                                placeholder="City"
                                value={form.perm_city}
                                onChange={(e) => handleChange("perm_city", e.target.value)}
                                className="h-11 rounded-xl"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs font-semibold">State</Label>
                              <Input
                                placeholder="State"
                                value={form.perm_state}
                                onChange={(e) => handleChange("perm_state", e.target.value)}
                                className="h-11 rounded-xl"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs font-semibold">Pincode</Label>
                              <Input
                                placeholder="Pincode"
                                value={form.perm_pincode}
                                onChange={(e) => handleChange("perm_pincode", e.target.value)}
                                className="h-11 rounded-xl"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Card 5: Previous School & Academic Records */}
                  <Card className="rounded-2xl border-border shadow-sm">
                    <CardHeader className="pb-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-primary/10 text-primary">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <CardTitle className="text-lg sm:text-xl">Previous Academic History</CardTitle>
                          <CardDescription>Previous school, board, and marks (if applicable)</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="space-y-1.5 sm:col-span-2">
                          <Label htmlFor="previous_school_name" className="text-xs font-semibold">
                            Previous School / College Name
                          </Label>
                          <Input
                            id="previous_school_name"
                            placeholder="Name of last attended school"
                            value={form.previous_school_name}
                            onChange={(e) => handleChange("previous_school_name", e.target.value)}
                            className="h-11 rounded-xl"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <Label htmlFor="previous_board" className="text-xs font-semibold">
                            Board
                          </Label>
                          <Input
                            id="previous_board"
                            placeholder="e.g. CBSE, ICSE, State Board"
                            value={form.previous_board}
                            onChange={(e) => handleChange("previous_board", e.target.value)}
                            className="h-11 rounded-xl"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <Label htmlFor="previous_marks" className="text-xs font-semibold">
                            Previous Marks / Percentage (%)
                          </Label>
                          <Input
                            id="previous_marks"
                            type="number"
                            step="0.01"
                            placeholder="e.g. 85.5"
                            value={form.previous_marks}
                            onChange={(e) => handleChange("previous_marks", e.target.value)}
                            className="h-11 rounded-xl"
                          />
                        </div>

                        <div className="sm:col-span-2 flex items-center pt-6 space-x-2">
                          <Checkbox
                            id="has_tc"
                            checked={form.has_tc}
                            onCheckedChange={(checked) => handleChange("has_tc", Boolean(checked))}
                          />
                          <Label htmlFor="has_tc" className="text-xs sm:text-sm font-medium cursor-pointer">
                            Transfer Certificate (TC) / School Leaving Certificate Available
                          </Label>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Card 6: Additional Facilities (Optional) */}
                  <Card className="rounded-2xl border-border shadow-sm">
                    <CardHeader className="pb-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-primary/10 text-primary">
                          <Building className="w-5 h-5" />
                        </div>
                        <div>
                          <CardTitle className="text-lg sm:text-xl">Additional Services</CardTitle>
                          <CardDescription>Indicate interest in campus transport or hostel facilities</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex items-start space-x-3 p-4 rounded-xl border border-border/80 bg-muted/20">
                          <Checkbox
                            id="transport_req"
                            checked={form.transport_required}
                            onCheckedChange={(checked) => handleChange("transport_required", Boolean(checked))}
                            className="mt-0.5"
                          />
                          <div className="space-y-1">
                            <Label htmlFor="transport_req" className="text-sm font-semibold cursor-pointer">
                              School Bus / Transport Required
                            </Label>
                            <p className="text-xs text-muted-foreground">
                              Route and stop will be assigned by the school transport office upon admission review.
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start space-x-3 p-4 rounded-xl border border-border/80 bg-muted/20">
                          <Checkbox
                            id="hostel_req"
                            checked={form.hostel_required}
                            onCheckedChange={(checked) => handleChange("hostel_required", Boolean(checked))}
                            className="mt-0.5"
                          />
                          <div className="space-y-1">
                            <Label htmlFor="hostel_req" className="text-sm font-semibold cursor-pointer">
                              Hostel Accommodation Required
                            </Label>
                            <p className="text-xs text-muted-foreground">
                              Room and bed allocation subject to campus availability and administrative review.
                            </p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Card 7: Document Uploads (Optional during initial submission) */}
                  <Card className="rounded-2xl border-border shadow-sm">
                    <CardHeader className="pb-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-primary/10 text-primary">
                          <UploadCloud className="w-5 h-5" />
                        </div>
                        <div>
                          <CardTitle className="text-lg sm:text-xl">Document Uploads (Optional)</CardTitle>
                          <CardDescription>
                            You may upload supporting documents now, or submit them in person at the admission counter
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Photo */}
                        <div className="space-y-2 p-4 rounded-xl border border-border bg-card">
                          <Label className="text-xs font-semibold block">Student Passport Photo</Label>
                          <span className="text-[11px] text-muted-foreground block mb-2">JPG, PNG, WebP up to 5MB</span>
                          <FileUpload
                            mode="single"
                            accept="image/*"
                            value={form.photo}
                            onChange={(path) => handleChange("photo", path || "")}
                          />
                        </div>

                        {/* Marksheet */}
                        <div className="space-y-2 p-4 rounded-xl border border-border bg-card">
                          <Label className="text-xs font-semibold block">Previous Marksheet</Label>
                          <span className="text-[11px] text-muted-foreground block mb-2">PDF, JPG up to 10MB</span>
                          <FileUpload
                            mode="single"
                            accept=".pdf,image/*"
                            value={form.document_marksheet}
                            onChange={(path) => handleChange("document_marksheet", path || "")}
                          />
                        </div>

                        {/* Transfer Certificate */}
                        <div className="space-y-2 p-4 rounded-xl border border-border bg-card">
                          <Label className="text-xs font-semibold block">Transfer Certificate (TC)</Label>
                          <span className="text-[11px] text-muted-foreground block mb-2">PDF, JPG up to 10MB</span>
                          <FileUpload
                            mode="single"
                            accept=".pdf,image/*"
                            value={form.document_tc}
                            onChange={(path) => handleChange("document_tc", path || "")}
                          />
                        </div>

                        {/* Aadhaar Card */}
                        <div className="space-y-2 p-4 rounded-xl border border-border bg-card">
                          <Label className="text-xs font-semibold block">Aadhaar Card Proof</Label>
                          <span className="text-[11px] text-muted-foreground block mb-2">PDF, JPG up to 10MB</span>
                          <FileUpload
                            mode="single"
                            accept=".pdf,image/*"
                            value={form.document_aadhaar}
                            onChange={(path) => handleChange("document_aadhaar", path || "")}
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Declaration & Submission */}
                  <Card className="rounded-xl border-slate-200 dark:border-border border-t-[3px] border-t-primary bg-red-50/40 dark:bg-red-950/15 shadow-sm">
                    <CardContent className="p-6 space-y-4">
                      <div className="flex items-start space-x-3" id="field-declaration_accepted">
                        <Checkbox
                          id="declaration"
                          checked={form.declaration_accepted}
                          onCheckedChange={(checked) => handleChange("declaration_accepted", Boolean(checked))}
                          className="mt-1"
                        />
                        <div className="space-y-1">
                          <Label htmlFor="declaration" className="text-xs sm:text-sm font-semibold cursor-pointer">
                            I declare that all the information provided in this admission form is complete and true to the best of my knowledge. <span className="text-destructive">*</span>
                          </Label>
                          <p className="text-xs text-muted-foreground">
                            I understand that submission of this form does not guarantee admission until formally approved and verified by the institution administration.
                          </p>
                          {formErrors.declaration_accepted && (
                            <p className="text-xs text-destructive">{formErrors.declaration_accepted}</p>
                          )}
                        </div>
                      </div>

                      <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-border/40">
                        <span className="text-xs text-muted-foreground">
                          Application will be processed under <strong className="text-foreground">Pending Review</strong>.
                        </span>
                        <Button
                          type="submit"
                          size="lg"
                          disabled={isSubmitting}
                          className="w-full sm:w-auto px-8 py-3 text-sm font-bold rounded-lg bg-primary hover:bg-primary/90 text-white shadow-sm"
                        >
                          {isSubmitting ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin mr-2" />
                              Submitting Application...
                            </>
                          ) : (
                            <>
                              Submit Admission Application
                              <ArrowRight className="w-4 h-4 ml-2" />
                            </>
                          )}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </form>
              )}
            </>
          )}

          {/* ═══════════════════════════════════════════════════════════════
              TAB 2: TRACK STATUS (OTP-SECURED + TIMELINE + ADMIT CARD)
             ═══════════════════════════════════════════════════════════════ */}
          {activeTab === "track" && (
            <div className="max-w-3xl mx-auto space-y-6">
              {/* STEP 1: INPUT APPLICATION NO OR MOBILE */}
              {trackStep === "input" && (
                <Card className="rounded-xl border border-slate-200 dark:border-border border-t-[3px] border-t-primary shadow-md animate-in fade-in-50">
                  <CardHeader className="text-center pb-4">
                    <div className="w-14 h-14 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center mx-auto mb-3">
                      <Search className="w-7 h-7" />
                    </div>
                    <CardTitle className="text-xl sm:text-2xl font-black">
                      Track Application Status
                    </CardTitle>
                    <CardDescription className="text-xs sm:text-sm">
                      Enter your Application Reference ID (e.g. APP2026000001) or your 10-digit registered mobile number.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleSendOtp} className="space-y-4 max-w-md mx-auto">
                      <div className="space-y-1.5">
                        <Label htmlFor="track_query" className="text-xs font-bold text-foreground">
                          Application ID or Registered Mobile <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          id="track_query"
                          placeholder="e.g. APP2026000001 or 9876543210"
                          value={trackQuery}
                          onChange={(e) => setTrackQuery(e.target.value)}
                          className="h-11 rounded-xl text-center font-mono text-base font-semibold tracking-wider"
                          required
                          autoFocus
                        />
                      </div>

                      <Button
                        type="submit"
                        disabled={isSendingOtp}
                        className="w-full h-11 rounded-lg bg-primary hover:bg-primary/90 text-white font-bold shadow-sm gap-2 transition-colors"
                      >
                        {isSendingOtp ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Sending Verification OTP...
                          </>
                        ) : (
                          <>
                            <KeyRound className="w-4 h-4" />
                            Send Verification OTP
                          </>
                        )}
                      </Button>

                      <p className="text-[11px] text-muted-foreground text-center">
                        For security and privacy, a 6-digit OTP will be sent to the applicant's mobile number.
                      </p>
                    </form>
                  </CardContent>
                </Card>
              )}

              {/* STEP 2: ENTER & VERIFY OTP */}
              {trackStep === "otp" && (
                <Card className="rounded-2xl border-border shadow-md animate-in zoom-in-95 duration-200">
                  <CardHeader className="text-center pb-4">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center mx-auto mb-3">
                      <ShieldCheck className="w-7 h-7" />
                    </div>
                    <CardTitle className="text-xl sm:text-2xl font-black">
                      Verify OTP
                    </CardTitle>
                    <CardDescription className="text-xs sm:text-sm">
                      A 6-digit OTP has been sent to{" "}
                      <span className="font-mono font-bold text-foreground">{maskedMobile}</span>
                      <br />
                      Reference: <span className="font-mono font-bold text-primary">{resolvedAppNo}</span>
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleVerifyOtp} className="space-y-5 max-w-sm mx-auto">
                      {/* Local Dev Demo OTP Note */}
                      {demoOtp && (
                        <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-center text-xs">
                          <span className="text-muted-foreground">Demo Testing OTP: </span>
                          <span className="font-mono font-bold text-primary">{demoOtp}</span>
                        </div>
                      )}

                      <div className="space-y-1.5 text-center">
                        <Label htmlFor="track_otp" className="text-xs font-bold text-foreground block">
                          Enter 6-Digit Code
                        </Label>
                        <Input
                          id="track_otp"
                          type="text"
                          maxLength={6}
                          placeholder="••••••"
                          value={trackOtp}
                          onChange={(e) => setTrackOtp(e.target.value.replace(/\D/g, ""))}
                          className="h-12 rounded-xl text-center font-mono text-2xl font-black tracking-widest"
                          required
                          autoFocus
                        />
                      </div>

                      <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
                        <span>
                          Expires in:{" "}
                          <strong className="text-foreground font-mono">
                            {Math.floor(otpTimer / 60)}:
                            {("0" + (otpTimer % 60)).slice(-2)}
                          </strong>
                        </span>

                        <button
                          type="button"
                          disabled={resendCooldown > 0 || isSendingOtp}
                          onClick={() => handleSendOtp()}
                          className={`font-semibold hover:underline ${
                            resendCooldown > 0 ? "text-muted-foreground/60 cursor-not-allowed" : "text-primary"
                          }`}
                        >
                          {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend OTP"}
                        </button>
                      </div>

                      <Button
                        type="submit"
                        disabled={isVerifyingOtp || trackOtp.length < 6}
                        className="w-full h-11 rounded-lg bg-primary hover:bg-primary/90 text-white font-bold shadow-sm gap-2 transition-colors"
                      >
                        {isVerifyingOtp ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Verifying...
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            Verify & View Status
                          </>
                        )}
                      </Button>

                      <div className="text-center pt-1">
                        <button
                          type="button"
                          onClick={handleResetTrack}
                          className="text-xs text-muted-foreground hover:text-foreground font-medium"
                        >
                          ← Change Application ID or Mobile
                        </button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              )}

              {/* STEP 3: VERIFIED DASHBOARD & TIMELINE */}
              {trackStep === "dashboard" && trackResult && (
                <div className="space-y-6 animate-in fade-in-50">
                  {/* Top Bar with Reset button */}
                  <div className="flex items-center justify-between pb-2 border-b border-border flex-wrap gap-2">
                    <span className="text-xs font-semibold text-muted-foreground">
                      Tracking Application: <strong className="text-foreground font-mono">{trackResult.application?.application_no}</strong>
                    </span>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const app = trackResult.application;
                          if (app) {
                            setSubmissionSuccess({
                              application_no: app.application_no,
                              application_id: app.application_no,
                              applicant_name: app.applicant_name,
                              father_name: app.father_name,
                              mother_name: app.mother_name,
                              dob: app.dob,
                              gender: app.gender,
                              category: app.category,
                              stream_name: app.class_name,
                              session_name: app.session_name,
                              mobile: app.mobile,
                              email: app.email,
                              application_fee: Number(app.application_fee || 0),
                              payment_status: app.payment_status,
                              submitted_at: app.submitted_at,
                              header_url: app.header_url || trackResult.header_url || trackResult.admit_card?.header_url || options?.institution?.header_url,
                            });
                            setActiveTab("apply");
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }
                        }}
                        className="text-xs gap-1.5 h-8 rounded-lg font-semibold"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        Print Acknowledgement Slip
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={handleResetTrack}
                        className="text-xs gap-1.5 h-8 rounded-lg"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Search Another
                      </Button>
                    </div>
                  </div>

                  {/* Header Summary Card */}
                  <Card className="rounded-2xl border-border shadow-md overflow-hidden bg-card">
                    <div className="p-6 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-border">
                        <div>
                          <span className="text-xs text-muted-foreground block font-bold uppercase tracking-wider">
                            Applicant Profile
                          </span>
                          <h2 className="text-xl sm:text-2xl font-black text-foreground">
                            {trackResult.application?.applicant_name}
                          </h2>
                          <p className="text-xs text-muted-foreground">
                            Applied For: <strong className="text-foreground">{trackResult.application?.class_name}</strong> • Session {trackResult.application?.session_name}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {/* Screening Badge */}
                          {trackResult.application?.screening_status === "admitted" ? (
                            <Badge className="bg-teal-600 text-white text-xs px-3 py-1">
                              Formally Admitted
                            </Badge>
                          ) : trackResult.application?.screening_status === "selected" ? (
                            <Badge className="bg-emerald-600 text-white text-xs px-3 py-1">
                              Selected in Merit List
                            </Badge>
                          ) : trackResult.application?.screening_status === "waitlisted" ? (
                            <Badge className="bg-orange-500 text-white text-xs px-3 py-1">
                              Waitlisted
                            </Badge>
                          ) : trackResult.application?.screening_status === "admit_card_issued" ? (
                            <Badge className="bg-purple-600 text-white text-xs px-3 py-1">
                              Exam Scheduled
                            </Badge>
                          ) : trackResult.application?.screening_status === "verified" ? (
                            <Badge className="bg-blue-600 text-white text-xs px-3 py-1">
                              Documents Verified
                            </Badge>
                          ) : trackResult.application?.screening_status === "rejected" ? (
                            <Badge variant="destructive" className="text-xs px-3 py-1">
                              Application Declined
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-amber-600 border-amber-300 bg-amber-50 text-xs px-3 py-1">
                              Pending Review
                            </Badge>
                          )}

                          {/* Payment Badge */}
                          {trackResult.application?.payment_status === "paid" ? (
                            <Badge className="bg-emerald-600 text-white text-xs">Fee Paid</Badge>
                          ) : trackResult.application?.application_fee > 0 ? (
                            <Badge variant="outline" className="text-amber-600 border-amber-300 bg-amber-50 text-xs">
                              Counter Fee Due: ₹{trackResult.application?.application_fee}
                            </Badge>
                          ) : null}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                        <div>
                          <span className="text-muted-foreground block text-[11px]">Application No</span>
                          <span className="font-mono font-bold text-foreground text-sm">
                            {trackResult.application?.application_no}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground block text-[11px]">Entrance Roll No</span>
                          <span className="font-mono font-bold text-purple-600 text-sm">
                            {trackResult.application?.roll_no || "Awaiting Schedule"}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground block text-[11px]">Date of Birth</span>
                          <span className="font-semibold text-foreground">
                            {trackResult.application?.dob || "—"}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground block text-[11px]">Submitted On</span>
                          <span className="font-semibold text-foreground">
                            {trackResult.application?.submitted_at || "—"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Card>

                  {/* ADMIT CARD DOWNLOAD / PRINT CARD (If Issued) */}
                  {trackResult.can_download_admit_card && trackResult.admit_card && (
                    <Card className="rounded-2xl border-purple-500/30 bg-purple-50/40 dark:bg-purple-950/20 shadow-md overflow-hidden">
                      <div className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="space-y-1 text-center sm:text-left">
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-500/15 text-purple-700 dark:text-purple-300 text-xs font-bold">
                            <Sparkles className="w-3.5 h-3.5" />
                            Admit Card Available
                          </div>
                          <h3 className="text-lg font-black text-foreground">
                            Entrance Exam Admit Card Ready
                          </h3>
                          <p className="text-xs text-muted-foreground max-w-md">
                            Roll Number: <strong className="font-mono text-purple-700 dark:text-purple-300">{trackResult.admit_card.roll_no}</strong> • Venue: {trackResult.admit_card.exam_center} • Date: {trackResult.admit_card.exam_datetime}
                          </p>
                        </div>

                        <Button
                          type="button"
                          onClick={() => setShowAdmitCardModal(true)}
                          className="h-11 px-6 rounded-xl font-bold bg-purple-600 hover:bg-purple-700 text-white shadow-md gap-2 shrink-0"
                        >
                          <Printer className="w-4 h-4" />
                          View / Print Admit Card
                        </Button>
                      </div>
                    </Card>
                  )}

                  {/* 5-STEP TIMELINE STEPPER */}
                  <Card className="rounded-2xl border-border shadow-sm">
                    <CardHeader className="pb-3 border-b border-border/60">
                      <CardTitle className="text-base font-bold">
                        Application Progress Timeline
                      </CardTitle>
                      <CardDescription className="text-xs">
                        Track each stage of your admission process from form verification to final enrollment.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6">
                      <div className="space-y-6">
                        {trackResult.timeline?.map((step: TrackTimelineStep, idx: number) => {
                          const isCompleted = step.status === "completed";
                          const isFailed = step.status === "failed";
                          const isWarning = step.status === "warning";
                          const isCurrent = step.status === "current";

                          return (
                            <div key={idx} className="flex items-start gap-4">
                              {/* Step Icon Badge */}
                              <div
                                className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 shadow-sm ${
                                  isCompleted
                                    ? "bg-emerald-600 text-white"
                                    : isFailed
                                    ? "bg-destructive text-white"
                                    : isWarning
                                    ? "bg-orange-500 text-white"
                                    : isCurrent
                                    ? "bg-primary text-white animate-pulse"
                                    : "bg-muted text-muted-foreground border border-border"
                                }`}
                              >
                                {isCompleted ? (
                                  <CheckCircle2 className="w-5 h-5" />
                                ) : isFailed ? (
                                  <XCircle className="w-5 h-5" />
                                ) : isWarning ? (
                                  <AlertTriangle className="w-5 h-5" />
                                ) : isCurrent ? (
                                  <Clock className="w-5 h-5" />
                                ) : (
                                  <span className="text-xs font-bold font-mono">{idx + 1}</span>
                                )}
                              </div>

                              {/* Step Details */}
                              <div className="flex-1 space-y-0.5">
                                <div className="flex items-center justify-between">
                                  <h4 className="text-sm font-bold text-foreground">
                                    {step.title}
                                  </h4>
                                  {step.date && (
                                    <span className="text-[11px] text-muted-foreground font-medium">
                                      {step.date}
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-muted-foreground">
                                  {step.description}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Personal & Document Snapshot */}
                  <Card className="rounded-2xl border-border shadow-sm">
                    <CardHeader className="pb-3 border-b border-border/60">
                      <CardTitle className="text-base font-bold">
                        Submitted Application Details
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-4 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                        <div>
                          <span className="text-muted-foreground block text-[11px]">Father / Guardian</span>
                          <span className="font-semibold text-foreground">{trackResult.application?.father_name}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground block text-[11px]">Mother's Name</span>
                          <span className="font-semibold text-foreground">{trackResult.application?.mother_name}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground block text-[11px]">Mobile Number</span>
                          <span className="font-mono font-semibold text-foreground">{trackResult.application?.mobile}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground block text-[11px]">Email</span>
                          <span className="font-semibold text-foreground truncate block">{trackResult.application?.email}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground block text-[11px]">Gender</span>
                          <span className="font-semibold text-foreground">{trackResult.application?.gender}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground block text-[11px]">Category</span>
                          <span className="font-semibold text-foreground">{trackResult.application?.category || "General"}</span>
                        </div>
                      </div>

                      {/* Documents Section */}
                      <div className="pt-2 border-t border-border/60 space-y-2">
                        <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">
                          Uploaded Documents
                        </span>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                          {trackResult.application?.document_marksheet_url && (
                            <a
                              href={resolveAssetUrl(trackResult.application.document_marksheet_url)}
                              target="_blank"
                              rel="noreferrer"
                              className="p-2.5 rounded-xl border border-border bg-card hover:bg-muted/50 flex items-center justify-between text-primary font-semibold"
                            >
                              <span>Marksheet</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}

                          {trackResult.application?.document_tc_url && (
                            <a
                              href={resolveAssetUrl(trackResult.application.document_tc_url)}
                              target="_blank"
                              rel="noreferrer"
                              className="p-2.5 rounded-xl border border-border bg-card hover:bg-muted/50 flex items-center justify-between text-primary font-semibold"
                            >
                              <span>Transfer Cert</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}

                          {trackResult.application?.document_aadhaar_url && (
                            <a
                              href={resolveAssetUrl(trackResult.application.document_aadhaar_url)}
                              target="_blank"
                              rel="noreferrer"
                              className="p-2.5 rounded-xl border border-border bg-card hover:bg-muted/50 flex items-center justify-between text-primary font-semibold"
                            >
                              <span>Aadhaar Card</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}

                          {trackResult.application?.photo_url && (
                            <a
                              href={resolveAssetUrl(trackResult.application.photo_url)}
                              target="_blank"
                              rel="noreferrer"
                              className="p-2.5 rounded-xl border border-border bg-card hover:bg-muted/50 flex items-center justify-between text-primary font-semibold"
                            >
                              <span>Student Photo</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* ADMIT CARD PRINT DIALOG MODAL */}
              {showAdmitCardModal && trackResult?.admit_card && (
                <Dialog open={showAdmitCardModal} onOpenChange={setShowAdmitCardModal}>
                  <DialogContent className="max-w-4xl max-h-[94vh] overflow-y-auto rounded-2xl p-0 print:p-0 print:border-none print:shadow-none print:max-w-none">
                    <DialogHeader className="p-4 border-b border-border flex flex-row items-center justify-between sticky top-0 bg-background/95 backdrop-blur z-20 print:hidden">
                      <div>
                        <DialogTitle className="text-base font-bold">
                          Entrance Examination Admit Card
                        </DialogTitle>
                        <DialogDescription className="text-xs">
                          Print or save as PDF to present at the examination venue.
                        </DialogDescription>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          onClick={() => triggerAdmitCardPrint("admit-card-print-area")}
                          size="sm"
                          className="rounded-lg font-bold gap-1.5 bg-primary hover:bg-primary/90 text-white shadow-sm cursor-pointer"
                        >
                          <Printer className="w-4 h-4" />
                          Print Admit Card
                        </Button>
                      </div>
                    </DialogHeader>

                    {/* Official Admit Card Printable Sheet */}
                    <div className="p-4 sm:p-6 bg-slate-100/70 print:p-0 print:bg-white flex justify-center">
                      <div className="w-full max-w-3xl">
                        <EntranceExamAdmitCard
                          admitCard={trackResult.admit_card}
                          branding={{
                            header_url: trackResult.admit_card.header_url,
                            footer_url: trackResult.admit_card.footer_url,
                            signature_url: trackResult.admit_card.signature_url,
                            logo_url: trackResult.admit_card.institution_logo,
                            institution_name: trackResult.admit_card.institution_name,
                            trust_name: trackResult.admit_card.trust_name,
                            affiliation_no: trackResult.admit_card.affiliation_no,
                            udise_code: trackResult.admit_card.udise_code,
                            address: trackResult.admit_card.institution_address,
                            phone: trackResult.admit_card.institution_phone,
                          }}
                        />
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
            </div>
          )}
        </div>
      </div>
    </PublicLayout>
  );
}

