import React from "react";
import { Head, Link, usePage } from "@inertiajs/react";
import { useQuery } from "@tanstack/react-query";
import {
  Award,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  UserCheck,
  BookOpen,
} from "lucide-react";
import api from "@/lib/api/api";
import type { SharedData } from "@/types";
import { PageContainer } from "@/components/shared/page/PageContainer";
import { MainPageHeader } from "@/components/shared/page/MainPageHeader";
import DataTable, { TableEmptyState, TableSkeletonLoader } from "@/components/dataTable";
import Each from "@/components/Each";
import { TableCell, TableRow } from "@/components/ui/table";
import { StatCard, StatCardSkeleton } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export type StudentAcademicsSummary = {
  attendance: {
    present: number;
    absent: number;
    late: number;
    leave: number;
    holiday: number;
    total_marked: number;
    percentage: number;
  };
  fee_summary?: {
    total_pending: number;
    pending_periods: number;
    overdue_periods: number;
  };
  pending_assignments_count: number;
  pending_assignments: Array<{
    id: number;
    title: string;
    lms_class_id: number;
    class_name: string;
    class_subject_allocation_id?: number | null;
    subject_name?: string | null;
    due_at?: string | null;
    is_overdue: boolean;
  }>;
  active_tests_count: number;
  published_exams: Array<{
    id: number;
    name: string;
    term_name?: string | null;
    session_name?: string | null;
    start_date?: string | null;
    end_date?: string | null;
    marksheet_url: string;
  }>;
  upcoming_schedules: Array<{
    id: number;
    exam_id: number;
    exam_name: string;
    class_name: string;
    subject_name: string;
    exam_date?: string | null;
    start_time?: string | null;
    end_time?: string | null;
    full_marks?: number | null;
    pass_marks?: number | null;
  }>;
};

const breadcrumbs = [
  { title: "My Portal", href: "/student-portal/dashboard" },
  { title: "Results & Exams", href: "/student-portal/results" },
];

export default function StudentResultsPage() {
  const { auth } = usePage<SharedData>().props;
  const effectiveUserId = auth?.effective_user?.id ?? auth?.user?.id;

  const { data, isLoading } = useQuery<StudentAcademicsSummary>({
    queryKey: ["student-academics-summary", effectiveUserId],
    queryFn: async () => {
      const res = await api.get("/student/academics-summary");
      return res.data?.data ?? res.data;
    },
  });

  const attendance = data?.attendance ?? {
    present: 0,
    absent: 0,
    late: 0,
    leave: 0,
    holiday: 0,
    total_marked: 0,
    percentage: 0,
  };
  const publishedExams = data?.published_exams ?? [];
  const upcomingSchedules = data?.upcoming_schedules ?? [];
  const pendingAssignments = data?.pending_assignments ?? [];

  return (
    <PageContainer maxWidth="full">
      <Head title="Results & Exams" />

      <div className="space-y-6 pb-8">
        <MainPageHeader
          breadcrumbs={breadcrumbs}
          icon={Award}
          title="Results, Attendance & Exams"
          subtitle="View published exam report cards, upcoming exam dates, attendance record, and pending coursework."
        />

        {/* Metrics strip */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {isLoading ? (
            <>
              <StatCardSkeleton />
              <StatCardSkeleton />
              <StatCardSkeleton />
              <StatCardSkeleton />
            </>
          ) : (
            <>
              <StatCard
                variant="metrics"
                title="Attendance Rate"
                value={`${attendance.percentage}%`}
                description={`${attendance.present + attendance.late} attended of ${attendance.total_marked} days`}
                icon={<UserCheck />}
                iconColor="bg-emerald-500/10 text-emerald-600 border-emerald-500/15"
              />
              <StatCard
                variant="metrics"
                title="Published Results"
                value={publishedExams.length}
                description="Marksheets ready to view"
                icon={<Award />}
              />
              <StatCard
                variant="metrics"
                title="Upcoming Exams"
                value={upcomingSchedules.length}
                description="Scheduled papers ahead"
                icon={<CalendarDays />}
                iconColor="bg-blue-500/10 text-blue-600 border-blue-500/15"
              />
              <StatCard
                variant="metrics"
                title="Pending Assignments"
                value={data?.pending_assignments_count ?? 0}
                description={`${data?.active_tests_count ?? 0} active online test(s)`}
                icon={<ClipboardList />}
                iconColor="bg-amber-500/10 text-amber-600 border-amber-500/15"
              />
            </>
          )}
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Published Exam Marksheets & Attendance Breakdown */}
          <div className="lg:col-span-7 space-y-5">
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <div className="flex items-center gap-2.5 px-5 py-4 border-b border-border bg-muted/30">
                <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                  <Award size={15} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Published Exam Marksheets</h3>
                  <p className="text-xs text-muted-foreground">Official report cards released by your school</p>
                </div>
              </div>

              <div className="divide-y divide-border/50">
                {isLoading ? (
                  <div className="p-5 space-y-3">
                    <Skeleton className="h-16 w-full rounded-xl" />
                    <Skeleton className="h-16 w-full rounded-xl" />
                  </div>
                ) : publishedExams.length === 0 ? (
                  <div className="p-8 text-center text-sm text-muted-foreground">
                    No published exam results are available yet.
                  </div>
                ) : (
                  publishedExams.map((exam) => (
                    <div
                      key={exam.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-muted/20 transition-colors"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-foreground text-sm">{exam.name}</h4>
                          <Badge className="bg-emerald-500/10 text-emerald-700 border border-emerald-500/20 hover:bg-emerald-500/15">
                            <CheckCircle2 className="mr-1 h-3 w-3" />
                            Published
                          </Badge>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {[exam.term_name, exam.session_name, exam.start_date].filter(Boolean).join(" • ")}
                        </p>
                      </div>

                      <Button size="sm" asChild className="rounded-xl">
                        <Link href={exam.marksheet_url}>
                          View Marksheet
                          <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
                        </Link>
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <div className="flex items-center gap-2.5 px-5 py-4 border-b border-border bg-muted/30">
                <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                  <UserCheck size={15} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Session Attendance Summary</h3>
                  <p className="text-xs text-muted-foreground">Overall class attendance breakdown</p>
                </div>
              </div>
              <div className="p-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
                <div className="rounded-xl border border-border/60 p-3 text-center">
                  <div className="text-xl font-black text-emerald-600">{attendance.present}</div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mt-0.5">Present</div>
                </div>
                <div className="rounded-xl border border-border/60 p-3 text-center">
                  <div className="text-xl font-black text-rose-600">{attendance.absent}</div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mt-0.5">Absent</div>
                </div>
                <div className="rounded-xl border border-border/60 p-3 text-center">
                  <div className="text-xl font-black text-amber-600">{attendance.late}</div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mt-0.5">Late</div>
                </div>
                <div className="rounded-xl border border-border/60 p-3 text-center">
                  <div className="text-xl font-black text-primary">{attendance.leave}</div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mt-0.5">Leave</div>
                </div>
                <div className="rounded-xl border border-border/60 p-3 text-center">
                  <div className="text-xl font-black text-muted-foreground">{attendance.holiday}</div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mt-0.5">Holiday</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Exam Timetable DataTable & Pending Assignments */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <div className="flex items-center gap-2.5 px-5 py-4 border-b border-border bg-muted/30">
                <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                  <CalendarDays size={15} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Upcoming Exam Timetable</h3>
                  <p className="text-xs text-muted-foreground">Subject-wise scheduled papers</p>
                </div>
              </div>

              <DataTable
                columns={[
                  { label: "SUBJECT", key: "subject" },
                  { label: "DATE", key: "date" },
                  { label: "MARKS", key: "marks", align: "right" },
                ]}
              >
                {isLoading ? (
                  <TableSkeletonLoader columns={3} rows={3} />
                ) : upcomingSchedules.length === 0 ? (
                  <TableEmptyState
                    colSpan={3}
                    icon={CalendarDays}
                    message="No upcoming exam papers scheduled"
                  />
                ) : (
                  <Each
                    of={upcomingSchedules}
                    keyExtractor={(sch) => String(sch.id)}
                    render={(sch) => (
                      <TableRow key={sch.id} className="hover:bg-muted/20">
                        <TableCell>
                          <div className="font-medium text-sm text-foreground">{sch.subject_name}</div>
                          <div className="text-xs text-muted-foreground">{sch.exam_name}</div>
                        </TableCell>
                        <TableCell className="text-xs">
                          <div className="font-semibold text-foreground">{sch.exam_date}</div>
                          {sch.start_time && (
                            <div className="text-muted-foreground">
                              {sch.start_time}{sch.end_time ? ` - ${sch.end_time}` : ""}
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="text-right text-xs font-semibold">
                          {sch.full_marks ?? "—"}
                        </TableCell>
                      </TableRow>
                    )}
                  />
                )}
              </DataTable>
            </div>

            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <div className="flex items-center justify-between gap-2 px-5 py-4 border-b border-border bg-muted/30">
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                    <ClipboardList size={15} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">Pending Assignments</h3>
                    <p className="text-xs text-muted-foreground">Coursework not yet submitted</p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" asChild className="h-8 text-xs font-semibold text-primary">
                  <Link href="/student-portal/my-classes">
                    <BookOpen className="mr-1 h-3.5 w-3.5" />
                    Classes
                  </Link>
                </Button>
              </div>

              <div className="divide-y divide-border/50">
                {isLoading ? (
                  <div className="p-5 space-y-2">
                    <Skeleton className="h-12 w-full rounded-lg" />
                  </div>
                ) : pendingAssignments.length === 0 ? (
                  <p className="p-6 text-center text-sm text-muted-foreground">All assignments submitted!</p>
                ) : (
                  pendingAssignments.map((assignment) => {
                    const href = assignment.class_subject_allocation_id
                      ? `/student-portal/my-classes/${assignment.lms_class_id}/subjects/${assignment.class_subject_allocation_id}`
                      : `/student-portal/my-classes/${assignment.lms_class_id}`;
                    return (
                      <div
                        key={assignment.id}
                        className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-muted/20 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-foreground">{assignment.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {assignment.subject_name || assignment.class_name}
                            {assignment.due_at ? ` • Due: ${assignment.due_at}` : ""}
                          </p>
                        </div>
                        <Button variant="outline" size="sm" asChild className="shrink-0 h-8 rounded-lg text-xs">
                          <Link href={href}>Open</Link>
                        </Button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
