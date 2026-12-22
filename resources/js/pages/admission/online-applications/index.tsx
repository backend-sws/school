import React, { useState, useEffect, useMemo } from "react";
import { Head, router } from "@inertiajs/react";
import axios from "axios";
import { toast } from "sonner";
import { useInstitution } from "@/hooks/use-institution";
import {
  Globe,
  Users,
  Calendar,
  CreditCard,
  Settings as SettingsIcon,
  CheckCircle2,
  Clock,
  XCircle,
  FileText,
  Search,
  Filter,
  RefreshCw,
  Plus,
  Eye,
  Award,
  IdCard,
  GraduationCap,
  Sparkles,
  Loader2,
  ExternalLink,
  ChevronRight,
  ArrowRight,
  UserCheck,
  UserX,
  FileCheck,
  AlertCircle,
  Trash2,
  BookOpen,
  Printer,
  Bus,
  Building2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SmartDateTimePicker } from "@/components/ui/smart-datetime-picker";
import { EntranceExamAdmitCard, triggerAdmitCardPrint } from "@/components/admission/EntranceExamAdmitCard";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface OnlineAppRow {
  id: number;
  application_no: string;
  roll_no?: string;
  applicant_name: string;
  dob?: string;
  gender?: string;
  category?: string;
  caste?: string;
  religion?: string;
  nationality?: string;
  blood_group?: string;
  aadhaar_no?: string;
  mobile: string;
  email: string;
  father_name: string;
  father_mobile?: string;
  father_occupation?: string;
  father_qualification?: string;
  mother_name: string;
  mother_occupation?: string;
  previous_school_name?: string;
  previous_board?: string;
  previous_marks?: string;
  has_tc?: boolean;
  photo_url?: string;
  document_marksheet_url?: string;
  document_tc_url?: string;
  document_aadhaar_url?: string;
  address_data?: any;
  services_data?: any;
  transport_required?: boolean;
  hostel_required?: boolean;
  application_fee: number;
  payment_status: "free" | "paid" | "payment_pending" | "offline_pending" | "failed";
  screening_status:
    | "submitted"
    | "verified"
    | "admit_card_issued"
    | "exam_completed"
    | "selected"
    | "waitlisted"
    | "rejected"
    | "admitted";
  exam_title?: string;
  exam_center?: string;
  exam_datetime?: string;
  exam_reporting_time?: string;
  exam_instructions?: string;
  exam_marks?: number;
  exam_rank?: number;
  exam_remarks?: string;
  admin_notes?: string;
  converted_application_id?: number;
  submitted_at?: string;
  session?: { id: number; name: string };
  stream?: { id: number; name: string; code?: string };
}

interface SettingsData {
  online_admission_open: boolean;
  online_admission_session_id: number | null;
  online_admission_session_ids?: number[];
  online_application_fee_enabled: boolean;
  online_application_fee_amount: number;
  online_payment_gateway_enabled: boolean;
  online_exam_instructions: string;
  razorpay_configured: boolean;
  razorpay_key_preview: string;
  sessions: Array<{ id: number; name: string; is_current: boolean }>;
  fee_profiles: Array<{ id: number; name: string; is_default: boolean; session_id?: number }>;
}

const R2_BASE_URL = "https://pub-c69ddc385fea45b58138acee59287fd4.r2.dev";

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

function formatDisplayDate(val?: string | null): string {
  if (!val) return "—";
  try {
    const raw = String(val).trim();
    if (!raw) return "—";
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(raw)) return raw;
    const d = new Date(raw);
    if (isNaN(d.getTime())) {
      return raw.split("T")[0];
    }
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  } catch {
    return String(val).split("T")[0];
  }
}

export default function OnlineApplicationsIndex() {
  const institution = useInstitution();
  const [activeTab, setActiveTab] = useState<
    "applications" | "schedule" | "results" | "transactions" | "settings"
  >("applications");

  // Application List State
  const [applications, setApplications] = useState<OnlineAppRow[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    submitted: 0,
    verified: 0,
    admit_card_issued: 0,
    selected: 0,
    waitlisted: 0,
    rejected: 0,
    admitted: 0,
  });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [selectedSessionId, setSelectedSessionId] = useState<string>("all");
  const [selectedStreamId, setSelectedStreamId] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedPaymentStatus, setSelectedPaymentStatus] = useState<string>("all");

  // Multi-selection
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  // Admit Card Print Modal State
  const [admitCardApp, setAdmitCardApp] = useState<OnlineAppRow | null>(null);

  // Settings State
  const [settings, setSettings] = useState<SettingsData | null>(null);
  const [loadingSettings, setLoadingSettings] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  // Streams list for filter and exam scheduling
  const [streams, setStreams] = useState<Array<{ id: number; name: string; code?: string }>>([]);

  // Review Drawer State
  const [reviewApp, setReviewApp] = useState<OnlineAppRow | null>(null);
  const [verifyStatus, setVerifyStatus] = useState<"verified" | "rejected">("verified");
  const [adminNotes, setAdminNotes] = useState("");
  const [savingVerify, setSavingVerify] = useState(false);

  // Admission Conversion Modal State
  const [admitCandidate, setAdmitCandidate] = useState<OnlineAppRow | null>(null);
  const [selectedFeeProfileId, setSelectedFeeProfileId] = useState<string>("");
  const [admissionDate, setAdmissionDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [admissionRemarks, setAdmissionRemarks] = useState<string>("");
  const [convertingAdmission, setConvertingAdmission] = useState(false);

  // Exam Scheduling Form State
  const [scheduleType, setScheduleType] = useState<"class" | "stream" | "selected">("class");
  const [targetStreamIds, setTargetStreamIds] = useState<number[]>([]);
  const [examSessionId, setExamSessionId] = useState<string>("");
  const [examTitle, setExamTitle] = useState("Entrance Examination 2026-27");
  const [examCenter, setExamCenter] = useState("Main Campus - Examination Wing");
  const [examDatetime, setExamDatetime] = useState("");
  const [examReportingTime, setExamReportingTime] = useState("09:00 AM");
  const [rollPrefix, setRollPrefix] = useState(`ENT-${new Date().getFullYear()}-`);
  const [examInstructions, setExamInstructions] = useState(
    "1. Bring printed copy of Admit Card and Government Photo ID.\n2. Arrive 30 minutes before reporting time.\n3. Calculators and mobile phones are prohibited in the exam hall."
  );
  const [isScheduling, setIsScheduling] = useState(false);

  // Student selection state for Scheduling tab
  const [scheduleCandidateSearch, setScheduleCandidateSearch] = useState("");
  const [scheduleCandidateStreamId, setScheduleCandidateStreamId] = useState("all");
  const [scheduleCandidates, setScheduleCandidates] = useState<OnlineAppRow[]>([]);
  const [loadingScheduleCandidates, setLoadingScheduleCandidates] = useState(false);

  const fetchScheduleCandidates = async () => {
    try {
      setLoadingScheduleCandidates(true);
      const res = await axios.get("/api/v1/online-applications", {
        params: {
          per_page: 100,
          session_id: examSessionId && examSessionId !== "all" ? examSessionId : undefined,
          stream_id: scheduleCandidateStreamId !== "all" ? scheduleCandidateStreamId : undefined,
          screening_status: "submitted,verified,admit_card_issued",
        },
      });
      if (res.data?.success) {
        setScheduleCandidates(res.data.data || []);
      }
    } catch (err) {
      console.error("Failed to load candidates for scheduling:", err);
    } finally {
      setLoadingScheduleCandidates(false);
    }
  };

  useEffect(() => {
    if (activeTab === "schedule") {
      fetchScheduleCandidates();
    }
  }, [activeTab, examSessionId, scheduleCandidateStreamId]);

  const filteredScheduleCandidates = useMemo(() => {
    if (!scheduleCandidateSearch.trim()) return scheduleCandidates;
    const q = scheduleCandidateSearch.toLowerCase().trim();
    return scheduleCandidates.filter(
      (c) =>
        c.applicant_name?.toLowerCase().includes(q) ||
        c.application_no?.toLowerCase().includes(q) ||
        c.roll_no?.toLowerCase().includes(q) ||
        c.mobile?.includes(q)
    );
  }, [scheduleCandidates, scheduleCandidateSearch]);

  // Results State
  const [resultsRows, setResultsRows] = useState<
    Array<{
      id: number;
      application_no: string;
      roll_no: string;
      applicant_name: string;
      stream_name: string;
      exam_marks: string;
      exam_rank: string;
      screening_status: "selected" | "waitlisted" | "rejected" | "exam_completed";
      exam_remarks: string;
    }>
  >([]);
  const [isPublishingResults, setIsPublishingResults] = useState(false);

  // Transactions State
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loadingTxns, setLoadingTxns] = useState(false);
  const [txnSearch, setTxnSearch] = useState("");
  const [txnStatus, setTxnStatus] = useState("all");

  // Load Settings
  const fetchSettings = async () => {
    try {
      setLoadingSettings(true);
      const res = await axios.get("/api/v1/online-applications/settings");
      if (res.data?.success) {
        const sData = res.data.data;
        if (!sData.online_admission_session_ids || sData.online_admission_session_ids.length === 0) {
          sData.online_admission_session_ids = sData.online_admission_session_id
            ? [sData.online_admission_session_id]
            : [];
        }
        setSettings(sData);
        if (sData.online_admission_session_id) {
          setExamSessionId(String(sData.online_admission_session_id));
        }
      }
    } catch (err: any) {
      console.error("Failed to load settings:", err);
    } finally {
      setLoadingSettings(false);
    }
  };

  // Load Options (streams)
  const fetchOptions = async () => {
    try {
      const res = await axios.get("/api/v1/public/admission/options");
      if (res.data?.success) {
        setStreams(res.data.data.streams || []);
      }
    } catch (err) {
      console.error("Failed to load options:", err);
    }
  };

  // Load Applications
  const fetchApplications = async () => {
    try {
      setLoading(true);
      const res = await axios.get("/api/v1/online-applications", {
        params: {
          page,
          per_page: 15,
          search: search.trim() || undefined,
          session_id: selectedSessionId !== "all" ? selectedSessionId : undefined,
          stream_id: selectedStreamId !== "all" ? selectedStreamId : undefined,
          screening_status: selectedStatus !== "all" ? selectedStatus : undefined,
          payment_status: selectedPaymentStatus !== "all" ? selectedPaymentStatus : undefined,
        },
      });

      if (res.data?.success) {
        setApplications(res.data.data || []);
        setStats(res.data.stats || {});
        setTotalPages(res.data.meta?.last_page || 1);

        // Prepopulate results editing list with candidates who have admit cards issued or exams
        const eligibleForMarks = (res.data.data || []).filter((a: OnlineAppRow) =>
          ["admit_card_issued", "exam_completed", "selected", "waitlisted", "rejected"].includes(
            a.screening_status
          )
        );
        setResultsRows(
          eligibleForMarks.map((a: OnlineAppRow) => ({
            id: a.id,
            application_no: a.application_no,
            roll_no: a.roll_no || "",
            applicant_name: a.applicant_name,
            stream_name: a.stream?.name || "Class",
            exam_marks: a.exam_marks !== undefined && a.exam_marks !== null ? String(a.exam_marks) : "",
            exam_rank: a.exam_rank !== undefined && a.exam_rank !== null ? String(a.exam_rank) : "",
            screening_status: ["selected", "waitlisted", "rejected"].includes(a.screening_status)
              ? (a.screening_status as any)
              : "selected",
            exam_remarks: a.exam_remarks || "",
          }))
        );
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to load online applications.");
    } finally {
      setLoading(false);
    }
  };

  // Load Transactions
  const fetchTransactions = async () => {
    try {
      setLoadingTxns(true);
      const res = await axios.get("/api/v1/online-applications/transactions", {
        params: {
          search: txnSearch.trim() || undefined,
          status: txnStatus !== "all" ? txnStatus : undefined,
        },
      });
      if (res.data?.success) {
        setTransactions(res.data.data || []);
      }
    } catch (err: any) {
      toast.error("Failed to load transaction logs.");
    } finally {
      setLoadingTxns(false);
    }
  };

  useEffect(() => {
    fetchSettings();
    fetchOptions();
  }, []);

  useEffect(() => {
    if (activeTab === "applications" || activeTab === "results") {
      fetchApplications();
    } else if (activeTab === "transactions") {
      fetchTransactions();
    }
  }, [activeTab, page, selectedSessionId, selectedStreamId, selectedStatus, selectedPaymentStatus]);

  // Handle Verify/Reject Application
  const handleVerifySubmit = async () => {
    if (!reviewApp) return;
    setSavingVerify(true);
    try {
      const res = await axios.post(`/api/v1/online-applications/${reviewApp.id}/verify`, {
        status: verifyStatus,
        admin_notes: adminNotes,
      });
      toast.success(res.data?.message || "Status updated successfully.");
      setReviewApp(null);
      fetchApplications();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to update verification status.");
    } finally {
      setSavingVerify(false);
    }
  };

  // Schedule Entrance Exam
  const handleScheduleExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (scheduleType === "selected" && selectedIds.length === 0) {
      toast.error("Please select at least one student from the candidate list below.");
      return;
    }
    if ((scheduleType === "class" || scheduleType === "stream") && targetStreamIds.length === 0) {
      toast.error("Please select at least one class or stream to schedule.");
      return;
    }
    if (!examDatetime) {
      toast.error("Please pick an exam date and time.");
      return;
    }

    setIsScheduling(true);
    try {
      const payload = {
        schedule_type: scheduleType,
        target_ids: scheduleType === "selected" ? selectedIds : targetStreamIds,
        session_id: examSessionId ? Number(examSessionId) : undefined,
        exam_title: examTitle,
        exam_center: examCenter,
        exam_datetime: examDatetime,
        exam_reporting_time: examReportingTime,
        exam_instructions: examInstructions,
        roll_prefix: rollPrefix,
      };

      const res = await axios.post("/api/v1/online-applications/schedule-exam", payload);
      toast.success(res.data?.message || "Exam scheduled and admit cards issued!");
      setSelectedIds([]);
      setActiveTab("applications");
      fetchApplications();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to schedule exam.");
    } finally {
      setIsScheduling(false);
    }
  };

  // Publish Results
  const handlePublishResults = async () => {
    if (resultsRows.length === 0) {
      toast.error("No candidates available to publish results for.");
      return;
    }

    setIsPublishingResults(true);
    try {
      const payload = {
        results: resultsRows.map((r) => ({
          id: r.id,
          exam_marks: r.exam_marks ? Number(r.exam_marks) : null,
          exam_rank: r.exam_rank ? Number(r.exam_rank) : null,
          screening_status: r.screening_status,
          exam_remarks: r.exam_remarks,
        })),
      };

      const res = await axios.post("/api/v1/online-applications/publish-results", payload);
      toast.success(res.data?.message || "Results published successfully!");
      fetchApplications();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to publish results.");
    } finally {
      setIsPublishingResults(false);
    }
  };

  // Convert to Regular Admission
  const handleConfirmAdmission = async () => {
    if (!admitCandidate) return;
    setConvertingAdmission(true);
    try {
      const res = await axios.post(`/api/v1/online-applications/${admitCandidate.id}/admit`, {
        fee_regulation_profile_id: selectedFeeProfileId ? Number(selectedFeeProfileId) : undefined,
        admission_date: admissionDate,
        remarks: admissionRemarks,
      });

      toast.success(
        res.data?.message ||
          `Candidate successfully admitted! Regular ID: ${res.data?.data?.application_number}`
      );
      setAdmitCandidate(null);
      fetchApplications();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to convert candidate to regular admission.");
    } finally {
      setConvertingAdmission(false);
    }
  };

  // Delete Application
  const handleDeleteApplication = async (id: number) => {
    if (!confirm("Are you sure you want to delete this online application record?")) return;
    try {
      await axios.delete(`/api/v1/online-applications/${id}`);
      toast.success("Application deleted successfully.");
      fetchApplications();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to delete application.");
    }
  };

  // Save Settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSavingSettings(true);
    try {
      await axios.post("/api/v1/online-applications/settings", {
        online_admission_open: settings.online_admission_open,
        online_admission_session_id: settings.online_admission_session_id,
        online_admission_session_ids: settings.online_admission_session_ids,
        online_application_fee_enabled: settings.online_application_fee_enabled,
        online_application_fee_amount: settings.online_application_fee_amount,
        online_payment_gateway_enabled: settings.online_payment_gateway_enabled,
        online_exam_instructions: settings.online_exam_instructions,
      });
      toast.success("Online admission portal settings updated successfully!");
      fetchSettings();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to save settings.");
    } finally {
      setSavingSettings(false);
    }
  };

  // Open Admit Dialog with intelligent class & session fee profile matching
  const openAdmitModal = (app: OnlineAppRow) => {
    setAdmitCandidate(app);

    const candidateClassName = (app.stream?.name || "").toLowerCase().trim();
    const candidateSessionId = app.session?.id;

    const sessionProfiles = settings?.fee_profiles?.filter(
      (p) => !candidateSessionId || !p.session_id || p.session_id === candidateSessionId
    ) || [];

    const matchedProfile =
      sessionProfiles.find((p) => {
        const pName = p.name.toLowerCase().trim();
        return (
          pName === candidateClassName ||
          candidateClassName.includes(pName) ||
          candidateClassName.startsWith(pName)
        );
      }) ||
      sessionProfiles.find((p) => p.is_default) ||
      sessionProfiles[0];

    setSelectedFeeProfileId(matchedProfile ? String(matchedProfile.id) : "");
    setAdmissionDate(new Date().toISOString().split("T")[0]);
    setAdmissionRemarks(`Admitted from Online Entrance Merit: ${app.application_no} (Roll: ${app.roll_no || "N/A"})`);
  };

  return (
    <>
      <Head title="Online Applications Pipeline" />

      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Header Banner */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2 border-b border-border/60">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-primary/10 text-primary">
                <Globe className="w-5 h-5" />
              </span>
              <h1 className="text-2xl font-black tracking-tight text-foreground">
                Online Admission Desk & Entrance Pipeline
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              Screen public applications, conduct entrance tests, generate admit cards, publish merit results, and convert selected candidates to regular enrollment.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                if (activeTab === "applications") fetchApplications();
                else if (activeTab === "transactions") fetchTransactions();
                else if (activeTab === "settings") fetchSettings();
              }}
              className="gap-2 rounded-xl"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            <Button
              size="sm"
              onClick={() => window.open("/apply", "_blank")}
              className="gap-2 rounded-xl bg-primary shadow-sm"
            >
              <ExternalLink className="w-4 h-4" />
              Public Apply Page
            </Button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
          <button
            type="button"
            onClick={() => setActiveTab("applications")}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
              activeTab === "applications"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            <Users className="w-4 h-4" />
            Applications Desk
            <Badge variant="secondary" className="ml-1 text-[10px] px-1.5 py-0">
              {stats.total}
            </Badge>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("schedule")}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
              activeTab === "schedule"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            <Calendar className="w-4 h-4" />
            Entrance Exam Scheduling
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("results")}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
              activeTab === "results"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            <Award className="w-4 h-4" />
            Marks & Merit List
            <Badge variant="secondary" className="ml-1 text-[10px] px-1.5 py-0">
              {stats.selected} Selected
            </Badge>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("transactions")}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
              activeTab === "transactions"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            <CreditCard className="w-4 h-4" />
            Transaction History
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("settings")}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
              activeTab === "settings"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            <SettingsIcon className="w-4 h-4" />
            Portal Settings & Fees
          </button>
        </div>

        {/* ═══════════════════════════════════════════════════════════════
            TAB 1: APPLICATIONS DESK
           ═══════════════════════════════════════════════════════════════ */}
        {activeTab === "applications" && (
          <div className="space-y-6">
            {/* Stat Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
              <div
                onClick={() => setSelectedStatus("all")}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                  selectedStatus === "all"
                    ? "border-primary bg-primary/5 ring-2 ring-primary/20 shadow-sm"
                    : "border-border bg-card hover:border-primary/40"
                }`}
              >
                <span className="text-[11px] font-bold uppercase text-muted-foreground block">Total</span>
                <span className="text-xl font-black text-foreground">{stats.total}</span>
              </div>

              <div
                onClick={() => setSelectedStatus("submitted")}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                  selectedStatus === "submitted"
                    ? "border-amber-500 bg-amber-500/5 ring-2 ring-amber-500/20 shadow-sm"
                    : "border-border bg-card hover:border-amber-500/40"
                }`}
              >
                <span className="text-[11px] font-bold uppercase text-amber-600 dark:text-amber-400 block">Submitted</span>
                <span className="text-xl font-black text-foreground">{stats.submitted}</span>
              </div>

              <div
                onClick={() => setSelectedStatus("verified")}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                  selectedStatus === "verified"
                    ? "border-blue-500 bg-blue-500/5 ring-2 ring-blue-500/20 shadow-sm"
                    : "border-border bg-card hover:border-blue-500/40"
                }`}
              >
                <span className="text-[11px] font-bold uppercase text-blue-600 dark:text-blue-400 block">Verified</span>
                <span className="text-xl font-black text-foreground">{stats.verified}</span>
              </div>

              <div
                onClick={() => setSelectedStatus("admit_card_issued")}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                  selectedStatus === "admit_card_issued"
                    ? "border-purple-500 bg-purple-500/5 ring-2 ring-purple-500/20 shadow-sm"
                    : "border-border bg-card hover:border-purple-500/40"
                }`}
              >
                <span className="text-[11px] font-bold uppercase text-purple-600 dark:text-purple-400 block">Exam Ready</span>
                <span className="text-xl font-black text-foreground">{stats.admit_card_issued}</span>
              </div>

              <div
                onClick={() => setSelectedStatus("selected")}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                  selectedStatus === "selected"
                    ? "border-emerald-500 bg-emerald-500/5 ring-2 ring-emerald-500/20 shadow-sm"
                    : "border-border bg-card hover:border-emerald-500/40"
                }`}
              >
                <span className="text-[11px] font-bold uppercase text-emerald-600 dark:text-emerald-400 block">Selected</span>
                <span className="text-xl font-black text-emerald-600">{stats.selected}</span>
              </div>

              <div
                onClick={() => setSelectedStatus("waitlisted")}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                  selectedStatus === "waitlisted"
                    ? "border-orange-500 bg-orange-500/5 ring-2 ring-orange-500/20 shadow-sm"
                    : "border-border bg-card hover:border-orange-500/40"
                }`}
              >
                <span className="text-[11px] font-bold uppercase text-orange-600 dark:text-orange-400 block">Waitlist</span>
                <span className="text-xl font-black text-foreground">{stats.waitlisted}</span>
              </div>

              <div
                onClick={() => setSelectedStatus("admitted")}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                  selectedStatus === "admitted"
                    ? "border-teal-500 bg-teal-500/5 ring-2 ring-teal-500/20 shadow-sm"
                    : "border-border bg-card hover:border-teal-500/40"
                }`}
              >
                <span className="text-[11px] font-bold uppercase text-teal-600 dark:text-teal-400 block">Admitted</span>
                <span className="text-xl font-black text-teal-600">{stats.admitted}</span>
              </div>

              <div
                onClick={() => setSelectedStatus("rejected")}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                  selectedStatus === "rejected"
                    ? "border-destructive bg-destructive/5 ring-2 ring-destructive/20 shadow-sm"
                    : "border-border bg-card hover:border-destructive/40"
                }`}
              >
                <span className="text-[11px] font-bold uppercase text-destructive block">Rejected</span>
                <span className="text-xl font-black text-destructive">{stats.rejected}</span>
              </div>
            </div>

            {/* Filter & Search Bar */}
            <Card className="rounded-2xl border-border shadow-sm">
              <CardContent className="p-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
                    <Input
                      placeholder="Search name, mobile, app no..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && fetchApplications()}
                      className="pl-9 h-10 rounded-xl text-xs"
                    />
                  </div>

                  <Select
                    value={selectedSessionId}
                    onValueChange={(val) => {
                      setSelectedSessionId(val);
                      setPage(1);
                    }}
                  >
                    <SelectTrigger className="h-10 rounded-xl text-xs">
                      <SelectValue placeholder="All Sessions" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Academic Sessions</SelectItem>
                      {settings?.sessions?.map((s) => (
                        <SelectItem key={s.id} value={String(s.id)}>
                          Session: {s.name} {s.is_current ? "(Current)" : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select
                    value={selectedStreamId}
                    onValueChange={(val) => {
                      setSelectedStreamId(val);
                      setPage(1);
                    }}
                  >
                    <SelectTrigger className="h-10 rounded-xl text-xs">
                      <SelectValue placeholder="All Classes / Streams" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Classes / Streams</SelectItem>
                      {streams.map((st) => (
                        <SelectItem key={st.id} value={String(st.id)}>
                          {st.name} {st.code ? `(${st.code})` : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select
                    value={selectedPaymentStatus}
                    onValueChange={(val) => {
                      setSelectedPaymentStatus(val);
                      setPage(1);
                    }}
                  >
                    <SelectTrigger className="h-10 rounded-xl text-xs">
                      <SelectValue placeholder="Payment Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Payment Statuses</SelectItem>
                      <SelectItem value="paid">Fee Paid</SelectItem>
                      <SelectItem value="offline_pending">Counter Pending</SelectItem>
                      <SelectItem value="payment_pending">Gateway Pending</SelectItem>
                      <SelectItem value="free">Free / No Fee</SelectItem>
                    </SelectContent>
                  </Select>

                  <div className="flex gap-2">
                    <Button
                      onClick={() => fetchApplications()}
                      size="sm"
                      className="flex-1 h-10 rounded-xl text-xs font-bold"
                    >
                      Filter
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSearch("");
                        setSelectedSessionId("all");
                        setSelectedStreamId("all");
                        setSelectedStatus("all");
                        setSelectedPaymentStatus("all");
                        setPage(1);
                      }}
                      className="h-10 rounded-xl text-xs"
                    >
                      Reset
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Applications Table */}
            <Card className="rounded-2xl border-border shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-muted/40">
                    <TableRow>
                      <TableHead className="w-10">
                        <Checkbox
                          checked={
                            applications.length > 0 && selectedIds.length === applications.length
                          }
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedIds(applications.map((a) => a.id));
                            } else {
                              setSelectedIds([]);
                            }
                          }}
                        />
                      </TableHead>
                      <TableHead className="text-xs font-bold uppercase">Applicant</TableHead>
                      <TableHead className="text-xs font-bold uppercase">Application / Roll No</TableHead>
                      <TableHead className="text-xs font-bold uppercase">Class / Session</TableHead>
                      <TableHead className="text-xs font-bold uppercase">Facilities</TableHead>
                      <TableHead className="text-xs font-bold uppercase">Contact</TableHead>
                      <TableHead className="text-xs font-bold uppercase">Fee</TableHead>
                      <TableHead className="text-xs font-bold uppercase">Screening Status</TableHead>
                      <TableHead className="text-xs font-bold uppercase text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={9} className="h-32 text-center">
                          <Loader2 className="w-6 h-6 animate-spin mx-auto text-primary mb-2" />
                          <span className="text-xs text-muted-foreground">Loading applications...</span>
                        </TableCell>
                      </TableRow>
                    ) : applications.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={9} className="h-32 text-center text-muted-foreground text-xs">
                          No online applications found matching your criteria.
                        </TableCell>
                      </TableRow>
                    ) : (
                      applications.map((app) => {
                        const isSelected = selectedIds.includes(app.id);
                        return (
                          <TableRow key={app.id} className={isSelected ? "bg-primary/5" : ""}>
                            <TableCell>
                              <Checkbox
                                checked={isSelected}
                                onCheckedChange={(checked) => {
                                  if (checked) {
                                    setSelectedIds((prev) => [...prev, app.id]);
                                  } else {
                                    setSelectedIds((prev) => prev.filter((id) => id !== app.id));
                                  }
                                }}
                              />
                            </TableCell>

                            {/* Applicant Info */}
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <div className="relative w-9 h-9 shrink-0">
                                  {app.photo_url ? (
                                    <img
                                      src={resolveAssetUrl(app.photo_url)}
                                      alt={app.applicant_name}
                                      className="w-9 h-9 rounded-full object-cover border border-border"
                                      onError={(e) => {
                                        (e.currentTarget as HTMLElement).style.display = "none";
                                        const fb = e.currentTarget.parentElement?.querySelector(".avatar-fallback") as HTMLElement;
                                        if (fb) fb.style.display = "flex";
                                      }}
                                    />
                                  ) : null}
                                  <div
                                    className={`avatar-fallback w-9 h-9 rounded-full bg-primary/10 text-primary font-bold items-center justify-center text-xs border border-border ${
                                      app.photo_url ? "hidden" : "flex"
                                    }`}
                                  >
                                    {app.applicant_name.charAt(0).toUpperCase()}
                                  </div>
                                </div>
                                <div>
                                  <span className="font-semibold text-xs sm:text-sm text-foreground block">
                                    {app.applicant_name}
                                  </span>
                                  <span className="text-[11px] text-muted-foreground block">
                                    F: {app.father_name} • M: {app.mother_name}
                                  </span>
                                </div>
                              </div>
                            </TableCell>

                            {/* App No & Roll No */}
                            <TableCell>
                              <span className="font-mono text-xs font-bold text-foreground block">
                                {app.application_no}
                              </span>
                              {app.roll_no ? (
                                <Badge variant="outline" className="text-[10px] font-mono bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/30">
                                  Roll: {app.roll_no}
                                </Badge>
                              ) : (
                                <span className="text-[10px] text-muted-foreground italic">Roll pending</span>
                              )}
                            </TableCell>

                            {/* Class & Session */}
                            <TableCell>
                              <span className="font-semibold text-xs text-foreground block">
                                {app.stream?.name || "Class"}
                              </span>
                              <span className="text-[11px] text-muted-foreground block">
                                {app.session?.name || "—"}
                              </span>
                            </TableCell>

                            {/* Facilities (Transport / Hostel) */}
                            <TableCell>
                              <div className="flex flex-col gap-1 items-start min-w-[95px]">
                                {app.transport_required || app.services_data?.transport_required ? (
                                  <Badge
                                    variant="outline"
                                    className="bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30 text-[10px] px-1.5 py-0.5 gap-1 flex items-center font-medium"
                                  >
                                    <Bus className="w-3 h-3 text-amber-600" />
                                    Transport
                                  </Badge>
                                ) : null}
                                {app.hostel_required || app.services_data?.hostel_required ? (
                                  <Badge
                                    variant="outline"
                                    className="bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/30 text-[10px] px-1.5 py-0.5 gap-1 flex items-center font-medium"
                                  >
                                    <Building2 className="w-3 h-3 text-purple-600" />
                                    Hostel
                                  </Badge>
                                ) : null}
                                {!(app.transport_required || app.services_data?.transport_required) &&
                                  !(app.hostel_required || app.services_data?.hostel_required) && (
                                    <span className="text-[11px] text-muted-foreground italic">—</span>
                                  )}
                              </div>
                            </TableCell>

                            {/* Contact */}
                            <TableCell>
                              <span className="text-xs text-foreground block font-mono">
                                {app.mobile}
                              </span>
                              <span className="text-[11px] text-muted-foreground block truncate max-w-[150px]">
                                {app.email}
                              </span>
                            </TableCell>

                            {/* Fee & Payment */}
                            <TableCell>
                              {app.application_fee > 0 ? (
                                <div>
                                  <span className="text-xs font-bold text-foreground block">
                                    ₹{app.application_fee}
                                  </span>
                                  {app.payment_status === "paid" ? (
                                    <Badge className="bg-emerald-600 text-white text-[10px] px-1.5 py-0">
                                      Paid
                                    </Badge>
                                  ) : app.payment_status === "offline_pending" ? (
                                    <Badge variant="outline" className="text-amber-600 border-amber-300 bg-amber-50 text-[10px] px-1.5 py-0">
                                      Counter Due
                                    </Badge>
                                  ) : (
                                    <Badge variant="outline" className="text-destructive border-destructive text-[10px] px-1.5 py-0">
                                      Unpaid
                                    </Badge>
                                  )}
                                </div>
                              ) : (
                                <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                                  Free
                                </Badge>
                              )}
                            </TableCell>

                            {/* Screening Status */}
                            <TableCell>
                              {app.screening_status === "admitted" ? (
                                <Badge className="bg-teal-600 text-white text-[10px] font-semibold">
                                  Admitted
                                </Badge>
                              ) : app.screening_status === "selected" ? (
                                <Badge className="bg-emerald-600 text-white text-[10px] font-semibold">
                                  Selected
                                </Badge>
                              ) : app.screening_status === "waitlisted" ? (
                                <Badge className="bg-orange-500 text-white text-[10px] font-semibold">
                                  Waitlisted
                                </Badge>
                              ) : app.screening_status === "admit_card_issued" ? (
                                <Badge className="bg-purple-600 text-white text-[10px] font-semibold">
                                  Admit Card Issued
                                </Badge>
                              ) : app.screening_status === "verified" ? (
                                <Badge className="bg-blue-600 text-white text-[10px] font-semibold">
                                  Verified
                                </Badge>
                              ) : app.screening_status === "rejected" ? (
                                <Badge variant="destructive" className="text-[10px] font-semibold">
                                  Rejected
                                </Badge>
                              ) : (
                                <Badge variant="outline" className="text-amber-600 border-amber-300 bg-amber-50 text-[10px] font-semibold">
                                  Submitted
                                </Badge>
                              )}
                            </TableCell>

                            {/* Actions */}
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => {
                                    setReviewApp(app);
                                    setVerifyStatus(app.screening_status === "rejected" ? "rejected" : "verified");
                                    setAdminNotes(app.admin_notes || "");
                                  }}
                                  className="h-8 px-2.5 text-xs gap-1 rounded-lg"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  Review
                                </Button>

                                {app.roll_no && (
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setAdmitCardApp(app)}
                                    className="h-8 px-2.5 text-xs gap-1 rounded-lg text-purple-700 dark:text-purple-300 border-purple-300 bg-purple-50 dark:bg-purple-950/40 hover:bg-purple-100"
                                    title="View & Print Admit Card"
                                  >
                                    <Printer className="w-3.5 h-3.5" />
                                    Admit Card
                                  </Button>
                                )}

                                {app.screening_status === "selected" && (
                                  <Button
                                    type="button"
                                    size="sm"
                                    onClick={() => router.visit(`/admission/applications/new?online_application_id=${app.id}`)}
                                    className="h-8 px-2.5 text-xs gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                                    title="Proceed to Regular Admission Form (Pre-filled Next, Next Flow)"
                                  >
                                    <GraduationCap className="w-3.5 h-3.5" />
                                    Admit
                                  </Button>
                                )}

                                {app.screening_status === "admitted" && app.converted_application_id && (
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={() => router.visit(`/admission/applications/${app.converted_application_id}`)}
                                    className="h-8 px-2.5 text-xs gap-1 rounded-lg border-teal-500/50 text-teal-600 hover:bg-teal-50 font-bold cursor-pointer"
                                    title="View Converted Regular Admission Record"
                                  >
                                    <FileText className="w-3.5 h-3.5" />
                                    View Form
                                  </Button>
                                )}

                                <Button
                                  type="button"
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => handleDeleteApplication(app.id)}
                                  className="h-8 w-8 text-muted-foreground hover:text-destructive rounded-lg"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between px-4 py-3 border-t border-border">
                  <span className="text-xs text-muted-foreground">
                    Page {page} of {totalPages}
                  </span>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => p - 1)}
                      className="h-8 rounded-lg text-xs"
                    >
                      Previous
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={page >= totalPages}
                      onClick={() => setPage((p) => p + 1)}
                      className="h-8 rounded-lg text-xs"
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════════
            TAB 2: ENTRANCE EXAM SCHEDULING (Class-wise & Stream-wise)
           ═══════════════════════════════════════════════════════════════ */}
        {activeTab === "schedule" && (
          <Card className="rounded-2xl border-border shadow-sm max-w-4xl mx-auto">
            <CardHeader className="border-b border-border/60 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-purple-500/10 text-purple-600">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <CardTitle className="text-lg sm:text-xl">
                    Schedule Entrance Assessment & Generate Roll Numbers
                  </CardTitle>
                  <CardDescription>
                    Allocate exam dates, venues, instructions, and sequential roll numbers class-wise, stream-wise, or for selected applicants.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <form onSubmit={handleScheduleExam} className="space-y-6">
                {/* Scheduling Target Mode */}
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Scheduling Target Mode <span className="text-destructive">*</span>
                  </Label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div
                      onClick={() => setScheduleType("class")}
                      className={`p-4 rounded-xl border cursor-pointer transition-all ${
                        scheduleType === "class"
                          ? "border-primary bg-primary/5 ring-2 ring-primary/20 shadow-sm"
                          : "border-border bg-card hover:border-primary/40"
                      }`}
                    >
                      <GraduationCap className="w-5 h-5 text-primary mb-1" />
                      <span className="font-bold text-sm block">Class-wise</span>
                      <span className="text-[11px] text-muted-foreground">
                        Schedule for all verified applicants of specific classes
                      </span>
                    </div>

                    <div
                      onClick={() => setScheduleType("stream")}
                      className={`p-4 rounded-xl border cursor-pointer transition-all ${
                        scheduleType === "stream"
                          ? "border-primary bg-primary/5 ring-2 ring-primary/20 shadow-sm"
                          : "border-border bg-card hover:border-primary/40"
                      }`}
                    >
                      <BookOpen className="w-5 h-5 text-purple-600 mb-1" />
                      <span className="font-bold text-sm block">Stream-wise</span>
                      <span className="text-[11px] text-muted-foreground">
                        Schedule stream batches (Science, Commerce, Arts)
                      </span>
                    </div>

                    <div
                      onClick={() => setScheduleType("selected")}
                      className={`p-4 rounded-xl border cursor-pointer transition-all ${
                        scheduleType === "selected"
                          ? "border-primary bg-primary/5 ring-2 ring-primary/20 shadow-sm"
                          : "border-border bg-card hover:border-primary/40"
                      }`}
                    >
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 mb-1" />
                      <span className="font-bold text-sm block">Selected Students ({selectedIds.length})</span>
                      <span className="text-[11px] text-muted-foreground">
                        Select specific students from the candidate list below
                      </span>
                    </div>
                  </div>
                </div>

                {/* 1. Class / Stream Selector if mode is class or stream */}
                {(scheduleType === "class" || scheduleType === "stream") && (
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold">
                      Select Classes / Streams to Schedule <span className="text-destructive">*</span>
                    </Label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 border border-border p-3 rounded-xl max-h-48 overflow-y-auto">
                      {streams.map((st) => {
                        const isChecked = targetStreamIds.includes(st.id);
                        return (
                          <label
                            key={st.id}
                            className={`flex items-center gap-2 p-2 rounded-lg text-xs cursor-pointer border ${
                              isChecked
                                ? "bg-primary/10 border-primary text-foreground font-semibold"
                                : "bg-card border-border text-muted-foreground hover:text-foreground"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setTargetStreamIds((prev) => [...prev, st.id]);
                                } else {
                                  setTargetStreamIds((prev) => prev.filter((id) => id !== st.id));
                                }
                              }}
                              className="rounded text-primary focus:ring-primary"
                            />
                            <span className="truncate">{st.name}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 2. Direct Student Selection Box if mode is selected */}
                {scheduleType === "selected" && (
                  <div className="space-y-3 p-4 rounded-xl border border-primary/25 bg-primary/5 shadow-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1">
                      <div className="space-y-0.5">
                        <Label className="text-sm font-bold text-foreground flex items-center gap-2">
                          <Users className="w-4 h-4 text-primary" />
                          Select Students / Candidates for Entrance Exam <span className="text-destructive">*</span>
                        </Label>
                        <p className="text-xs text-muted-foreground">
                          Check the students who should be included in this examination schedule.
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={selectedIds.length > 0 ? "default" : "outline"}
                          className="text-xs font-semibold px-2.5 py-1"
                        >
                          {selectedIds.length} Student(s) Selected
                        </Badge>
                        {filteredScheduleCandidates.length > 0 && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              const allIds = filteredScheduleCandidates.map((c) => c.id);
                              const isAllSelected = allIds.every((id) => selectedIds.includes(id));
                              if (isAllSelected) {
                                setSelectedIds((prev) => prev.filter((id) => !allIds.includes(id)));
                              } else {
                                setSelectedIds((prev) => Array.from(new Set([...prev, ...allIds])));
                              }
                            }}
                            className="h-7 text-xs font-semibold px-2.5"
                          >
                            {filteredScheduleCandidates.every((c) => selectedIds.includes(c.id))
                              ? "Deselect All"
                              : "Select All"}
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Filter & Search Bar */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-3" />
                        <Input
                          value={scheduleCandidateSearch}
                          onChange={(e) => setScheduleCandidateSearch(e.target.value)}
                          placeholder="Search student name, mobile, application ID..."
                          className="h-9 pl-8 text-xs bg-background rounded-lg"
                        />
                      </div>
                      <Select
                        value={scheduleCandidateStreamId}
                        onValueChange={(val) => setScheduleCandidateStreamId(val)}
                      >
                        <SelectTrigger className="h-9 text-xs bg-background rounded-lg">
                          <SelectValue placeholder="All Classes / Streams" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Classes / Streams</SelectItem>
                          {streams.map((st) => (
                            <SelectItem key={st.id} value={String(st.id)}>
                              {st.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Candidates Scrollable List */}
                    <div className="border border-border rounded-xl bg-background max-h-64 overflow-y-auto divide-y divide-border/60">
                      {loadingScheduleCandidates ? (
                        <div className="p-8 text-center text-xs text-muted-foreground flex items-center justify-center gap-2">
                          <Loader2 className="w-4 h-4 animate-spin text-primary" />
                          Loading students...
                        </div>
                      ) : filteredScheduleCandidates.length === 0 ? (
                        <div className="p-8 text-center text-xs text-muted-foreground space-y-1">
                          <AlertCircle className="w-5 h-5 mx-auto text-muted-foreground/60 mb-1" />
                          <p className="font-semibold text-foreground">No students found</p>
                          <p>Try searching another keyword or changing the Academic Session filter.</p>
                        </div>
                      ) : (
                        filteredScheduleCandidates.map((c) => {
                          const isChecked = selectedIds.includes(c.id);
                          return (
                            <div
                              key={c.id}
                              onClick={() => {
                                if (isChecked) {
                                  setSelectedIds((prev) => prev.filter((id) => id !== c.id));
                                } else {
                                  setSelectedIds((prev) => [...prev, c.id]);
                                }
                              }}
                              className={`p-3 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                                isChecked
                                  ? "bg-primary/10 hover:bg-primary/15"
                                  : "hover:bg-muted/40"
                              }`}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => {}}
                                  className="rounded text-primary focus:ring-primary w-4 h-4 cursor-pointer"
                                />
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span className="font-bold text-xs text-foreground truncate">
                                      {c.applicant_name}
                                    </span>
                                    <span className="font-mono text-[10px] text-primary px-1.5 py-0.2 bg-primary/10 rounded font-semibold">
                                      {c.application_no}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2 text-[11px] text-muted-foreground mt-0.5">
                                    <span>{c.stream?.name || "Class"}</span>
                                    <span>•</span>
                                    <span>Session: {c.session?.name || "—"}</span>
                                    {c.mobile && (
                                      <>
                                        <span>•</span>
                                        <span>Ph: {c.mobile}</span>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                {c.roll_no ? (
                                  <Badge variant="outline" className="text-[10px] font-mono border-purple-300 text-purple-700 bg-purple-50">
                                    Roll: {c.roll_no}
                                  </Badge>
                                ) : (
                                  <span className="text-[10px] text-muted-foreground italic">
                                    New Roll No
                                  </span>
                                )}
                                <Badge
                                  className={`text-[10px] font-semibold capitalize ${
                                    c.screening_status === "admit_card_issued"
                                      ? "bg-purple-100 text-purple-800 border-purple-300"
                                      : c.screening_status === "verified"
                                      ? "bg-blue-100 text-blue-800 border-blue-300"
                                      : "bg-slate-100 text-slate-800 border-slate-300"
                                  }`}
                                >
                                  {c.screening_status.replace(/_/g, " ")}
                                </Badge>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}

                {/* Exam Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">
                      Exam Title / Description <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      value={examTitle}
                      onChange={(e) => setExamTitle(e.target.value)}
                      placeholder="e.g. Annual Entrance Assessment 2026-27"
                      className="h-10 rounded-xl text-xs"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">
                      Examination Center / Venue <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      value={examCenter}
                      onChange={(e) => setExamCenter(e.target.value)}
                      placeholder="e.g. Main Campus - Examination Hall A"
                      className="h-10 rounded-xl text-xs"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">
                      Exam Date & Time <span className="text-destructive">*</span>
                    </Label>
                    <SmartDateTimePicker
                      mode="datetime"
                      value={examDatetime ? new Date(examDatetime.replace(" ", "T")) : undefined}
                      onChange={(date) => {
                        if (date) {
                          const y = date.getFullYear();
                          const m = String(date.getMonth() + 1).padStart(2, "0");
                          const d = String(date.getDate()).padStart(2, "0");
                          const h = String(date.getHours()).padStart(2, "0");
                          const min = String(date.getMinutes()).padStart(2, "0");
                          setExamDatetime(`${y}-${m}-${d}T${h}:${min}`);
                        } else {
                          setExamDatetime("");
                        }
                      }}
                      placeholder="Select exam date & time"
                      inputClassName="h-10 rounded-xl text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">
                      Reporting Time <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      value={examReportingTime}
                      onChange={(e) => setExamReportingTime(e.target.value)}
                      placeholder="e.g. 09:00 AM (30 min prior)"
                      className="h-10 rounded-xl text-xs"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">
                      Roll Number Prefix
                    </Label>
                    <Input
                      value={rollPrefix}
                      onChange={(e) => setRollPrefix(e.target.value)}
                      placeholder="ENT-2026-"
                      className="h-10 rounded-xl text-xs font-mono"
                    />
                    <p className="text-[11px] text-muted-foreground">
                      Sequential 5-digit roll number will be generated (e.g. ENT-2026-00001).
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Academic Session Filter</Label>
                    <Select
                      value={examSessionId}
                      onValueChange={(val) => {
                        setExamSessionId(val);
                        const matched = settings?.sessions?.find((s) => String(s.id) === val);
                        if (matched) {
                          const startYr = matched.start_year || parseInt(matched.name.split("-")[0]) || new Date().getFullYear();
                          const shortEnd = matched.end_year ? String(matched.end_year).slice(-2) : String(startYr + 1).slice(-2);
                          setRollPrefix(`ENT-${startYr}-`);
                          setExamTitle(`Entrance Examination ${startYr}-${shortEnd}`);
                        }
                      }}
                    >
                      <SelectTrigger className="h-10 rounded-xl text-xs">
                        <SelectValue placeholder="All Sessions" />
                      </SelectTrigger>
                      <SelectContent>
                        {settings?.sessions?.map((s) => (
                          <SelectItem key={s.id} value={String(s.id)}>
                            {s.name} {s.is_current ? "(Current)" : ""}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Instructions */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Admit Card Guidelines / Instructions</Label>
                  <Textarea
                    rows={4}
                    value={examInstructions}
                    onChange={(e) => setExamInstructions(e.target.value)}
                    className="rounded-xl text-xs"
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <Button
                    type="submit"
                    disabled={isScheduling}
                    className="rounded-xl px-6 font-bold shadow-md"
                  >
                    {isScheduling ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        Generating Schedules & Admit Cards...
                      </>
                    ) : (
                      <>
                        <IdCard className="w-4 h-4 mr-2" />
                        Schedule Exam & Issue Admit Cards
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* ═══════════════════════════════════════════════════════════════
            TAB 3: RESULTS & MERIT LIST (Marks Entry & Admit Action)
           ═══════════════════════════════════════════════════════════════ */}
        {activeTab === "results" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-foreground">Entrance Examination Merit List</h2>
                <p className="text-xs text-muted-foreground">
                  Record exam marks, assign ranks, and mark candidates as Selected, Waitlisted, or Rejected. Selected candidates can be immediately admitted with custom fee profiles.
                </p>
              </div>
              <Button
                type="button"
                onClick={handlePublishResults}
                disabled={isPublishingResults || resultsRows.length === 0}
                className="rounded-xl font-bold bg-primary shadow-sm"
              >
                {isPublishingResults ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Publishing...
                  </>
                ) : (
                  <>
                    <Award className="w-4 h-4 mr-2" />
                    Publish Results ({resultsRows.length})
                  </>
                )}
              </Button>
            </div>

            <Card className="rounded-2xl border-border shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-muted/40">
                    <TableRow>
                      <TableHead className="text-xs font-bold uppercase">Roll No & App ID</TableHead>
                      <TableHead className="text-xs font-bold uppercase">Candidate</TableHead>
                      <TableHead className="text-xs font-bold uppercase">Class / Stream</TableHead>
                      <TableHead className="text-xs font-bold uppercase w-28">Marks (100)</TableHead>
                      <TableHead className="text-xs font-bold uppercase w-24">Rank</TableHead>
                      <TableHead className="text-xs font-bold uppercase w-40">Merit Decision</TableHead>
                      <TableHead className="text-xs font-bold uppercase">Remarks</TableHead>
                      <TableHead className="text-xs font-bold uppercase text-right">Admit</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {resultsRows.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="h-32 text-center text-muted-foreground text-xs">
                          No candidates found with scheduled exams. Please schedule exams first from the "Entrance Exam Scheduling" tab.
                        </TableCell>
                      </TableRow>
                    ) : (
                      resultsRows.map((row, idx) => {
                        const app = applications.find((a) => a.id === row.id);
                        return (
                          <TableRow key={row.id}>
                            <TableCell>
                              <span className="font-mono text-xs font-bold text-purple-700 dark:text-purple-300 block">
                                {row.roll_no || "Pending"}
                              </span>
                              <span className="text-[11px] text-muted-foreground font-mono block">
                                {row.application_no}
                              </span>
                            </TableCell>

                            <TableCell>
                              <span className="font-semibold text-xs text-foreground block">
                                {row.applicant_name}
                              </span>
                            </TableCell>

                            <TableCell>
                              <span className="text-xs text-foreground block font-medium">
                                {row.stream_name}
                              </span>
                            </TableCell>

                            <TableCell>
                              <Input
                                type="number"
                                min={0}
                                max={100}
                                step="0.5"
                                value={row.exam_marks}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setResultsRows((prev) =>
                                    prev.map((r, i) => (i === idx ? { ...r, exam_marks: val } : r))
                                  );
                                }}
                                placeholder="Marks"
                                className="h-8 rounded-lg text-xs font-mono"
                              />
                            </TableCell>

                            <TableCell>
                              <Input
                                type="number"
                                min={1}
                                value={row.exam_rank}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setResultsRows((prev) =>
                                    prev.map((r, i) => (i === idx ? { ...r, exam_rank: val } : r))
                                  );
                                }}
                                placeholder="Rank"
                                className="h-8 rounded-lg text-xs font-mono"
                              />
                            </TableCell>

                            <TableCell>
                              <Select
                                value={row.screening_status}
                                onValueChange={(val: any) => {
                                  setResultsRows((prev) =>
                                    prev.map((r, i) =>
                                      i === idx ? { ...r, screening_status: val } : r
                                    )
                                  );
                                }}
                              >
                                <SelectTrigger className="h-8 rounded-lg text-xs">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="selected">
                                    <span className="text-emerald-600 font-semibold">Selected</span>
                                  </SelectItem>
                                  <SelectItem value="waitlisted">
                                    <span className="text-orange-500 font-semibold">Waitlisted</span>
                                  </SelectItem>
                                  <SelectItem value="rejected">
                                    <span className="text-destructive font-semibold">Rejected</span>
                                  </SelectItem>
                                  <SelectItem value="exam_completed">
                                    <span className="text-blue-500 font-semibold">Exam Done</span>
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            </TableCell>

                            <TableCell>
                              <Input
                                value={row.exam_remarks}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setResultsRows((prev) =>
                                    prev.map((r, i) =>
                                      i === idx ? { ...r, exam_remarks: val } : r
                                    )
                                  );
                                }}
                                placeholder="Merit remarks"
                                className="h-8 rounded-lg text-xs"
                              />
                            </TableCell>

                            <TableCell className="text-right">
                              {app && app.screening_status === "admitted" ? (
                                <Badge className="bg-teal-600 text-white text-[10px]">
                                  Admitted
                                </Badge>
                              ) : row.screening_status === "selected" && app ? (
                                <Button
                                  type="button"
                                  size="sm"
                                  onClick={() => router.visit(`/admission/applications/new?online_application_id=${app.id}`)}
                                  className="h-7 px-2.5 text-[11px] font-bold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                                  title="Proceed to Regular Admission Form"
                                >
                                  Admit Now
                                </Button>
                              ) : (
                                <span className="text-[11px] text-muted-foreground">—</span>
                              )}
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            </Card>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════════
            TAB 4: TRANSACTION LOGS
           ═══════════════════════════════════════════════════════════════ */}
        {activeTab === "transactions" && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-foreground">Online Payment Transactions</h2>
                <p className="text-xs text-muted-foreground">
                  History of online Razorpay transactions for admission application fees.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-muted-foreground" />
                  <Input
                    placeholder="Search ref, order id..."
                    value={txnSearch}
                    onChange={(e) => setTxnSearch(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && fetchTransactions()}
                    className="pl-9 h-9 rounded-xl text-xs w-60"
                  />
                </div>

                <Select
                  value={txnStatus}
                  onValueChange={(val) => {
                    setTxnStatus(val);
                    fetchTransactions();
                  }}
                >
                  <SelectTrigger className="h-9 rounded-xl text-xs w-32">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="success">Success</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Card className="rounded-2xl border-border shadow-sm overflow-hidden">
              <Table>
                <TableHeader className="bg-muted/40">
                  <TableRow>
                    <TableHead className="text-xs font-bold uppercase">Transaction Ref</TableHead>
                    <TableHead className="text-xs font-bold uppercase">Application / Applicant</TableHead>
                    <TableHead className="text-xs font-bold uppercase">Gateway</TableHead>
                    <TableHead className="text-xs font-bold uppercase">Payment ID</TableHead>
                    <TableHead className="text-xs font-bold uppercase">Amount</TableHead>
                    <TableHead className="text-xs font-bold uppercase">Status</TableHead>
                    <TableHead className="text-xs font-bold uppercase">Timestamp</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingTxns ? (
                    <TableRow>
                      <TableCell colSpan={7} className="h-32 text-center">
                        <Loader2 className="w-6 h-6 animate-spin mx-auto text-primary mb-2" />
                        <span className="text-xs text-muted-foreground">Loading transaction logs...</span>
                      </TableCell>
                    </TableRow>
                  ) : transactions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="h-32 text-center text-muted-foreground text-xs">
                        No online transactions recorded yet.
                      </TableCell>
                    </TableRow>
                  ) : (
                    transactions.map((tx: any) => (
                      <TableRow key={tx.id}>
                        <TableCell className="font-mono text-xs font-bold text-foreground">
                          {tx.transaction_ref}
                        </TableCell>
                        <TableCell>
                          <span className="font-mono text-xs font-semibold text-primary block">
                            {tx.application?.application_no || "—"}
                          </span>
                          <span className="text-[11px] text-muted-foreground block">
                            {tx.application?.applicant_name || "Applicant"}
                          </span>
                        </TableCell>
                        <TableCell className="uppercase text-xs font-bold text-muted-foreground">
                          {tx.gateway}
                        </TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          {tx.gateway_payment_id || tx.gateway_order_id || "—"}
                        </TableCell>
                        <TableCell className="font-bold text-xs text-foreground">
                          ₹{tx.amount}
                        </TableCell>
                        <TableCell>
                          {tx.status === "success" ? (
                            <Badge className="bg-emerald-600 text-white text-[10px]">Success</Badge>
                          ) : tx.status === "failed" ? (
                            <Badge variant="destructive" className="text-[10px]">Failed</Badge>
                          ) : (
                            <Badge variant="outline" className="text-amber-600 text-[10px]">Pending</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {tx.paid_at || tx.created_at || "—"}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </Card>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════════
            TAB 5: PORTAL SETTINGS & FEES
           ═══════════════════════════════════════════════════════════════ */}
        {activeTab === "settings" && settings && (
          <Card className="rounded-2xl border-border shadow-sm max-w-3xl mx-auto">
            <CardHeader className="border-b border-border/60 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-primary/10 text-primary">
                  <SettingsIcon className="w-5 h-5" />
                </div>
                <div>
                  <CardTitle className="text-lg sm:text-xl">
                    Online Admission Portal Settings
                  </CardTitle>
                  <CardDescription>
                    Configure public admission availability, active session, application fee amount, and Razorpay gateway.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <form onSubmit={handleSaveSettings} className="space-y-6">
                {/* 1. Admission Open Toggle */}
                <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-card">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-bold text-foreground">Online Admission Open</Label>
                    <p className="text-xs text-muted-foreground">
                      Enable or pause incoming applications on the public website (/apply).
                    </p>
                  </div>
                  <Switch
                    checked={settings.online_admission_open}
                    onCheckedChange={(checked) =>
                      setSettings((prev: any) => ({ ...prev, online_admission_open: checked }))
                    }
                  />
                </div>

                {/* 2. Active Academic Sessions Picker (Multi-select 2-3 sessions) */}
                <div className="p-4 rounded-xl border border-border bg-card space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <Label className="text-sm font-bold text-foreground">
                        Active Online Admission Sessions <span className="text-destructive">*</span>
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        Select which academic sessions to enable for online registration (e.g. 2–3 sessions). Only activated sessions will appear in the application form dropdown on the website.
                      </p>
                    </div>
                    <Badge variant="secondary" className="w-fit text-xs font-semibold px-2.5 py-1">
                      {settings.online_admission_session_ids?.length || 0} Session(s) Active
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 pt-1">
                    {settings.sessions?.map((s) => {
                      const selectedIds = settings.online_admission_session_ids || [];
                      const isSelected = selectedIds.includes(s.id);
                      const isDefault = settings.online_admission_session_id === s.id;

                      return (
                        <div
                          key={s.id}
                          onClick={() => {
                            let nextIds: number[];
                            if (isSelected) {
                              if (selectedIds.length <= 1) {
                                toast.error("At least one session must remain active.");
                                return;
                              }
                              nextIds = selectedIds.filter((id) => id !== s.id);
                            } else {
                              nextIds = [...selectedIds, s.id];
                            }
                            setSettings((prev: any) => ({
                              ...prev,
                              online_admission_session_ids: nextIds,
                              online_admission_session_id: isDefault
                                ? nextIds[0]
                                : prev.online_admission_session_id,
                            }));
                          }}
                          className={`p-3 rounded-xl border cursor-pointer transition-all flex flex-col justify-between gap-2.5 ${
                            isSelected
                              ? "border-primary bg-primary/5 ring-1 ring-primary/30 shadow-xs"
                              : "border-border bg-muted/20 opacity-70 hover:opacity-100 hover:border-border"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => {}}
                                className="rounded text-primary focus:ring-primary w-4 h-4 cursor-pointer"
                              />
                              <div>
                                <span className="text-xs font-bold block">{s.name}</span>
                                {s.is_current ? (
                                  <span className="text-[10px] text-primary font-semibold">Current Session</span>
                                ) : (
                                  <span className="text-[10px] text-muted-foreground font-medium">Upcoming / Other</span>
                                )}
                              </div>
                            </div>
                            {isSelected && (
                              <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                            )}
                          </div>

                          {isSelected && (
                            <div className="flex items-center justify-between pt-1.5 border-t border-primary/20">
                              <span className="text-[10px] text-muted-foreground">
                                {isDefault ? "Default Pre-selected" : "Enabled on Portal"}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSettings((prev: any) => ({
                                    ...prev,
                                    online_admission_session_id: s.id,
                                  }));
                                }}
                                className={`text-[10px] px-2 py-0.5 rounded font-semibold transition-colors ${
                                  isDefault
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-muted text-muted-foreground hover:bg-primary/20 hover:text-primary"
                                }`}
                              >
                                {isDefault ? "★ Default" : "Make Default"}
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Application Fee Configuration */}
                <div className="p-4 rounded-xl border border-border bg-card space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label className="text-sm font-bold text-foreground">
                        Charge Online Application Fee
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        When enabled, applicants are required to pay this application processing charge.
                      </p>
                    </div>
                    <Switch
                      checked={settings.online_application_fee_enabled}
                      onCheckedChange={(checked) =>
                        setSettings((prev: any) => ({
                          ...prev,
                          online_application_fee_enabled: checked,
                        }))
                      }
                    />
                  </div>

                  {settings.online_application_fee_enabled && (
                    <div className="space-y-1.5 pt-2 border-t border-border/60">
                      <Label className="text-xs font-semibold">
                        Application Fee Amount (₹) <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        type="number"
                        min={0}
                        step="10"
                        value={settings.online_application_fee_amount}
                        onChange={(e) =>
                          setSettings((prev: any) => ({
                            ...prev,
                            online_application_fee_amount: Number(e.target.value),
                          }))
                        }
                        className="h-10 rounded-xl text-xs font-bold"
                        required
                      />
                    </div>
                  )}
                </div>

                {/* 4. Razorpay Online Payment Gateway (Kept OFF by default) */}
                <div className="p-4 rounded-xl border border-border bg-card space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <Label className="text-sm font-bold text-foreground">
                          Razorpay Online Payment Gateway
                        </Label>
                        {settings.razorpay_configured ? (
                          <Badge className="bg-emerald-600 text-white text-[10px]">
                            Keys Configured (.env)
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-amber-600 border-amber-300 text-[10px]">
                            Keys Missing in .env
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Allow applicants to pay directly via UPI, NetBanking, Debit/Credit Card. (Disabled by default; applicants pay at school counter).
                      </p>
                    </div>
                    <Switch
                      checked={settings.online_payment_gateway_enabled}
                      onCheckedChange={(checked) =>
                        setSettings((prev: any) => ({
                          ...prev,
                          online_payment_gateway_enabled: checked,
                        }))
                      }
                    />
                  </div>

                  <div className="p-3 rounded-lg bg-muted/40 text-xs text-muted-foreground flex items-center justify-between">
                    <span>Configured Key ID Preview:</span>
                    <span className="font-mono font-bold text-foreground">
                      {settings.razorpay_key_preview}
                    </span>
                  </div>
                </div>

                {/* 5. Default Exam Instructions */}
                <div className="p-4 rounded-xl border border-border bg-card space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Default Admit Card Instructions
                  </Label>
                  <Textarea
                    rows={4}
                    value={settings.online_exam_instructions}
                    onChange={(e) =>
                      setSettings((prev: any) => ({
                        ...prev,
                        online_exam_instructions: e.target.value,
                      }))
                    }
                    className="rounded-xl text-xs"
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <Button
                    type="submit"
                    disabled={savingSettings}
                    className="rounded-xl px-8 font-bold shadow-md"
                  >
                    {savingSettings ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        Saving Settings...
                      </>
                    ) : (
                      "Save Portal Settings"
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* ═══════════════════════════════════════════════════════════════
            REVIEW & VERIFICATION DRAWER
           ═══════════════════════════════════════════════════════════════ */}
        {reviewApp && (
          <Sheet open={Boolean(reviewApp)} onOpenChange={() => setReviewApp(null)}>
            <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
              <SheetHeader className="pb-4 border-b border-border">
                <SheetTitle className="text-lg font-black text-foreground">
                  Applicant Profile Review
                </SheetTitle>
                <SheetDescription>
                  Application No: <span className="font-mono font-bold text-primary">{reviewApp.application_no}</span>
                </SheetDescription>
              </SheetHeader>

              <div className="py-6 space-y-6">
                {/* Photo & Core Header */}
                <div className="flex items-center gap-4 bg-muted/30 p-4 rounded-2xl border border-border">
                  <div className="relative w-16 h-16 shrink-0">
                    {reviewApp.photo_url ? (
                      <img
                        src={resolveAssetUrl(reviewApp.photo_url)}
                        alt={reviewApp.applicant_name}
                        className="w-16 h-16 rounded-2xl object-cover border-2 border-primary/20 shadow-sm"
                        onError={(e) => {
                          (e.currentTarget as HTMLElement).style.display = "none";
                          const fb = e.currentTarget.parentElement?.querySelector(".review-avatar-fallback") as HTMLElement;
                          if (fb) fb.style.display = "flex";
                        }}
                      />
                    ) : null}
                    <div
                      className={`review-avatar-fallback w-16 h-16 rounded-2xl bg-primary/10 text-primary font-black text-xl items-center justify-center border-2 border-primary/20 shadow-sm ${
                        reviewApp.photo_url ? "hidden" : "flex"
                      }`}
                    >
                      {reviewApp.applicant_name.charAt(0)}
                    </div>
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-foreground">{reviewApp.applicant_name}</h3>
                    <p className="text-xs text-muted-foreground">
                      Applied: <strong className="text-foreground">{reviewApp.stream?.name || "Class"}</strong> • {reviewApp.session?.name}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      DOB: {formatDisplayDate(reviewApp.dob)} • Gender: {reviewApp.gender} • Category: {reviewApp.category || "General"}
                    </p>
                  </div>
                </div>

                {/* Parents & Contact */}
                <div className="grid grid-cols-2 gap-4 text-xs bg-card p-4 rounded-2xl border border-border">
                  <div>
                    <span className="text-muted-foreground block text-[11px]">Father's Name</span>
                    <span className="font-semibold text-foreground">{reviewApp.father_name}</span>
                    {reviewApp.father_mobile && (
                      <span className="text-muted-foreground block font-mono">{reviewApp.father_mobile}</span>
                    )}
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-[11px]">Mother's Name</span>
                    <span className="font-semibold text-foreground">{reviewApp.mother_name}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-[11px]">Candidate Mobile</span>
                    <span className="font-semibold text-foreground font-mono">{reviewApp.mobile}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-[11px]">Email</span>
                    <span className="font-semibold text-foreground truncate block">{reviewApp.email}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-[11px]">Aadhaar Number</span>
                    <span className="font-mono text-foreground font-semibold">{reviewApp.aadhaar_no || "—"}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-[11px]">Previous School & Marks</span>
                    <span className="text-foreground font-medium">
                      {reviewApp.previous_school_name || "—"}{" "}
                      {reviewApp.previous_marks ? `(${reviewApp.previous_marks}%)` : ""}
                    </span>
                  </div>
                </div>

                {/* Requested Facilities & Services */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Requested School Facilities & Services
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Transport / Bus */}
                    <div
                      className={`p-3.5 rounded-2xl border transition-all ${
                        reviewApp.transport_required || reviewApp.services_data?.transport_required
                          ? "border-amber-500/40 bg-amber-50/50 dark:bg-amber-950/20"
                          : "border-border bg-card"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5">
                          <div
                            className={`p-2 rounded-xl mt-0.5 ${
                              reviewApp.transport_required || reviewApp.services_data?.transport_required
                                ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                                : "bg-muted text-muted-foreground"
                            }`}
                          >
                            <Bus className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="text-xs font-bold block text-foreground">School Transport / Bus</span>
                            <span className="text-[11px] text-muted-foreground block mt-0.5">
                              {reviewApp.transport_required || reviewApp.services_data?.transport_required
                                ? "Applicant opted for school bus commute"
                                : "Not requested (Self commute)"}
                            </span>
                          </div>
                        </div>
                        {reviewApp.transport_required || reviewApp.services_data?.transport_required ? (
                          <Badge className="bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-bold">
                            Requested
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-muted-foreground text-[10px]">
                            Not Needed
                          </Badge>
                        )}
                      </div>
                    </div>

                    {/* Hostel Accommodation */}
                    <div
                      className={`p-3.5 rounded-2xl border transition-all ${
                        reviewApp.hostel_required || reviewApp.services_data?.hostel_required
                          ? "border-purple-500/40 bg-purple-50/50 dark:bg-purple-950/20"
                          : "border-border bg-card"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5">
                          <div
                            className={`p-2 rounded-xl mt-0.5 ${
                              reviewApp.hostel_required || reviewApp.services_data?.hostel_required
                                ? "bg-purple-500/15 text-purple-600 dark:text-purple-400"
                                : "bg-muted text-muted-foreground"
                            }`}
                          >
                            <Building2 className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="text-xs font-bold block text-foreground">Hostel Accommodation</span>
                            <span className="text-[11px] text-muted-foreground block mt-0.5">
                              {reviewApp.hostel_required || reviewApp.services_data?.hostel_required
                                ? "Applicant opted for residential hostel"
                                : "Not requested (Day scholar)"}
                            </span>
                          </div>
                        </div>
                        {reviewApp.hostel_required || reviewApp.services_data?.hostel_required ? (
                          <Badge className="bg-purple-600 hover:bg-purple-700 text-white text-[10px] font-bold">
                            Requested
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-muted-foreground text-[10px]">
                            Not Needed
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Uploaded Documents Preview Links */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Uploaded Supporting Documents
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Marksheet */}
                    <div className="p-3 rounded-xl border border-border bg-card flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-primary" />
                        <span className="text-xs font-semibold">Marksheet</span>
                      </div>
                      {reviewApp.document_marksheet_url ? (
                        <a
                          href={resolveAssetUrl(reviewApp.document_marksheet_url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-primary font-bold hover:underline inline-flex items-center gap-1"
                        >
                          View <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-[11px] text-muted-foreground italic">Not attached</span>
                      )}
                    </div>

                    {/* TC */}
                    <div className="p-3 rounded-xl border border-border bg-card flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-purple-600" />
                        <span className="text-xs font-semibold">Transfer Cert (TC)</span>
                      </div>
                      {reviewApp.document_tc_url ? (
                        <a
                          href={resolveAssetUrl(reviewApp.document_tc_url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-primary font-bold hover:underline inline-flex items-center gap-1"
                        >
                          View <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-[11px] text-muted-foreground italic">Not attached</span>
                      )}
                    </div>

                    {/* Aadhaar */}
                    <div className="p-3 rounded-xl border border-border bg-card flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <IdCard className="w-4 h-4 text-emerald-600" />
                        <span className="text-xs font-semibold">Aadhaar Card</span>
                      </div>
                      {reviewApp.document_aadhaar_url ? (
                        <a
                          href={resolveAssetUrl(reviewApp.document_aadhaar_url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-primary font-bold hover:underline inline-flex items-center gap-1"
                        >
                          View <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-[11px] text-muted-foreground italic">Not attached</span>
                      )}
                    </div>

                    {/* Photo */}
                    <div className="p-3 rounded-xl border border-border bg-card flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <UserCheck className="w-4 h-4 text-blue-600" />
                        <span className="text-xs font-semibold">Passport Photo</span>
                      </div>
                      {reviewApp.photo_url ? (
                        <a
                          href={resolveAssetUrl(reviewApp.photo_url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-primary font-bold hover:underline inline-flex items-center gap-1"
                        >
                          View <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-[11px] text-muted-foreground italic">Not attached</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Verification Decision */}
                <div className="space-y-4 pt-4 border-t border-border">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Document Verification Decision
                  </h4>

                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      type="button"
                      variant={verifyStatus === "verified" ? "default" : "outline"}
                      onClick={() => setVerifyStatus("verified")}
                      className={`gap-2 rounded-xl text-xs font-bold ${
                        verifyStatus === "verified" ? "bg-emerald-600 hover:bg-emerald-700 text-white" : ""
                      }`}
                    >
                      <UserCheck className="w-4 h-4" />
                      Mark as Verified
                    </Button>

                    <Button
                      type="button"
                      variant={verifyStatus === "rejected" ? "default" : "outline"}
                      onClick={() => setVerifyStatus("rejected")}
                      className={`gap-2 rounded-xl text-xs font-bold ${
                        verifyStatus === "rejected" ? "bg-destructive hover:bg-destructive/90 text-white" : ""
                      }`}
                    >
                      <UserX className="w-4 h-4" />
                      Decline / Reject
                    </Button>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Admin Notes / Remarks</Label>
                    <Textarea
                      rows={3}
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      placeholder="e.g. All documents verified. Eligible for entrance test."
                      className="rounded-xl text-xs"
                    />
                  </div>

                  {reviewApp.roll_no && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setAdmitCardApp(reviewApp)}
                      className="w-full gap-2 text-xs font-bold text-purple-700 dark:text-purple-300 border-purple-300 bg-purple-50 dark:bg-purple-950/40 hover:bg-purple-100"
                    >
                      <Printer className="w-4 h-4" />
                      View & Print Official Admit Card (Roll: {reviewApp.roll_no})
                    </Button>
                  )}

                  <Button
                    type="button"
                    onClick={handleVerifySubmit}
                    disabled={savingVerify}
                    className="w-full h-11 rounded-xl font-bold shadow-md"
                  >
                    {savingVerify ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        Updating Status...
                      </>
                    ) : (
                      "Save Verification Status"
                    )}
                  </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        )}

        {/* ═══════════════════════════════════════════════════════════════
            ADMISSION CONVERSION MODAL (Fee Profile Selector)
           ═══════════════════════════════════════════════════════════════ */}
        {admitCandidate && (
          <Dialog open={Boolean(admitCandidate)} onOpenChange={() => setAdmitCandidate(null)}>
            <DialogContent className="max-w-lg rounded-2xl">
              <DialogHeader>
                <DialogTitle className="text-lg font-black text-foreground flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-emerald-600" />
                  Convert Candidate to Regular Admission
                </DialogTitle>
                <DialogDescription>
                  This action formally admits the candidate into the school registry, creates a student user account, and links their academic profile.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-2">
                {/* Candidate Summary */}
                <div className="p-4 rounded-xl bg-muted/40 border border-border/80 space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Candidate:</span>
                    <span className="font-bold text-foreground">{admitCandidate.applicant_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Class / Stream:</span>
                    <span className="font-semibold text-foreground">{admitCandidate.stream?.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Roll Number:</span>
                    <span className="font-mono font-bold text-purple-600">{admitCandidate.roll_no || "N/A"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Academic Session:</span>
                    <span className="font-medium text-foreground">{admitCandidate.session?.name}</span>
                  </div>
                  <div className="flex justify-between items-center pt-1.5 border-t border-border/40">
                    <span className="text-muted-foreground">Requested Services:</span>
                    <div className="flex items-center gap-1.5">
                      {admitCandidate.transport_required || admitCandidate.services_data?.transport_required ? (
                        <Badge variant="outline" className="bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30 text-[10px] px-1.5 py-0 gap-1 flex items-center font-semibold">
                          <Bus className="w-3 h-3 text-amber-600" />
                          Transport
                        </Badge>
                      ) : null}
                      {admitCandidate.hostel_required || admitCandidate.services_data?.hostel_required ? (
                        <Badge variant="outline" className="bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/30 text-[10px] px-1.5 py-0 gap-1 flex items-center font-semibold">
                          <Building2 className="w-3 h-3 text-purple-600" />
                          Hostel
                        </Badge>
                      ) : null}
                      {!(admitCandidate.transport_required || admitCandidate.services_data?.transport_required) &&
                       !(admitCandidate.hostel_required || admitCandidate.services_data?.hostel_required) && (
                        <span className="text-muted-foreground text-[11px] italic">None</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Fee Regulation Profile Selection */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-foreground">
                    Assigned Fee Regulation Profile <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    value={selectedFeeProfileId}
                    onValueChange={(val) => setSelectedFeeProfileId(val)}
                  >
                    <SelectTrigger className="h-11 rounded-xl text-xs font-semibold">
                      <SelectValue placeholder="Select Fee Regulation Profile" />
                    </SelectTrigger>
                    <SelectContent>
                      {settings?.fee_profiles
                        ?.filter((fp) => !admitCandidate.session?.id || !fp.session_id || fp.session_id === admitCandidate.session.id)
                        ?.map((fp) => (
                          <SelectItem key={fp.id} value={String(fp.id)}>
                            {fp.name} {fp.session?.name ? `(${fp.session.name})` : ""} {fp.is_default ? "— (Default)" : ""}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  <p className="text-[11px] text-muted-foreground">
                    Fee profile auto-suggested based on candidate's class. You can customize fees and services in the step-by-step form.
                  </p>
                </div>

                {/* Admission Date */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Admission Date</Label>
                  <SmartDateTimePicker
                    mode="date"
                    value={admissionDate ? new Date(admissionDate) : undefined}
                    onChange={(date) => {
                      if (date) {
                        const y = date.getFullYear();
                        const m = String(date.getMonth() + 1).padStart(2, "0");
                        const d = String(date.getDate()).padStart(2, "0");
                        setAdmissionDate(`${y}-${m}-${d}`);
                      } else {
                        setAdmissionDate("");
                      }
                    }}
                    placeholder="Select admission date"
                    inputClassName="h-10 rounded-xl text-xs"
                  />
                </div>

                {/* Remarks */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Admission Remarks</Label>
                  <Input
                    value={admissionRemarks}
                    onChange={(e) => setAdmissionRemarks(e.target.value)}
                    placeholder="Entrance test merit admission..."
                    className="h-10 rounded-xl text-xs"
                  />
                </div>
              </div>

              <DialogFooter className="flex-col sm:flex-row gap-2 pt-2 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setAdmitCandidate(null)}
                  className="rounded-xl text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    router.visit(`/admission/applications/new?online_application_id=${admitCandidate.id}`);
                  }}
                  className="rounded-xl font-bold bg-primary hover:bg-primary/90 text-white text-xs shadow-md gap-1.5"
                >
                  <GraduationCap className="w-4 h-4" />
                  Proceed to Step-by-Step Form (Next, Next)
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={handleConfirmAdmission}
                  disabled={convertingAdmission}
                  className="rounded-xl font-semibold text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 text-xs"
                >
                  {convertingAdmission ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-1.5" />
                      Enrolling...
                    </>
                  ) : (
                    "Quick One-Click Admit"
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}

        {/* ═══════════════════════════════════════════════════════════════
            ADMIN ADMIT CARD VIEW & PRINT MODAL
           ═══════════════════════════════════════════════════════════════ */}
        {admitCardApp && (
          <Dialog open={Boolean(admitCardApp)} onOpenChange={() => setAdmitCardApp(null)}>
            <DialogContent className="sm:max-w-[880px] md:max-w-4xl lg:max-w-5xl w-[96vw] max-h-[94vh] flex flex-col p-0 rounded-2xl overflow-hidden bg-background shadow-2xl border border-border print:p-0 print:border-none print:shadow-none print:max-w-none">
              <DialogHeader className="p-4 sm:px-6 border-b border-border flex flex-row items-center justify-between shrink-0 bg-background/95 backdrop-blur z-20 print:hidden pr-14">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-purple-500/10 text-purple-600 border border-purple-200 shrink-0">
                    <Printer className="w-5 h-5" />
                  </div>
                  <div>
                    <DialogTitle className="text-base font-bold text-foreground">
                      Official Admit Card Preview & Print
                    </DialogTitle>
                    <DialogDescription className="text-xs text-muted-foreground flex flex-wrap items-center gap-2 mt-0.5">
                      <span className="font-semibold text-foreground">{admitCardApp.applicant_name}</span>
                      <span>•</span>
                      <span className="font-mono font-bold text-purple-600">Roll: {admitCardApp.roll_no || "Pending"}</span>
                      <span>•</span>
                      <span className="font-mono">{admitCardApp.application_no}</span>
                    </DialogDescription>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    onClick={() => triggerAdmitCardPrint("admit-card-print-area")}
                    size="sm"
                    className="rounded-xl font-bold gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm cursor-pointer px-4"
                  >
                    <Printer className="w-4 h-4" />
                    Print Admit Card
                  </Button>
                </div>
              </DialogHeader>

              <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-100/80 dark:bg-slate-900/50 print:p-0 print:bg-white flex justify-center">
                <div className="w-full max-w-[820px] shadow-lg bg-white">
                  <EntranceExamAdmitCard
                    admitCard={{
                      application_no: admitCardApp.application_no,
                      roll_no: admitCardApp.roll_no,
                      applicant_name: admitCardApp.applicant_name,
                      father_name: admitCardApp.father_name,
                      mother_name: admitCardApp.mother_name,
                      dob: admitCardApp.dob,
                      gender: admitCardApp.gender,
                      category: admitCardApp.category,
                      class_name: admitCardApp.stream?.name || "Class",
                      session_name: admitCardApp.session?.name || "",
                      photo_url: admitCardApp.photo_url,
                      exam_title: admitCardApp.exam_title,
                      exam_center: admitCardApp.exam_center,
                      exam_datetime: admitCardApp.exam_datetime,
                      exam_reporting_time: admitCardApp.exam_reporting_time,
                      exam_instructions: admitCardApp.exam_instructions,
                    }}
                    branding={settings?.branding}
                  />
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </>
  );
}
