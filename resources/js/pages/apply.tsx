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
  start_year?: number;
  end_year?: number;
}

interface AdmissionOptions {
  institution: {
    id: number;
    name: string;
    code?: string;
    city?: string;
    state?: string;
  };
  session: OptionSession | null;
  streams: OptionStream[];
  categories: string[];
  genders: string[];
  blood_groups: string[];
  religions: string[];
}

interface SubmissionSuccessData {
  application_id: string;
  applicant_name: string;
  stream_name: string;
  session_name: string;
  mobile: string;
  submitted_at: string;
  process_status: string;
}

interface TrackData {
  application_id: string;
  applicant_name: string;
  course: string;
  session: string;
  process_status: "pending" | "approved" | "rejected" | string;
  payment_status: string;
  remarks?: string;
  submitted_at?: string;
  processed_at?: string;
}

export default function ApplyPage() {
  const institution = useInstitution();
  const [activeTab, setActiveTab] = useState<"apply" | "track">("apply");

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

  // Tracking State
  const [trackAppId, setTrackAppId] = useState("");
  const [trackMobile, setTrackMobile] = useState("");
  const [isTracking, setIsTracking] = useState(false);
  const [trackResult, setTrackResult] = useState<TrackData | null>(null);
  const [trackError, setTrackError] = useState<string | null>(null);

  // Load admission options
  useEffect(() => {
    let isMounted = true;
    axios
      .get("/api/v1/public/admission/options")
      .then((res) => {
        if (!isMounted) return;
        const data = res.data?.data as AdmissionOptions;
        setOptions(data);
        if (data?.session?.id) {
          setForm((prev) => ({ ...prev, session_id: String(data.session?.id) }));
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

  // Track Application
  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackAppId.trim() || !trackMobile.trim()) {
      toast.error("Please enter both Application ID and registered Mobile number.");
      return;
    }

    setIsTracking(true);
    setTrackError(null);
    setTrackResult(null);

    try {
      const res = await axios.get("/api/v1/public/admission/track", {
        params: {
          application_id: trackAppId.trim(),
          mobile: trackMobile.trim(),
        },
      });
      setTrackResult(res.data?.data as TrackData);
    } catch (err: any) {
      const msg = err.response?.data?.message || "No application found matching these details.";
      setTrackError(msg);
      toast.error(msg);
    } finally {
      setIsTracking(false);
    }
  };

  const copyAppId = () => {
    if (submissionSuccess?.application_id) {
      navigator.clipboard.writeText(submissionSuccess.application_id);
      toast.success("Application ID copied to clipboard!");
    }
  };

  return (
    <PublicLayout
      title={`Online Admission Form | ${institution?.name || "School ERP"}`}
      description="Apply online for school/college admission. Fast, paperless application submission."
    >
      <div className="bg-gradient-to-b from-primary/5 via-background to-background py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto space-y-8">
          {/* Header Banner */}
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 text-primary text-xs sm:text-sm font-semibold border border-primary/20">
              <Sparkles className="w-4 h-4" />
              <span>Admissions Open {options?.session?.name ? `• Session ${options.session.name}` : ""}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-foreground tracking-tight">
              Online Admission Application
            </h1>
            <p className="text-muted-foreground text-sm sm:text-base max-w-2xl mx-auto">
              Welcome to <span className="font-semibold text-foreground">{institution?.name || "our institution"}</span>.
              Fill out this form to register your application. Our admission cell will review your details promptly.
            </p>

            {/* Navigation Tabs (Apply vs Track) */}
            <div className="flex justify-center pt-3">
              <div className="inline-flex rounded-xl p-1 bg-muted border border-border shadow-inner">
                <button
                  type="button"
                  onClick={() => setActiveTab("apply")}
                  className={`px-5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                    activeTab === "apply"
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  New Application
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("track")}
                  className={`px-5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                    activeTab === "track"
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Track Application Status
                </button>
              </div>
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════════════════
              TAB 1: APPLY (NEW APPLICATION)
             ═══════════════════════════════════════════════════════════════ */}
          {activeTab === "apply" && (
            <>
              {submissionSuccess ? (
                /* Success Acknowledgment Card */
                <Card className="border-green-500/30 bg-green-50/40 dark:bg-green-950/20 shadow-xl rounded-2xl overflow-hidden">
                  <div className="p-6 sm:p-10 text-center space-y-6">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto shadow-lg shadow-green-500/25 animate-in zoom-in-75 duration-300">
                      <CheckCircle2 className="w-10 h-10 sm:w-12 sm:h-12" />
                    </div>

                    <div className="space-y-2">
                      <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground">
                        Application Submitted Successfully!
                      </h2>
                      <p className="text-muted-foreground text-sm sm:text-base max-w-lg mx-auto">
                        Your admission form has been received and registered under{" "}
                        <Badge variant="outline" className="text-amber-600 border-amber-300 bg-amber-50 dark:bg-amber-950/40">
                          Pending Review
                        </Badge>
                      </p>
                    </div>

                    {/* Application ID Highlight */}
                    <div className="bg-card border border-border/80 rounded-xl p-5 max-w-md mx-auto shadow-sm space-y-2">
                      <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                        Your Application Reference ID
                      </span>
                      <div className="flex items-center justify-center gap-3">
                        <span className="text-2xl sm:text-3xl font-mono font-black text-primary tracking-wider">
                          {submissionSuccess.application_id}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={copyAppId}
                          title="Copy Application ID"
                          className="h-9 w-9 text-muted-foreground hover:text-foreground"
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                      </div>
                      <p className="text-[11px] text-muted-foreground">
                        Please save or screenshot this ID. You will need it to track your application status.
                      </p>
                    </div>

                    {/* Summary Info */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg mx-auto text-left text-sm bg-background/60 p-4 rounded-xl border border-border/50">
                      <div>
                        <span className="text-xs text-muted-foreground block">Applicant Name</span>
                        <span className="font-semibold text-foreground">{submissionSuccess.applicant_name}</span>
                      </div>
                      <div>
                        <span className="text-xs text-muted-foreground block">Class / Course</span>
                        <span className="font-semibold text-foreground">{submissionSuccess.stream_name}</span>
                      </div>
                      <div>
                        <span className="text-xs text-muted-foreground block">Academic Session</span>
                        <span className="font-semibold text-foreground">{submissionSuccess.session_name || "Current"}</span>
                      </div>
                      <div>
                        <span className="text-xs text-muted-foreground block">Contact Mobile</span>
                        <span className="font-semibold text-foreground">{submissionSuccess.mobile}</span>
                      </div>
                    </div>

                    {/* Next Steps Info */}
                    <div className="bg-primary/5 border border-primary/15 rounded-xl p-4 max-w-lg mx-auto text-left flex items-start gap-3">
                      <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                      <div className="text-xs sm:text-sm text-foreground/80 space-y-1">
                        <p className="font-semibold text-foreground">What happens next?</p>
                        <p className="text-muted-foreground">
                          1. Our admission team will review your application and documents.
                        </p>
                        <p className="text-muted-foreground">
                          2. Once approved, you will receive an SMS/email with your enrollment confirmation and fee payment instructions.
                        </p>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      <Button
                        type="button"
                        onClick={() => window.print()}
                        variant="outline"
                        className="gap-2"
                      >
                        <Printer className="w-4 h-4" />
                        Print Acknowledgement
                      </Button>
                      <Button
                        type="button"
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
                        className="gap-2"
                      >
                        Submit Another Application
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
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

                        <div className="space-y-1.5">
                          <Label className="text-xs font-semibold">Academic Session</Label>
                          <Input
                            value={options?.session?.name || "Current Academic Session"}
                            readOnly
                            disabled
                            className="h-11 rounded-xl bg-muted/50 cursor-not-allowed font-medium"
                          />
                        </div>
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
                            className="h-11 rounded-xl"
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
                          <Input
                            id="religion"
                            placeholder="e.g. Hindu, Muslim, Christian"
                            value={form.religion}
                            onChange={(e) => handleChange("religion", e.target.value)}
                            className="h-11 rounded-xl"
                          />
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
                          <Input
                            id="nationality"
                            value={form.nationality}
                            onChange={(e) => handleChange("nationality", e.target.value)}
                            className="h-11 rounded-xl"
                          />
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
                  <Card className="rounded-2xl border-primary/20 bg-primary/5 shadow-sm">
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
                          className="w-full sm:w-auto px-8 py-3 text-sm font-bold rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/30"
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
              TAB 2: TRACK STATUS
             ═══════════════════════════════════════════════════════════════ */}
          {activeTab === "track" && (
            <div className="max-w-2xl mx-auto space-y-6">
              <Card className="rounded-2xl border-border shadow-md">
                <CardHeader className="text-center pb-4">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-2">
                    <Search className="w-6 h-6" />
                  </div>
                  <CardTitle className="text-xl">Track Application Status</CardTitle>
                  <CardDescription>
                    Enter your Application ID (e.g. APP2026000001) and registered mobile number
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleTrack} className="space-y-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="track_app_id" className="text-xs font-semibold">
                        Application ID <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="track_app_id"
                        placeholder="e.g. APP2026000001"
                        value={trackAppId}
                        onChange={(e) => setTrackAppId(e.target.value)}
                        className="h-11 rounded-xl uppercase font-mono tracking-wider"
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="track_mobile" className="text-xs font-semibold">
                        Registered Mobile Number <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="track_mobile"
                        placeholder="Mobile number used while applying"
                        value={trackMobile}
                        onChange={(e) => setTrackMobile(e.target.value)}
                        className="h-11 rounded-xl"
                        required
                      />
                    </div>

                    <Button
                      type="submit"
                      disabled={isTracking}
                      className="w-full h-11 rounded-xl font-bold shadow-md"
                    >
                      {isTracking ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin mr-2" />
                          Searching...
                        </>
                      ) : (
                        <>
                          <Search className="w-4 h-4 mr-2" />
                          Check Status
                        </>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Track Result Display */}
              {trackResult && (
                <Card className="rounded-2xl border-border shadow-md overflow-hidden animate-in fade-in-50">
                  <div className="p-6 space-y-5">
                    <div className="flex items-center justify-between pb-3 border-b border-border">
                      <div>
                        <span className="text-xs text-muted-foreground block">Application Number</span>
                        <span className="text-lg font-mono font-bold text-foreground">
                          {trackResult.application_id}
                        </span>
                      </div>
                      <div>
                        {trackResult.process_status === "approved" ? (
                          <Badge className="bg-green-600 text-white gap-1 px-3 py-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Approved
                          </Badge>
                        ) : trackResult.process_status === "rejected" ? (
                          <Badge variant="destructive" className="gap-1 px-3 py-1">
                            <XCircle className="w-3.5 h-3.5" /> Rejected
                          </Badge>
                        ) : (
                          <Badge className="bg-amber-500 text-white gap-1 px-3 py-1">
                            <Clock className="w-3.5 h-3.5" /> Pending Review
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-xs text-muted-foreground block">Applicant Name</span>
                        <span className="font-semibold text-foreground">{trackResult.applicant_name}</span>
                      </div>
                      <div>
                        <span className="text-xs text-muted-foreground block">Applied Course / Class</span>
                        <span className="font-semibold text-foreground">{trackResult.course}</span>
                      </div>
                      <div>
                        <span className="text-xs text-muted-foreground block">Session</span>
                        <span className="font-semibold text-foreground">{trackResult.session}</span>
                      </div>
                      <div>
                        <span className="text-xs text-muted-foreground block">Submitted Date</span>
                        <span className="font-semibold text-foreground">{trackResult.submitted_at || "—"}</span>
                      </div>
                    </div>

                    {/* Status Remarks / Next Action Banner */}
                    {trackResult.process_status === "approved" && (
                      <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/20 text-xs sm:text-sm text-green-800 dark:text-green-300 space-y-1">
                        <p className="font-bold flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-green-600" /> Admission Approved!
                        </p>
                        <p>
                          Congratulations! Your admission has been approved by the institution desk. Please contact or visit the admission counter with your documents to complete fee settlement and collect your class schedule.
                        </p>
                        {trackResult.remarks && (
                          <p className="pt-1 italic text-muted-foreground">Note: {trackResult.remarks}</p>
                        )}
                      </div>
                    )}

                    {trackResult.process_status === "rejected" && (
                      <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-xs sm:text-sm text-destructive space-y-1">
                        <p className="font-bold flex items-center gap-1.5">
                          <XCircle className="w-4 h-4" /> Application Not Approved
                        </p>
                        <p>
                          Reason / Remarks: {trackResult.remarks || "Eligibility criteria not fulfilled or required documents were missing."}
                        </p>
                      </div>
                    )}

                    {trackResult.process_status === "pending" && (
                      <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs sm:text-sm text-amber-800 dark:text-amber-300 space-y-1">
                        <p className="font-bold flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-amber-600" /> Application Under Review
                        </p>
                        <p>
                          Our admission desk is currently reviewing submitted applications. You will be notified as soon as a decision is made.
                        </p>
                      </div>
                    )}
                  </div>
                </Card>
              )}
            </div>
          )}
        </div>
      </div>
    </PublicLayout>
  );
}

