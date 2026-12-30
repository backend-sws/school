import React from "react";
import { Head, Link, usePage } from "@inertiajs/react";
import type { SharedData } from "@/types";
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
import { useCan } from "@/hooks/use-can";
import { MainPageHeader } from "@/components/shared/page/MainPageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, StatCard, StatCardSkeleton } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  const canLms = useCan("view_lms_classes");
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

  const firstName = user?.name?.split(" ")[0] || "Teacher";

  return (
    <>
      <Head title="Teacher Dashboard" />
      <div className="space-y-6 pb-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <MainPageHeader
            breadcrumbs={breadcrumbs}
            icon={LayoutGrid}
            title={`${getGreeting()}, ${firstName}`}
            subtitle="Your assigned classes, daily attendance progress, pending assignment grading, and upcoming schedule."
          />
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {canAttendance && (
              <Button variant="outline" size="sm" asChild>
                <Link href="/attendance">
                  <UserCheck className="mr-1.5 h-4 w-4" />
                  Mark Attendance
                </Link>
              </Button>
            )}
            {canLms && (
              <Button size="sm" asChild>
                <Link href="/lms/classes">
                  <BookOpen className="mr-1.5 h-4 w-4" />
                  My Classrooms
                </Link>
              </Button>
            )}
          </div>
        </div>

        {/* Summary KPIs */}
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
                description="Assignment submissions awaiting review"
                icon={<ClipboardCheck />}
                iconColor="bg-amber-500/10 text-amber-600 border-amber-500/15"
              />
            </>
          )}
        </div>

        {/* Staff Self Check-In / Check-Out Widget */}
        <StaffSelfAttendanceWidget compact />

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Assigned Classes */}
          <div className="lg:col-span-7 space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                <div>
                  <CardTitle className="text-base font-semibold">My Assigned Classes</CardTitle>
                  <CardDescription>Classes where you are class teacher or subject instructor</CardDescription>
                </div>
                {canLms && (
                  <Button variant="ghost" size="sm" asChild>
                    <Link href="/lms/classes">
                      View all
                      <ArrowRight className="ml-1 h-4 w-4" />
                    </Link>
                  </Button>
                )}
              </CardHeader>
              <CardContent className="space-y-3">
                {isLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-24 rounded-xl bg-muted/50 animate-pulse" />
                    ))}
                  </div>
                ) : classes.length === 0 ? (
                  <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                    No classes are currently assigned to your account. Contact an administrator to assign you as a Class Teacher or Subject Instructor.
                  </div>
                ) : (
                  classes.map((cls) => (
                    <div
                      key={cls.id}
                      className="flex flex-col gap-3 rounded-xl border border-border/70 bg-card p-4 transition-colors hover:border-primary/40"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="font-semibold text-foreground">{cls.name}</h4>
                            {cls.is_class_teacher && (
                              <Badge variant="secondary" className="text-[11px]">
                                Class Teacher
                              </Badge>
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

                        <div className="flex items-center gap-2">
                          {cls.today_attendance.marked ? (
                            <Badge className="bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/15 border border-emerald-500/20">
                              <CheckCircle2 className="mr-1 h-3 w-3" />
                              Marked ({cls.today_attendance.present}P / {cls.today_attendance.absent}A)
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-amber-600 border-amber-500/30 bg-amber-500/5">
                              <Clock className="mr-1 h-3 w-3" />
                              Attendance Pending
                            </Badge>
                          )}
                        </div>
                      </div>

                      {cls.subjects.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-medium text-muted-foreground mr-1">Your Subjects:</span>
                          {cls.subjects.map((sub) => (
                            <Link
                              key={sub.allocation_id}
                              href={`/lms/classes/${cls.id}/subjects/${sub.allocation_id}`}
                              className="inline-flex items-center rounded-md bg-primary/8 px-2 py-0.5 text-xs font-medium text-primary hover:bg-primary/15 transition-colors"
                            >
                              {sub.name}
                            </Link>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {canLms && (
                          <Button variant="outline" size="sm" asChild>
                            <Link href={`/lms/classes/${cls.id}`}>
                              <BookOpen className="mr-1.5 h-3.5 w-3.5" />
                              Open Classroom
                            </Link>
                          </Button>
                        )}
                        {canAttendance && (
                          <Button variant="ghost" size="sm" asChild>
                            <Link href={`/attendance`}>
                              <UserCheck className="mr-1.5 h-3.5 w-3.5" />
                              Attendance Register
                            </Link>
                          </Button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* Pending Grading */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold">Pending Assignment Grading</CardTitle>
                <CardDescription>Recent student submissions waiting for marks or feedback</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-2">
                    {[1, 2].map((i) => (
                      <div key={i} className="h-14 rounded-lg bg-muted/50 animate-pulse" />
                    ))}
                  </div>
                ) : pendingSubmissions.length === 0 ? (
                  <p className="py-4 text-center text-sm text-muted-foreground">
                    All caught up — no pending assignment submissions to grade.
                  </p>
                ) : (
                  <div className="divide-y divide-border/60">
                    {pendingSubmissions.map((sub) => {
                      const targetHref = sub.class_subject_allocation_id
                        ? `/lms/classes/${sub.lms_class_id}/subjects/${sub.class_subject_allocation_id}`
                        : `/lms/classes/${sub.lms_class_id}`;
                      return (
                        <div key={sub.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-foreground">{sub.assignment_title}</p>
                            <p className="text-xs text-muted-foreground">
                              {sub.student_name} • {sub.class_name}
                            </p>
                          </div>
                          <Button variant="outline" size="sm" asChild className="shrink-0">
                            <Link href={targetHref}>Review</Link>
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Upcoming Exams & Notices */}
          <div className="lg:col-span-5 space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                <div>
                  <CardTitle className="text-base font-semibold">Upcoming Exam Schedule</CardTitle>
                  <CardDescription>Next scheduled exams for your classes</CardDescription>
                </div>
                <CalendarDays className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-2">
                    {[1, 2].map((i) => (
                      <div key={i} className="h-14 rounded-lg bg-muted/50 animate-pulse" />
                    ))}
                  </div>
                ) : upcomingExams.length === 0 ? (
                  <p className="py-4 text-center text-sm text-muted-foreground">
                    No upcoming exam schedules for your classes.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {upcomingExams.map((exam) => (
                      <div key={exam.id} className="rounded-lg border border-border/60 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium text-foreground">{exam.subject_name}</span>
                          <Badge variant="outline" className="text-[11px]">
                            {exam.exam_date}
                          </Badge>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {exam.exam_name} • {exam.class_name}
                          {exam.start_time ? ` • ${exam.start_time}${exam.end_time ? ` - ${exam.end_time}` : ""}` : ""}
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
                  <CardTitle className="text-base font-semibold">Recent Notices</CardTitle>
                  <CardDescription>Announcements relevant to your classes</CardDescription>
                </div>
                {canNotices && (
                  <Button variant="ghost" size="sm" asChild>
                    <Link href="/academics/notices">
                      All Notices
                      <ArrowRight className="ml-1 h-4 w-4" />
                    </Link>
                  </Button>
                )}
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-2">
                    {[1, 2].map((i) => (
                      <div key={i} className="h-14 rounded-lg bg-muted/50 animate-pulse" />
                    ))}
                  </div>
                ) : notices.length === 0 ? (
                  <div className="py-4 text-center text-sm text-muted-foreground flex flex-col items-center gap-1">
                    <Bell className="h-5 w-5 opacity-40" />
                    <span>No recent notices published.</span>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {notices.map((notice) => (
                      <div key={notice.id} className="rounded-lg border border-border/60 p-3">
                        <div className="flex items-start justify-between gap-2">
                          <h5 className="text-sm font-medium text-foreground">{notice.title}</h5>
                          {notice.published_at && (
                            <span className="shrink-0 text-[11px] text-muted-foreground">{notice.published_at}</span>
                          )}
                        </div>
                        {notice.description && (
                          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                            {notice.description.replace(/<[^>]+>/g, " ").trim()}
                          </p>
                        )}
                      </div>
                    ))}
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
