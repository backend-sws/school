import React, { useState, useMemo } from 'react';
import { Head, Link } from "@inertiajs/react";
import { MainPageHeader } from "@/components/shared/page/MainPageHeader";
import { Card } from "@/components/ui/card";
import {
  ATTENDANCE_BREADCRUMBS,
  ATTENDANCE_GUIDELINES,
} from "@/constants/page/admin/attendance";
import {
  CalendarCheck,
  ClipboardCheck,
  ArrowRight,
  FileText,
  BarChart3,
  Loader2,
  Users,
  Search,
  BookOpen,
} from "lucide-react";
import { AttendanceSheet } from "@/components/admin/attendanceSheet";
import { PermissionGate } from "@/components/PermissionGate";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import attendanceApi from "@/lib/api/attendanceApi";
import SessionApi from "@/lib/api/sessionApi";
import { useRegisterGuide } from '@/components/GuideProvider';
import { ATTENDANCE_DASHBOARD_GUIDE } from "@/constants/guides/attendance";

interface AttendanceClassItem {
  id: number;
  name: string;
  code?: string | null;
  enrollments_count?: number;
  stream?: { name: string } | null;
  session?: { id: number; name: string } | null;
}

export default function AttendanceIndex() {
  const [sheetOpen, setSheetOpen] = useState(false);
  useRegisterGuide(ATTENDANCE_DASHBOARD_GUIDE);
  const [sheetMode, setSheetMode] = useState<"marking" | "reporting">("marking");

  // Class, Subject, Session & Date selection state
  const [selectedSessionId, setSelectedSessionId] = useState<string>("current");
  const [selectedClassId, setSelectedClassId] = useState<number | undefined>();
  const [selectedAllocationId, setSelectedAllocationId] = useState<number | undefined>();
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [classSearch, setClassSearch] = useState("");

  // Fetch sessions for optional switcher
  const { data: sessionsRes } = useQuery({
    queryKey: ["attendance-sessions"],
    queryFn: () => SessionApi.getSessions({ per_page: 50 }),
    staleTime: 1000 * 60 * 5,
  });

  const sessions = useMemo(() => {
    const raw = (sessionsRes as any)?.data?.data || (sessionsRes as any)?.data || sessionsRes;
    return Array.isArray(raw) ? (raw as { id: number; name: string; is_current?: boolean }[]) : [];
  }, [sessionsRes]);

  // Fetch active classrooms (defaults to current academic session on backend)
  const { data: classesRes, isLoading: classesLoading } = useQuery({
    queryKey: ["attendance-classes", selectedSessionId],
    queryFn: () =>
      attendanceApi.classes({
        all: true,
        ...(selectedSessionId !== "current" ? { session_id: selectedSessionId as any } : {}),
      }),
  });

  const classes = useMemo(() => {
    const raw = (classesRes as any)?.data?.data || (classesRes as any)?.data || classesRes;
    if (Array.isArray(raw)) return raw as AttendanceClassItem[];
    return [];
  }, [classesRes]);

  // Filtered classes by search
  const filteredClasses = useMemo(() => {
    if (!classSearch.trim()) return classes;
    const q = classSearch.toLowerCase();
    return classes.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.stream?.name?.toLowerCase().includes(q) ||
        c.code?.toLowerCase().includes(q)
    );
  }, [classes, classSearch]);

  // Fetch subject allocations for selected class
  const { data: allocationsRes, isLoading: allocationsLoading } = useQuery({
    queryKey: ["attendance-allocations", selectedClassId],
    queryFn: () => attendanceApi.allocationsForClass(selectedClassId!),
    enabled: !!selectedClassId,
  });

  const allocations = useMemo(() => {
    const raw = (allocationsRes as any)?.data?.data || (allocationsRes as any)?.data || allocationsRes;
    if (Array.isArray(raw)) return raw as { id: number; subject: { name: string } | null }[];
    return [];
  }, [allocationsRes]);

  const openSheet = (mode: "marking" | "reporting", classId?: number) => {
    const targetClassId = classId ?? selectedClassId;
    if (!targetClassId) return;
    if (classId) setSelectedClassId(classId);
    setSheetMode(mode);
    setSheetOpen(true);
  };

  return (
    <>
      <Head title="Attendance Management Center" />
      <div className="space-y-6 w-full min-w-0 font-display">
        <MainPageHeader
          id="attendance-header"
          breadcrumbs={ATTENDANCE_BREADCRUMBS}
          icon={CalendarCheck}
          title="Attendance Center"
          subtitle="Daily student attendance marking, register inspection, and compliance analytics"
          guidance={ATTENDANCE_GUIDELINES}
        />

        {/* ─── Quick Attendance Marking Card ─── */}
        <Card className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="size-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <ClipboardCheck className="size-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold tracking-tight">Quick Attendance Marking</h3>
                  <p className="text-xs text-muted-foreground">Select class, optional subject, and date to mark or inspect records</p>
                </div>
              </div>
              <Badge variant="secondary" className="rounded-full text-[11px] font-semibold px-3 py-1">
                {new Date().toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
              </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-3 items-end">
              <div className="xl:col-span-4 space-y-1.5 min-w-0" id="class-selector">
                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                  Select Class
                </label>
                <Select
                  value={selectedClassId?.toString()}
                  onValueChange={(v) => {
                    setSelectedClassId(parseInt(v, 10));
                    setSelectedAllocationId(undefined);
                  }}
                >
                  <SelectTrigger className="h-10 rounded-xl border-border bg-background font-medium">
                    <SelectValue placeholder="Choose a classroom..." />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl max-h-72">
                    {classesLoading ? (
                      <div className="flex items-center justify-center p-4 gap-2">
                        <Loader2 className="size-4 animate-spin text-primary" />
                        <span className="text-xs text-muted-foreground">Loading classes...</span>
                      </div>
                    ) : classes.length === 0 ? (
                      <div className="p-3 text-xs text-center text-muted-foreground">No active classrooms found</div>
                    ) : (
                      classes.map((c) => (
                        <SelectItem key={c.id} value={c.id.toString()} className="font-medium">
                          {c.name} {c.stream?.name ? `(${c.stream.name})` : ""}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div className="xl:col-span-3 space-y-1.5 min-w-0">
                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                  Subject Level (Optional)
                </label>
                <Select
                  value={selectedAllocationId?.toString() || "class"}
                  onValueChange={(v) => setSelectedAllocationId(v === "class" ? undefined : parseInt(v, 10))}
                  disabled={!selectedClassId}
                >
                  <SelectTrigger className="h-10 rounded-xl border-border bg-background font-medium">
                    <SelectValue placeholder="General (Class Level)" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl max-h-72">
                    <SelectItem value="class" className="font-semibold text-xs">
                      General (Class Level)
                    </SelectItem>
                    <Separator className="my-1" />
                    {allocationsLoading ? (
                      <div className="flex items-center justify-center p-4 gap-2">
                        <Loader2 className="size-4 animate-spin text-primary" />
                        <span className="text-xs text-muted-foreground">Loading subjects...</span>
                      </div>
                    ) : (
                      allocations.map((a: { id: number; subject: { name: string } | null }) => (
                        <SelectItem key={a.id} value={a.id.toString()} className="font-medium">
                          {a.subject?.name || "Unknown Subject"}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div className="xl:col-span-2 space-y-1.5 min-w-0">
                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                  Date
                </label>
                <Input
                  type="date"
                  className="h-10 rounded-xl border-border bg-background font-medium"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                />
              </div>

              <div className="xl:col-span-3 flex flex-wrap sm:flex-nowrap gap-2">
                <PermissionGate can="mark_attendance">
                  <Button
                    id="mark-attendance-btn"
                    className="h-10 flex-1 rounded-xl font-bold px-4 shadow-sm"
                    onClick={() => openSheet("marking")}
                    disabled={!selectedClassId}
                  >
                    <ClipboardCheck className="size-4 mr-1.5 shrink-0" />
                    Mark
                  </Button>
                </PermissionGate>
                <PermissionGate can="view_attendance">
                  <Button
                    variant="outline"
                    className="h-10 flex-1 rounded-xl font-bold px-4 border-border"
                    onClick={() => openSheet("reporting")}
                    disabled={!selectedClassId}
                  >
                    <FileText className="size-4 mr-1.5 shrink-0" />
                    Register
                  </Button>
                </PermissionGate>
              </div>
            </div>
          </div>
        </Card>

        {/* ─── Compact Feature Shortcut Strip ─── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link href="/attendance/reports/summary" className="group block focus:outline-none">
            <Card className="h-full border border-border/80 bg-card rounded-2xl p-4 transition-all hover:border-primary/40 hover:shadow-md">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="size-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                    <BarChart3 className="size-5" />
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-extrabold tracking-tight group-hover:text-primary transition-colors">
                        Analytics & Compliance
                      </h3>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                        75% Target
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      Attendance rates, monthly trends & shortage alerts.
                    </p>
                  </div>
                </div>
                <ArrowRight className="size-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
              </div>
            </Card>
          </Link>

          <Link href="/attendance/reports/daily" className="group block focus:outline-none">
            <Card className="h-full border border-border/80 bg-card rounded-2xl p-4 transition-all hover:border-primary/40 hover:shadow-md">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="size-10 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                    <FileText className="size-5" />
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-extrabold tracking-tight group-hover:text-primary transition-colors">
                        Daily Register
                      </h3>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-sky-500/10 text-sky-700 dark:text-sky-400">
                        Daily Log
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      Inspect day-wise student attendance status across classes.
                    </p>
                  </div>
                </div>
                <ArrowRight className="size-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
              </div>
            </Card>
          </Link>

          <Link href="/lms/classes" className="group block focus:outline-none">
            <Card className="h-full border border-border/80 bg-card rounded-2xl p-4 transition-all hover:border-primary/40 hover:shadow-md">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="size-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0">
                    <BookOpen className="size-5" />
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-extrabold tracking-tight group-hover:text-primary transition-colors">
                        LMS Classroom Hub
                      </h3>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-violet-500/10 text-violet-700 dark:text-violet-400">
                        Classes
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      Manage classrooms, subject allocations & faculty instructors.
                    </p>
                  </div>
                </div>
                <ArrowRight className="size-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
              </div>
            </Card>
          </Link>
        </div>

        {/* ─── Active Classrooms Matrix ─── */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/60 pb-3">
            <div>
              <h3 className="text-base font-black tracking-tight">
                Active Classrooms ({filteredClasses.length})
              </h3>
              <p className="text-xs text-muted-foreground">
                Click Mark or Register on any classroom below
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {sessions.length > 1 && (
                <Select
                  value={selectedSessionId}
                  onValueChange={(v) => {
                    setSelectedSessionId(v);
                    setSelectedClassId(undefined);
                    setSelectedAllocationId(undefined);
                  }}
                >
                  <SelectTrigger className="h-9 w-44 rounded-xl text-xs bg-background font-semibold">
                    <SelectValue placeholder="Academic Session" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="current" className="text-xs font-semibold">
                      Current Session
                    </SelectItem>
                    {sessions.map((s) => (
                      <SelectItem key={s.id} value={String(s.id)} className="text-xs">
                        {s.name} {s.is_current ? "(Current)" : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
                <Input
                  placeholder="Search classroom..."
                  className="h-9 pl-9 rounded-xl text-xs bg-background"
                  value={classSearch}
                  onChange={(e) => setClassSearch(e.target.value)}
                />
              </div>
            </div>
          </div>

          {classesLoading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 animate-pulse">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div key={i} className="h-32 rounded-2xl bg-muted/40" />
              ))}
            </div>
          )}

          {!classesLoading && filteredClasses.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
              {filteredClasses.map((c) => {
                const initials = c.name
                  .replace(/^Class\s+/i, "")
                  .split(/[\s-]+/)
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((p) => p[0])
                  .join("")
                  .toUpperCase() || c.name.slice(0, 2).toUpperCase();

                return (
                  <Card
                    key={c.id}
                    className="rounded-2xl border border-border/80 bg-card p-4 hover:border-primary/40 hover:shadow-md transition-all flex flex-col justify-between gap-3 group/item"
                  >
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div className="size-9 rounded-xl bg-primary/10 text-primary border border-primary/15 flex items-center justify-center font-black text-xs shrink-0">
                          {initials}
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-bold text-sm text-foreground group-hover/item:text-primary transition-colors truncate">
                            {c.name}
                          </h4>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted-foreground mt-0.5">
                            {c.stream?.name && (
                              <span className="truncate font-medium">{c.stream.name}</span>
                            )}
                            {typeof c.enrollments_count === "number" && (
                              <span className="inline-flex items-center gap-1 tabular-nums">
                                <Users className="size-3 text-muted-foreground/70" />
                                {c.enrollments_count}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      {c.session?.name && (
                        <span className="shrink-0 text-[10px] font-semibold text-muted-foreground px-2 py-0.5 rounded-md bg-muted border border-border/50">
                          {c.session.name}
                        </span>
                      )}
                    </div>

                    <div className="pt-2.5 border-t border-border/50 flex items-center gap-2">
                      <PermissionGate can="mark_attendance">
                        <Button
                          size="sm"
                          className="flex-1 rounded-xl text-xs font-bold h-8"
                          onClick={() => openSheet("marking", c.id)}
                        >
                          <ClipboardCheck className="size-3.5 mr-1.5" />
                          Mark
                        </Button>
                      </PermissionGate>
                      <PermissionGate can="view_attendance">
                        <Button
                          size="sm"
                          variant="outline"
                          className="rounded-xl text-xs font-semibold h-8 px-3 border-border"
                          onClick={() => openSheet("reporting", c.id)}
                        >
                          <FileText className="size-3.5 mr-1" />
                          Register
                        </Button>
                      </PermissionGate>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}

          {!classesLoading && filteredClasses.length === 0 && (
            <Card className="rounded-2xl border border-dashed border-border p-8 text-center bg-card">
              <p className="text-xs text-muted-foreground">
                {classSearch
                  ? `No classrooms matched "${classSearch}"`
                  : "No active classrooms found for this session."}
              </p>
            </Card>
          )}
        </div>
      </div>

      <AttendanceSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        initialClassId={selectedClassId}
        initialAllocationId={selectedAllocationId}
        initialDate={selectedDate}
        mode={sheetMode}
      />
    </>
  );
}
