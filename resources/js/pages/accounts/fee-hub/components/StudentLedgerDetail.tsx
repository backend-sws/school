import React, { useState, useEffect, useMemo, useRef } from "react";
import { usePage } from "@inertiajs/react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getInstitutionLabels } from "@/constants/scopeTypeDisplay";
import api from "@/lib/api/api";
import R2Api from "@/lib/api/r2Api";
import {
    Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    CreditCard, AlertCircle, Mail, Bell, Link2, Download, CheckCircle2, Check, Receipt, Send, Loader2, CalendarRange, RotateCcw, AlertTriangle, User, Calendar, Pencil, Zap, Layers, Plus, CheckSquare, ChevronLeft, ChevronRight, MoveHorizontal, Wallet, BusFront, Building2, GraduationCap, Users
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter
} from "@/components/ui/dialog";
import {
    Tooltip, TooltipContent, TooltipProvider, TooltipTrigger,
} from "@/components/ui/tooltip";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import Each from "@/components/Each";
import PaymentCollectModal from "@/pages/accounts/fee-hub/components/PaymentCollectModal";
import AdvancePaymentModal from "@/pages/accounts/fee-hub/components/AdvancePaymentModal";
import RevertPaymentModal from "@/pages/accounts/fee-hub/components/RevertPaymentModal";
import { useAuth } from "@/hooks/use-can";


import {
    LEDGER_HERO_PILLS,
    LEDGER_HERO_ACTIONS,
    ADMISSION_METRICS,
    MATRIX_STATIC_COLUMNS,
    MATRIX_ADMISSION_COLUMNS,
    MATRIX_SUMMARY_COLUMNS,
    ONE_TIME_COLUMNS,
    getContextCards,
    resolveValue,
    formatCurrency,
    type HeroPillConfig,
    type ContextCardConfig,
    type AdmissionMetricConfig,
    type HeroActionConfig,
} from "@/constants/accounts/ledgerDetailConfig";

// ─── Sub-Components ──────────────────────────────────────────────────────────

/** Config-driven hero info pill */
function HeroPill({ config, student }: { config: HeroPillConfig; student: any }) {
    const value = resolveValue(student, config.valuePath, config.fallbackPaths);
    if (config.conditional && !value) return null;
    const Icon = config.icon;

    return (
        <div className={cn(
            "flex items-center gap-1.5 px-3 py-1.5 rounded-lg shadow-sm",
            config.variant === "primary"
                ? "bg-primary/5 border border-primary/20 text-primary"
                : "bg-background border"
        )}>
            {Icon && <Icon className="size-3.5" />}
            {config.label && (
                <span className="text-[9px] font-black uppercase tracking-widest opacity-40">{config.label}</span>
            )}
            <span className={cn("text-xs font-bold", !config.icon && "font-mono")}>{value || "N/A"}</span>
        </div>
    );
}

/** Config-driven context card */
function ContextCard({ config, student, classInfo }: { config: ContextCardConfig; student: any; classInfo: any }) {
    // Merge classInfo into student for unified path resolution
    const merged = { ...student, __classInfo: classInfo };
    const value = resolveValue(merged, config.valuePath, config.fallbackPaths);
    const sectionSuffix = classInfo?.section ? ` • ${classInfo.section}` : "";
    const displayValue = config.key === "class" ? `${value || "N/A"}${sectionSuffix}` : (value || "N/A");
    const Icon = config.icon;

    return (
        <Card className="rounded-2xl border shadow-sm">
            <CardContent className="p-5 flex items-center gap-4">
                <div className="size-12 rounded-xl bg-muted flex items-center justify-center">
                    <Icon className="size-5 text-muted-foreground" />
                </div>
                <div className={cn("min-w-0", config.format === "truncate" && "overflow-hidden")}>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{config.label}</p>
                    <p className={cn(
                        "font-bold text-foreground",
                        config.format === "truncate" && "truncate",
                        config.format === "mono" && "font-mono"
                    )}>
                        {displayValue}
                    </p>
                </div>
            </CardContent>
        </Card>
    );
}

/** Config-driven admission metric cell */
function AdmissionMetric({ config, data }: { config: AdmissionMetricConfig; data: any }) {
    const value = Number(data?.[config.field] ?? 0);
    const isDueField = config.key === "due";
    const colorClass = isDueField ? (value > 0 ? "text-rose-600" : "text-emerald-600") : config.colorClass;

    return (
        <div className="p-4 space-y-1">
            <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">{config.label}</p>
            <p className={cn("text-lg font-black tabular-nums", colorClass)}>
                {config.prefix || ""}₹{value.toLocaleString()}
            </p>
        </div>
    );
}

// ─── Row Action Buttons ──────────────────────────────────────────────────────

interface RowActionHandlers {
    resendReceipt: (paymentId: number, via: "email" | "push") => void;
    downloadReceipt: (paymentId: number) => void;
    copyLink: (studentId: number) => void;
    sendReminder: (period: string, type: "due_soon" | "overdue", via?: "email" | "push") => void;
    revertPayment?: (row: any) => void;
    revertAdHoc?: (charge: any) => void;
    canDownloadReceipt?: boolean;
    canRevertPayment?: boolean;
    canRevertAdHoc?: boolean;
}

function PaidRowActions({ row, handlers }: { row: any; handlers: RowActionHandlers }) {
    const actions = [
        { key: "email", icon: Mail, tooltip: "Email Receipt", color: "hover:bg-blue-50 text-blue-600", onClick: () => handlers.resendReceipt(row.payment_id, "email") },
        { key: "push", icon: Bell, tooltip: "Push Receipt", color: "hover:bg-purple-50 text-purple-600", onClick: () => handlers.resendReceipt(row.payment_id, "push") },
        ...(handlers.canDownloadReceipt !== false ? [{
            key: "download",
            icon: Download,
            tooltip: "Download PDF",
            color: "hover:bg-amber-50 text-amber-600",
            onClick: () => handlers.downloadReceipt(row.payment_id)
        }] : []),
        { key: "link", icon: Link2, tooltip: "Copy Receipt Link", color: "hover:bg-slate-100 text-slate-600", onClick: () => handlers.copyLink(row.payment_id) },
        ...(handlers.revertPayment && handlers.canRevertPayment !== false && !row.is_credit_settled ? [{
            key: "undo",
            icon: RotateCcw,
            tooltip: "Undo / Revert Payment (With Reason)",
            color: "hover:bg-rose-50 text-rose-500 hover:text-rose-600",
            onClick: () => handlers.revertPayment!(row),
        }] : []),
        ...(handlers.revertAdHoc && handlers.canRevertAdHoc !== false && row.ad_hoc_charges && row.ad_hoc_charges.length > 0 ? row.ad_hoc_charges.map((charge: any) => ({
            key: `revert-adhoc-${charge.id}`,
            icon: RotateCcw,
            tooltip: `Revert Ad-Hoc: ${charge.name} (₹${Number(charge.amount).toLocaleString('en-IN')})`,
            color: "hover:bg-amber-50 text-amber-600 hover:text-amber-700",
            onClick: () => handlers.revertAdHoc!(charge),
        })) : []),
    ];
    return (
        <Each
            of={actions}
            keyExtractor={(a) => a.key}
            render={(action) => (
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" className={cn("size-7 rounded-lg", action.color)} onClick={action.onClick}>
                            <action.icon className="size-3.5" />
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>{action.tooltip}</TooltipContent>
                </Tooltip>
            )}
        />
    );
}

function UnpaidRowActions({ row, handlers, isPending }: { row: any; handlers: RowActionHandlers; isPending: boolean }) {
    const isOverdue = row.due_date && new Date(row.due_date) < new Date();
    const type = isOverdue ? "overdue" as const : "due_soon" as const;
    const channels = [
        { key: "email", icon: Mail, tooltip: `Send ${type.replace("_", " ")} reminder via email`, color: "hover:bg-blue-50 text-blue-500" },
        { key: "push", icon: Bell, tooltip: `Send ${type.replace("_", " ")} reminder via push`, color: "hover:bg-purple-50 text-purple-500" },
    ];
    return (
        <div className="flex items-center gap-1">
            <Each
                of={channels}
                keyExtractor={(c) => c.key}
                render={(channel) => (
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                className={cn("size-7 rounded-lg", channel.color)}
                                onClick={() => handlers.sendReminder(row.month_key, type, channel.key as "email" | "push")}
                                disabled={isPending}
                            >
                                {isPending ? <Loader2 className="size-3.5 animate-spin" /> : <channel.icon className="size-3.5" />}
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>{channel.tooltip}</TooltipContent>
                    </Tooltip>
                )}
            />
            {handlers.revertAdHoc && handlers.canRevertAdHoc !== false && row.ad_hoc_charges && row.ad_hoc_charges.length > 0 && (
                row.ad_hoc_charges.map((charge: any) => (
                    <Tooltip key={`revert-adhoc-${charge.id}`}>
                        <TooltipTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="size-7 rounded-lg hover:bg-amber-50 text-amber-600 hover:text-amber-700"
                                onClick={() => handlers.revertAdHoc!(charge)}
                            >
                                <RotateCcw className="size-3.5" />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>Revert Ad-Hoc: {charge.name} (₹{Number(charge.amount).toLocaleString('en-IN')})</TooltipContent>
                    </Tooltip>
                ))
            )}
        </div>
    );
}

// ─── Main Component ──────────────────────────────────────────────────────────

interface StudentLedgerDetailProps {
    studentId?: number;
    onBack?: () => void;
    onLoaded?: (name: string) => void;
    isStudentPortal?: boolean;
    onOpenFamilyLedger?: (studentId: number) => void;
    onSelectSibling?: (studentId: number) => void;
}

export default function StudentLedgerDetail({ studentId, onBack, onLoaded, isStudentPortal, onOpenFamilyLedger, onSelectSibling }: StudentLedgerDetailProps) {
    const { can } = useAuth();
    const canEditFeeLedger = can('edit_fee_ledger') || can('collect_fees');
    const canRevertFeeOverrides = can('revert_fee_overrides') || can('collect_fees') || can('edit_fee_ledger');
    const canViewAdHoc = can('view_adhoc_charges') || can('view_student_ledger') || can('view_fee_dues') || can('collect_fees');
    const canCreateAdHoc = can('create_adhoc_charges') || can('collect_fees') || can('edit_fee_ledger');
    const canRevertAdHoc = can('revert_adhoc_charges') || can('revert_fee_payments') || can('collect_fees') || can('edit_fee_ledger');
    const canRevertPayment = can('revert_fee_payments') || can('collect_fees') || can('edit_fee_ledger');
    const canDownloadReceipt = can('download_fee_receipt') || can('collect_fees') || can('view_fee_payments') || can('view_student_ledger');

    const scopeType = (usePage().props as { institution?: { type?: string } }).institution?.type ?? null;
    const labels = getInstitutionLabels(scopeType);
    const queryClient = useQueryClient();
    const [selectedMonth, setSelectedMonth] = useState<any>(null);
    const [showAdvance, setShowAdvance] = useState(false);
    const [selectedSession, setSelectedSession] = useState<string | null>(null);
    const [revertingRow, setRevertingRow] = useState<any>(null);
    const [revertingAdHoc, setRevertingAdHoc] = useState<any>(null);
    const [photoError, setPhotoError] = useState(false);
    // Ad-Hoc modal state
    const [adHocModal, setAdHocModal] = useState<{
        open: boolean;
        row: any | null;
        editing: any | null;
        targetColumn: "other" | "existing" | "custom";
        customColumnName: string;
        existingColumnName: string;
        monthScope: "single" | "multiple" | "all";
        selectedMonths: string[];
    }>({
        open: false,
        row: null,
        editing: null,
        targetColumn: "other",
        customColumnName: "",
        existingColumnName: "",
        monthScope: "single",
        selectedMonths: [],
    });
    const [adHocForm, setAdHocForm] = useState({ name: "", amount: "", remarks: "" });
    const institutionId = (usePage().props as any).auth?.current_institution_id
        ?? (usePage().props as any).auth?.user?.institution_id
        ?? null;
    // One-time charge override state
    const [overrideOneTime, setOverrideOneTime] = useState<{ open: boolean; charge: any | null; newAmount: string; remarks: string }>({
        open: false, charge: null, newAmount: "", remarks: "",
    });

    // Monthly recurring fee override state
    const [overrideMonthly, setOverrideMonthly] = useState<{
        open: boolean;
        monthKey: string | null;
        monthName: string | null;
        originalAmount: number;
        newAmount: string;
        isOverridden: boolean;
        overrideId?: number | null;
        scope: "all" | "single" | "multiple";
        selectedMonths: string[];
        remarks: string;
    }>({
        open: false,
        monthKey: null,
        monthName: null,
        originalAmount: 0,
        newAmount: "",
        isOverridden: false,
        overrideId: null,
        scope: "all",
        selectedMonths: [],
        remarks: "",
    });

    // ─── Data Fetching ───────────────────────────────────────────────────────
    const { data: ledgerRes, isLoading, isError } = useQuery({
        queryKey: ["student-ledger-matrix", studentId, selectedSession, isStudentPortal],
        queryFn: () =>
            api.get(isStudentPortal ? `/student/financial-ledger` : `/fees/ledger/student/${studentId}`, {
                params: {
                    session_id: selectedSession === "current" ? null : selectedSession,
                    ...(isStudentPortal && studentId ? { student_id: studentId } : {}),
                },
            }),
    });

    // ─── Monthly Override Mutations ──────────────────────────────────────────
    const overrideMonthlyMutation = useMutation({
        mutationFn: (vars: any) => api.post("/fees/monthly-overrides", vars),
        onSuccess: () => {
            toast.success("Monthly fee override saved successfully.");
            setOverrideMonthly(prev => ({ ...prev, open: false }));
            queryClient.invalidateQueries({ queryKey: ["student-ledger-matrix", studentId] });
            queryClient.invalidateQueries({ queryKey: ["student-ledger-stats"] });
            queryClient.invalidateQueries({ queryKey: ["students-list"] });
            queryClient.invalidateQueries({ queryKey: ["dues-overdue"] });
        },
        onError: (err: any) => toast.error(err.response?.data?.message || "Failed to save monthly fee override."),
    });

    const revertMonthlyOverrideMutation = useMutation({
        mutationFn: (overrideId: number) => api.delete(`/fees/monthly-overrides/${overrideId}`),
        onSuccess: () => {
            toast.success("Monthly fee override reverted. Standard class rate restored.");
            setOverrideMonthly(prev => ({ ...prev, open: false }));
            queryClient.invalidateQueries({ queryKey: ["student-ledger-matrix", studentId] });
            queryClient.invalidateQueries({ queryKey: ["student-ledger-stats"] });
            queryClient.invalidateQueries({ queryKey: ["students-list"] });
            queryClient.invalidateQueries({ queryKey: ["dues-overdue"] });
        },
        onError: (err: any) => toast.error(err.response?.data?.message || "Failed to revert monthly fee override."),
    });

    const openMonthlyOverrideModal = (row: any, ep: any) => {
        const origAmt = Number(ep?.original_amount ?? ep?.amount ?? 0);
        const curAmt = Number(ep?.amount ?? 0);
        setOverrideMonthly({
            open: true,
            monthKey: row.month_key,
            monthName: row.month_name,
            originalAmount: origAmt,
            newAmount: String(curAmt),
            isOverridden: !!ep?.is_overridden,
            overrideId: ep?.override_id ?? null,
            scope: ep?.is_overridden ? "single" : "all",
            selectedMonths: [row.month_key],
            remarks: ep?.override_remarks || "",
        });
    };

    const handleMonthlyOverrideSubmit = () => {
        const amt = parseFloat(overrideMonthly.newAmount);
        if (isNaN(amt) || amt < 0) {
            toast.error("Please enter a valid amount.");
            return;
        }
        if (overrideMonthly.scope === "multiple" && overrideMonthly.selectedMonths.length === 0) {
            toast.error("Please select at least one month.");
            return;
        }
        overrideMonthlyMutation.mutate({
            user_id: studentId,
            session_id: selectedSession === "current" ? null : selectedSession,
            scope: overrideMonthly.scope,
            for_month: overrideMonthly.monthKey,
            months: overrideMonthly.selectedMonths,
            fee_name: "Monthly Fee",
            original_amount: overrideMonthly.originalAmount,
            overridden_amount: amt,
            remarks: overrideMonthly.remarks || null,
        });
    };

    // ─── Ad-Hoc Charge Mutations ──────────────────────────────────────────────
    const createAdHocMutation = useMutation({
        mutationFn: (vars: { name: string; target_column?: string | null; amount: number; for_month: string; months?: string[]; remarks?: string }) =>
            api.post("/fees/ad-hoc-charges", {
                institution_id: institutionId,
                user_ids: [studentId],
                name: vars.name,
                target_column: vars.target_column || null,
                amount: vars.amount,
                for_month: vars.for_month,
                months: vars.months,
                remarks: vars.remarks || null,
            }),
        onSuccess: (res: any) => {
            toast.success(res?.data?.message || "Ad-hoc charge added successfully.");
            setAdHocModal(prev => ({ ...prev, open: false, row: null, editing: null }));
            setAdHocForm({ name: "", amount: "", remarks: "" });
            queryClient.invalidateQueries({ queryKey: ["student-ledger-matrix", studentId] });
            queryClient.invalidateQueries({ queryKey: ["student-ledger-stats"] });
            queryClient.invalidateQueries({ queryKey: ["students-list"] });
            queryClient.invalidateQueries({ queryKey: ["dues-overdue"] });
        },
        onError: (err: any) => toast.error(err.response?.data?.message || "Failed to add ad-hoc charge."),
    });

    const updateAdHocMutation = useMutation({
        mutationFn: (vars: { id: number; name: string; target_column?: string | null; amount: number; remarks?: string }) =>
            api.put(`/fees/ad-hoc-charges/${vars.id}`, {
                name: vars.name,
                target_column: vars.target_column || null,
                amount: vars.amount,
                remarks: vars.remarks || null,
            }),
        onSuccess: () => {
            toast.success("Ad-hoc charge updated.");
            setAdHocModal(prev => ({ ...prev, open: false, row: null, editing: null }));
            setAdHocForm({ name: "", amount: "", remarks: "" });
            queryClient.invalidateQueries({ queryKey: ["student-ledger-matrix", studentId] });
            queryClient.invalidateQueries({ queryKey: ["student-ledger-stats"] });
            queryClient.invalidateQueries({ queryKey: ["students-list"] });
            queryClient.invalidateQueries({ queryKey: ["dues-overdue"] });
        },
        onError: (err: any) => toast.error(err.response?.data?.message || "Failed to update ad-hoc charge."),
    });

    const openAdHocModal = (row: any | null, editing: any | null = null) => {
        const defaultMonth = row?.month_key || matrix?.[0]?.month_key || new Date().toISOString().slice(0, 7);
        const editableParticulars = Array.from(new Set([...allParticulars, "Tuition Fee", "Monthly Fee", "Transport", "Hostel & Mess", "Admission"]));
        const targetRaw = editing?.target_column ? String(editing.target_column) : "";
        const isOther = targetRaw.toLowerCase() === "other";
        const isExisting = Boolean(editing && !isOther && targetRaw !== "" && targetRaw.toLowerCase() !== "custom");

        setAdHocModal({
            open: true,
            row,
            editing,
            targetColumn: isOther || !editing ? "other" : (isExisting ? "existing" : "custom"),
            customColumnName: editing && !isOther && !isExisting ? editing.name : "",
            existingColumnName: targetRaw || (editableParticulars[0] ?? ""),
            monthScope: "single",
            selectedMonths: [defaultMonth],
        });
        if (editing) {
            setAdHocForm({
                name: editing.name || "",
                amount: String(editing.amount || ""),
                remarks: editing.remarks || "",
            });
        } else {
            setAdHocForm({ name: "", amount: "", remarks: "" });
        }
    };

    const handleAdHocSubmit = () => {
        const amount = parseFloat(adHocForm.amount);
        if (!amount || amount <= 0) return toast.error("Amount must be greater than 0.");

        let finalName = adHocForm.name.trim();
        let targetCol: string | null = null;

        if (adHocModal.targetColumn === "other") {
            targetCol = "other";
            if (!finalName) finalName = "Other Charge";
        } else if (adHocModal.targetColumn === "existing") {
            const chosen = adHocModal.existingColumnName || finalName;
            const lowerChosen = chosen.toLowerCase();
            targetCol = lowerChosen === "transport"
                ? "transport"
                : lowerChosen === "hostel & mess" || lowerChosen === "hostel"
                ? "hostel"
                : lowerChosen === "admission"
                ? "admission"
                : chosen;
            if (!finalName) finalName = chosen;
        } else {
            finalName = adHocModal.customColumnName.trim() || finalName;
        }

        if (!finalName) return toast.error("Charge name / column is required.");

        if (adHocModal.editing) {
            updateAdHocMutation.mutate({
                id: adHocModal.editing.id,
                name: finalName,
                target_column: targetCol,
                amount,
                remarks: adHocForm.remarks,
            });
        } else {
            let monthsPayload: string[] = [];
            if (adHocModal.monthScope === "all") {
                monthsPayload = matrix.map((r: any) => r.month_key);
            } else if (adHocModal.monthScope === "multiple") {
                monthsPayload = adHocModal.selectedMonths;
                if (monthsPayload.length === 0) return toast.error("Please select at least one month.");
            } else {
                monthsPayload = [adHocModal.row?.month_key || matrix?.[0]?.month_key || new Date().toISOString().slice(0, 7)];
            }

            createAdHocMutation.mutate({
                name: finalName,
                target_column: targetCol,
                amount,
                months: monthsPayload,
                for_month: monthsPayload[0],
                remarks: adHocForm.remarks,
            });
        }
    };

    // ─── Mutations ───────────────────────────────────────────────────────────
    const revertAdHocMutation = useMutation({
        mutationFn: (chargeId: number) => api.delete(`/fees/ad-hoc-charges/${chargeId}`),
        onSuccess: () => {
            toast.success("Ad-hoc charge reverted successfully. Student ledger updated.");
            setRevertingAdHoc(null);
            queryClient.invalidateQueries({ queryKey: ["student-ledger-matrix", studentId] });
            queryClient.invalidateQueries({ queryKey: ["student-ledger-stats"] });
            queryClient.invalidateQueries({ queryKey: ["students-list"] });
        },
        onError: (err: any) => {
            toast.error(err.response?.data?.message || "Failed to revert ad-hoc charge.");
        },
    });

    // ─── Mutations ───────────────────────────────────────────────────────────
    const resendReceiptMutation = useMutation({
        mutationFn: (vars: { paymentId: number; via: "email" | "push" }) =>
            api.post("/fees/ledger/resend-receipt", { payment_id: vars.paymentId, via: vars.via }),
        onSuccess: (_, vars) => toast.success(`Receipt sent via ${vars.via === "email" ? "email" : "push notification"}`),
        onError: () => toast.error("Failed to resend receipt"),
    });

    const markAsPaidMutation = useMutation({
        mutationFn: (monthKey: string) =>
            api.post("/fees/ledger/mark-as-paid", { user_id: studentId, for_month: monthKey }),
        onSuccess: () => {
            toast.success("Marked as paid successfully");
            queryClient.invalidateQueries({ queryKey: ["student-ledger-matrix", studentId] });
        },
        onError: (err: any) => toast.error(err.response?.data?.message || "Failed to mark as paid"),
    });

    const sendReminderMutation = useMutation({
        mutationFn: (vars: { period: string; type: "due_soon" | "overdue"; via?: "email" | "push" }) =>
            api.post("/fees/dues/send-reminder", { period: vars.period, type: vars.type, student_ids: [studentId] }),
        onSuccess: () => toast.success("Reminder sent via all configured channels"),
        onError: () => toast.error("Failed to send reminder"),
    });



    // ─── Derived Data ────────────────────────────────────────────────────────
    const data = (ledgerRes as any)?.data || null;
    const student = data?.student || {};
    const studentPhoto =
        student.photo_url ||
        student.avatar_url ||
        student.avatar ||
        student.student_profile?.photo_url ||
        student.studentProfile?.photo_url ||
        student.user?.photo_url;
    const matrix = data?.matrix || [];
    const classInfo = data?.class || {};
    const admissionSummary = data?.admission_summary || null;
    const duesBreakdown = data?.dues_breakdown || null;
    const oneTimeCharges = data?.one_time_charges || [];
    const availableSessions = data?.available_sessions || [];
    const revertedHistory = data?.reverted_history || [];
    const familyMembers: any[] = data?.family_members || [];
    const familyParent: any = data?.family_parent || null;
    const contextCards = getContextCards(labels);

    const allParticulars = (() => {
        const names = Array.from(
            new Set(matrix.flatMap((row: any) => (row.expected_particulars || []).map((p: any) => p.name).filter(Boolean)))
        ) as string[];
        return names.length > 0 ? names : ["Fees"];
    })();

    const existingColumnChoices = Array.from(
        new Set([...allParticulars, "Transport", "Hostel & Mess", "Admission"].filter(Boolean))
    );

    const visibleMetrics = admissionSummary
        ? ADMISSION_METRICS.filter(m => !m.conditionalOnPositive || Number(admissionSummary?.[m.field] ?? 0) > 0)
        : [];
    const admissionFeeColumns = MATRIX_ADMISSION_COLUMNS;

    const activeAdvanceRows = useMemo(() => {
        return matrix.filter((r: any) =>
            Boolean(
                r.payment_id &&
                (r.is_advance ||
                    (r.remarks && r.remarks.includes("[Advance:")) ||
                    (r.receipt_no && r.receipt_no.includes("RCP-ADV")))
            )
        );
    }, [matrix]);

    const hasActiveAdvance = activeAdvanceRows.length > 0;
    const latestAdvanceRow = activeAdvanceRows[activeAdvanceRows.length - 1] ?? null;
    const activeAdvanceMonthsCount = activeAdvanceRows.length;

    // ─── Table Horizontal Drag-To-Scroll ─────────────────────────────────────
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const [isDragging, setIsDragging] = useState(false);
    const startXRef = useRef(0);
    const scrollLeftRef = useRef(0);
    const isDragActiveRef = useRef(false);
    const hasDraggedRef = useRef(false);

    const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
        if (e.button !== 0) return;
        const target = e.target as HTMLElement;
        if (target.closest('button, a, input, select, textarea, [role="button"], [role="menuitem"], [data-no-drag]')) {
            return;
        }
        if (!scrollContainerRef.current) return;
        isDragActiveRef.current = true;
        setIsDragging(true);
        hasDraggedRef.current = false;
        startXRef.current = e.pageX - scrollContainerRef.current.offsetLeft;
        scrollLeftRef.current = scrollContainerRef.current.scrollLeft;
    };

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!isDragActiveRef.current || !scrollContainerRef.current) return;
        const x = e.pageX - scrollContainerRef.current.offsetLeft;
        const walk = (x - startXRef.current) * 1.35;
        if (Math.abs(walk) > 4) {
            hasDraggedRef.current = true;
        }
        scrollContainerRef.current.scrollLeft = scrollLeftRef.current - walk;
    };

    const handleMouseUp = () => {
        isDragActiveRef.current = false;
        setIsDragging(false);
    };

    useEffect(() => {
        const onGlobalMouseUp = () => {
            if (isDragActiveRef.current) {
                isDragActiveRef.current = false;
                setIsDragging(false);
            }
        };
        window.addEventListener("mouseup", onGlobalMouseUp);
        return () => window.removeEventListener("mouseup", onGlobalMouseUp);
    }, []);

    const handleClickCapture = (e: React.MouseEvent) => {
        if (hasDraggedRef.current) {
            e.stopPropagation();
            e.preventDefault();
            hasDraggedRef.current = false;
        }
    };

    const scrollTable = (direction: "left" | "right") => {
        if (!scrollContainerRef.current) return;
        const amount = direction === "left" ? -380 : 380;
        scrollContainerRef.current.scrollBy({ left: amount, behavior: "smooth" });
    };

    useEffect(() => {
        setPhotoError(false);
    }, [studentPhoto]);

    useEffect(() => {
        if (student.name && onLoaded) onLoaded(student.name);
    }, [student.name, onLoaded]);

    // ─── One-Time Override Mutations ─────────────────────────────────────────
    const overrideOneTimeMutation = useMutation({
        mutationFn: (vars: { user_id: number; fee_type_id?: number | null; charge_name?: string; original_amount: number; overridden_amount: number; remarks?: string }) =>
            api.post("/fees/one-time-overrides", vars),
        onSuccess: () => {
            toast.success("Fee override saved. Ledger updated.");
            setOverrideOneTime({ open: false, charge: null, newAmount: "", remarks: "" });
            queryClient.invalidateQueries({ queryKey: ["student-ledger-matrix", studentId] });
            queryClient.invalidateQueries({ queryKey: ["student-ledger-stats"] });
            queryClient.invalidateQueries({ queryKey: ["students-list"] });
            queryClient.invalidateQueries({ queryKey: ["dues-overdue"] });
        },
        onError: (err: any) => toast.error(err.response?.data?.message || "Failed to save override."),
    });

    const revertOverrideMutation = useMutation({
        mutationFn: (overrideId: number) => api.delete(`/fees/one-time-overrides/${overrideId}`),
        onSuccess: () => {
            toast.success("Override reverted. System rate restored.");
            queryClient.invalidateQueries({ queryKey: ["student-ledger-matrix", studentId] });
            queryClient.invalidateQueries({ queryKey: ["student-ledger-stats"] });
            queryClient.invalidateQueries({ queryKey: ["students-list"] });
            queryClient.invalidateQueries({ queryKey: ["dues-overdue"] });
        },
        onError: (err: any) => toast.error(err.response?.data?.message || "Failed to revert override."),
    });

    // ─── Action Handlers (via map) ───────────────────────────────────────────
    const heroActionHandlers: Record<string, () => void> = {
        remind: () => {
            const currentPeriod = matrix?.[0]?.month_key ?? new Date().toISOString().slice(0, 7);
            sendReminderMutation.mutate({ period: currentPeriod, type: "due_soon" });
        },
        export: async () => {
            try {
                toast.loading("Generating Excel spreadsheet...", { id: "export-ledger" });
                const endpoint = isStudentPortal ? `/student/financial-ledger/export` : `/fees/ledger/student/${studentId}/export`;
                const response = await api.get(endpoint, {
                    params: { session_id: selectedSession === "current" ? null : selectedSession },
                    responseType: "blob",
                });

                const blob = new Blob([response.data], {
                    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                });
                const url = window.URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = url;
                const safeName = (student?.name || "Student").replace(/[^a-zA-Z0-9_-]/g, "_");
                const sessionStr = student?.student_profile?.session?.name || "Session";
                link.download = `Fee_Ledger_${safeName}_${sessionStr}.xlsx`;
                document.body.appendChild(link);
                link.click();
                link.remove();
                window.URL.revokeObjectURL(url);
                toast.success("Excel ledger downloaded successfully!", { id: "export-ledger" });
            } catch (err: any) {
                toast.error("Failed to export fee ledger to Excel.", { id: "export-ledger" });
            }
        },
        print: () => window.print(),
    };

    const [portalPayingMonth, setPortalPayingMonth] = useState<string | null>(null);

    const handlePortalMonthPay = async (row: any) => {
        if (!student?.id || !row?.month_key) return;
        setPortalPayingMonth(row.month_key);
        try {
            const orderRes = await api.post("/student/family-ledger/create-order", {
                items: [{ user_id: student.id, months: [row.month_key] }],
            });
            const orderData = orderRes?.data?.data || orderRes?.data;
            if (!orderData?.order_id) {
                toast.error("Unable to initialize online payment.");
                setPortalPayingMonth(null);
                return;
            }

            const openRazorpay = () => {
                const rzp = new (window as any).Razorpay({
                    key: orderData.razorpay_key,
                    amount: orderData.amount,
                    currency: orderData.currency || "INR",
                    name: "School Fee Portal",
                    description: `${student.name} - ${row.month_name}`,
                    order_id: orderData.order_id,
                    prefill: {
                        name: orderData.parent?.name || student.name || "",
                        email: orderData.parent?.email || student.email || "",
                        contact: orderData.parent?.mobile || student.mobile || "",
                    },
                    theme: { color: "#2563eb" },
                    modal: { ondismiss: () => setPortalPayingMonth(null) },
                    handler: async (response: any) => {
                        try {
                            const verifyRes = await api.post("/student/family-ledger/verify-payment", {
                                razorpay_order_id: response.razorpay_order_id || orderData.order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature,
                            });
                            toast.success(verifyRes?.data?.message || "Payment successful! Receipt generated.");
                            queryClient.invalidateQueries({ queryKey: ["student-ledger-matrix"] });
                            queryClient.invalidateQueries({ queryKey: ["family-fee-ledger"] });
                        } catch (err: any) {
                            toast.error(err?.response?.data?.message || "Payment verification failed.");
                        } finally {
                            setPortalPayingMonth(null);
                        }
                    },
                });
                rzp.open();
            };

            if ((window as any).Razorpay) {
                openRazorpay();
            } else {
                const script = document.createElement("script");
                script.src = "https://checkout.razorpay.com/v1/checkout.js";
                script.async = true;
                script.onload = openRazorpay;
                script.onerror = () => {
                    toast.error("Failed to load Razorpay checkout.");
                    setPortalPayingMonth(null);
                };
                document.body.appendChild(script);
            }
        } catch (err: any) {
            toast.info(err?.response?.data?.message || "Online payment is not available right now. Please pay at school counter.");
            setPortalPayingMonth(null);
        }
    };

    const rowActionHandlers: RowActionHandlers = {
        resendReceipt: (paymentId, via) => resendReceiptMutation.mutate({ paymentId, via }),
        downloadReceipt: (paymentId: number) => {
            if (!isStudentPortal && !canDownloadReceipt) {
                toast.error("You do not have permission to download fee receipts.");
                return;
            }
            const endpoint = isStudentPortal
                ? `/api/v1/student/financial-ledger/receipt/${paymentId}`
                : `/api/v1/fees/ledger/download-receipt/${paymentId}`;
            window.open(endpoint, "_blank");
        },
        copyLink: () => {
            const url = `${window.location.origin}/accounts/fee-hub/students?student=${studentId}`;
            navigator.clipboard.writeText(url);
            toast.success("Link copied");
        },
        sendReminder: (period, type, via) => sendReminderMutation.mutate({ period, type, via }),
        revertPayment: (row) => setRevertingRow(row),
        revertAdHoc: (charge) => setRevertingAdHoc(charge),
        canDownloadReceipt: isStudentPortal || canDownloadReceipt,
        canRevertPayment: canRevertPayment,
        canRevertAdHoc: canRevertAdHoc,
    };

    // ─── Loading & Error States ──────────────────────────────────────────────
    if (isLoading) {
        return (
            <div className="py-32 flex flex-col items-center justify-center gap-4">
                <div className="size-12 border-4 border-primary/10 border-t-primary rounded-full animate-spin" />
                <p className="text-xs font-black uppercase tracking-widest opacity-40">Compiling Digital Ledger...</p>
            </div>
        );
    }

    if (isError || !data) {
        return (
            <div className="py-32 text-center space-y-4">
                <AlertCircle className="size-12 text-destructive mx-auto opacity-20" />
                <div className="space-y-1">
                    <h4 className="text-lg font-black text-destructive">Ledger Error</h4>
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest">Failed to retrieve historical matrix.</p>
                </div>
                <Button onClick={onBack} variant="outline" className="rounded-xl">Go Back</Button>
            </div>
        );
    }

    return (
        <TooltipProvider>
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
                {/* ─── Hero Card ───────────────────────────────────────────── */}
                <Card className="border-primary/20 bg-gradient-to-br from-card to-muted/20 shadow-sm rounded-2xl overflow-hidden">
                    <CardContent className="p-8">
                        <div className="max-w-[1400px] mx-auto flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
                            <div className="flex items-start gap-6">
                                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-primary/10 ring-2 ring-primary/20 text-3xl font-black text-primary shadow-inner overflow-hidden">
                                    {studentPhoto && !photoError ? (
                                        <img
                                            src={R2Api.imageSrc(studentPhoto)}
                                            alt={student.name || "Student"}
                                            className="size-full object-cover"
                                            onError={() => setPhotoError(true)}
                                        />
                                    ) : (
                                        student.name?.charAt(0)
                                    )}
                                </div>
                                <div className="space-y-3">
                                    <div>
                                        <h1 className="text-3xl font-black tracking-tight text-foreground leading-none">{student.name}</h1>
                                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground mt-2 opacity-70">Student Financial Ledger</p>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Each
                                            of={LEDGER_HERO_PILLS}
                                            keyExtractor={(p) => p.key}
                                            render={(pill) => <HeroPill config={pill} student={student} />}
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                {availableSessions.length > 0 && (
                                    <Select value={selectedSession || "current"} onValueChange={(val) => setSelectedSession(val === "current" ? null : val)}>
                                        <SelectTrigger className="w-[180px] h-12 rounded-xl bg-background border-input shadow-sm">
                                            <SelectValue placeholder="Select Session" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="current">Current Session</SelectItem>
                                            {availableSessions.map((s: any) => (
                                                <SelectItem key={s.id} value={s.id.toString()}>{s.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                                {!isStudentPortal && (
                                    <Each
                                        of={LEDGER_HERO_ACTIONS}
                                        keyExtractor={(a) => a.key}
                                        render={(action) => (
                                            <Button
                                                variant={action.variant}
                                                className="rounded-xl gap-2 font-bold h-12 border-input bg-background hover:bg-muted shadow-sm px-6"
                                                onClick={heroActionHandlers[action.key]}
                                                disabled={action.key === "remind" && sendReminderMutation.isPending}
                                            >
                                                {action.key === "remind" && sendReminderMutation.isPending
                                                    ? <Loader2 className="size-4 animate-spin" />
                                                    : <action.icon className="size-4 text-primary" />
                                                }
                                                {action.label}
                                            </Button>
                                        )}
                                    />
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* ─── Sibling / Family Switcher Banner ───────────────────── */}
                {!isStudentPortal && familyMembers.length > 1 && student?.id && (
                    <Card className="max-w-[1400px] mx-auto w-full border-primary/25 bg-primary/[0.03] rounded-2xl shadow-sm">
                        <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-2.5">
                                <div className="size-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                                    <Users className="size-4" />
                                </div>
                                <div className="mr-2">
                                    <p className="text-xs font-extrabold text-foreground">
                                        {familyMembers.length} Siblings in Same Family
                                        {familyParent?.name ? ` (${familyParent.name})` : ""}
                                    </p>
                                    <p className="text-[11px] text-muted-foreground">
                                        Switch child quickly or pay all siblings together
                                    </p>
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5">
                                    {familyMembers.map((sib: any) => {
                                        const isCurrent = Number(sib.id) === Number(student.id);
                                        return (
                                            <Button
                                                key={sib.id}
                                                type="button"
                                                size="sm"
                                                variant={isCurrent ? "default" : "outline"}
                                                className="h-7 rounded-lg text-xs font-semibold px-2.5"
                                                onClick={() => {
                                                    if (isCurrent) return;
                                                    if (onSelectSibling) onSelectSibling(sib.id);
                                                    else window.location.href = `/accounts/fee-hub/students?student=${sib.id}`;
                                                }}
                                            >
                                                {sib.name}
                                            </Button>
                                        );
                                    })}
                                </div>
                            </div>
                            <Button
                                type="button"
                                size="sm"
                                className="rounded-xl font-bold gap-1.5 shrink-0"
                                onClick={() => {
                                    if (onOpenFamilyLedger) onOpenFamilyLedger(student.id);
                                    else window.location.href = `/accounts/fee-hub/students?family=${student.id}`;
                                }}
                            >
                                <Users className="size-3.5" />
                                Combined Family Ledger
                            </Button>
                        </CardContent>
                    </Card>
                )}

                {/* ─── Context Cards ───────────────────────────────────────── */}
                <div className="max-w-[1400px] mx-auto w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Each
                        of={contextCards}
                        keyExtractor={(c) => c.key}
                        render={(card) => <ContextCard config={card} student={student} classInfo={classInfo} />}
                    />
                </div>

                {/* ─── Dues & Balance Breakdown ────────────────────────────── */}
                {duesBreakdown && (
                    <div className="max-w-[1400px] mx-auto w-full space-y-3">
                        <div className="flex items-center justify-between px-1">
                            <div className="flex items-center gap-2">
                                <Wallet className="size-4 text-muted-foreground" />
                                <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Outstanding Dues & Head-wise Breakdown</h3>
                                {duesBreakdown.has_dues ? (
                                    <Badge variant="destructive" className="text-[9px] font-bold uppercase tracking-wider bg-rose-500/10 text-rose-600 border-rose-500/20">
                                        Pending Dues
                                    </Badge>
                                ) : (
                                    <Badge variant="default" className="text-[9px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                                        Paid in Full
                                    </Badge>
                                )}
                            </div>
                        </div>

                        <Card className="rounded-xl border shadow-sm overflow-hidden bg-card">
                            <CardContent className="p-0">
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-border">
                                    {/* 1. Total Outstanding */}
                                    <div className="p-5 space-y-1 bg-muted/20">
                                        <div className="flex items-center gap-2 text-muted-foreground">
                                            <AlertCircle className={cn("size-4", duesBreakdown.total_dues > 0 ? "text-rose-500" : "text-emerald-500")} />
                                            <span className="text-[10px] font-bold uppercase tracking-wider">Total Ledger Dues</span>
                                        </div>
                                        <p className={cn("text-2xl font-black tabular-nums", duesBreakdown.total_dues > 0 ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400")}>
                                            {formatCurrency(duesBreakdown.total_dues)}
                                        </p>
                                        <p className="text-[11px] text-muted-foreground">
                                            {duesBreakdown.total_dues > 0 ? "Net pending across all fee heads" : duesBreakdown.advance_credit > 0 ? `Advance Credit: ${formatCurrency(duesBreakdown.advance_credit)}` : "All dues settled"}
                                        </p>
                                    </div>

                                    {/* 2. Academic / Tuition Dues */}
                                    <div className="p-5 space-y-1">
                                        <div className="flex items-center gap-2 text-muted-foreground">
                                            <GraduationCap className="size-4 text-indigo-500" />
                                            <span className="text-[10px] font-bold uppercase tracking-wider">Tuition & Academic Dues</span>
                                        </div>
                                        <p className="text-2xl font-black text-foreground tabular-nums">
                                            {formatCurrency(duesBreakdown.academic_due)}
                                        </p>
                                        <p className="text-[11px] text-muted-foreground">
                                            Monthly tuition, exam & course heads
                                        </p>
                                    </div>

                                    {/* 3. Transport Dues */}
                                    <div className="p-5 space-y-1 bg-amber-500/[0.02]">
                                        <div className="flex items-center gap-2 text-muted-foreground">
                                            <BusFront className="size-4 text-amber-600 dark:text-amber-400" />
                                            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">Transport Dues</span>
                                        </div>
                                        <div className="flex items-baseline gap-2">
                                            <p className="text-2xl font-black text-amber-700 dark:text-amber-400 tabular-nums">
                                                {formatCurrency(duesBreakdown.transport_due)}
                                            </p>
                                            {duesBreakdown.transport_due > 0 && (
                                                <Badge variant="outline" className="text-[9px] px-1.5 py-0 h-4 font-bold border-amber-300 text-amber-700 bg-amber-50">
                                                    In Transport Module
                                                </Badge>
                                            )}
                                        </div>
                                        <p className="text-[11px] text-muted-foreground">
                                            Bus / vehicle route pending dues
                                        </p>
                                    </div>

                                    {/* 4. Hostel Dues / Status */}
                                    <div className="p-5 space-y-1">
                                        <div className="flex items-center gap-2 text-muted-foreground">
                                            <Building2 className="size-4 text-teal-600" />
                                            <span className="text-[10px] font-bold uppercase tracking-wider">Hostel & Mess Dues</span>
                                        </div>
                                        <p className="text-2xl font-black text-foreground tabular-nums">
                                            {formatCurrency(duesBreakdown.hostel_due)}
                                        </p>
                                        <p className="text-[11px] text-muted-foreground">
                                            Room & mess plan outstanding
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {/* ─── Admission Fee Summary ───────────────────────────────── */}
                {admissionSummary && (
                    <div className="max-w-[1400px] mx-auto w-full space-y-3">
                        <div className="flex items-center justify-between px-1">
                            <div className="flex items-center gap-2">
                                <Receipt className="size-4 text-muted-foreground" />
                                <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Admission Fee Summary</h3>
                                {admissionSummary.payment_status && (
                                    <Badge
                                        variant={admissionSummary.payment_status === "success" ? "default" : "secondary"}
                                        className={cn(
                                            "text-[9px] font-bold uppercase tracking-wider",
                                            admissionSummary.payment_status === "success"
                                                ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                                                : "bg-amber-500/10 text-amber-600 border-amber-500/20"
                                        )}
                                    >
                                        {admissionSummary.payment_status === "success" ? "Paid" : "Pending"}
                                    </Badge>
                                )}
                            </div>
                            {admissionSummary.payment_status === "success" && (admissionSummary.id || admissionSummary.application_id) && (isStudentPortal || canDownloadReceipt) && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-8 px-3 rounded-lg text-xs font-semibold gap-1.5 border-primary/20 text-primary hover:bg-primary/5 shadow-none"
                                    onClick={() => window.open(`/api/v1/student/admission/${admissionSummary.id || admissionSummary.application_id}/download-receipt`, "_blank")}
                                >
                                    <Download className="size-3.5" />
                                    <span>Download Receipt</span>
                                </Button>
                            )}
                        </div>
                        <Card className="rounded-xl border shadow-sm overflow-hidden">
                            <CardContent className="p-0">
                                <div className={cn(
                                    "grid grid-cols-2 sm:grid-cols-3 divide-x divide-border",
                                    { "lg:grid-cols-3": visibleMetrics.length <= 3, "lg:grid-cols-4": visibleMetrics.length === 4, "lg:grid-cols-5": visibleMetrics.length === 5, "lg:grid-cols-6": visibleMetrics.length >= 6 }
                                )}>
                                    <Each
                                        of={visibleMetrics}
                                        keyExtractor={(m) => m.key}
                                        render={(metric) => <AdmissionMetric config={metric} data={admissionSummary} />}
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {/* ─── One-Time Charges ────────────────────────────────────── */}
                {oneTimeCharges.length > 0 && (
                    <div className="max-w-[1400px] mx-auto w-full space-y-3">
                        <div className="flex items-center justify-between px-1">
                            <div className="flex items-center gap-2">
                                <CreditCard className="size-4 text-muted-foreground" />
                                <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">One-Time Charges</h3>
                            </div>
                            {!isStudentPortal && (
                                <span className="text-[9px] font-semibold text-muted-foreground/60 uppercase tracking-widest">
                                    Hover a row to override for this student
                                </span>
                            )}
                        </div>
                        <Card className="rounded-xl border shadow-sm overflow-hidden">
                            <div className="overflow-x-auto">
                                <Table className="border-collapse">
                                    <TableHeader>
                                        <TableRow className="bg-muted hover:bg-muted border-none">
                                            <Each
                                                of={ONE_TIME_COLUMNS}
                                                keyExtractor={(c) => c.key}
                                                render={(col) => (
                                                    <TableHead className={cn("py-3 font-bold uppercase tracking-wider text-[10px]", col.align === "left" ? "px-6" : "text-right", col.align === "right" && col.key === "amount" && "pr-3")}>
                                                        {col.label}
                                                    </TableHead>
                                                )}
                                            />
                                            {!isStudentPortal && <TableHead className="py-3 w-16" />}
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        <Each
                                            of={oneTimeCharges}
                                            keyExtractor={(charge: any) => String(charge.fee_type_id || charge.name)}
                                            render={(charge: any) => (
                                                <TableRow className="group border-b last:border-0 hover:bg-muted/30 transition-colors">
                                                    <TableCell className="px-6 py-3 font-semibold text-sm">
                                                        <div className="flex items-center gap-2">
                                                            <span>{charge.name}</span>
                                                            {charge.is_overridden && (
                                                                <Tooltip>
                                                                    <TooltipTrigger asChild>
                                                                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-violet-100 border border-violet-200 text-violet-700 text-[9px] font-black uppercase tracking-wider cursor-help">
                                                                            <Pencil className="size-2.5" />
                                                                            Edited
                                                                        </span>
                                                                    </TooltipTrigger>
                                                                    <TooltipContent side="right" className="max-w-xs p-3 space-y-1.5">
                                                                        <p className="text-[11px] font-bold text-foreground">Overridden for this student</p>
                                                                        <div className="flex justify-between gap-6 text-xs text-muted-foreground">
                                                                            <span>System rate:</span>
                                                                            <span className="font-semibold line-through">{formatCurrency(charge.original_amount)}</span>
                                                                        </div>
                                                                        <div className="flex justify-between gap-6 text-xs text-muted-foreground">
                                                                            <span>Override:</span>
                                                                            <span className="font-bold text-violet-700">{formatCurrency(charge.amount)}</span>
                                                                        </div>
                                                                        {charge.override_remarks && (
                                                                            <p className="text-[11px] text-muted-foreground border-t pt-1.5 italic">"{charge.override_remarks}"</p>
                                                                        )}
                                                                    </TooltipContent>
                                                                </Tooltip>
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="py-3 text-right">
                                                        <Badge variant="outline" className="text-[9px] font-bold uppercase tracking-wider">
                                                            {charge.category?.replace("_", " ")}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="py-3 text-right tabular-nums font-bold pr-3">
                                                        <span className={charge.is_overridden ? "text-violet-700" : ""}>{formatCurrency(charge.amount)}</span>
                                                    </TableCell>
                                                    {!isStudentPortal && (
                                                        <TableCell className="py-3 pr-3 text-right w-16">
                                                            <div className="flex items-center justify-end gap-1">
                                                                {canRevertFeeOverrides && charge.is_overridden && charge.override_id && (
                                                                    <Tooltip>
                                                                        <TooltipTrigger asChild>
                                                                            <button
                                                                                type="button"
                                                                                className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                                                                                onClick={() => revertOverrideMutation.mutate(charge.override_id)}
                                                                                disabled={revertOverrideMutation.isPending}
                                                                            >
                                                                                <RotateCcw className="size-3" />
                                                                            </button>
                                                                        </TooltipTrigger>
                                                                        <TooltipContent side="left">Revert to system rate ({formatCurrency(charge.original_amount)})</TooltipContent>
                                                                    </Tooltip>
                                                                )}
                                                                {canEditFeeLedger && (
                                                                    <Tooltip>
                                                                        <TooltipTrigger asChild>
                                                                            <button
                                                                                type="button"
                                                                                className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg text-violet-500 hover:bg-violet-50 hover:text-violet-700 cursor-pointer"
                                                                                onClick={() => setOverrideOneTime({ open: true, charge, newAmount: String(charge.amount), remarks: charge.override_remarks || "" })}
                                                                            >
                                                                                <Pencil className="size-3.5" />
                                                                            </button>
                                                                        </TooltipTrigger>
                                                                        <TooltipContent side="left">{charge.is_overridden ? "Edit override" : "Override amount for this student only"}</TooltipContent>
                                                                    </Tooltip>
                                                                )}
                                                            </div>
                                                        </TableCell>
                                                    )}
                                                </TableRow>
                                            )}
                                        />
                                        <TableRow className="bg-muted/50 hover:bg-muted/50">
                                            <TableCell className="px-6 py-3 font-black text-sm" colSpan={2}>Total One-Time</TableCell>
                                            <TableCell className="py-3 text-right tabular-nums font-black pr-6">
                                                {formatCurrency(oneTimeCharges.reduce((sum: number, c: any) => sum + Number(c.amount), 0))}
                                            </TableCell>
                                            {!isStudentPortal && <TableCell />}
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </div>
                        </Card>
                    </div>
                )}

                {/* ─── Financial Matrix ────────────────────────────────────── */}
                <div className="max-w-[1400px] mx-auto w-full space-y-3">
                    <div className="flex items-center justify-between px-1">
                        <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2">
                                <Receipt className="size-4 text-muted-foreground" />
                                <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Financial Matrix</h3>
                            </div>
                            <div className="hidden md:flex items-center gap-1.5 bg-muted/60 border border-border/80 px-2.5 py-1 rounded-lg text-[10px] text-muted-foreground font-medium shadow-2xs">
                                <MoveHorizontal className="size-3 text-primary" />
                                <span>Slide middle columns with mouse</span>
                                <div className="flex items-center gap-1 ml-1.5 border-l pl-1.5 border-border/60">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="size-5 rounded hover:bg-background text-foreground cursor-pointer"
                                        onClick={() => scrollTable("left")}
                                        title="Slide Left"
                                    >
                                        <ChevronLeft className="size-3" />
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="size-5 rounded hover:bg-background text-foreground cursor-pointer"
                                        onClick={() => scrollTable("right")}
                                        title="Slide Right"
                                    >
                                        <ChevronRight className="size-3" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                        {!isStudentPortal && (
                            <div className="flex items-center gap-2">
                                {hasActiveAdvance && canRevertPayment && (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-8 px-3 rounded-lg text-[10px] font-bold uppercase tracking-wider gap-1.5 border-rose-300 text-rose-600 hover:bg-rose-50 shadow-sm transition-all"
                                        onClick={() => setRevertingRow(latestAdvanceRow)}
                                    >
                                        <RotateCcw className="size-3 text-rose-500" />
                                        Revert Advance ({activeAdvanceMonthsCount} Mo)
                                    </Button>
                                )}
                                {canCreateAdHoc && (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-8 px-3 rounded-lg text-[10px] font-bold uppercase tracking-wider gap-1.5 border-violet-300 text-violet-700 bg-violet-50/50 hover:bg-violet-100 hover:text-violet-800 shadow-xs transition-all"
                                        onClick={() => openAdHocModal(matrix?.[0] || null)}
                                    >
                                        <Zap className="size-3.5 fill-violet-500/20 text-violet-600" />
                                        Add Ad-Hoc
                                    </Button>
                                )}
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-8 px-4 rounded-lg text-[10px] font-bold uppercase tracking-wider gap-1.5 border-primary/20 text-primary hover:bg-primary/5"
                                    onClick={() => setShowAdvance(true)}
                                >
                                    <CalendarRange className="size-3.5" />
                                    Collect Advance
                                </Button>
                            </div>
                        )}
                    </div>

                    <Card className="rounded-xl border shadow-sm overflow-hidden">
                        <div
                            ref={scrollContainerRef}
                            onMouseDown={handleMouseDown}
                            onMouseMove={handleMouseMove}
                            onMouseUp={handleMouseUp}
                            onClickCapture={handleClickCapture}
                            className={cn(
                                "overflow-x-auto",
                                isDragging ? "cursor-grabbing select-none" : "cursor-grab",
                                "[&::-webkit-scrollbar]:h-2.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-muted-foreground/25 hover:[&::-webkit-scrollbar-thumb]:bg-muted-foreground/40 [&::-webkit-scrollbar-track]:bg-muted/30"
                            )}
                        >
                            <Table containerClassName="!overflow-visible" className="border-separate border-spacing-0 min-w-full">
                                <TableHeader>
                                    <TableRow className="bg-slate-100 dark:bg-slate-900/90 hover:bg-slate-100 dark:hover:bg-slate-900 border-none">
                                        {/* Static leading columns */}
                                        <Each
                                            of={MATRIX_STATIC_COLUMNS}
                                            keyExtractor={(c) => c.key}
                                            render={(col) => {
                                                const isMonth = col.key === "month";
                                                return (
                                                    <TableHead
                                                        className={cn(
                                                            "py-4 font-bold uppercase tracking-wider text-[10px] border-r border-b",
                                                            col.bgClass,
                                                            col.align === "left" ? "px-4" : "text-right",
                                                            isMonth && "sticky left-0 z-30 w-[150px] min-w-[150px] max-w-[150px] bg-slate-100 dark:bg-slate-900 border-r shadow-[3px_0_8px_-2px_rgba(0,0,0,0.08)]"
                                                        )}
                                                    >
                                                        {col.label}
                                                    </TableHead>
                                                );
                                            }}
                                        />
                                        {/* Admission fee columns */}
                                        <Each
                                            of={admissionFeeColumns}
                                            keyExtractor={(c) => c.key}
                                            render={(col) => (
                                                <TableHead className={cn("py-4 text-right font-bold uppercase tracking-wider text-[10px] border-r border-b", col.bgClass)}>
                                                    {col.label}
                                                </TableHead>
                                            )}
                                        />
                                        {/* Dynamic particular columns */}
                                        <Each
                                            of={allParticulars}
                                            keyExtractor={(p) => p}
                                            render={(p) => (
                                                <TableHead className="py-4 text-right font-bold uppercase tracking-wider text-[10px] border-r border-b">{p}</TableHead>
                                            )}
                                        />
                                        {/* Static trailing columns */}
                                        <Each
                                            of={MATRIX_SUMMARY_COLUMNS}
                                            keyExtractor={(c) => c.key}
                                            render={(col) => {
                                                const isAction = col.key === "action";
                                                const isReceipts = col.key === "receipts";
                                                return (
                                                    <TableHead
                                                        className={cn(
                                                            "py-4 font-bold uppercase tracking-wider text-[10px] border-b",
                                                            col.key !== "action" && "border-r",
                                                            col.bgClass, col.textClass,
                                                            col.align === "center" ? "text-center" : "text-right",
                                                            isAction && "sticky right-0 z-30 w-[110px] min-w-[110px] max-w-[110px] bg-slate-100 dark:bg-slate-900",
                                                            isReceipts && "sticky right-[110px] z-30 w-[160px] min-w-[160px] max-w-[160px] bg-slate-100 dark:bg-slate-900 border-l border-r shadow-[-3px_0_8px_-2px_rgba(0,0,0,0.08)]"
                                                        )}
                                                    >
                                                        {col.label}
                                                    </TableHead>
                                                );
                                            }}
                                        />
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    <Each
                                        of={matrix}
                                        keyExtractor={(row: any) => `${row.month_key}-${row.payment_id ?? 'unpaid'}`}
                                        render={(row: any) => (
                                            <TableRow className="group border-b last:border-0 hover:bg-muted/30 transition-colors">
                                                {/* Month */}
                                                <TableCell className="sticky left-0 z-20 w-[150px] min-w-[150px] max-w-[150px] bg-background group-hover:bg-slate-50 dark:group-hover:bg-slate-900 px-4 py-4 border-r border-b shadow-[3px_0_8px_-2px_rgba(0,0,0,0.08)] transition-colors">
                                                    <div className="font-bold text-sm">{row.month_name}</div>
                                                    {row.due_date && (
                                                        <div className="text-[9px] font-bold text-muted-foreground uppercase opacity-60">Due: {row.due_date}</div>
                                                    )}
                                                    {row.remarks && (
                                                        <Tooltip>
                                                            <TooltipTrigger asChild>
                                                                <div className="inline-flex items-center gap-1 mt-1 px-1.5 py-0.5 rounded bg-muted/60 border text-muted-foreground text-[9px] font-medium max-w-[130px] truncate cursor-help">
                                                                    <span className="font-semibold text-foreground">Note:</span>
                                                                    <span className="truncate">{row.remarks}</span>
                                                                </div>
                                                            </TooltipTrigger>
                                                            <TooltipContent side="right" className="max-w-xs p-2.5 text-xs">
                                                                <span className="font-bold text-foreground">Transaction Note / Reason:</span>
                                                                <p className="mt-1 text-muted-foreground">{row.remarks}</p>
                                                            </TooltipContent>
                                                        </Tooltip>
                                                    )}
                                                    {row.reverted_payments && row.reverted_payments.length > 0 && (
                                                        <Tooltip>
                                                            <TooltipTrigger asChild>
                                                                <div className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-md bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-semibold tracking-wide hover:bg-rose-100 transition-colors cursor-help">
                                                                    <RotateCcw className="size-2.5 text-rose-500 shrink-0" />
                                                                    <span>Reverted</span>
                                                                </div>
                                                            </TooltipTrigger>
                                                            <TooltipContent side="right" className="max-w-xs p-3 space-y-2 bg-popover border shadow-xl text-popover-foreground">
                                                                <div className="flex items-center gap-1.5 font-bold text-xs text-rose-600">
                                                                    <AlertTriangle className="size-3.5" />
                                                                    <span>Payment Reversal Audit</span>
                                                                </div>
                                                                {row.reverted_payments.map((rp: any, idx: number) => (
                                                                    <div key={idx} className="text-xs space-y-1 border-t border-border/60 pt-1.5">
                                                                        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                                                                            <span>Amount: ₹{Number(rp.amount ?? 0).toLocaleString()}</span>
                                                                            <span>{rp.reverted_at}</span>
                                                                        </div>
                                                                        {rp.receipt_no && (
                                                                            <div className="text-[10px] text-muted-foreground font-mono">
                                                                                Receipt: <span className="line-through">{rp.receipt_no}</span>
                                                                            </div>
                                                                        )}
                                                                        <div className="bg-rose-50/70 border border-rose-100 p-2 rounded-md text-[11px] space-y-0.5">
                                                                            <span className="font-bold text-rose-800">Reason: </span>
                                                                            <span className="text-rose-950 font-medium italic">"{rp.reason}"</span>
                                                                        </div>
                                                                        <div className="text-[9px] text-muted-foreground">
                                                                            Reverted by: <span className="font-semibold">{rp.reverted_by}</span>
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </TooltipContent>
                                                        </Tooltip>
                                                    )}
                                                </TableCell>
                                                {/* Previous Dues */}
                                                <TableCell className={cn(
                                                    "text-right py-4 tabular-nums text-sm font-semibold border-r border-b",
                                                    Number(row.previous_dues) < 0 
                                                        ? "text-emerald-600 bg-emerald-500/[0.04]" 
                                                        : "text-amber-600 bg-amber-500/[0.02]"
                                                )}>
                                                    {Number(row.previous_dues) < 0 ? (
                                                        <Tooltip>
                                                            <TooltipTrigger asChild>
                                                                <span className="inline-flex items-center gap-1 cursor-help justify-end font-bold">
                                                                    <span>{formatCurrency(row.previous_dues)}</span>
                                                                    <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-100 border border-emerald-300 px-1 py-0.2 rounded leading-tight">
                                                                        Adv
                                                                    </span>
                                                                </span>
                                                            </TooltipTrigger>
                                                            <TooltipContent>Advance credit adjusted from previous excess payment</TooltipContent>
                                                        </Tooltip>
                                                    ) : (
                                                        formatCurrency(row.previous_dues)
                                                    )}
                                                </TableCell>
                                                {/* Admission fee columns */}
                                                <Each
                                                    of={admissionFeeColumns}
                                                    keyExtractor={(col) => col.key}
                                                    render={(col) => {
                                                        const val = row[col.rowField!] ?? 0;
                                                        const isHostelBreakdown = col.key === "hostel_fee" && row.hostel_breakdown && (row.hostel_breakdown.mess_amount > 0 || row.hostel_breakdown.room_amount > 0);
                                                        const isOtherFeesBreakdown = col.key === "other_fees" && row.other_fees_details && row.other_fees_details.length > 0;

                                                        return (
                                                            <TableCell className="text-right py-4 tabular-nums text-sm font-medium border-r border-b opacity-80">
                                                                {isHostelBreakdown && Number(val) > 0 ? (
                                                                    <Tooltip>
                                                                        <TooltipTrigger asChild>
                                                                            <span className="cursor-help underline decoration-dotted decoration-primary/50 underline-offset-4 font-semibold text-foreground">
                                                                                {formatCurrency(val, col.format === "currency-positive")}
                                                                            </span>
                                                                        </TooltipTrigger>
                                                                        <TooltipContent side="top" className="text-xs p-2.5 space-y-1.5 bg-popover text-popover-foreground border shadow-md">
                                                                            <p className="font-bold border-b pb-1 text-foreground">Hostel & Mess Breakdown</p>
                                                                            <div className="flex justify-between gap-4 text-muted-foreground">
                                                                                <span>Room Rent:</span>
                                                                                <span className="font-semibold text-foreground">{formatCurrency(row.hostel_breakdown.room_amount)}</span>
                                                                            </div>
                                                                            <div className="flex justify-between gap-4 text-muted-foreground">
                                                                                <span>Mess ({row.hostel_breakdown.mess_plan_name || 'Dining'}):</span>
                                                                                <span className="font-semibold text-foreground">{formatCurrency(row.hostel_breakdown.mess_amount)}</span>
                                                                            </div>
                                                                        </TooltipContent>
                                                                    </Tooltip>
                                                                ) : isOtherFeesBreakdown && Number(val) > 0 ? (
                                                                    <Tooltip>
                                                                        <TooltipTrigger asChild>
                                                                            <span className="cursor-help underline decoration-dotted decoration-primary/50 underline-offset-4 font-semibold text-foreground">
                                                                                {formatCurrency(val, col.format === "currency-positive")}
                                                                            </span>
                                                                        </TooltipTrigger>
                                                                        <TooltipContent side="top" className="text-xs p-3 space-y-2 bg-popover text-popover-foreground border shadow-xl max-w-xs">
                                                                            <p className="font-bold border-b pb-1 text-foreground flex items-center justify-between">
                                                                                <span>Other Fees Breakdown</span>
                                                                                <span className="text-primary font-mono">{formatCurrency(val)}</span>
                                                                            </p>
                                                                            <div className="space-y-1.5 max-h-48 overflow-y-auto">
                                                                                {row.other_fees_details.map((item: any) => (
                                                                                    <div key={item.id} className="flex items-center justify-between gap-2 text-xs py-1 border-b last:border-0 border-border/40">
                                                                                        <div className="min-w-0 flex-1">
                                                                                            <span className="font-medium text-foreground block truncate">{item.name}</span>
                                                                                            {item.remarks && <span className="text-[10px] text-muted-foreground italic truncate block">"{item.remarks}"</span>}
                                                                                        </div>
                                                                                        <div className="flex items-center gap-1 shrink-0">
                                                                                            <span className="font-mono font-bold text-foreground">{formatCurrency(item.amount)}</span>
                                                                                            {(canCreateAdHoc || canEditFeeLedger) && !isStudentPortal && (
                                                                                                <button
                                                                                                    type="button"
                                                                                                    onClick={() => openAdHocModal(null, item)}
                                                                                                    className="p-0.5 rounded text-blue-600 hover:bg-blue-50 cursor-pointer"
                                                                                                    title="Edit"
                                                                                                >
                                                                                                    <Pencil className="size-3" />
                                                                                                </button>
                                                                                            )}
                                                                                            {canRevertAdHoc && !isStudentPortal && (
                                                                                                <button
                                                                                                    type="button"
                                                                                                    onClick={() => setRevertingAdHoc(item)}
                                                                                                    className="p-0.5 rounded text-rose-500 hover:bg-rose-50 cursor-pointer"
                                                                                                    title="Revert"
                                                                                                >
                                                                                                    <RotateCcw className="size-3" />
                                                                                                </button>
                                                                                            )}
                                                                                        </div>
                                                                                    </div>
                                                                                ))}
                                                                            </div>
                                                                        </TooltipContent>
                                                                    </Tooltip>
                                                                ) : (
                                                                    formatCurrency(val, col.format === "currency-positive")
                                                                )}
                                                            </TableCell>
                                                        );
                                                    }}
                                                />
                                                {/* Dynamic Particulars */}
                                                <Each
                                                    of={allParticulars}
                                                    keyExtractor={(pName) => pName}
                                                    render={(pName) => {
                                                        const matchingEps = (row.expected_particulars || []).filter((ep: any) => ep.name === pName);
                                                        const ep = matchingEps[0];
                                                        const sumMatching = matchingEps.reduce((acc: number, item: any) => acc + Number(item.amount ?? 0), 0);
                                                        const adHocAdditions: any[] = matchingEps.flatMap((item: any) => item.ad_hoc_additions || []);
                                                        const isFallbackFees = pName === "Fees" && allParticulars.length === 1 && matchingEps.length === 0;
                                                        const fallbackAcademicFee = Math.max(
                                                            0,
                                                            Number(row.monthly_total ?? 0) - 
                                                            (row.admission_fee > 0 ? 0 : Number(row.transport_fee ?? 0)) - 
                                                            (row.admission_fee > 0 ? 0 : Number(row.hostel_fee ?? 0))
                                                        );
                                                        const pValue = matchingEps.length > 0 ? sumMatching : (isFallbackFees ? fallbackAcademicFee : 0);
                                                        const isAdHoc = matchingEps.length > 0 && matchingEps.every((item: any) => item.type === "ad_hoc");
                                                        const isMonthlyFee = pName.toLowerCase().includes("monthly") || pName.toLowerCase() === "fees" || pName.toLowerCase() === "tuition" || pName.toLowerCase() === "tuition fee";

                                                        return (
                                                            <TableCell className={cn("text-right py-4 tabular-nums text-sm font-medium border-r border-b opacity-70", (pValue < 0 || adHocAdditions.length > 0) && "opacity-100", pValue < 0 && "text-emerald-600 font-bold")}>
                                                                {pValue !== 0 ? (
                                                                    isMonthlyFee && !isStudentPortal ? (
                                                                        <div className="inline-flex items-center justify-end gap-1.5 group/monthly">
                                                                            <span className={cn("font-semibold", ep?.is_overridden ? "text-violet-700 font-bold" : "text-foreground")}>
                                                                                {formatCurrency(pValue)}
                                                                            </span>
                                                                            {adHocAdditions.length > 0 && (
                                                                                <Tooltip>
                                                                                    <TooltipTrigger asChild>
                                                                                        <Badge variant="outline" className="text-[9px] px-1 py-0 h-4 border-primary/40 text-primary cursor-help">
                                                                                            +{adHocAdditions.length}
                                                                                        </Badge>
                                                                                    </TooltipTrigger>
                                                                                    <TooltipContent side="top" className="max-w-xs p-2.5 space-y-1 bg-popover text-popover-foreground border shadow-xl text-xs">
                                                                                        <p className="font-bold border-b pb-1">Added to {pName}</p>
                                                                                        {adHocAdditions.map((ad: any) => (
                                                                                            <div key={ad.id} className="flex items-center justify-between gap-3">
                                                                                                <span className="truncate">{ad.name}</span>
                                                                                                <span className="font-mono font-bold">+{formatCurrency(ad.amount)}</span>
                                                                                            </div>
                                                                                        ))}
                                                                                    </TooltipContent>
                                                                                </Tooltip>
                                                                            )}
                                                                            {ep?.is_overridden && (
                                                                                <Tooltip>
                                                                                    <TooltipTrigger asChild>
                                                                                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-violet-100 border border-violet-200 text-violet-700 text-[9px] font-black uppercase tracking-wider cursor-help">
                                                                                            <Pencil className="size-2.5" />
                                                                                            Edited
                                                                                        </span>
                                                                                    </TooltipTrigger>
                                                                                    <TooltipContent side="top" className="max-w-xs p-3 space-y-1.5 bg-popover text-popover-foreground border shadow-xl">
                                                                                        <p className="text-[11px] font-bold text-foreground">Monthly Fee Overridden</p>
                                                                                        <div className="flex justify-between gap-6 text-xs text-muted-foreground">
                                                                                            <span>System Rate:</span>
                                                                                            <span className="font-semibold line-through">{formatCurrency(ep.original_amount)}</span>
                                                                                        </div>
                                                                                        <div className="flex justify-between gap-6 text-xs text-muted-foreground">
                                                                                            <span>Override:</span>
                                                                                            <span className="font-bold text-violet-700">{formatCurrency(pValue)}</span>
                                                                                        </div>
                                                                                        {ep.override_remarks && (
                                                                                            <p className="text-[11px] text-muted-foreground border-t pt-1.5 italic">"{ep.override_remarks}"</p>
                                                                                        )}
                                                                                        {canRevertFeeOverrides && ep.override_id && (
                                                                                            <Button
                                                                                                variant="ghost"
                                                                                                size="sm"
                                                                                                onClick={() => revertMonthlyOverrideMutation.mutate(ep.override_id)}
                                                                                                disabled={revertMonthlyOverrideMutation.isPending}
                                                                                                className="w-full h-7 mt-1.5 text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 font-bold justify-start px-2"
                                                                                            >
                                                                                                <RotateCcw className="size-3 mr-1.5" />
                                                                                                Revert to system rate
                                                                                            </Button>
                                                                                        )}
                                                                                    </TooltipContent>
                                                                                </Tooltip>
                                                                            )}
                                                                            {canEditFeeLedger && (
                                                                                <Tooltip>
                                                                                    <TooltipTrigger asChild>
                                                                                        <button
                                                                                            type="button"
                                                                                            onClick={() => openMonthlyOverrideModal(row, ep || { amount: pValue })}
                                                                                            className="opacity-0 group-hover/monthly:opacity-100 transition-opacity p-0.5 rounded text-violet-600 hover:bg-violet-50 cursor-pointer"
                                                                                        >
                                                                                            <Pencil className="size-2.5" />
                                                                                        </button>
                                                                                    </TooltipTrigger>
                                                                                    <TooltipContent side="top">Edit Monthly Fee</TooltipContent>
                                                                                </Tooltip>
                                                                            )}
                                                                        </div>
                                                                    ) : isAdHoc && ep?.id && !isStudentPortal ? (
                                                                        <div className="inline-flex items-center justify-end gap-1 group/adhoc">
                                                                            <span className="font-semibold text-foreground">{formatCurrency(pValue)}</span>
                                                                            {(canCreateAdHoc || canEditFeeLedger) && (
                                                                                <Tooltip>
                                                                                    <TooltipTrigger asChild>
                                                                                        <button
                                                                                            type="button"
                                                                                            onClick={() => openAdHocModal(null, ep)}
                                                                                            className="opacity-0 group-hover/adhoc:opacity-100 transition-opacity p-0.5 rounded text-blue-600 hover:bg-blue-50 hover:text-blue-700 cursor-pointer"
                                                                                        >
                                                                                            <Pencil className="size-2.5" />
                                                                                        </button>
                                                                                    </TooltipTrigger>
                                                                                    <TooltipContent side="top">Edit: {ep.name}</TooltipContent>
                                                                                </Tooltip>
                                                                            )}
                                                                            {canRevertAdHoc && (
                                                                                <Tooltip>
                                                                                    <TooltipTrigger asChild>
                                                                                        <button
                                                                                            type="button"
                                                                                            onClick={() => setRevertingAdHoc(ep)}
                                                                                            className="opacity-0 group-hover/adhoc:opacity-100 transition-opacity p-0.5 rounded text-amber-600 hover:bg-amber-50 hover:text-amber-700 cursor-pointer"
                                                                                        >
                                                                                            <RotateCcw className="size-2.5" />
                                                                                        </button>
                                                                                    </TooltipTrigger>
                                                                                    <TooltipContent side="top">Revert Ad-Hoc: {ep.name}</TooltipContent>
                                                                                </Tooltip>
                                                                            )}
                                                                        </div>
                                                                    ) : (
                                                                        <div className="inline-flex items-center justify-end gap-1">
                                                                            <span>{pValue > 0 ? formatCurrency(pValue) : `-${formatCurrency(Math.abs(pValue))}`}</span>
                                                                            {adHocAdditions.length > 0 && (
                                                                                <Tooltip>
                                                                                    <TooltipTrigger asChild>
                                                                                        <Badge variant="outline" className="text-[9px] px-1 py-0 h-4 border-primary/40 text-primary cursor-help">
                                                                                            +{adHocAdditions.length}
                                                                                        </Badge>
                                                                                    </TooltipTrigger>
                                                                                    <TooltipContent side="top" className="max-w-xs p-2.5 space-y-1 bg-popover text-popover-foreground border shadow-xl text-xs">
                                                                                        <p className="font-bold border-b pb-1">Added to {pName}</p>
                                                                                        {adHocAdditions.map((ad: any) => (
                                                                                            <div key={ad.id} className="flex items-center justify-between gap-3">
                                                                                                <span className="truncate">{ad.name}</span>
                                                                                                <span className="font-mono font-bold">+{formatCurrency(ad.amount)}</span>
                                                                                            </div>
                                                                                        ))}
                                                                                    </TooltipContent>
                                                                                </Tooltip>
                                                                            )}
                                                                        </div>
                                                                    )
                                                                ) : "—"}
                                                            </TableCell>
                                                        );
                                                    }}
                                                />
                                                {/* Config-driven summary columns */}
                                                <Each
                                                    of={MATRIX_SUMMARY_COLUMNS}
                                                    keyExtractor={(col) => col.key}
                                                    render={(col) => {
                                                        const FORMAT_DISPLAY: Record<string, (val: any) => string> = {
                                                            currency: (val) => formatCurrency(val ?? 0),
                                                            "currency-positive": (val) => Number(val ?? 0) > 0 ? formatCurrency(val) : "—",
                                                            "currency-discount": (val) => Number(val ?? 0) > 0 ? `-${formatCurrency(val)}` : "—",
                                                        };

                                                        const COLUMN_RENDERERS: Record<string, () => React.ReactNode> = {
                                                            receipts: () => (
                                                                <TableCell className="sticky right-[110px] z-20 w-[160px] min-w-[160px] max-w-[160px] bg-background group-hover:bg-slate-50 dark:group-hover:bg-slate-900 text-center py-4 border-l border-r border-b shadow-[-3px_0_8px_-2px_rgba(0,0,0,0.08)] transition-colors">
                                                                    <div className="flex items-center justify-center gap-1.5">
                                                                        {isStudentPortal ? (
                                                                            row.payment_id ? (
                                                                                <Tooltip>
                                                                                    <TooltipTrigger asChild>
                                                                                        <Button
                                                                                            variant="outline"
                                                                                            size="sm"
                                                                                            className="h-7 px-2.5 rounded-lg text-amber-700 bg-amber-50 hover:bg-amber-100 border-amber-200 flex items-center gap-1.5 text-[11px] font-semibold shadow-none transition-colors"
                                                                                            onClick={() => rowActionHandlers.downloadReceipt(row.payment_id)}
                                                                                        >
                                                                                            <Download className="size-3.5 text-amber-600" />
                                                                                            <span>Receipt</span>
                                                                                        </Button>
                                                                                    </TooltipTrigger>
                                                                                    <TooltipContent>Download Fee Receipt (PDF)</TooltipContent>
                                                                                </Tooltip>
                                                                            ) : (
                                                                                <span className="text-muted-foreground/60 text-[11px] font-medium">—</span>
                                                                            )
                                                                        ) : row.payment_id
                                                                            ? <PaidRowActions row={row} handlers={rowActionHandlers} />
                                                                            : <UnpaidRowActions row={row} handlers={rowActionHandlers} isPending={sendReminderMutation.isPending} />
                                                                        }
                                                                    </div>
                                                                </TableCell>
                                                            ),
                                                            action: () => {
                                                                const hasPayment = Boolean(row.payment_id) || Number(row.paid_amount || 0) > 0 || row.status === "paid" || row.status === "partial";
                                                                const canPay = !hasPayment && Number(row.balance || 0) > 0;

                                                                return (
                                                                    <TableCell className="sticky right-0 z-20 w-[110px] min-w-[110px] max-w-[110px] bg-background group-hover:bg-slate-50 dark:group-hover:bg-slate-900 text-center py-4 border-b transition-colors">
                                                                        {canPay ? (
                                                                            isStudentPortal ? (
                                                                                <Button
                                                                                    size="sm" variant="secondary"
                                                                                    onClick={() => handlePortalMonthPay(row)}
                                                                                    disabled={portalPayingMonth === row.month_key}
                                                                                    className="h-7 px-3 rounded-lg bg-primary text-white hover:bg-primary/90 flex items-center justify-center gap-1.5 transition-all text-[10px] font-bold uppercase tracking-wider disabled:opacity-30 disabled:grayscale"
                                                                                >
                                                                                    {portalPayingMonth === row.month_key ? <Loader2 className="size-3 animate-spin" /> : <CreditCard className="size-3" />} Pay Now
                                                                                </Button>
                                                                            ) : (
                                                                            <div className="flex items-center justify-center gap-1.5">
                                                                                <Tooltip>
                                                                                    <TooltipTrigger asChild>
                                                                                        <Button
                                                                                            size="sm" variant="secondary"
                                                                                            onClick={() => setSelectedMonth(row)}
                                                                                            className="h-7 px-3 rounded-lg bg-primary text-white hover:bg-primary/90 flex items-center justify-center gap-1.5 transition-all text-[10px] font-bold uppercase tracking-wider disabled:opacity-30 disabled:grayscale"
                                                                                        >
                                                                                            <CreditCard className="size-3" /> Pay
                                                                                        </Button>
                                                                                    </TooltipTrigger>
                                                                                    <TooltipContent>Record Detailed Payment</TooltipContent>
                                                                                </Tooltip>
                                                                                <Tooltip>
                                                                                    <TooltipTrigger asChild>
                                                                                        <Button
                                                                                            size="icon" variant="ghost"
                                                                                            className="size-7 rounded-lg hover:bg-emerald-50 text-emerald-600 border border-transparent hover:border-emerald-100"
                                                                                            onClick={() => markAsPaidMutation.mutate(row.month_key)}
                                                                                            disabled={markAsPaidMutation.isPending}
                                                                                        >
                                                                                            <CheckCircle2 className="size-3.5" />
                                                                                        </Button>
                                                                                    </TooltipTrigger>
                                                                                    <TooltipContent>Quick Mark as Paid (Cash)</TooltipContent>
                                                                                </Tooltip>
                                                                                {canCreateAdHoc && (
                                                                                    <Tooltip>
                                                                                        <TooltipTrigger asChild>
                                                                                            <Button
                                                                                                size="icon" variant="ghost"
                                                                                                className="size-7 rounded-lg hover:bg-violet-50 text-violet-500 border border-transparent hover:border-violet-100"
                                                                                                onClick={() => openAdHocModal(row)}
                                                                                            >
                                                                                                <Zap className="size-3.5" />
                                                                                            </Button>
                                                                                        </TooltipTrigger>
                                                                                        <TooltipContent>Add Ad-Hoc Charge for {row.month_name}</TooltipContent>
                                                                                    </Tooltip>
                                                                                )}
                                                                            </div>
                                                                            )
                                                                        ) : (
                                                                            <div className="flex items-center justify-center gap-1.5">
                                                                                <Tooltip>
                                                                                    <TooltipTrigger asChild>
                                                                                        <div className="size-8 rounded-lg bg-emerald-50 text-emerald-500 flex items-center justify-center border border-emerald-100 shadow-sm cursor-default">
                                                                                            <Check className="size-3.5 stroke-[3.5px]" />
                                                                                        </div>
                                                                                    </TooltipTrigger>
                                                                                    <TooltipContent>
                                                                                        {Number(row.balance || 0) > 0
                                                                                            ? "Payment recorded (Remaining balance carried forward to next month)"
                                                                                            : (!row.payment_id && Number(row.paid_amount || 0) === 0 && row.status === "paid")
                                                                                            ? "Covered by Advance Payment Credit"
                                                                                            : "Paid in full"}
                                                                                    </TooltipContent>
                                                                                </Tooltip>
                                                                                {!isStudentPortal && row.payment_id && canRevertPayment && (
                                                                                    <Tooltip>
                                                                                        <TooltipTrigger asChild>
                                                                                            <Button
                                                                                                size="icon" variant="ghost"
                                                                                                className="size-7 rounded-lg hover:bg-rose-50 text-rose-500 hover:text-rose-600 border border-transparent hover:border-rose-100"
                                                                                                onClick={() => setRevertingRow(row)}
                                                                                            >
                                                                                                <RotateCcw className="size-3.5" />
                                                                                            </Button>
                                                                                        </TooltipTrigger>
                                                                                        <TooltipContent>Undo Payment (With Reason)</TooltipContent>
                                                                                    </Tooltip>
                                                                                )}
                                                                                {canCreateAdHoc && !isStudentPortal && (
                                                                                    <Tooltip>
                                                                                        <TooltipTrigger asChild>
                                                                                            <Button
                                                                                                size="icon" variant="ghost"
                                                                                                className="size-7 rounded-lg hover:bg-violet-50 text-violet-500 border border-transparent hover:border-violet-100"
                                                                                                onClick={() => openAdHocModal(row)}
                                                                                            >
                                                                                                <Zap className="size-3.5" />
                                                                                            </Button>
                                                                                        </TooltipTrigger>
                                                                                        <TooltipContent>Add Ad-Hoc Charge for {row.month_name}</TooltipContent>
                                                                                    </Tooltip>
                                                                                )}
                                                                            </div>
                                                                        )}
                                                                    </TableCell>
                                                                );
                                                            },
                                                        };

                                                        if (COLUMN_RENDERERS[col.key]) return COLUMN_RENDERERS[col.key]();

                                                        const rawVal = col.rowField ? row[col.rowField] : null;
                                                        const formatter = FORMAT_DISPLAY[col.format ?? ""];
                                                        let display: React.ReactNode = formatter ? formatter(rawVal) : (rawVal || "—");

                                                        if (col.key === "payment_mode" && !rawVal && row.status === "paid" && Number(row.balance || 0) <= 0) {
                                                            display = (
                                                                <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                                                                    Adv. Credit
                                                                </span>
                                                            );
                                                        }

                                                        if (col.key === "receipt_no" && !rawVal && row.reverted_payments?.length > 0) {
                                                            const firstRev = row.reverted_payments[0];
                                                            display = (
                                                                <Tooltip>
                                                                    <TooltipTrigger asChild>
                                                                        <div className="inline-flex flex-col items-center cursor-help">
                                                                            <span className="text-[11px] font-mono text-muted-foreground/70 line-through">
                                                                                {firstRev.receipt_no || "Receipt"}
                                                                            </span>
                                                                            <span className="text-[8px] font-bold text-rose-500 uppercase tracking-wider">
                                                                                Reverted
                                                                            </span>
                                                                        </div>
                                                                    </TooltipTrigger>
                                                                    <TooltipContent side="top" className="max-w-xs text-xs p-2">
                                                                        <span className="font-bold text-rose-500">Reversal Reason:</span> {firstRev.reason}
                                                                    </TooltipContent>
                                                                </Tooltip>
                                                            );
                                                        } else if (col.key === "receipt_no" && rawVal) {
                                                            display = (
                                                                <Tooltip>
                                                                    <TooltipTrigger asChild>
                                                                        <div
                                                                            className={cn(
                                                                                "inline-flex flex-col items-center",
                                                                                row.payment_id && (isStudentPortal || canDownloadReceipt) ? "cursor-pointer group/rcp" : "cursor-help"
                                                                            )}
                                                                            onClick={() => {
                                                                                if (row.payment_id && (isStudentPortal || canDownloadReceipt)) {
                                                                                    rowActionHandlers.downloadReceipt(row.payment_id);
                                                                                }
                                                                            }}
                                                                        >
                                                                            <span className={cn(
                                                                                "text-[11px] font-mono font-bold text-primary",
                                                                                row.payment_id && (isStudentPortal || canDownloadReceipt) && "group-hover/rcp:underline"
                                                                            )}>
                                                                                {rawVal}
                                                                            </span>
                                                                            {row.remarks && (
                                                                                <span className="text-[9px] text-muted-foreground truncate max-w-[120px] italic">
                                                                                    "{row.remarks}"
                                                                                </span>
                                                                            )}
                                                                        </div>
                                                                    </TooltipTrigger>
                                                                    <TooltipContent side="top" className="max-w-xs text-xs p-2.5 space-y-1">
                                                                        <div className="font-bold text-foreground">
                                                                            Receipt: {rawVal}
                                                                            {row.payment_id && <span className="ml-1 text-[10px] text-primary font-normal">(Click to download)</span>}
                                                                        </div>
                                                                        {row.payment_mode && (
                                                                            <div className="text-[11px] uppercase font-bold text-muted-foreground">Mode: {row.payment_mode}</div>
                                                                        )}
                                                                        {row.remarks && (
                                                                            <div className="text-xs text-muted-foreground border-t pt-1">
                                                                                <span className="font-semibold text-foreground">Note / Remarks:</span> {row.remarks}
                                                                            </div>
                                                                        )}
                                                                    </TooltipContent>
                                                                </Tooltip>
                                                            );
                                                        } else if (col.key === "payment_mode" && rawVal) {
                                                            display = (
                                                                <Badge
                                                                    variant="outline"
                                                                    className={cn(
                                                                        "text-[10px] uppercase font-bold tracking-wider",
                                                                        rawVal === "concession" ? "bg-indigo-50 text-indigo-700 border-indigo-200" :
                                                                        rawVal === "cash" ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                                                                        "bg-blue-50 text-blue-700 border-blue-200"
                                                                    )}
                                                                >
                                                                    {rawVal}
                                                                </Badge>
                                                            );
                                                        }

                                                        return (
                                                            <TableCell className={cn(
                                                                "py-4 tabular-nums text-sm font-bold border-r border-b",
                                                                col.bgClass && `${col.bgClass.replace('/5', '/[0.02]')}`,
                                                                col.textClass,
                                                                col.align === "center" ? "text-center" : "text-right"
                                                            )}>
                                                                {display}
                                                            </TableCell>
                                                        );
                                                    }}
                                                />
                                            </TableRow>
                                        )}
                                    />
                                    {/* Grand Total Row */}
                                    <TableRow className="bg-muted/80 hover:bg-muted/80 border-t-2">
                                        <TableCell className="sticky left-0 z-20 w-[150px] min-w-[150px] max-w-[150px] bg-slate-100 dark:bg-slate-900 group-hover:bg-slate-100 dark:group-hover:bg-slate-900 px-4 py-4 font-black text-sm border-r border-b shadow-[3px_0_8px_-2px_rgba(0,0,0,0.08)]">
                                            Grand Total
                                        </TableCell>
                                        <TableCell className="text-right py-4 tabular-nums text-sm font-bold border-r border-b bg-amber-500/[0.02]">—</TableCell>
                                        <Each
                                            of={admissionFeeColumns}
                                            keyExtractor={(col) => `total-${col.key}`}
                                            render={(col) => {
                                                const sumBilled = matrix.reduce((sum: number, r: any) => sum + Number(r[col.rowField!] ?? 0), 0);
                                                if (col.key === "transport_fee" && duesBreakdown && duesBreakdown.transport_due > 0) {
                                                    return (
                                                        <TableCell className="text-right py-4 tabular-nums text-sm font-bold border-r border-b">
                                                            <Tooltip>
                                                                <TooltipTrigger asChild>
                                                                    <div className="cursor-help inline-flex flex-col items-end">
                                                                        <span>{formatCurrency(sumBilled)}</span>
                                                                        <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400">
                                                                            Due: {formatCurrency(duesBreakdown.transport_due)}
                                                                        </span>
                                                                    </div>
                                                                </TooltipTrigger>
                                                                <TooltipContent side="top" className="text-xs p-2 space-y-1">
                                                                    <p className="font-bold text-foreground">Transport Fee Summary:</p>
                                                                    <p className="text-muted-foreground">Total Billed: <span className="font-bold text-foreground">{formatCurrency(sumBilled)}</span></p>
                                                                    <p className="text-muted-foreground">Pending Due: <span className="font-bold text-amber-600">{formatCurrency(duesBreakdown.transport_due)}</span></p>
                                                                    <p className="text-[10px] text-muted-foreground/80 italic">Matches Transport Assignments module</p>
                                                                </TooltipContent>
                                                            </Tooltip>
                                                        </TableCell>
                                                    );
                                                }
                                                return (
                                                    <TableCell className="text-right py-4 tabular-nums text-sm font-bold border-r border-b">
                                                        {formatCurrency(sumBilled)}
                                                    </TableCell>
                                                );
                                            }}
                                        />
                                        <Each
                                            of={allParticulars}
                                            keyExtractor={(p) => `total-${p}`}
                                            render={(pName) => (
                                                <TableCell className="text-right py-4 tabular-nums text-sm font-bold border-r border-b">
                                                    {formatCurrency(matrix.reduce((sum: number, row: any) => {
                                                        const rowSum = (row.expected_particulars || [])
                                                            .filter((ep: any) => ep.name === pName)
                                                            .reduce((s: number, ep: any) => s + Number(ep.amount ?? 0), 0);
                                                        return sum + rowSum;
                                                    }, 0))}
                                                </TableCell>
                                            )}
                                        />
                                        <Each
                                            of={MATRIX_SUMMARY_COLUMNS}
                                            keyExtractor={(col) => `gt-${col.key}`}
                                            render={(col) => {
                                                const NON_SUMMABLE = new Set(["receipts", "action"]);
                                                const isNonSummable = !col.rowField || col.format === "text" || NON_SUMMABLE.has(col.key);

                                                if (isNonSummable) {
                                                    const isAction = col.key === "action";
                                                    const isReceipts = col.key === "receipts";
                                                    return (
                                                        <TableCell
                                                            className={cn(
                                                                "py-4 border-b",
                                                                col.key !== "action" && "border-r",
                                                                isAction && "sticky right-0 z-20 w-[110px] min-w-[110px] max-w-[110px] bg-slate-100 dark:bg-slate-900 group-hover:bg-slate-100 dark:group-hover:bg-slate-900",
                                                                isReceipts && "sticky right-[110px] z-20 w-[160px] min-w-[160px] max-w-[160px] bg-slate-100 dark:bg-slate-900 group-hover:bg-slate-100 dark:group-hover:bg-slate-900 border-l border-r shadow-[-3px_0_8px_-2px_rgba(0,0,0,0.08)]"
                                                            )}
                                                        />
                                                    );
                                                }

                                                let total = 0;
                                                const firstRowPrevDues = Number(matrix[0]?.previous_dues ?? 0);
                                                const totalParticularsSum = admissionFeeColumns.reduce((sum: number, c: any) => {
                                                    return sum + matrix.reduce((s: number, r: any) => s + Number(r[c.rowField!] ?? 0), 0);
                                                }, 0) + allParticulars.reduce((sum: number, pName: string) => {
                                                    return sum + matrix.reduce((s: number, r: any) => {
                                                        const rowSum = (r.expected_particulars || [])
                                                            .filter((ep: any) => ep.name === pName)
                                                            .reduce((ps: number, ep: any) => ps + Number(ep.amount ?? 0), 0);
                                                        return s + rowSum;
                                                    }, 0);
                                                }, 0) + matrix.reduce((s: number, r: any) => s + Number(r.late_fee ?? 0), 0);
                                                const totalDiscountSum = matrix.reduce((sum: number, r: any) => sum + Number(r.discount ?? 0), 0);
                                                const grandTotalPaid = matrix.reduce((sum: number, r: any) => sum + Number(r.paid_amount ?? 0), 0);

                                                if (col.key === "total_dues") {
                                                    total = firstRowPrevDues + totalParticularsSum - totalDiscountSum;
                                                } else if (col.key === "arrears") {
                                                    const grandTotalPayable = firstRowPrevDues + totalParticularsSum - totalDiscountSum;
                                                    total = grandTotalPayable - grandTotalPaid;
                                                    return (
                                                        <TableCell className={cn(
                                                            "text-right py-4 tabular-nums text-sm font-black border-r border-b",
                                                            col.bgClass && `${col.bgClass.replace('/5', '/[0.04]')}`,
                                                            col.textClass
                                                        )}>
                                                            <Tooltip>
                                                                <TooltipTrigger asChild>
                                                                    <div className="cursor-help inline-flex flex-col items-end">
                                                                        <span>{formatCurrency(total)}</span>
                                                                        {duesBreakdown && duesBreakdown.has_dues && duesBreakdown.transport_due > 0 && (
                                                                            <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 mt-0.5">
                                                                                Tr: {formatCurrency(duesBreakdown.transport_due)}
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                </TooltipTrigger>
                                                                <TooltipContent side="top" className="text-xs p-2.5 space-y-1 bg-popover text-popover-foreground border shadow-xl">
                                                                    <p className="font-bold text-foreground">Total Arrears Breakdown:</p>
                                                                    <div className="flex justify-between gap-4 text-muted-foreground">
                                                                        <span>Transport Due:</span>
                                                                        <span className="font-bold text-amber-600">{formatCurrency(duesBreakdown?.transport_due ?? 0)}</span>
                                                                    </div>
                                                                    <div className="flex justify-between gap-4 text-muted-foreground">
                                                                        <span>Tuition & Academic:</span>
                                                                        <span className="font-bold text-indigo-600">{formatCurrency(duesBreakdown?.academic_due ?? 0)}</span>
                                                                    </div>
                                                                    {(duesBreakdown?.hostel_due ?? 0) > 0 && (
                                                                        <div className="flex justify-between gap-4 text-muted-foreground">
                                                                            <span>Hostel Due:</span>
                                                                            <span className="font-bold text-teal-600">{formatCurrency(duesBreakdown?.hostel_due ?? 0)}</span>
                                                                        </div>
                                                                    )}
                                                                </TooltipContent>
                                                            </Tooltip>
                                                        </TableCell>
                                                    );
                                                } else {
                                                    total = matrix.reduce((sum: number, r: any) => sum + Math.max(0, Number(r[col.rowField!] ?? 0)), 0);
                                                }

                                                return (
                                                    <TableCell className={cn(
                                                        "text-right py-4 tabular-nums text-sm font-black border-r border-b",
                                                        col.bgClass && `${col.bgClass.replace('/5', '/[0.04]')}`,
                                                        col.textClass
                                                    )}>
                                                        {formatCurrency(total)}
                                                    </TableCell>
                                                );
                                            }}
                                        />
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </div>
                    </Card>
                </div>

                {/* ─── Reverted Payments Audit Log ─────────────────────────── */}
                {revertedHistory.length > 0 && (
                    <Card className="rounded-2xl border border-rose-200/80 bg-gradient-to-br from-rose-50/20 via-background to-amber-50/10 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-rose-100 flex items-center justify-between bg-rose-50/40">
                            <div className="flex items-center gap-2.5">
                                <div className="size-8 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
                                    <RotateCcw className="size-4" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-black tracking-tight text-foreground flex items-center gap-2">
                                        Payment Reversals & Audit History
                                        <Badge variant="outline" className="text-[10px] font-bold border-rose-300 bg-rose-100/50 text-rose-700">
                                            {revertedHistory.length} {revertedHistory.length === 1 ? "reversal" : "reversals"}
                                        </Badge>
                                    </h3>
                                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                                        Transactions that were undone / cancelled with mandatory reason
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader className="bg-muted/40 text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
                                    <TableRow>
                                        <TableHead className="px-6 py-3">Month / Period</TableHead>
                                        <TableHead className="py-3">Receipt No</TableHead>
                                        <TableHead className="py-3 text-right">Amount (₹)</TableHead>
                                        <TableHead className="py-3 text-center">Mode</TableHead>
                                        <TableHead className="py-3">Reverted On</TableHead>
                                        <TableHead className="py-3">Reverted By</TableHead>
                                        <TableHead className="px-6 py-3">Reason for Reversal</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {revertedHistory.map((rev: any, idx: number) => (
                                        <TableRow key={rev.id || idx} className="hover:bg-rose-50/20 text-xs transition-colors">
                                            <TableCell className="px-6 py-3.5 font-bold text-foreground">
                                                {rev.for_month || "—"}
                                            </TableCell>
                                            <TableCell className="py-3.5 font-mono text-[11px] text-muted-foreground">
                                                <span className="line-through">{rev.receipt_no || "—"}</span>
                                            </TableCell>
                                            <TableCell className="py-3.5 text-right font-bold text-rose-600 tabular-nums">
                                                {formatCurrency(rev.amount)}
                                            </TableCell>
                                            <TableCell className="py-3.5 text-center">
                                                <Badge variant="secondary" className="text-[10px] uppercase font-bold">
                                                    {rev.payment_mode || "—"}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="py-3.5 text-muted-foreground text-[11px]">
                                                {rev.reverted_at || "—"}
                                            </TableCell>
                                            <TableCell className="py-3.5 font-medium text-foreground">
                                                {rev.reverted_by || "Admin"}
                                            </TableCell>
                                            <TableCell className="px-6 py-3.5">
                                                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 font-medium text-xs">
                                                    <span className="font-bold text-rose-700">Reason:</span>
                                                    <span>{rev.reason}</span>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </Card>
                )}

                {/* ─── Payment Modal ───────────────────────────────────────── */}
                {selectedMonth && (
                    <PaymentCollectModal
                        isOpen={!!selectedMonth}
                        onClose={() => setSelectedMonth(null)}
                        student={student}
                        monthData={selectedMonth}
                        onSuccess={() => {
                            queryClient.invalidateQueries({ queryKey: ["student-ledger-matrix", studentId] });
                            setSelectedMonth(null);
                        }}
                    />
                )}

                {/* ─── Advance Payment Modal ────────────────────────────── */}
                <AdvancePaymentModal
                    isOpen={showAdvance}
                    onClose={() => setShowAdvance(false)}
                    student={student}
                    matrix={matrix}
                    onSuccess={() => {
                        queryClient.invalidateQueries({ queryKey: ["student-ledger-matrix", studentId] });
                        setShowAdvance(false);
                    }}
                />

                {/* ─── Undo / Revert Payment Modal ──────────────────────── */}
                {revertingRow && (
                    <RevertPaymentModal
                        isOpen={!!revertingRow}
                        onClose={() => setRevertingRow(null)}
                        student={student}
                        paymentRow={revertingRow}
                        matrix={matrix}
                        onSuccess={() => {
                            queryClient.invalidateQueries({ queryKey: ["student-ledger-matrix", studentId] });
                            queryClient.invalidateQueries({ queryKey: ["student-ledger-stats"] });
                            queryClient.invalidateQueries({ queryKey: ["students-list"] });
                            setRevertingRow(null);
                        }}
                    />
                )}

                {/* ─── Add / Edit Ad-Hoc Charge Modal ───────────────────── */}
                <Dialog open={adHocModal.open} onOpenChange={(open) => {
                    if (!open) {
                        setAdHocModal(prev => ({ ...prev, open: false, row: null, editing: null }));
                        setAdHocForm({ name: "", amount: "", remarks: "" });
                    }
                }}>
                    <DialogContent className="sm:max-w-[500px] max-h-[90vh] flex flex-col border shadow-2xl p-0 overflow-hidden rounded-2xl">
                        <DialogHeader className="p-6 pb-4 border-b bg-gradient-to-r from-violet-50/60 to-background shrink-0">
                            <div className="flex items-center gap-3">
                                <div className="size-10 rounded-xl bg-violet-500/10 text-violet-600 flex items-center justify-center shrink-0">
                                    {adHocModal.editing ? <Pencil className="size-5" /> : <Zap className="size-5" />}
                                </div>
                                <div>
                                    <DialogTitle className="text-base font-black text-foreground">
                                        {adHocModal.editing ? "Edit Ad-Hoc Charge" : "Add Ad-Hoc Charge"}
                                    </DialogTitle>
                                    <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                                        {adHocModal.editing
                                            ? `Editing charge for ${student.name}`
                                            : `Adding miscellaneous/adhoc charge for ${student.name}`
                                        }
                                    </DialogDescription>
                                </div>
                            </div>
                        </DialogHeader>

                        <div className="p-6 space-y-4 overflow-y-auto flex-1">
                            {/* Column Placement Strategy */}
                            <div className="space-y-2">
                                <Label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                    Table Column Placement
                                </Label>
                                <RadioGroup
                                    value={adHocModal.targetColumn}
                                    onValueChange={(val: "other" | "existing" | "custom") =>
                                        setAdHocModal(m => ({ ...m, targetColumn: val }))
                                    }
                                    className="grid grid-cols-1 gap-2"
                                >
                                    <label className={cn(
                                        "flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all",
                                        adHocModal.targetColumn === "other"
                                            ? "border-violet-500 bg-violet-50/40 shadow-sm"
                                            : "border-border hover:bg-muted/30"
                                    )}>
                                        <RadioGroupItem value="other" className="mt-0.5 text-violet-600" />
                                        <div className="space-y-0.5">
                                            <div className="text-xs font-bold text-foreground flex items-center gap-2">
                                                <span>Add to standard "OTHER" column</span>
                                                <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-violet-100 text-violet-700">Recommended</Badge>
                                            </div>
                                            <p className="text-[11px] text-muted-foreground leading-snug">
                                                Combines into the existing Other column. Keeps matrix clean without adding extra columns.
                                            </p>
                                        </div>
                                    </label>

                                    {existingColumnChoices.length > 0 && (
                                        <label className={cn(
                                            "flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all",
                                            adHocModal.targetColumn === "existing"
                                                ? "border-violet-500 bg-violet-50/40 shadow-sm"
                                                : "border-border hover:bg-muted/30"
                                        )}>
                                            <RadioGroupItem value="existing" className="mt-0.5 text-violet-600" />
                                            <div className="space-y-1.5 w-full">
                                                <div className="text-xs font-bold text-foreground">
                                                    Add into existing column
                                                </div>
                                                <p className="text-[11px] text-muted-foreground leading-snug">
                                                    Merges this charge into an already existing fee column.
                                                </p>
                                                {adHocModal.targetColumn === "existing" && (
                                                    <Select
                                                        value={adHocModal.existingColumnName || existingColumnChoices[0]}
                                                        onValueChange={v => setAdHocModal(m => ({ ...m, existingColumnName: v }))}
                                                    >
                                                        <SelectTrigger className="h-8 text-xs bg-background">
                                                            <SelectValue placeholder="Select column" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {existingColumnChoices.map(cp => (
                                                                <SelectItem key={cp} value={cp}>{cp}</SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                )}
                                            </div>
                                        </label>
                                    )}

                                    <label className={cn(
                                        "flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all",
                                        adHocModal.targetColumn === "custom"
                                            ? "border-violet-500 bg-violet-50/40 shadow-sm"
                                            : "border-border hover:bg-muted/30"
                                    )}>
                                        <RadioGroupItem value="custom" className="mt-0.5 text-violet-600" />
                                        <div className="space-y-1.5 w-full">
                                            <div className="text-xs font-bold text-foreground">
                                                Create a new dedicated column
                                            </div>
                                            <p className="text-[11px] text-muted-foreground leading-snug">
                                                Adds a brand new column header in the table for this charge type.
                                            </p>
                                            {adHocModal.targetColumn === "custom" && (
                                                <Input
                                                    placeholder="e.g. Sports Fee, Annual Day..."
                                                    value={adHocModal.customColumnName}
                                                    onChange={e => setAdHocModal(m => ({ ...m, customColumnName: e.target.value }))}
                                                    className="h-8 text-xs rounded-lg mt-1"
                                                />
                                            )}
                                        </div>
                                    </label>
                                </RadioGroup>
                            </div>

                            {/* Charge Description / Name (when targetColumn is 'other' or general) */}
                            {adHocModal.targetColumn === "other" && (
                                <div className="space-y-1.5">
                                    <Label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Charge Description / Reason *</Label>
                                    <Input
                                        placeholder="e.g. Library Fine, ID Card, Picnic Fee..."
                                        value={adHocForm.name}
                                        onChange={e => setAdHocForm(f => ({ ...f, name: e.target.value }))}
                                        className="h-9 rounded-lg font-medium text-xs"
                                    />
                                </div>
                            )}

                            {/* Month Scope (only when creating new charge, not editing) */}
                            {!adHocModal.editing && (
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <Label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                            Applicable Month(s)
                                        </Label>
                                        {adHocModal.monthScope === "multiple" && (
                                            <div className="flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => setAdHocModal(m => ({ ...m, selectedMonths: matrix.map((r: any) => r.month_key) }))}
                                                    className="text-[11px] font-semibold text-violet-600 hover:underline"
                                                >
                                                    Select All
                                                </button>
                                                <span className="text-muted-foreground text-[10px]">·</span>
                                                <button
                                                    type="button"
                                                    onClick={() => setAdHocModal(m => ({ ...m, selectedMonths: [] }))}
                                                    className="text-[11px] font-semibold text-muted-foreground hover:underline"
                                                >
                                                    Clear
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    <RadioGroup
                                        value={adHocModal.monthScope}
                                        onValueChange={(val: "single" | "multiple" | "all") => {
                                            setAdHocModal(m => ({
                                                ...m,
                                                monthScope: val,
                                                selectedMonths: val === "all"
                                                    ? matrix.map((r: any) => r.month_key)
                                                    : (val === "single"
                                                        ? [m.row?.month_key || matrix?.[0]?.month_key || new Date().toISOString().slice(0, 7)]
                                                        : (m.selectedMonths.length ? m.selectedMonths : [m.row?.month_key || matrix?.[0]?.month_key || new Date().toISOString().slice(0, 7)]))
                                            }));
                                        }}
                                        className="grid grid-cols-3 gap-2"
                                    >
                                        <label className={cn(
                                            "flex flex-col items-center justify-center p-2.5 rounded-xl border text-center cursor-pointer transition-all",
                                            adHocModal.monthScope === "single"
                                                ? "border-violet-500 bg-violet-50/50 text-violet-900 font-bold"
                                                : "border-border hover:bg-muted/20 text-muted-foreground"
                                        )}>
                                            <RadioGroupItem value="single" className="sr-only" />
                                            <span className="text-xs">This Month</span>
                                            <span className="text-[10px] text-muted-foreground mt-0.5 truncate max-w-full">
                                                {adHocModal.row?.month_name || "Current"}
                                            </span>
                                        </label>

                                        <label className={cn(
                                            "flex flex-col items-center justify-center p-2.5 rounded-xl border text-center cursor-pointer transition-all",
                                            adHocModal.monthScope === "multiple"
                                                ? "border-violet-500 bg-violet-50/50 text-violet-900 font-bold"
                                                : "border-border hover:bg-muted/20 text-muted-foreground"
                                        )}>
                                            <RadioGroupItem value="multiple" className="sr-only" />
                                            <span className="text-xs">Selected</span>
                                            <span className="text-[10px] text-muted-foreground mt-0.5">
                                                {adHocModal.selectedMonths.length} Selected
                                            </span>
                                        </label>

                                        <label className={cn(
                                            "flex flex-col items-center justify-center p-2.5 rounded-xl border text-center cursor-pointer transition-all",
                                            adHocModal.monthScope === "all"
                                                ? "border-violet-500 bg-violet-50/50 text-violet-900 font-bold"
                                                : "border-border hover:bg-muted/20 text-muted-foreground"
                                        )}>
                                            <RadioGroupItem value="all" className="sr-only" />
                                            <span className="text-xs">All Months</span>
                                            <span className="text-[10px] text-muted-foreground mt-0.5">
                                                Whole Session ({matrix.length} mo)
                                            </span>
                                        </label>
                                    </RadioGroup>

                                    {adHocModal.monthScope === "multiple" && (
                                        <div className="p-2.5 rounded-xl border bg-muted/20 max-h-36 overflow-y-auto grid grid-cols-2 gap-1.5 mt-2">
                                            {matrix.map((row: any) => {
                                                const checked = adHocModal.selectedMonths.includes(row.month_key);
                                                return (
                                                    <label
                                                        key={row.month_key}
                                                        className={cn(
                                                            "flex items-center gap-2 p-1.5 rounded-lg text-xs cursor-pointer select-none transition-colors",
                                                            checked ? "bg-violet-100/70 font-semibold text-violet-900" : "hover:bg-muted/50 text-muted-foreground"
                                                        )}
                                                    >
                                                        <Checkbox
                                                            checked={checked}
                                                            onCheckedChange={(c) => {
                                                                setAdHocModal(m => ({
                                                                    ...m,
                                                                    selectedMonths: c
                                                                        ? [...m.selectedMonths, row.month_key]
                                                                        : m.selectedMonths.filter(k => k !== row.month_key)
                                                                }));
                                                            }}
                                                            className="size-3.5"
                                                        />
                                                        <span className="truncate">{row.month_name}</span>
                                                    </label>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Amount */}
                            <div className="space-y-1.5">
                                <Label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                    Amount per Month (₹) *
                                </Label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-muted-foreground">₹</span>
                                    <Input
                                        type="number"
                                        min={0}
                                        step={1}
                                        placeholder="0"
                                        value={adHocForm.amount}
                                        onChange={e => setAdHocForm(f => ({ ...f, amount: e.target.value }))}
                                        className="h-10 pl-7 rounded-lg font-mono font-bold text-sm"
                                    />
                                </div>
                                {!adHocModal.editing && Number(adHocForm.amount) > 0 && (adHocModal.monthScope === "all" || (adHocModal.monthScope === "multiple" && adHocModal.selectedMonths.length > 1)) && (
                                    <div className="text-[11px] text-violet-600 font-semibold mt-1">
                                        Total across {adHocModal.monthScope === "all" ? matrix.length : adHocModal.selectedMonths.length} months: ₹{((parseFloat(adHocForm.amount) || 0) * (adHocModal.monthScope === "all" ? matrix.length : adHocModal.selectedMonths.length)).toLocaleString('en-IN')}
                                    </div>
                                )}
                            </div>

                            {/* Remarks */}
                            <div className="space-y-1.5">
                                <Label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Remarks (optional)</Label>
                                <Textarea
                                    placeholder="Add a note or reference for this charge..."
                                    value={adHocForm.remarks}
                                    onChange={e => setAdHocForm(f => ({ ...f, remarks: e.target.value }))}
                                    className="rounded-lg text-xs resize-none"
                                    rows={2}
                                />
                            </div>
                        </div>

                        <DialogFooter className="px-6 py-4 border-t bg-muted/20 gap-2 sm:gap-0 shrink-0">
                            <Button
                                variant="outline"
                                onClick={() => {
                                    setAdHocModal(prev => ({ ...prev, open: false, row: null, editing: null }));
                                    setAdHocForm({ name: "", amount: "", remarks: "" });
                                }}
                                disabled={createAdHocMutation.isPending || updateAdHocMutation.isPending}
                                className="rounded-xl font-bold"
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={handleAdHocSubmit}
                                disabled={createAdHocMutation.isPending || updateAdHocMutation.isPending || !adHocForm.amount || (adHocModal.targetColumn === "other" && !adHocForm.name.trim()) || (adHocModal.targetColumn === "custom" && !adHocModal.customColumnName.trim())}
                                className="rounded-xl font-bold gap-2 bg-violet-600 hover:bg-violet-700 text-white"
                            >
                                {(createAdHocMutation.isPending || updateAdHocMutation.isPending) && <Loader2 className="size-4 animate-spin" />}
                                {adHocModal.editing ? "Save Changes" : "Add Charge"}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* ─── One-Time Charge Override Modal ──────────────────────── */}
                <Dialog open={overrideOneTime.open} onOpenChange={(open) => {
                    if (!open) setOverrideOneTime({ open: false, charge: null, newAmount: "", remarks: "" });
                }}>
                    <DialogContent className="sm:max-w-[440px] border shadow-2xl p-0 overflow-hidden rounded-2xl">
                        <DialogHeader className="p-6 pb-4 border-b bg-gradient-to-r from-violet-50/60 to-background">
                            <div className="flex items-center gap-3">
                                <div className="size-10 rounded-xl bg-violet-500/10 text-violet-600 flex items-center justify-center shrink-0">
                                    <Pencil className="size-5" />
                                </div>
                                <div>
                                    <DialogTitle className="text-base font-black text-foreground">Override One-Time Charge</DialogTitle>
                                    <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                                        Set a custom amount for <span className="font-bold text-foreground">{overrideOneTime.charge?.name}</span> for this student only
                                    </DialogDescription>
                                </div>
                            </div>
                        </DialogHeader>

                        <div className="p-6 space-y-4">
                            {/* System rate info */}
                            <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-muted/60 border">
                                <span className="text-xs font-semibold text-muted-foreground">System Rate (all students)</span>
                                <span className="text-sm font-black tabular-nums text-foreground">
                                    {formatCurrency(overrideOneTime.charge?.is_overridden ? overrideOneTime.charge?.original_amount : overrideOneTime.charge?.amount ?? 0)}
                                </span>
                            </div>

                            {/* New amount input */}
                            <div className="space-y-1.5">
                                <Label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">New Amount for {student.name} *</Label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-muted-foreground">₹</span>
                                    <Input
                                        type="number"
                                        min={0}
                                        step={1}
                                        placeholder="0"
                                        value={overrideOneTime.newAmount}
                                        onChange={e => setOverrideOneTime(s => ({ ...s, newAmount: e.target.value }))}
                                        className="h-11 pl-7 rounded-lg font-mono font-bold text-base"
                                        autoFocus
                                    />
                                </div>
                            </div>

                            {/* Remarks */}
                            <div className="space-y-1.5">
                                <Label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Remarks (optional)</Label>
                                <Textarea
                                    placeholder="e.g. Sibling discount, scholarship, waiver..."
                                    value={overrideOneTime.remarks}
                                    onChange={e => setOverrideOneTime(s => ({ ...s, remarks: e.target.value }))}
                                    className="rounded-lg text-sm resize-none"
                                    rows={2}
                                />
                            </div>

                            {/* Difference preview */}
                            {overrideOneTime.newAmount !== "" && (() => {
                                const systemRate = overrideOneTime.charge?.is_overridden
                                    ? Number(overrideOneTime.charge?.original_amount ?? 0)
                                    : Number(overrideOneTime.charge?.amount ?? 0);
                                const next = parseFloat(overrideOneTime.newAmount) || 0;
                                const diff = next - systemRate;
                                if (diff === 0) return null;
                                return (
                                    <div className={cn(
                                        "flex items-center justify-between px-4 py-2.5 rounded-xl border text-xs font-semibold",
                                        diff < 0
                                            ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                            : "bg-amber-50 border-amber-200 text-amber-700"
                                    )}>
                                        <span>{diff < 0 ? "🟢 Reduction / Discount" : "🟡 Additional Charge"}</span>
                                        <span className="font-black tabular-nums">
                                            {diff < 0 ? "-" : "+"}{formatCurrency(Math.abs(diff))}
                                        </span>
                                    </div>
                                );
                            })()}

                            <p className="text-[11px] text-muted-foreground leading-relaxed">
                                The new amount will show directly in this student's ledger. Other students are <span className="font-bold">not affected</span>.
                            </p>
                        </div>

                        <DialogFooter className="px-6 py-4 border-t bg-muted/20 gap-2 sm:gap-0">
                            <Button
                                variant="outline"
                                onClick={() => setOverrideOneTime({ open: false, charge: null, newAmount: "", remarks: "" })}
                                disabled={overrideOneTimeMutation.isPending}
                                className="rounded-xl font-bold"
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={() => {
                                    const next = parseFloat(overrideOneTime.newAmount);
                                    if (isNaN(next) || next < 0) return toast.error("Please enter a valid amount (0 or more).");
                                    const systemRate = overrideOneTime.charge?.is_overridden
                                        ? Number(overrideOneTime.charge?.original_amount ?? 0)
                                        : Number(overrideOneTime.charge?.amount ?? 0);
                                    overrideOneTimeMutation.mutate({
                                        user_id: studentId!,
                                        fee_type_id: overrideOneTime.charge?.fee_type_id || null,
                                        charge_name: overrideOneTime.charge?.name,
                                        original_amount: systemRate,
                                        overridden_amount: next,
                                        remarks: overrideOneTime.remarks || undefined,
                                    });
                                }}
                                disabled={overrideOneTimeMutation.isPending || overrideOneTime.newAmount === ""}
                                className="rounded-xl font-bold gap-2 bg-violet-600 hover:bg-violet-700 text-white"
                            >
                                {overrideOneTimeMutation.isPending && <Loader2 className="size-4 animate-spin" />}
                                {overrideOneTime.charge?.is_overridden ? "Update Override" : "Apply Override"}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* ─── Monthly Recurring Fee Override Modal ─────────────────── */}
                <Dialog open={overrideMonthly.open} onOpenChange={(open) => {
                    if (!open) setOverrideMonthly(s => ({ ...s, open: false }));
                }}>
                    <DialogContent className="sm:max-w-[480px] max-h-[90vh] flex flex-col border shadow-2xl p-0 overflow-hidden rounded-2xl">
                        <DialogHeader className="p-6 pb-4 border-b bg-gradient-to-r from-violet-50/60 to-background shrink-0">
                            <div className="flex items-center gap-3">
                                <div className="size-10 rounded-xl bg-violet-500/10 text-violet-600 flex items-center justify-center shrink-0">
                                    <Pencil className="size-5" />
                                </div>
                                <div>
                                    <DialogTitle className="text-base font-black text-foreground">Edit Monthly Fee</DialogTitle>
                                    <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                                        Customize recurring monthly tuition fee for <span className="font-bold text-foreground">{student.name}</span>
                                    </DialogDescription>
                                </div>
                            </div>
                        </DialogHeader>

                        <div className="p-6 space-y-4 overflow-y-auto flex-1">
                            {/* System rate info */}
                            <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-muted/60 border">
                                <span className="text-xs font-semibold text-muted-foreground">Original Class Rate</span>
                                <span className="text-sm font-black tabular-nums text-foreground">
                                    {formatCurrency(overrideMonthly.originalAmount)} / month
                                </span>
                            </div>

                            {/* Scope selector */}
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                        Apply Override To
                                    </Label>
                                    {overrideMonthly.scope === "multiple" && (
                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => setOverrideMonthly(s => ({ ...s, selectedMonths: matrix.map((r: any) => r.month_key) }))}
                                                className="text-[11px] font-semibold text-violet-600 hover:underline"
                                            >
                                                Select All
                                            </button>
                                            <span className="text-muted-foreground text-[10px]">·</span>
                                            <button
                                                type="button"
                                                onClick={() => setOverrideMonthly(s => ({ ...s, selectedMonths: [] }))}
                                                className="text-[11px] font-semibold text-muted-foreground hover:underline"
                                            >
                                                Clear
                                            </button>
                                        </div>
                                    )}
                                </div>

                                <RadioGroup
                                    value={overrideMonthly.scope}
                                    onValueChange={(val: "all" | "single" | "multiple") => {
                                        setOverrideMonthly(s => ({
                                            ...s,
                                            scope: val,
                                            selectedMonths: val === "all"
                                                ? matrix.map((r: any) => r.month_key)
                                                : (val === "single" ? (s.monthKey ? [s.monthKey] : []) : (s.selectedMonths.length ? s.selectedMonths : (s.monthKey ? [s.monthKey] : [])))
                                        }));
                                    }}
                                    className="grid grid-cols-1 gap-2"
                                >
                                    <label className={cn(
                                        "flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all",
                                        overrideMonthly.scope === "all"
                                            ? "border-violet-500 bg-violet-50/40 shadow-sm"
                                            : "border-border hover:bg-muted/30"
                                    )}>
                                        <RadioGroupItem value="all" className="mt-0.5 text-violet-600" />
                                        <div className="space-y-0.5">
                                            <div className="text-xs font-bold text-foreground">
                                                All Months in Session ({matrix.length} Months)
                                            </div>
                                            <p className="text-[11px] text-muted-foreground leading-snug">
                                                Sets this monthly fee for every month across the entire academic session.
                                            </p>
                                        </div>
                                    </label>

                                    <label className={cn(
                                        "flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all",
                                        overrideMonthly.scope === "single"
                                            ? "border-violet-500 bg-violet-50/40 shadow-sm"
                                            : "border-border hover:bg-muted/30"
                                    )}>
                                        <RadioGroupItem value="single" className="mt-0.5 text-violet-600" />
                                        <div className="space-y-0.5">
                                            <div className="text-xs font-bold text-foreground">
                                                {overrideMonthly.monthName || overrideMonthly.monthKey || "Selected Month"} Only
                                            </div>
                                            <p className="text-[11px] text-muted-foreground leading-snug">
                                                Overrides fee only for this specific month without affecting other months.
                                            </p>
                                        </div>
                                    </label>

                                    <label className={cn(
                                        "flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all",
                                        overrideMonthly.scope === "multiple"
                                            ? "border-violet-500 bg-violet-50/40 shadow-sm"
                                            : "border-border hover:bg-muted/30"
                                    )}>
                                        <RadioGroupItem value="multiple" className="mt-0.5 text-violet-600" />
                                        <div className="space-y-1 w-full">
                                            <div className="text-xs font-bold text-foreground">
                                                Multiple Selected Months ({overrideMonthly.selectedMonths.length} Selected)
                                            </div>
                                            <p className="text-[11px] text-muted-foreground leading-snug">
                                                Pick which specific months this overridden fee should apply to.
                                            </p>
                                            {overrideMonthly.scope === "multiple" && (
                                                <div className="p-2.5 rounded-xl border bg-muted/20 max-h-36 overflow-y-auto grid grid-cols-2 gap-1.5 mt-2">
                                                    {matrix.map((row: any) => {
                                                        const checked = overrideMonthly.selectedMonths.includes(row.month_key);
                                                        return (
                                                            <label
                                                                key={row.month_key}
                                                                className={cn(
                                                                    "flex items-center gap-2 p-1.5 rounded-lg text-xs cursor-pointer select-none transition-colors",
                                                                    checked ? "bg-violet-100/70 font-semibold text-violet-900" : "hover:bg-muted/50 text-muted-foreground"
                                                                )}
                                                            >
                                                                <Checkbox
                                                                    checked={checked}
                                                                    onCheckedChange={(c) => {
                                                                        setOverrideMonthly(s => ({
                                                                            ...s,
                                                                            selectedMonths: c
                                                                                ? [...s.selectedMonths, row.month_key]
                                                                                : s.selectedMonths.filter(k => k !== row.month_key)
                                                                        }));
                                                                    }}
                                                                    className="size-3.5"
                                                                />
                                                                <span className="truncate">{row.month_name}</span>
                                                            </label>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                    </label>
                                </RadioGroup>
                            </div>

                            {/* New amount input */}
                            <div className="space-y-1.5">
                                <Label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                    New Monthly Amount (₹) *
                                </Label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-muted-foreground">₹</span>
                                    <Input
                                        type="number"
                                        min={0}
                                        step={1}
                                        placeholder="0"
                                        value={overrideMonthly.newAmount}
                                        onChange={e => setOverrideMonthly(s => ({ ...s, newAmount: e.target.value }))}
                                        className="h-11 pl-7 rounded-lg font-mono font-bold text-base"
                                        autoFocus
                                    />
                                </div>
                            </div>

                            {/* Difference preview */}
                            {overrideMonthly.newAmount !== "" && (() => {
                                const systemRate = Number(overrideMonthly.originalAmount ?? 0);
                                const next = parseFloat(overrideMonthly.newAmount) || 0;
                                const diff = next - systemRate;
                                if (diff === 0) return null;
                                return (
                                    <div className={cn(
                                        "flex items-center justify-between px-4 py-2.5 rounded-xl border text-xs font-semibold",
                                        diff < 0
                                            ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                            : "bg-amber-50 border-amber-200 text-amber-700"
                                    )}>
                                        <span>{diff < 0 ? "🟢 Concession / Discount" : "🟡 Increased Monthly Fee"}</span>
                                        <span className="font-black tabular-nums">
                                            {diff < 0 ? "-" : "+"}{formatCurrency(Math.abs(diff))} / mo
                                        </span>
                                    </div>
                                );
                            })()}

                            {/* Remarks */}
                            <div className="space-y-1.5">
                                <Label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Reason / Remarks (optional)</Label>
                                <Textarea
                                    placeholder="e.g. Sibling concession, revised fee agreement..."
                                    value={overrideMonthly.remarks}
                                    onChange={e => setOverrideMonthly(s => ({ ...s, remarks: e.target.value }))}
                                    className="rounded-lg text-xs resize-none"
                                    rows={2}
                                />
                            </div>

                            <p className="text-[11px] text-muted-foreground leading-relaxed">
                                This custom monthly fee applies <span className="font-bold">only to {student.name}</span>. Other students remain on their regular class rate.
                            </p>
                        </div>

                        <DialogFooter className="px-6 py-4 border-t bg-muted/20 flex flex-row items-center justify-between gap-2 shrink-0">
                            <div>
                                {overrideMonthly.isOverridden && overrideMonthly.overrideId && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={() => {
                                            if (confirm("Are you sure you want to revert this monthly fee override back to original class rate?")) {
                                                revertMonthlyOverrideMutation.mutate(overrideMonthly.overrideId!);
                                            }
                                        }}
                                        disabled={revertMonthlyOverrideMutation.isPending}
                                        className="text-xs text-destructive hover:bg-destructive/10 font-semibold gap-1.5 px-3"
                                    >
                                        {revertMonthlyOverrideMutation.isPending ? <Loader2 className="size-3.5 animate-spin" /> : <RotateCcw className="size-3.5" />}
                                        Revert to Default
                                    </Button>
                                )}
                            </div>
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="outline"
                                    onClick={() => setOverrideMonthly(s => ({ ...s, open: false }))}
                                    disabled={overrideMonthlyMutation.isPending}
                                    className="rounded-xl font-bold"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    onClick={handleMonthlyOverrideSubmit}
                                    disabled={overrideMonthlyMutation.isPending || overrideMonthly.newAmount === ""}
                                    className="rounded-xl font-bold gap-2 bg-violet-600 hover:bg-violet-700 text-white"
                                >
                                    {overrideMonthlyMutation.isPending && <Loader2 className="size-4 animate-spin" />}
                                    Save Override
                                </Button>
                            </div>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* ─── Revert Ad-Hoc Charge Modal ────────────────────────── */}
                <Dialog open={!!revertingAdHoc} onOpenChange={(open) => !open && setRevertingAdHoc(null)}>
                    <DialogContent className="sm:max-w-[420px] border shadow-2xl p-0 overflow-hidden rounded-2xl">
                        <DialogHeader className="p-6 pb-2">
                            <div className="flex items-center gap-3">
                                <div className="size-10 rounded-xl bg-destructive/10 text-destructive flex items-center justify-center shrink-0">
                                    <AlertTriangle className="size-5" />
                                </div>
                                <div>
                                    <DialogTitle className="text-lg font-bold text-foreground">
                                        Revert Ad-Hoc Charge
                                    </DialogTitle>
                                    <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                                        Remove this ad-hoc charge from the student's ledger
                                    </DialogDescription>
                                </div>
                            </div>
                        </DialogHeader>

                        <div className="p-6 pt-2 space-y-4">
                            <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-3.5 space-y-2 text-xs">
                                <div className="flex items-center justify-between text-muted-foreground">
                                    <span className="flex items-center gap-1.5 font-medium">
                                        <User className="size-3.5" />
                                        Student
                                    </span>
                                    <span className="font-bold text-foreground">{student.name}</span>
                                </div>
                                <div className="flex items-center justify-between text-muted-foreground">
                                    <span className="flex items-center gap-1.5 font-medium">
                                        <Receipt className="size-3.5" />
                                        Charge Name
                                    </span>
                                    <span className="font-bold text-primary">{revertingAdHoc?.name}</span>
                                </div>
                                <div className="flex items-center justify-between text-muted-foreground">
                                    <span className="flex items-center gap-1.5 font-medium">
                                        <Calendar className="size-3.5" />
                                        Amount
                                    </span>
                                    <span className="font-bold text-destructive text-sm">₹{Number(revertingAdHoc?.amount ?? 0).toLocaleString()}</span>
                                </div>
                                <p className="text-[11px] text-muted-foreground pt-1 border-t border-destructive/10">
                                    Reverting will immediately deduct this charge from the student's expected fee and balance for this period.
                                </p>
                            </div>

                            <DialogFooter className="gap-2 sm:gap-0">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setRevertingAdHoc(null)}
                                    disabled={revertAdHocMutation.isPending}
                                    className="rounded-xl font-bold"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="button"
                                    variant="destructive"
                                    onClick={() => {
                                        if (revertingAdHoc?.id) {
                                            revertAdHocMutation.mutate(revertingAdHoc.id);
                                        }
                                    }}
                                    disabled={revertAdHocMutation.isPending}
                                    className="rounded-xl font-bold gap-2"
                                >
                                    {revertAdHocMutation.isPending && <Loader2 className="size-4 animate-spin" />}
                                    Confirm Revert
                                </Button>
                            </DialogFooter>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </TooltipProvider>
    );
}
