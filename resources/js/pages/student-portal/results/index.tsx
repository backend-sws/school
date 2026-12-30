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
import { MainPageHeader } from "@/components/shared/page/MainPageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, StatCard, StatCardSkeleton } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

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
    <>
      <Head title="Results & Exams" />
      <div className="space-y-6 pb-8">
        <MainPageHeader
          breadcrumbs={breadcrumbs}
          icon={Award}
          title="Results, Attendance & Exams"
          subtitle="View published exam report cards, upcoming exam dates, attendance record, and pending coursework."
        />

        {/* Attendance & Coursework KPIs */}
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
                description="Scheduled exam papers ahead"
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

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Published Exam Marksheets */}
          <div className="lg:col-span-7 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold">Published Exam Results</CardTitle>
                <CardDescription>Open official marksheets for published examinations</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-3">
                    {[1, 2].map((i) => (
                      <div key={i} className="h-20 rounded-xl bg-muted/50 animate-pulse" />
                    ))}
                  </div>
                ) : publishedExams.length === 0 ? (
                  <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                    No published exam results are available yet. Published report cards will appear here automatically.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {publishedExams.map((exam) => (
                      <div
                        key={exam.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 p-4"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold text-foreground">{exam.name}</h4>
                            <Badge className="bg-emerald-500/10 text-emerald-700 border border-emerald-500/20 hover:bg-emerald-500/15">
                              <CheckCircle2 className="mr-1 h-3 w-3" />
                              Published
                            </Badge>
                          </div>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {[exam.term_name, exam.session_name, exam.start_date].filter(Boolean).join(" • ")}
                          </p>
                        </div>

                        <Button size="sm" asChild>
                          <Link href={exam.marksheet_url}>
                            View Marksheet
                            <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
                          </Link>
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Attendance Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold">Attendance Breakdown</CardTitle>
                <CardDescription>Overall session attendance summary</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                  <div className="rounded-lg border border-border/60 p-3 text-center">
                    <div className="text-lg font-bold text-emerald-600">{attendance.present}</div>
                    <div className="text-xs text-muted-foreground">Present</div>
                  </div>
                  <div className="rounded-lg border border-border/60 p-3 text-center">
                    <div className="text-lg font-bold text-rose-600">{attendance.absent}</div>
                    <div className="text-xs text-muted-foreground">Absent</div>
                  </div>
                  <div className="rounded-lg border border-border/60 p-3 text-center">
                    <div className="text-lg font-bold text-amber-600">{attendance.late}</div>
                    <div className="text-xs text-muted-foreground">Late</div>
                  </div>
                  <div className="rounded-lg border border-border/60 p-3 text-center">
                    <div className="text-lg font-bold text-blue-600">{attendance.leave}</div>
                    <div className="text-xs text-muted-foreground">Leave</div>
                  </div>
                  <div className="rounded-lg border border-border/60 p-3 text-center">
                    <div className="text-lg font-bold text-muted-foreground">{attendance.holiday}</div>
                    <div className="text-xs text-muted-foreground">Holiday</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Upcoming Exam Timetable + Pending Assignments */}
          <div className="lg:col-span-5 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold">Upcoming Exam Timetable</CardTitle>
                <CardDescription>Subject-wise scheduled papers</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-2">
                    {[1, 2].map((i) => (
                      <div key={i} className="h-14 rounded-lg bg-muted/50 animate-pulse" />
                    ))}
                  </div>
                ) : upcomingSchedules.length === 0 ? (
                  <p className="py-4 text-center text-sm text-muted-foreground">
                    No upcoming exam papers scheduled.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {upcomingSchedules.map((sch) => (
                      <div key={sch.id} className="rounded-lg border border-border/60 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium text-foreground">{sch.subject_name}</span>
                          <Badge variant="outline" className="text-[11px]">
                            {sch.exam_date}
                          </Badge>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {sch.exam_name}
                          {sch.start_time ? ` • ${sch.start_time}${sch.end_time ? ` - ${sch.end_time}` : ""}` : ""}
                          {sch.full_marks ? ` • Max Marks: ${sch.full_marks}` : ""}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                <div>
                  <CardTitle className="text-base font-semibold">Pending Assignments</CardTitle>
                  <CardDescription>Coursework not yet submitted</CardDescription>
                </div>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/student-portal/my-classes">
                    <BookOpen className="mr-1 h-4 w-4" />
                    Classes
                  </Link>
                </Button>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-2">
                    {[1, 2].map((i) => (
                      <div key={i} className="h-14 rounded-lg bg-muted/50 animate-pulse" />
                    ))}
                  </div>
                ) : pendingAssignments.length === 0 ? (
                  <p className="py-4 text-center text-sm text-muted-foreground">
                    All assignments submitted!
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {pendingAssignments.map((assignment) => {
                      const href = assignment.class_subject_allocation_id
                        ? `/student-portal/my-classes/${assignment.lms_class_id}/subjects/${assignment.class_subject_allocation_id}`
                        : `/student-portal/my-classes/${assignment.lms_class_id}`;
                      return (
                        <div
                          key={assignment.id}
                          className="flex items-center justify-between gap-3 rounded-lg border border-border/60 p-3"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-foreground">{assignment.title}</p>
                            <p className="text-xs text-muted-foreground">
                              {assignment.subject_name || assignment.class_name}
                              {assignment.due_at ? ` • Due: ${assignment.due_at}` : ""}
                            </p>
                          </div>
                          <Button variant="outline" size="sm" asChild className="shrink-0">
                            <Link href={href}>Open</Link>
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}
