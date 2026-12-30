import React from "react";
import { Head, Link, usePage } from "@inertiajs/react";
import { useQuery } from "@tanstack/react-query";
import {
  LayoutGrid,
  Users,
  BookOpen,
  UserCheck,
  ClipboardCheck,
  CalendarDays,
  Bell,
  ArrowRight,
  CheckCircle2,
  Clock,
  GraduationCap,
} from "lucide-react";
import api from "@/lib/api/api";
import type { SharedData } from "@/types";
import { useCan } from "@/hooks/use-can";
import { PageContainer } from "@/components/shared/page/PageContainer";
import { MainPageHeader } from "@/components/shared/page/MainPageHeader";
import { StatCard, StatCardSkeleton } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StaffSelfAttendanceWidget } from "@/components/hr/StaffSelfAttendanceWidget";

type SubjectChip = {
  allocation_id: number;
  subject_id: number;
  name: string;
  code?: string | null;
};

type TeacherClassCard = {
  id: number;
  name: string;
  section?: string | null;
  code?: string | null;
  stream_name?: string | null;
  session_name?: string | null;
  is_current_session: boolean;
  is_class_teacher: boolean;
  student_count: number;
  subjects: SubjectChip[];
  today_attendance: {
    marked: boolean;
    marked_count: number;
    present: number;
    absent: number;
    late: number;
    leave: number;
    holiday: number;
  };
};

type PendingSubmission = {
  id: number;
  assignment_id: number;
  assignment_title: string;
  lms_class_id: number;
  class_name: string;
  class_subject_allocation_id?: number | null;
  student_name: string;
  submitted_at?: string | null;
};

type TeacherNotice = {
  id: number;
  title: string;
  description?: string | null;
  target_type?: string | null;
  published_at?: string | null;
};

type UpcomingExam = {
  id: number;
  exam_id: number;
  exam_name: string;
  lms_class_id: number;
  class_name: string;
  subject_name: string;
  exam_date?: string | null;
  start_time?: string | null;
  end_time?: string | null;
  full_marks?: number | null;
};

type TeacherDashboardPayload = {
  summary: {
    total_classes: number;
    total_students: number;
    classes_marked_today: number;
    pending_grading_count: number;
  };
  classes: TeacherClassCard[];
  pending_submissions: PendingSubmission[];
  notices: TeacherNotice[];
  upcoming_exams: UpcomingExam[];
};

const breadcrumbs = [{ title: "Dashboard", href: "/dashboard" }];

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function TeacherDashboard() {
  const { auth } = usePage<SharedData>().props;
  const user = auth?.user;
  const canAttendance = useCan("view_attendance");
  const canLms = useCan("view_lms_classes") || Boolean(auth?.has_lms_assignment);
  const canNotices = useCan("view_notices");

  const { data, isLoading } = useQuery<TeacherDashboardPayload>({
    queryKey: ["teacher-dashboard", user?.id],
    queryFn: async () => {
      const res = await api.get("/teacher/dashboard");
      return res.data?.data ?? res.data;
    },
  });

  const summary = data?.summary ?? {
    total_classes: 0,
    total_students: 0,
    classes_marked_today: 0,
    pending_grading_count: 0,
  };

  const classes = data?.classes ?? [];
  const pendingSubmissions = data?.pending_submissions ?? [];
  const notices = data?.notices ?? [];
  const upcomingExams = data?.upcoming_exams ?? [];

  const firstName = user?.name?.split(" ")[0] || "Staff";

  return (
    <PageContainer maxWidth="full">
      <Head title="Dashboard" />

      <div className="space-y-6 pb-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <MainPageHeader
            breadcrumbs={breadcrumbs}
            icon={LayoutGrid}
            title={`${getGreeting()}, ${firstName}`}
            subtitle="Your daily check-in, assigned classes, attendance progress, and pending academic actions."
          />
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {canAttendance && (
              <Button variant="outline" size="sm" asChild className="rounded-xl">
                <Link href="/attendance">
                  <UserCheck className="mr-1.5 h-4 w-4" />
                  Mark Class Attendance
                </Link>
              </Button>
            )}
            {canLms && (
              <Button size="sm" asChild className="rounded-xl">
                <Link href="/lms/classes">
                  <BookOpen className="mr-1.5 h-4 w-4" />
                  My Classrooms
                </Link>
              </Button>
            )}
          </div>
        </div>

        {/* Summary KPIs — identical to Admin & Attendance StatCards */}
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
                title="Assigned Classes"
                value={summary.total_classes}
                description="Class teacher & subject allocations"
                icon={<GraduationCap />}
              />
              <StatCard
                variant="metrics"
                title="Enrolled Students"
                value={summary.total_students}
                description="Across your assigned classes"
                icon={<Users />}
                iconColor="bg-blue-500/10 text-blue-600 border-blue-500/15"
              />
              <StatCard
                variant="metrics"
                title="Today's Attendance"
                value={`${summary.classes_marked_today} / ${summary.total_classes}`}
                description="Classes marked today"
                icon={<UserCheck />}
                iconColor="bg-emerald-500/10 text-emerald-600 border-emerald-500/15"
              />
              <StatCard
                variant="metrics"
                title="Pending Grading"
                value={summary.pending_grading_count}
                description="Submissions awaiting review"
                icon={<ClipboardCheck />}
                iconColor="bg-amber-500/10 text-amber-600 border-amber-500/15"
              />
            </>
          )}
        </div>

        {/* Staff Self Check-In / Check-Out */}
        <StaffSelfAttendanceWidget compact />

        {/* Main Content Grid matching Student Dashboard & Analytics panels */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-5">
            {/* Assigned Classes */}
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <div className="flex items-center justify-between gap-2 px-5 py-4 border-b border-border bg-muted/30">
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                    <GraduationCap size={15} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">Assigned Classes &amp; Subjects</h3>
                    <p className="text-xs text-muted-foreground">Classes where you teach or serve as class teacher</p>
                  </div>
                </div>
                {canLms && (
                  <Button variant="ghost" size="sm" asChild className="h-8 text-xs font-semibold text-primary">
                    <Link href="/lms/classes">
                      View All
                      <ArrowRight className="ml-1 h-3.5 w-3.5" />
                    </Link>
                  </Button>
                )}
              </div>

              <div className="divide-y divide-border/50">
                {isLoading ? (
                  <div className="p-5 space-y-3">
                    <Skeleton className="h-20 w-full rounded-xl" />
                    <Skeleton className="h-20 w-full rounded-xl" />
                  </div>
                ) : classes.length === 0 ? (
                  <div className="p-8 text-center text-sm text-muted-foreground">
                    No classes are currently assigned to your account.
                  </div>
                ) : (
                  classes.map((cls) => (
                    <div key={cls.id} className="p-5 hover:bg-muted/20 transition-colors space-y-3">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="font-semibold text-foreground text-sm">{cls.name}</h4>
                            {cls.is_class_teacher && (
                              <span className="bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                                Class Teacher
                              </span>
                            )}
                            {cls.session_name && (
                              <Badge variant="outline" className="text-[11px]">
                                {cls.session_name}
                              </Badge>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {cls.stream_name ? `${cls.stream_name} • ` : ""}
                            {cls.student_count} active student{cls.student_count === 1 ? "" : "s"}
                          </p>
                        </div>

                        {cls.today_attendance.marked ? (
                          <Badge className="bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/15 border border-emerald-500/20">
                            <CheckCircle2 className="mr-1 h-3 w-3" />
                            Marked ({cls.today_attendance.present}P / {cls.today_attendance.absent}A)
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-amber-700 border-amber-500/30 bg-amber-500/10">
                            <Clock className="mr-1 h-3 w-3" />
                            Attendance Pending
                          </Badge>
                        )}
                      </div>

                      {cls.subjects.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-medium text-muted-foreground mr-1">Your Subjects:</span>
                          {cls.subjects.map((sub) => (
                            <Link
                              key={sub.allocation_id}
                              href={`/lms/classes/${cls.id}/subjects/${sub.allocation_id}`}
                              className="inline-flex items-center rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary hover:bg-primary/20 transition-colors"
                            >
                              {sub.name}
                            </Link>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2 pt-0.5">
                        {canLms && (
                          <Button variant="outline" size="sm" asChild className="h-8 rounded-lg text-xs">
                            <Link href={`/lms/classes/${cls.id}`}>
                              <BookOpen className="mr-1.5 h-3.5 w-3.5" />
                              Open Classroom
                            </Link>
                          </Button>
                        )}
                        {canAttendance && (
                          <Button variant="ghost" size="sm" asChild className="h-8 rounded-lg text-xs">
                            <Link href="/attendance">
                              <UserCheck className="mr-1.5 h-3.5 w-3.5" />
                              Attendance
                            </Link>
                          </Button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Pending Grading */}
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <div className="flex items-center gap-2.5 px-5 py-4 border-b border-border bg-muted/30">
                <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                  <ClipboardCheck size={15} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Pending Assignment Grading</h3>
                  <p className="text-xs text-muted-foreground">Student submissions waiting for marks or feedback</p>
                </div>
              </div>

              <div className="divide-y divide-border/50">
                {isLoading ? (
                  <div className="p-5 space-y-2">
                    <Skeleton className="h-12 w-full rounded-lg" />
                    <Skeleton className="h-12 w-full rounded-lg" />
                  </div>
                ) : pendingSubmissions.length === 0 ? (
                  <p className="p-6 text-center text-sm text-muted-foreground">
                    All caught up — no pending submissions to grade.
                  </p>
                ) : (
                  pendingSubmissions.map((sub) => {
                    const targetHref = sub.class_subject_allocation_id
                      ? `/lms/classes/${sub.lms_class_id}/subjects/${sub.class_subject_allocation_id}`
                      : `/lms/classes/${sub.lms_class_id}`;
                    return (
                      <div key={sub.id} className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-muted/20 transition-colors">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-foreground">{sub.assignment_title}</p>
                          <p className="text-xs text-muted-foreground">
                            {sub.student_name} • {sub.class_name}
                          </p>
                        </div>
                        <Button variant="outline" size="sm" asChild className="shrink-0 h-8 rounded-lg text-xs">
                          <Link href={targetHref}>Review</Link>
                        </Button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Upcoming Exams & Notices */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <div className="flex items-center gap-2.5 px-5 py-4 border-b border-border bg-muted/30">
                <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                  <CalendarDays size={15} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Upcoming Exam Schedule</h3>
                  <p className="text-xs text-muted-foreground">Next scheduled exams for your classes</p>
                </div>
              </div>

              <div className="divide-y divide-border/50">
                {isLoading ? (
                  <div className="p-5 space-y-2">
                    <Skeleton className="h-12 w-full rounded-lg" />
                    <Skeleton className="h-12 w-full rounded-lg" />
                  </div>
                ) : upcomingExams.length === 0 ? (
                  <p className="p-6 text-center text-sm text-muted-foreground">
                    No upcoming exam schedules for your classes.
                  </p>
                ) : (
                  upcomingExams.map((exam) => (
                    <div key={exam.id} className="px-5 py-3.5 hover:bg-muted/20 transition-colors">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-foreground">{exam.subject_name}</span>
                        <Badge variant="outline" className="text-[11px] font-semibold">
                          {exam.exam_date}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {exam.exam_name} • {exam.class_name}
                        {exam.start_time ? ` • ${exam.start_time}${exam.end_time ? ` - ${exam.end_time}` : ""}` : ""}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <div className="flex items-center justify-between gap-2 px-5 py-4 border-b border-border bg-muted/30">
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                    <Bell size={15} />
                  </div>
                  <h3 className="text-sm font-semibold text-foreground">Notice Board</h3>
                </div>
                {canNotices && (
                  <Button variant="ghost" size="sm" asChild className="h-8 text-xs font-semibold text-primary">
                    <Link href="/academics/notices">
                      All Notices
                      <ArrowRight className="ml-1 h-3.5 w-3.5" />
                    </Link>
                  </Button>
                )}
              </div>

              <div className="divide-y divide-border/50">
                {isLoading ? (
                  <div className="p-5 space-y-2">
                    <Skeleton className="h-14 w-full rounded-lg" />
                  </div>
                ) : notices.length === 0 ? (
                  <p className="p-6 text-center text-sm text-muted-foreground">
                    No active notices at this time.
                  </p>
                ) : (
                  notices.map((notice) => (
                    <div key={notice.id} className="px-5 py-3.5 hover:bg-muted/20 transition-colors">
                      {notice.published_at && (
                        <p className="text-[11px] font-semibold text-primary mb-0.5">{notice.published_at}</p>
                      )}
                      <p className="text-sm font-medium text-foreground mb-1">{notice.title}</p>
                      {notice.description && (
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {notice.description.replace(/<[^>]+>/g, " ").trim()}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
