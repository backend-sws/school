import React, { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api/api";
import R2Api from "@/lib/api/r2Api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/constants/accounts/ledgerDetailConfig";
import {
    Users,
    Phone,
    Mail,
    CreditCard,
    CheckCircle2,
    AlertCircle,
    Download,
    Receipt,
    Loader2,
    ArrowUpRight,
    ArrowLeft,
    CalendarCheck2,
    Sparkles,
    CheckSquare,
    XCircle,
    IndianRupee,
    ChevronDown,
    ChevronUp,
} from "lucide-react";

declare global {
    interface Window {
        Razorpay?: any;
    }
}

interface FamilyFeeLedgerProps {
    anchorStudentId?: number;
    isStudentPortal?: boolean;
    onOpenStudentLedger?: (studentId: number) => void;
    onBack?: () => void;
}

const getTodayDateString = () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
};

const formatShortDate = (isoDate?: string | null) => {
    if (!isoDate) return "";
    const parts = String(isoDate).split("-");
    if (parts.length !== 3) return isoDate;
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const mIdx = Number(parts[1]) - 1;
    return `${parts[2]} ${months[mIdx] || parts[1]}`;
};

export default function FamilyFeeLedger({
    anchorStudentId,
    isStudentPortal = false,
    onOpenStudentLedger,
    onBack,
}: FamilyFeeLedgerProps) {
    const queryClient = useQueryClient();

    // Map<studentId, Set<month_key>>
    const [selectedMap, setSelectedMap] = useState<Record<number, string[]>>({});
    const [collapsedChildren, setCollapsedChildren] = useState<Record<number, boolean>>({});
    const [collectModalOpen, setCollectModalOpen] = useState(false);
    const [includeLateFee, setIncludeLateFee] = useState(true);
    const [isGatewayProcessing, setIsGatewayProcessing] = useState(false);
    const [lastReceipt, setLastReceipt] = useState<{
        receiptNo: string;
        paymentId: number;
        total: number;
        childrenCount: number;
    } | null>(null);

    // Admin collection form state
    const [paymentMode, setPaymentMode] = useState<"cash" | "online" | "split" | "cheque" | "dd" | "concession">("cash");
    const [cashAmount, setCashAmount] = useState<string>("0");
    const [onlineAmount, setOnlineAmount] = useState<string>("0");
    const [txnId, setTxnId] = useState<string>("");
    const [chequeNumber, setChequeNumber] = useState<string>("");
    const [bankName, setBankName] = useState<string>("");
    const [receiptNo, setReceiptNo] = useState<string>("");
    const [paymentDate, setPaymentDate] = useState<string>(getTodayDateString());
    const [discountAmount, setDiscountAmount] = useState<string>("0");
    const [discountReason, setDiscountReason] = useState<string>("");
    const [remarks, setRemarks] = useState<string>("");

    const { data: ledgerRes, isLoading, isError, refetch } = useQuery({
        queryKey: ["family-fee-ledger", isStudentPortal ? "portal" : anchorStudentId],
        queryFn: () =>
            api.get(isStudentPortal ? "/student/family-ledger" : `/fees/ledger/family/${anchorStudentId}`),
        enabled: isStudentPortal || !!anchorStudentId,
    });

    const payload = ledgerRes?.data?.data || ledgerRes?.data || null;
    const parent = payload?.parent || {};
    const summary = payload?.summary || { children_count: 0, total_pending: 0, total_overdue: 0, total_paid: 0 };
    const children: any[] = payload?.children || [];
    const familyReceipts: any[] = payload?.family_receipts || [];
    const gateway = payload?.payment_gateway || { enabled: false, razorpay_key: null };

    // Pre-select overdue & current due months on first load
    useEffect(() => {
        if (!children || children.length === 0) return;
        setSelectedMap((prev) => {
            if (Object.keys(prev).length > 0) return prev;
            const initial: Record<number, string[]> = {};
            const todayStr = getTodayDateString();
            const currentMonthPrefix = todayStr.slice(0, 7);
            children.forEach((child: any) => {
                const dueKeys = (child.pending_months || [])
                    .filter((m: any) => m.is_overdue || m.month_key <= currentMonthPrefix)
                    .map((m: any) => m.month_key);
                if (dueKeys.length > 0) {
                    initial[child.id] = dueKeys;
                }
            });
            return initial;
        });
    }, [children.length]);

    // Calculate selected summary dynamically
    const selectionSummary = useMemo(() => {
        let totalBase = 0;
        let totalLate = 0;
        let selectedChildrenCount = 0;
        let selectedMonthsCount = 0;
        const perChild: {
            id: number;
            name: string;
            className: string;
            months: { month_key: string; month_name: string; base: number; late: number; total: number }[];
            subtotal: number;
        }[] = [];

        children.forEach((child: any) => {
            const keys = selectedMap[child.id] || [];
            if (keys.length === 0) return;
            const monthLookup = new Map<string, any>(
                (child.pending_months || []).map((m: any) => [m.month_key, m])
            );

            const picked: { month_key: string; month_name: string; base: number; late: number; total: number }[] = [];
            let childSubtotal = 0;

            keys.forEach((k) => {
                const m = monthLookup.get(k);
                if (!m) return;
                const base = Number(m.amount || 0);
                const late = includeLateFee ? Number(m.late_fee || 0) : 0;
                const total = base + late;
                totalBase += base;
                totalLate += late;
                childSubtotal += total;
                selectedMonthsCount++;
                picked.push({
                    month_key: m.month_key,
                    month_name: m.month_name,
                    base,
                    late,
                    total,
                });
            });

            if (picked.length > 0) {
                selectedChildrenCount++;
                perChild.push({
                    id: child.id,
                    name: child.name,
                    className: [child.class_name, child.section].filter(Boolean).join(" - "),
                    months: picked,
                    subtotal: childSubtotal,
                });
            }
        });

        const grossTotal = totalBase + totalLate;
        return {
            totalBase,
            totalLate,
            grossTotal,
            selectedChildrenCount,
            selectedMonthsCount,
            perChild,
        };
    }, [children, selectedMap, includeLateFee]);

    const parsedDiscount = Math.min(Number(discountAmount || 0), selectionSummary.grossTotal);
    const netPayableTotal = Math.max(0, Number((selectionSummary.grossTotal - parsedDiscount).toFixed(2)));

    // Keep split / single amounts synced when modal opens or discount changes
    useEffect(() => {
        if (!collectModalOpen) return;
        if (paymentMode === "cash") {
            setCashAmount(String(netPayableTotal));
            setOnlineAmount("0");
        } else if (paymentMode === "online") {
            setCashAmount("0");
            setOnlineAmount(String(netPayableTotal));
        } else if (paymentMode === "split") {
            const c = Number(cashAmount || 0);
            const clampedCash = Math.min(Math.max(0, c), netPayableTotal);
            setCashAmount(String(clampedCash));
            setOnlineAmount(String(Math.max(0, Number((netPayableTotal - clampedCash).toFixed(2)))));
        }
    }, [collectModalOpen, paymentMode, netPayableTotal]);

    const toggleMonth = (childId: number, monthKey: string) => {
        setSelectedMap((prev) => {
            const existing = prev[childId] || [];
            const next = existing.includes(monthKey)
                ? existing.filter((k) => k !== monthKey)
                : [...existing, monthKey];
            return { ...prev, [childId]: next };
        });
    };

    const toggleChildAll = (child: any) => {
        const allKeys = (child.pending_months || []).map((m: any) => m.month_key);
        const existing = selectedMap[child.id] || [];
        const allSelected = allKeys.length > 0 && allKeys.every((k: string) => existing.includes(k));
        setSelectedMap((prev) => ({
            ...prev,
            [child.id]: allSelected ? [] : allKeys,
        }));
    };

    const selectAllDueToCurrent = () => {
        const currentMonthPrefix = getTodayDateString().slice(0, 7);
        const next: Record<number, string[]> = {};
        children.forEach((child: any) => {
            next[child.id] = (child.pending_months || [])
                .filter((m: any) => m.is_overdue || m.month_key <= currentMonthPrefix)
                .map((m: any) => m.month_key);
        });
        setSelectedMap(next);
    };

    const selectAllSessionPending = () => {
        const next: Record<number, string[]> = {};
        children.forEach((child: any) => {
            next[child.id] = (child.pending_months || []).map((m: any) => m.month_key);
        });
        setSelectedMap(next);
    };

    const clearAllSelections = () => setSelectedMap({});

    const downloadFamilyReceiptPdf = (paymentId: number) => {
        const endpoint = isStudentPortal
            ? `/api/v1/student/financial-ledger/receipt/${paymentId}`
            : `/api/v1/fees/ledger/family/receipt/${paymentId}`;
        window.open(endpoint, "_blank");
    };

    // ─── Admin Collection Mutation ───────────────────────────────────────────
    const collectMutation = useMutation({
        mutationFn: async () => {
            const items = selectionSummary.perChild.map((c) => ({
                user_id: c.id,
                months: c.months.map((m) => m.month_key),
            }));

            let effectiveMode = paymentMode;
            let finalCash = Number(cashAmount || 0);
            let finalOnline = Number(onlineAmount || 0);

            if (netPayableTotal === 0 && parsedDiscount > 0) {
                effectiveMode = "concession";
                finalCash = 0;
                finalOnline = 0;
            } else if (effectiveMode === "cash") {
                finalCash = netPayableTotal;
                finalOnline = 0;
            } else if (effectiveMode === "online") {
                finalCash = 0;
                finalOnline = netPayableTotal;
            }

            return api.post("/fees/ledger/family/collect", {
                items,
                payment_mode: effectiveMode,
                cash_amount: finalCash,
                online_amount: finalOnline,
                online_transaction_id: txnId.trim() || null,
                cheque_number: chequeNumber.trim() || null,
                bank_name: bankName.trim() || null,
                receipt_no: receiptNo.trim() || null,
                payment_date: paymentDate || getTodayDateString(),
                discount_amount: parsedDiscount,
                discount_reason: discountReason.trim() || null,
                remarks: remarks.trim() || null,
                include_late_fee: includeLateFee,
            });
        },
        onSuccess: (res: any) => {
            const resData = res?.data?.data || {};
            toast.success(res?.data?.message || "Combined family fee collected successfully!");
            setCollectModalOpen(false);
            setSelectedMap({});
            setDiscountAmount("0");
            setDiscountReason("");
            setRemarks("");
            setTxnId("");
            setReceiptNo("");

            if (resData.anchor_payment_id) {
                setLastReceipt({
                    receiptNo: resData.family_receipt_no,
                    paymentId: resData.anchor_payment_id,
                    total: Number(resData.total_collected || 0),
                    childrenCount: Number(resData.children_count || 1),
                });
            }

            queryClient.invalidateQueries({ queryKey: ["family-fee-ledger"] });
            queryClient.invalidateQueries({ queryKey: ["student-ledger-matrix"] });
            queryClient.invalidateQueries({ queryKey: ["dues-overdue"] });
            queryClient.invalidateQueries({ queryKey: ["students-list"] });
            refetch();
        },
        onError: (err: any) => {
            toast.error(err?.response?.data?.message || "Failed to record combined family payment.");
        },
    });

    const handleAdminCollectSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (selectionSummary.selectedMonthsCount === 0) {
            toast.error("Please select at least one pending month.");
            return;
        }
        if ((paymentMode === "online" || (paymentMode === "split" && Number(onlineAmount) > 0)) && !txnId.trim() && netPayableTotal > 0) {
            toast.error("Please enter the online transaction ID / UTR reference.");
            return;
        }
        if (paymentMode === "split" && netPayableTotal > 0) {
            const sum = Number(cashAmount || 0) + Number(onlineAmount || 0);
            if (Math.abs(sum - netPayableTotal) > 0.5) {
                toast.error(`Split cash + online (${formatCurrency(sum)}) must match Net Payable (${formatCurrency(netPayableTotal)}).`);
                return;
            }
        }
        collectMutation.mutate();
    };

    // ─── Parent Portal Razorpay Online Checkout ──────────────────────────────
    const handlePortalOnlinePay = async () => {
        if (selectionSummary.selectedMonthsCount === 0) {
            toast.error("Please select at least one month to pay.");
            return;
        }
        if (!gateway?.enabled || !gateway?.razorpay_key) {
            toast.info("Online gateway is not configured by the school yet. Please pay at the school fee counter.");
            return;
        }

        const items = selectionSummary.perChild.map((c) => ({
            user_id: c.id,
            months: c.months.map((m) => m.month_key),
        }));

        setIsGatewayProcessing(true);
        try {
            const orderRes = await api.post("/student/family-ledger/create-order", { items });
            const orderData = orderRes?.data?.data || orderRes?.data;

            if (!orderData?.order_id) {
                toast.error("Could not create payment order.");
                setIsGatewayProcessing(false);
                return;
            }

            const openRazorpay = () => {
                const options = {
                    key: orderData.razorpay_key || gateway.razorpay_key,
                    amount: orderData.amount,
                    currency: orderData.currency || "INR",
                    name: "School Fee Portal",
                    description: orderData.description || "Combined School Fee Payment",
                    order_id: orderData.order_id,
                    prefill: {
                        name: orderData.parent?.name || parent.name || "",
                        email: orderData.parent?.email || parent.email || "",
                        contact: orderData.parent?.mobile || parent.mobile || "",
                    },
                    theme: { color: "#2563eb" },
                    modal: {
                        ondismiss: () => setIsGatewayProcessing(false),
                    },
                    handler: async (response: any) => {
                        try {
                            const verifyRes = await api.post("/student/family-ledger/verify-payment", {
                                razorpay_order_id: response.razorpay_order_id || orderData.order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature,
                            });
                            const vData = verifyRes?.data?.data || {};
                            toast.success(verifyRes?.data?.message || "Payment successful! Combined receipt generated.");
                            setSelectedMap({});
                            if (vData.anchor_payment_id) {
                                setLastReceipt({
                                    receiptNo: vData.family_receipt_no,
                                    paymentId: vData.anchor_payment_id,
                                    total: Number(vData.total_collected || orderData.display_amount || 0),
                                    childrenCount: Number(vData.children_count || selectionSummary.selectedChildrenCount),
                                });
                            }
                            queryClient.invalidateQueries({ queryKey: ["family-fee-ledger"] });
                            queryClient.invalidateQueries({ queryKey: ["student-ledger-matrix"] });
                            refetch();
                        } catch (verifyErr: any) {
                            toast.error(verifyErr?.response?.data?.message || "Payment verification failed.");
                        } finally {
                            setIsGatewayProcessing(false);
                        }
                    },
                };

                const rzp = new window.Razorpay(options);
                rzp.open();
            };

            if (window.Razorpay) {
                openRazorpay();
            } else {
                const script = document.createElement("script");
                script.src = "https://checkout.razorpay.com/v1/checkout.js";
                script.async = true;
                script.onload = openRazorpay;
                script.onerror = () => {
                    toast.error("Failed to load Razorpay payment gateway.");
                    setIsGatewayProcessing(false);
                };
                document.body.appendChild(script);
            }
        } catch (err: any) {
            toast.error(err?.response?.data?.message || "Unable to initiate online payment.");
            setIsGatewayProcessing(false);
        }
    };

    if (isLoading) {
        return (
            <div className="py-24 flex flex-col items-center justify-center gap-3">
                <Loader2 className="size-10 animate-spin text-primary" />
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                    Loading Combined Family Ledger...
                </p>
            </div>
        );
    }

    if (isError || !payload) {
        return (
            <div className="py-24 text-center space-y-4">
                <AlertCircle className="size-10 text-destructive mx-auto opacity-40" />
                <div className="space-y-1">
                    <h3 className="font-bold text-lg text-destructive">Unable to Load Family Ledger</h3>
                    <p className="text-xs text-muted-foreground">Please verify parent/student details and try again.</p>
                </div>
                {onBack && (
                    <Button variant="outline" onClick={onBack} className="rounded-xl gap-2">
                        <ArrowLeft className="size-4" />
                        Go Back
                    </Button>
                )}
            </div>
        );
    }

    return (
        <TooltipProvider>
            <div className="space-y-5 pb-4">
                {/* ─── Last Receipt Success Banner ─────────────────────────── */}
                {lastReceipt && (
                    <Card className="border-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/20 rounded-2xl">
                        <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <div className="size-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                                    <CheckCircle2 className="size-5" />
                                </div>
                                <div>
                                    <p className="font-bold text-sm text-emerald-900 dark:text-emerald-200">
                                        Payment Recorded — Receipt {lastReceipt.receiptNo}
                                    </p>
                                    <p className="text-xs text-emerald-700 dark:text-emerald-300">
                                        {formatCurrency(lastReceipt.total)} settled across {lastReceipt.childrenCount} child(ren).
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Button
                                    size="sm"
                                    onClick={() => downloadFamilyReceiptPdf(lastReceipt.paymentId)}
                                    className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5"
                                >
                                    <Download className="size-3.5" />
                                    Download Combined Receipt PDF
                                </Button>
                                <Button
                                    size="icon"
                                    variant="ghost"
                                    onClick={() => setLastReceipt(null)}
                                    className="size-8 rounded-lg text-emerald-700"
                                >
                                    <XCircle className="size-4" />
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* ─── Family Header Card ──────────────────────────────────── */}
                <Card className="border-primary/20 bg-gradient-to-br from-card to-muted/20 rounded-2xl shadow-sm">
                    <CardContent className="p-6">
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                            <div className="flex items-start gap-4">
                                {onBack && (
                                    <Button variant="outline" size="icon" onClick={onBack} className="rounded-xl shrink-0 mt-1">
                                        <ArrowLeft className="size-4" />
                                    </Button>
                                )}
                                <div className="size-14 rounded-2xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0">
                                    <Users className="size-7" />
                                </div>
                                <div className="space-y-1.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                                            {parent.name || "Parent / Family Ledger"}
                                        </h2>
                                        <Badge className="bg-primary/10 text-primary border-primary/20 font-bold text-xs">
                                            {summary.children_count} {summary.children_count === 1 ? "Child" : "Children"}
                                        </Badge>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground font-medium">
                                        {parent.mobile && (
                                            <span className="inline-flex items-center gap-1.5">
                                                <Phone className="size-3.5 text-primary" />
                                                {parent.mobile}
                                            </span>
                                        )}
                                        {parent.email && (
                                            <span className="inline-flex items-center gap-1.5">
                                                <Mail className="size-3.5 text-primary" />
                                                {parent.email}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* KPI Strip */}
                            <div className="grid grid-cols-3 gap-3 sm:gap-4 shrink-0">
                                <div className="px-4 py-3 rounded-xl bg-background border text-center">
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Family Pending</p>
                                    <p className={cn("text-lg sm:text-xl font-black tabular-nums", summary.total_pending > 0 ? "text-rose-600" : "text-emerald-600")}>
                                        {formatCurrency(summary.total_pending)}
                                    </p>
                                </div>
                                <div className="px-4 py-3 rounded-xl bg-background border text-center">
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Overdue Now</p>
                                    <p className={cn("text-lg sm:text-xl font-black tabular-nums", summary.total_overdue > 0 ? "text-amber-600" : "text-muted-foreground")}>
                                        {formatCurrency(summary.total_overdue)}
                                    </p>
                                </div>
                                <div className="px-4 py-3 rounded-xl bg-background border text-center">
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Total Paid</p>
                                    <p className="text-lg sm:text-xl font-black tabular-nums text-emerald-600">
                                        {formatCurrency(summary.total_paid)}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Quick Selection Bar */}
                        <div className="mt-5 pt-4 border-t flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={selectAllDueToCurrent}
                                    className="rounded-xl text-xs font-semibold gap-1.5"
                                >
                                    <CalendarCheck2 className="size-3.5 text-primary" />
                                    Select Due Up To Current Month
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={selectAllSessionPending}
                                    className="rounded-xl text-xs font-semibold gap-1.5"
                                >
                                    <CheckSquare className="size-3.5 text-emerald-600" />
                                    Select All Pending
                                </Button>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={clearAllSelections}
                                    className="rounded-xl text-xs text-muted-foreground"
                                >
                                    Clear
                                </Button>
                            </div>

                            {!isStudentPortal && (
                                <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer select-none">
                                    <Checkbox
                                        checked={includeLateFee}
                                        onCheckedChange={(v) => setIncludeLateFee(Boolean(v))}
                                    />
                                    Include Late Fee in Collection
                                </label>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* ─── Per-Child Cards ──────────────────────────────────────── */}
                {children.length === 0 ? (
                    <Card className="rounded-2xl border-dashed">
                        <CardContent className="py-12 text-center text-muted-foreground text-sm">
                            No students linked to this family record.
                        </CardContent>
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {children.map((child: any, idx: number) => {
                            const childPending: any[] = child.pending_months || [];
                            const childPaid: any[] = child.paid_months || [];
                            const overdueCount = childPending.filter((m: any) => m.is_overdue).length;
                            const childSelectedKeys = selectedMap[child.id] || [];
                            const allChildSelected =
                                childPending.length > 0 && childPending.every((m) => childSelectedKeys.includes(m.month_key));

                            const childSelectedAmount = childPending
                                .filter((m) => childSelectedKeys.includes(m.month_key))
                                .reduce((sum, m) => sum + Number(m.amount || 0) + (includeLateFee ? Number(m.late_fee || 0) : 0), 0);

                            const isCollapsed = !!collapsedChildren[child.id];

                            return (
                                <Card key={child.id} className="rounded-2xl border border-border/80 bg-card shadow-sm overflow-hidden">
                                    <CardHeader className="py-3.5 px-4 sm:px-5 bg-muted/30 border-b">
                                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div className="size-10 rounded-xl bg-primary/10 text-primary font-black text-sm flex items-center justify-center overflow-hidden shrink-0 border border-primary/15">
                                                    {child.photo_url ? (
                                                        <img
                                                            src={R2Api.imageSrc(child.photo_url)}
                                                            alt={child.name}
                                                            className="size-full object-cover"
                                                        />
                                                    ) : (
                                                        child.name?.charAt(0)
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-background border text-[10px] font-bold text-muted-foreground">
                                                            Child {idx + 1}
                                                        </span>
                                                        <CardTitle className="text-base font-extrabold truncate">{child.name}</CardTitle>
                                                        {overdueCount > 0 && (
                                                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60">
                                                                {overdueCount} Overdue
                                                            </span>
                                                        )}
                                                        {childPaid.length > 0 && (
                                                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60">
                                                                {childPaid.length} Paid
                                                            </span>
                                                        )}
                                                    </div>
                                                    <CardDescription className="text-xs mt-0.5 truncate">
                                                        {[
                                                            [child.class_name, child.section].filter(Boolean).join(" - "),
                                                            child.student_id ? `ID: ${child.student_id}` : null,
                                                            child.reg_no ? `Reg: ${child.reg_no}` : null,
                                                            child.roll_no ? `Roll: ${child.roll_no}` : null,
                                                        ]
                                                            .filter(Boolean)
                                                            .join(" • ")}
                                                    </CardDescription>
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                                                {childSelectedKeys.length > 0 && (
                                                    <div className="px-2.5 py-1 rounded-lg bg-primary/10 border border-primary/20 text-primary text-xs font-bold tabular-nums">
                                                        {childSelectedKeys.length} selected • {formatCurrency(childSelectedAmount)}
                                                    </div>
                                                )}
                                                <div className="text-right px-2 border-r border-border/60 pr-3">
                                                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Pending</p>
                                                    <p className={cn("text-sm sm:text-base font-black tabular-nums", child.total_pending > 0 ? "text-rose-600" : "text-emerald-600")}>
                                                        {formatCurrency(child.total_pending)}
                                                    </p>
                                                </div>
                                                {childPending.length > 0 && (
                                                    <Button
                                                        type="button"
                                                        variant={allChildSelected ? "default" : "outline"}
                                                        size="sm"
                                                        onClick={() => toggleChildAll(child)}
                                                        className="rounded-lg text-xs font-semibold h-8 px-2.5"
                                                    >
                                                        {allChildSelected ? "Deselect All" : `Select All (${childPending.length})`}
                                                    </Button>
                                                )}
                                                {onOpenStudentLedger && (
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => onOpenStudentLedger(child.id)}
                                                        className="rounded-lg text-xs font-semibold h-8 px-2.5 gap-1"
                                                    >
                                                        Full Matrix
                                                        <ArrowUpRight className="size-3.5 text-primary" />
                                                    </Button>
                                                )}
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => setCollapsedChildren((p) => ({ ...p, [child.id]: !p[child.id] }))}
                                                    className="size-8 rounded-lg text-muted-foreground"
                                                    aria-label={isCollapsed ? "Expand child ledger" : "Collapse child ledger"}
                                                >
                                                    {isCollapsed ? <ChevronDown className="size-4" /> : <ChevronUp className="size-4" />}
                                                </Button>
                                            </div>
                                        </div>
                                    </CardHeader>

                                    {!isCollapsed && (
                                        <CardContent className="p-4 space-y-3">
                                            {childPending.length === 0 ? (
                                                <div className="flex items-center justify-between py-2.5 px-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200/70 dark:border-emerald-800/40 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                                                    <span className="inline-flex items-center gap-2">
                                                        <CheckCircle2 className="size-4" />
                                                        All fees for {child.name} are cleared!
                                                    </span>
                                                    {childPaid.length > 0 && (
                                                        <span>{childPaid.length} period(s) paid</span>
                                                    )}
                                                </div>
                                            ) : (
                                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-2">
                                                    {childPending.map((m: any) => {
                                                        const isChecked = childSelectedKeys.includes(m.month_key);
                                                        const displayAmt =
                                                            Number(m.amount || 0) + (includeLateFee ? Number(m.late_fee || 0) : 0);

                                                        return (
                                                            <div
                                                                key={m.month_key}
                                                                onClick={() => toggleMonth(child.id, m.month_key)}
                                                                className={cn(
                                                                    "group p-2.5 rounded-xl border transition-all cursor-pointer select-none flex flex-col justify-between gap-1.5",
                                                                    isChecked
                                                                        ? "border-primary bg-primary/[0.05] shadow-xs"
                                                                        : "border-border/80 bg-background hover:border-primary/40 hover:bg-muted/30"
                                                                )}
                                                            >
                                                                <div className="flex items-center justify-between gap-1.5">
                                                                    <div className="flex items-center gap-1.5 min-w-0">
                                                                        <Checkbox
                                                                            checked={isChecked}
                                                                            onCheckedChange={() => toggleMonth(child.id, m.month_key)}
                                                                            onClick={(e) => e.stopPropagation()}
                                                                            className="size-3.5 rounded-[4px]"
                                                                        />
                                                                        <span className="font-bold text-xs truncate text-foreground">
                                                                            {m.month_name}
                                                                        </span>
                                                                    </div>
                                                                    {m.is_overdue && (
                                                                        <span className="shrink-0 px-1.5 py-0.5 rounded text-[9px] font-bold bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60">
                                                                            Overdue
                                                                        </span>
                                                                    )}
                                                                </div>

                                                                <div className="flex items-baseline justify-between gap-1 pl-5">
                                                                    <Tooltip>
                                                                        <TooltipTrigger asChild>
                                                                            <span className="text-sm font-black tabular-nums text-foreground">
                                                                                {formatCurrency(displayAmt)}
                                                                            </span>
                                                                        </TooltipTrigger>
                                                                        <TooltipContent side="top" className="text-xs space-y-1 p-2.5">
                                                                            <p className="font-bold border-b pb-1">{m.month_name} Breakdown</p>
                                                                            {m.previous_dues !== 0 && (
                                                                                <div className="flex justify-between gap-4">
                                                                                    <span>Prior Arrears / Credit:</span>
                                                                                    <span className="font-semibold">{formatCurrency(m.previous_dues)}</span>
                                                                                </div>
                                                                            )}
                                                                            <div className="flex justify-between gap-4">
                                                                                <span>Period Fee:</span>
                                                                                <span className="font-semibold">{formatCurrency(m.own_fee)}</span>
                                                                            </div>
                                                                            {m.late_fee > 0 && (
                                                                                <div className="flex justify-between gap-4 text-rose-500">
                                                                                    <span>Late Fee:</span>
                                                                                    <span className="font-semibold">{formatCurrency(m.late_fee)}</span>
                                                                                </div>
                                                                            )}
                                                                        </TooltipContent>
                                                                    </Tooltip>
                                                                    {m.due_date && (
                                                                        <span className="text-[10px] text-muted-foreground tabular-nums truncate">
                                                                            {formatShortDate(m.due_date)}
                                                                        </span>
                                                                    )}
                                                                </div>

                                                                {m.late_fee > 0 && includeLateFee && (
                                                                    <p className="pl-5 text-[10px] font-medium text-rose-600 dark:text-rose-400">
                                                                        +{formatCurrency(m.late_fee)} late fee
                                                                    </p>
                                                                )}
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            )}

                                            {childPaid.length > 0 && childPending.length > 0 && (
                                                <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-border/50 text-[11px] text-muted-foreground">
                                                    <span className="font-semibold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1 mr-1">
                                                        <CheckCircle2 className="size-3" />
                                                        Already Paid ({childPaid.length}):
                                                    </span>
                                                    {childPaid.map((pm: any) => (
                                                        <span
                                                            key={pm.month_key}
                                                            className="px-2 py-0.5 rounded-md bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-800/40 text-emerald-700 dark:text-emerald-300 font-medium"
                                                        >
                                                            {pm.month_name}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </CardContent>
                                    )}
                                </Card>
                            );
                        })}
                    </div>
                )}

                {/* ─── Combined Family Receipts History ────────────────────── */}
                {familyReceipts.length > 0 && (
                    <Card className="rounded-2xl border shadow-sm">
                        <CardHeader className="pb-3">
                            <div className="flex items-center gap-2">
                                <Receipt className="size-4 text-primary" />
                                <CardTitle className="text-sm font-extrabold uppercase tracking-wider">
                                    Combined Family Receipts History
                                </CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent className="divide-y">
                            {familyReceipts.map((fr: any) => (
                                <div key={fr.family_batch_id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div className="space-y-0.5">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="font-mono font-bold text-xs">{fr.receipt_no}</span>
                                            <Badge variant="outline" className="text-[10px] uppercase">{fr.payment_mode}</Badge>
                                            <span className="text-xs text-muted-foreground">{fr.payment_date}</span>
                                        </div>
                                        <p className="text-xs text-muted-foreground">
                                            Children: <span className="font-semibold text-foreground">{(fr.children_names || []).join(", ")}</span>
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="font-black text-sm tabular-nums text-emerald-600">
                                            {formatCurrency(fr.total_amount)}
                                        </span>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => downloadFamilyReceiptPdf(fr.anchor_payment_id)}
                                            className="rounded-xl gap-1.5 text-xs h-8"
                                        >
                                            <Download className="size-3.5 text-amber-600" />
                                            Family Receipt PDF
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                )}

                {/* ─── Sticky Bottom Checkout Bar ──────────────────────────── */}
                {selectionSummary.selectedMonthsCount > 0 && (
                    <div className="sticky bottom-3 z-30">
                        <Card className="border-primary/40 bg-background/95 backdrop-blur-md shadow-xl rounded-2xl">
                            <CardContent className="px-4 py-3 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <div className="size-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                                        <Sparkles className="size-5" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                                            {selectionSummary.selectedChildrenCount} {selectionSummary.selectedChildrenCount === 1 ? "Child" : "Children"} • {selectionSummary.selectedMonthsCount} Pending Period(s)
                                        </p>
                                        <p className="text-xl font-black tabular-nums text-foreground">
                                            Total Payable: {formatCurrency(selectionSummary.grossTotal)}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={clearAllSelections}
                                        className="rounded-xl text-xs"
                                    >
                                        Cancel
                                    </Button>

                                    {isStudentPortal ? (
                                        <Button
                                            type="button"
                                            onClick={handlePortalOnlinePay}
                                            disabled={isGatewayProcessing}
                                            className="rounded-xl px-6 h-11 font-bold gap-2 shadow-lg"
                                        >
                                            {isGatewayProcessing ? (
                                                <Loader2 className="size-4 animate-spin" />
                                            ) : (
                                                <CreditCard className="size-4" />
                                            )}
                                            Pay {formatCurrency(selectionSummary.grossTotal)} Online Now
                                        </Button>
                                    ) : (
                                        <Button
                                            type="button"
                                            onClick={() => setCollectModalOpen(true)}
                                            className="rounded-xl px-6 h-11 font-bold gap-2 shadow-lg"
                                        >
                                            <IndianRupee className="size-4" />
                                            Collect Combined Fee ({formatCurrency(selectionSummary.grossTotal)})
                                        </Button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {/* ─── Admin Combined Collection Modal ─────────────────────── */}
                {!isStudentPortal && (
                    <Dialog open={collectModalOpen} onOpenChange={setCollectModalOpen}>
                        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl">
                            <DialogHeader>
                                <DialogTitle className="flex items-center gap-2 text-lg font-black">
                                    <Users className="size-5 text-primary" />
                                    Collect Combined Family Fee
                                </DialogTitle>
                                <DialogDescription>
                                    Parent: {parent.name} {parent.mobile ? `(${parent.mobile})` : ""} • Single combined receipt will be generated.
                                </DialogDescription>
                            </DialogHeader>

                            <form onSubmit={handleAdminCollectSubmit} className="space-y-5">
                                {/* Per-Child Itemized Preview */}
                                <div className="rounded-xl border bg-muted/20 p-3.5 space-y-2.5 max-h-48 overflow-y-auto">
                                    {selectionSummary.perChild.map((c) => (
                                        <div key={c.id} className="flex items-start justify-between gap-2 text-xs border-b last:border-0 pb-2 last:pb-0">
                                            <div>
                                                <p className="font-bold text-foreground">
                                                    {c.name} <span className="text-muted-foreground font-normal">({c.className})</span>
                                                </p>
                                                <p className="text-[11px] text-muted-foreground">
                                                    {c.months.map((m) => m.month_name).join(", ")}
                                                </p>
                                            </div>
                                            <span className="font-bold tabular-nums shrink-0">{formatCurrency(c.subtotal)}</span>
                                        </div>
                                    ))}
                                </div>

                                {/* Totals & Optional Discount */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-bold uppercase">Discount / Concession (₹)</Label>
                                        <Input
                                            type="number"
                                            min="0"
                                            max={selectionSummary.grossTotal}
                                            step="0.01"
                                            value={discountAmount}
                                            onChange={(e) => setDiscountAmount(e.target.value)}
                                            className="rounded-xl"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-bold uppercase">Discount Reason (Optional)</Label>
                                        <Input
                                            value={discountReason}
                                            onChange={(e) => setDiscountReason(e.target.value)}
                                            placeholder="e.g. Sibling concession"
                                            className="rounded-xl"
                                        />
                                    </div>
                                </div>

                                {/* Payment Mode */}
                                <div className="space-y-2">
                                    <Label className="text-xs font-bold uppercase">Payment Mode</Label>
                                    <RadioGroup
                                        value={paymentMode}
                                        onValueChange={(v: any) => setPaymentMode(v)}
                                        className="grid grid-cols-3 sm:grid-cols-5 gap-2"
                                    >
                                        {[
                                            { val: "cash", label: "Cash" },
                                            { val: "online", label: "Online / UPI" },
                                            { val: "split", label: "Split" },
                                            { val: "cheque", label: "Cheque" },
                                            { val: "dd", label: "DD" },
                                        ].map((m) => (
                                            <label
                                                key={m.val}
                                                className={cn(
                                                    "flex items-center gap-2 border rounded-xl px-3 py-2 text-xs font-bold cursor-pointer",
                                                    paymentMode === m.val ? "border-primary bg-primary/5 text-primary" : "border-border"
                                                )}
                                            >
                                                <RadioGroupItem value={m.val} />
                                                <span>{m.label}</span>
                                            </label>
                                        ))}
                                    </RadioGroup>
                                </div>

                                {paymentMode === "split" && (
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-bold uppercase">Cash Amount (₹)</Label>
                                            <Input
                                                type="number"
                                                min="0"
                                                max={netPayableTotal}
                                                step="0.01"
                                                value={cashAmount}
                                                onChange={(e) => {
                                                    const c = Math.min(Math.max(0, Number(e.target.value || 0)), netPayableTotal);
                                                    setCashAmount(e.target.value);
                                                    setOnlineAmount(String(Math.max(0, Number((netPayableTotal - c).toFixed(2)))));
                                                }}
                                                className="rounded-xl"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-bold uppercase">Online Amount (₹)</Label>
                                            <Input
                                                type="number"
                                                min="0"
                                                max={netPayableTotal}
                                                step="0.01"
                                                value={onlineAmount}
                                                onChange={(e) => {
                                                    const o = Math.min(Math.max(0, Number(e.target.value || 0)), netPayableTotal);
                                                    setOnlineAmount(e.target.value);
                                                    setCashAmount(String(Math.max(0, Number((netPayableTotal - o).toFixed(2)))));
                                                }}
                                                className="rounded-xl"
                                            />
                                        </div>
                                    </div>
                                )}

                                {(paymentMode === "online" || paymentMode === "split") && (
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-bold uppercase">Online Transaction / UTR ID *</Label>
                                        <Input
                                            value={txnId}
                                            onChange={(e) => setTxnId(e.target.value)}
                                            placeholder="Enter UTR / Razorpay / UPI ref"
                                            className="rounded-xl"
                                        />
                                    </div>
                                )}

                                {(paymentMode === "cheque" || paymentMode === "dd") && (
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-bold uppercase">Cheque / DD No.</Label>
                                            <Input
                                                value={chequeNumber}
                                                onChange={(e) => setChequeNumber(e.target.value)}
                                                className="rounded-xl"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-bold uppercase">Bank Name</Label>
                                            <Input
                                                value={bankName}
                                                onChange={(e) => setBankName(e.target.value)}
                                                className="rounded-xl"
                                            />
                                        </div>
                                    </div>
                                )}

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-bold uppercase">Payment Date</Label>
                                        <Input
                                            type="date"
                                            value={paymentDate}
                                            onChange={(e) => setPaymentDate(e.target.value)}
                                            className="rounded-xl"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-bold uppercase">Custom Receipt No (Optional)</Label>
                                        <Input
                                            value={receiptNo}
                                            onChange={(e) => setReceiptNo(e.target.value)}
                                            placeholder="Auto-generated if empty"
                                            className="rounded-xl"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <Label className="text-xs font-bold uppercase">Remarks (Optional)</Label>
                                    <Textarea
                                        value={remarks}
                                        onChange={(e) => setRemarks(e.target.value)}
                                        placeholder="Optional notes for combined family receipt"
                                        rows={2}
                                        className="rounded-xl"
                                    />
                                </div>

                                <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 flex items-center justify-between">
                                    <div>
                                        <p className="text-xs font-bold text-muted-foreground uppercase">Net Amount To Collect</p>
                                        {parsedDiscount > 0 && (
                                            <p className="text-[11px] text-emerald-600 font-semibold">
                                                Gross {formatCurrency(selectionSummary.grossTotal)} − Discount {formatCurrency(parsedDiscount)}
                                            </p>
                                        )}
                                    </div>
                                    <p className="text-2xl font-black tabular-nums text-primary">
                                        {formatCurrency(netPayableTotal)}
                                    </p>
                                </div>

                                <DialogFooter className="gap-2">
                                    <Button type="button" variant="outline" onClick={() => setCollectModalOpen(false)} className="rounded-xl">
                                        Cancel
                                    </Button>
                                    <Button type="submit" disabled={collectMutation.isPending} className="rounded-xl px-6 font-bold gap-2">
                                        {collectMutation.isPending && <Loader2 className="size-4 animate-spin" />}
                                        Confirm & Generate Combined Receipt
                                    </Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                )}
            </div>
        </TooltipProvider>
    );
}
