import { MainPageHeader } from "@/components/shared/page/MainPageHeader";
import AdmissionApi from "@/lib/api/student/admissionApi";
import { StudentProfileQueryKeys } from "@/lib/querykey/studentProfile";
import { type BreadcrumbItem } from "@/types";
import { Head, Link, usePage } from "@inertiajs/react";
import { useQuery } from "@tanstack/react-query";
import React, { useMemo } from 'react';
import type { SharedData } from "@/types";
import api from "@/lib/api/api";
import { StatCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { StudentAcademicsSummary } from "@/pages/student-portal/results/index";
import {
  STUDENT_DASHBOARD_BREADCRUMBS,
  GREETING_HOURS,
  GREETING_LABELS,
  getStudentDashboardConfig,
} from "@/constants/page/studentDashboard";
import { useCan } from "@/hooks/use-can";
import { LayoutGrid, UserCheck, ClipboardList, Award, CalendarDays, ArrowRight, IndianRupee } from "lucide-react";

import { ProfileBanner } from "@/components/student/ProfileBanner";
import { QuickInfoStrip } from "@/components/student/QuickInfoStrip";
import { PersonalGuardianCard } from "@/components/student/PersonalGuardianCard";
import { AcademicDetailsCard } from "@/components/student/AcademicDetailsCard";
import { AddressesCard } from "@/components/student/AddressesCard";
import { VerifiedDocumentsCard } from "@/components/student/VerifiedDocumentsCard";
import { NoticeBoardCard } from "@/components/student/NoticeBoardCard";
import { useRegisterGuide } from '@/components/GuideProvider';
import { STUDENT_DASHBOARD_GUIDE } from "@/constants/guides/studentPortal";
;

const breadcrumbs: BreadcrumbItem[] = [...STUDENT_DASHBOARD_BREADCRUMBS];

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < GREETING_HOURS.morningEnd) return GREETING_LABELS.morning;
  if (hour < GREETING_HOURS.afternoonEnd) return GREETING_LABELS.afternoon;
  return GREETING_LABELS.evening;
};

const formatDate = () =>
  new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

/* ── Main component ────────────────────────────────────── */

const StudentDashboard = () => {
useRegisterGuide(STUDENT_DASHBOARD_GUIDE);

  const { auth } = usePage<SharedData>().props;
  const effectiveUserId = auth?.effective_user?.id ?? auth?.user?.id;

  const useSchoolConfig = useCan("use_school_student_dashboard");
  const config = useMemo(
    () => getStudentDashboardConfig(useSchoolConfig ? "school" : "college"),
    [useSchoolConfig]
  );

  const { data, isLoading, error } = useQuery({
    queryKey: [...StudentProfileQueryKeys.profile, effectiveUserId],
    queryFn: async () => {
      const res = await AdmissionApi.studentProfile();
      return res.data?.data ?? res.data;
    },
    enabled: !!effectiveUserId,
  });

  const { data: academicsSummary } = useQuery<StudentAcademicsSummary>({
    queryKey: ["student-academics-summary", effectiveUserId],
    queryFn: async () => {
      const res = await api.get("/student/academics-summary");
      return res.data?.data ?? res.data;
    },
    enabled: !!effectiveUserId,
  });

  const personal_info = data?.personal_info;
  const academic_record = data?.academic_record;
  const addresses = data?.addresses || [];
  const documents = data?.documents || [];

  return (
    <>
      <Head title="Student Dashboard" />

      <div className="flex flex-col gap-5 p-4 ">
        <MainPageHeader
          id="student-dashboard-header"
          breadcrumbs={breadcrumbs}
          icon={LayoutGrid}
          title={isLoading ? "Dashboard" : `${getGreeting()}, ${personal_info?.name?.split(" ")[0] || "Student"}`}
          subtitle={`${formatDate()} — Your academic profile and key details at a glance.`}
        />

        {/* ── Profile Banner ────────────────────── */}
        <ProfileBanner
          name={personal_info?.name}
          email={personal_info?.email}
          photo_url={personal_info?.photo_url}
          signature_url={personal_info?.signature_url}
          active_status={personal_info?.active_status}
          isLoading={isLoading}
        />

        {/* ── Quick Info Strip (mixed personal + academic; config by institution type) ── */}
        {!error && (
          <QuickInfoStrip
            items={config.quickInfoStripItems}
            university_roll_no={academic_record?.university_roll_no}
            current_semester={academic_record?.current_semester}
            session_name={academic_record?.session_name}
            roll_no={academic_record?.roll_no}
            stream_name={academic_record?.stream_name}
            category={personal_info?.category}
            dob={personal_info?.dob}
            gender={personal_info?.gender}
            mobile={personal_info?.mobile}
            isLoading={isLoading}
          />
        )}

        {/* ── Academics & Results Summary ── */}
        {academicsSummary && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              variant="metrics"
              title="Attendance"
              value={`${academicsSummary.attendance.percentage}%`}
              description={`${academicsSummary.attendance.present + academicsSummary.attendance.late} / ${academicsSummary.attendance.total_marked} days`}
              icon={<UserCheck />}
              iconColor="bg-emerald-500/10 text-emerald-600 border-emerald-500/15"
            />
            <StatCard
              variant="metrics"
              title="Pending Tasks"
              value={academicsSummary.pending_assignments_count}
              description={
                <Link
                  href="/student-portal/my-classes"
                  className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                >
                  {academicsSummary.active_tests_count} test(s) • My Classes
                  <ArrowRight className="h-3 w-3" />
                </Link> as any
              }
              icon={<ClipboardList />}
              iconColor="bg-amber-500/10 text-amber-600 border-amber-500/15"
            />
            <StatCard
              variant="metrics"
              title="Exam Results"
              value={academicsSummary.published_exams.length}
              description={
                academicsSummary.published_exams.length > 0 ? (
                  <Link
                    href={academicsSummary.published_exams[0].marksheet_url}
                    className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                  >
                    Latest: {academicsSummary.published_exams[0].name}
                    <ArrowRight className="h-3 w-3" />
                  </Link> as any
                ) : (
                  <Link href="/student-portal/results" className="text-primary hover:underline">
                    Open Results Hub
                  </Link> as any
                )
              }
              icon={<Award />}
            />
            <StatCard
              variant="metrics"
              title="Upcoming Exams"
              value={academicsSummary.upcoming_schedules.length}
              description={
                academicsSummary.upcoming_schedules[0]
                  ? `${academicsSummary.upcoming_schedules[0].exam_date} • ${academicsSummary.upcoming_schedules[0].subject_name}`
                  : "No scheduled papers ahead"
              }
              icon={<CalendarDays />}
              iconColor="bg-blue-500/10 text-blue-600 border-blue-500/15"
            />
          </div>
        )}

        {academicsSummary?.fee_summary && academicsSummary.fee_summary.total_pending > 0 && (
          <div className="rounded-2xl border border-amber-500/25 bg-amber-500/8 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 shrink-0">
                <IndianRupee className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Pending Fee Balance: Rs. {academicsSummary.fee_summary.total_pending.toLocaleString("en-IN")}
                </p>
                <p className="text-xs text-muted-foreground">
                  {academicsSummary.fee_summary.pending_periods} pending period(s)
                  {academicsSummary.fee_summary.overdue_periods > 0
                    ? ` • ${academicsSummary.fee_summary.overdue_periods} overdue`
                    : ""}
                </p>
              </div>
            </div>
            <Button size="sm" asChild className="rounded-xl">
              <Link href="/student-portal/fees">
                View &amp; Pay Fees
                <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        )}

        {/* ── Detail Grid ──────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left column */}
          <div className="lg:col-span-8 space-y-5">
            <PersonalGuardianCard
              personalInfo={personal_info ?? {}}
              isLoading={isLoading}
            />

            <AcademicDetailsCard
              academicRecord={academic_record ?? {}}
              isLoading={isLoading}
              currentFields={config.academicCurrentFields}
              idFields={config.academicIdFields}
              labels={config.labels}
            />

            <AddressesCard
              addresses={addresses}
              isLoading={isLoading}
            />
          </div>

          {/* Right column — equal height cards */}
          <div className="lg:col-span-4 flex flex-col gap-5">
            <VerifiedDocumentsCard
              documents={documents}
              isLoading={isLoading}
              className="flex-1"
            />
            <NoticeBoardCard className="flex-1" />
          </div>
        </div>
      </div>
    </>
  );
};

export default StudentDashboard;
