import React from "react";
import { Head, Link, usePage } from "@inertiajs/react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import StaffApi from "@/lib/api/staffApi";
import R2Api from "@/lib/api/r2Api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { PermissionGate } from "@/components/PermissionGate";
import { VerifiedDocumentsCard } from "@/components/student/VerifiedDocumentsCard";
import { toast } from "sonner";
import {
  ArrowLeft,
  Pencil,
  Mail,
  Phone,
  User,
  Briefcase,
  Calendar,
  Hash,
  GraduationCap,
  MapPin,
  Landmark,
  ShieldCheck,
  CreditCard,
  Droplets,
  Heart,
  Clock,
  Building2,
  Power,
  Award,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { STAFF_DOCUMENT_TYPE_OPTIONS } from "@/constants/page/admin/staffDirectory";

const CATEGORY_LABELS: Record<number, string> = {
  232: "Teaching Staff",
  233: "Non-Teaching Staff",
};

const DOC_TYPE_LABELS: Record<string, string> = Object.fromEntries(
  STAFF_DOCUMENT_TYPE_OPTIONS.map((d) => [d.value, d.label])
);

function InfoRow({
  icon: Icon,
  label,
  value,
  mono,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value?: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="flex gap-3 py-2.5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted/80">
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </p>
        <p className={cn("mt-0.5 text-sm font-medium text-foreground break-words", mono && "font-mono")}>
          {value !== undefined && value !== null && String(value).trim() !== "" ? value : "—"}
        </p>
      </div>
    </div>
  );
}

function SectionCard({
  title,
  icon: Icon,
  children,
  className,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("overflow-hidden rounded-2xl shadow-xs", className)}>
      <CardHeader className="border-b bg-muted/30 py-3.5 px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
            <Icon className="h-4 w-4 text-primary" />
          </div>
          <CardTitle className="text-sm font-bold">{title}</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="p-5">{children}</CardContent>
    </Card>
  );
}

export default function StaffDirectoryShow() {
  const { props } = usePage<{ id?: number }>();
  const staffId = props.id;
  const queryClient = useQueryClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["staff", staffId],
    queryFn: () => StaffApi.getStaffById(String(staffId!)),
    enabled: !!staffId,
  });

  const staff = ((data as any)?.data ?? data ?? null) as Record<string, any> | null;
  const profile = (staff?.staff_profile ?? staff?.staffProfile ?? {}) as Record<string, any>;

  const statusMutation = useMutation({
    mutationFn: (nextStatus: number) => StaffApi.updateStaff(String(staffId!), { status: nextStatus }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff", staffId] });
      queryClient.invalidateQueries({ queryKey: ["staff", "staff-directory"] });
      toast.success("Staff status updated.");
    },
    onError: () => toast.error("Failed to update status."),
  });

  const resendMutation = useMutation({
    mutationFn: () => StaffApi.resendInvitation(String(staffId!)),
    onSuccess: () => toast.success("Invitation email resent successfully."),
    onError: (err: any) => toast.error(err?.response?.data?.message || "Failed to resend invitation."),
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-36 w-full rounded-2xl" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (isError || !staff) {
    return (
      <div className="py-20 text-center space-y-4">
        <p className="text-base font-bold text-destructive">Unable to load staff profile</p>
        <Button asChild variant="outline">
          <Link href="/settings/staff-directory">
            <ArrowLeft className="size-4 mr-2" />
            Back to Staff Directory
          </Link>
        </Button>
      </div>
    );
  }

  const photoPath = staff.photo_url || profile.photo_url || "";
  const photoUrl = photoPath ? R2Api.imageSrc(photoPath) : "";
  const roleName = staff.roles?.[0]?.name || staff.role || "Staff";
  const categoryLabel =
    CATEGORY_LABELS[Number(staff.category ?? profile.category)] || "—";
  const isActive = Number(staff.status) === 1;
  const isPending = Number(staff.status) === 2;

  const fullAddress = [
    profile.address,
    profile.city,
    profile.state,
    profile.pincode ? `PIN - ${profile.pincode}` : null,
  ]
    .filter(Boolean)
    .join(", ");

  const rawDocuments: any[] = Array.isArray(staff.documents)
    ? staff.documents
    : Array.isArray(profile.documents)
      ? profile.documents
      : [];

  const formattedDocuments = rawDocuments.map((d) => ({
    type: d.doc_title || DOC_TYPE_LABELS[d.doc_type] || d.doc_type,
    url: d.file_url,
    file_url: d.file_url,
    status: "verified",
  }));

  const departmentsList: { id: number; name: string }[] = Array.isArray(staff.departments)
    ? staff.departments
    : [];
  const subjectsList: { id: number; name: string }[] = Array.isArray(staff.subjects)
    ? staff.subjects
    : [];

  return (
    <>
      <Head title={`${staff.name} — Staff Profile`} />

      <div className="space-y-6 pb-8">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button variant="ghost" size="sm" asChild className="text-muted-foreground hover:text-foreground">
            <Link href="/settings/staff-directory" className="inline-flex items-center gap-2">
              <ArrowLeft className="size-4" />
              Back to Staff Directory
            </Link>
          </Button>

          <div className="flex flex-wrap items-center gap-2">
            {isPending && (
              <PermissionGate can="update_users">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => resendMutation.mutate()}
                  disabled={resendMutation.isPending}
                  className="rounded-xl gap-1.5"
                >
                  <Mail className="size-4 text-primary" />
                  Resend Invitation
                </Button>
              </PermissionGate>
            )}
            <PermissionGate can="update_users">
              <Button
                size="sm"
                variant="outline"
                onClick={() => statusMutation.mutate(isActive ? 0 : 1)}
                disabled={statusMutation.isPending}
                className="rounded-xl gap-1.5"
              >
                <Power className={cn("size-4", isActive ? "text-rose-500" : "text-emerald-600")} />
                {isActive ? "Deactivate" : "Activate"}
              </Button>
            </PermissionGate>
            <PermissionGate can="update_users">
              <Button size="sm" asChild className="rounded-xl gap-1.5 font-bold">
                <Link href={`/settings/staff-directory/${staff.id}/edit`}>
                  <Pencil className="size-4" />
                  Edit Profile &amp; Documents
                </Link>
              </Button>
            </PermissionGate>
          </div>
        </div>

        {/* Hero Profile Card */}
        <Card className="rounded-2xl border shadow-sm overflow-hidden bg-gradient-to-br from-card to-muted/20">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="size-20 sm:size-24 rounded-2xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center overflow-hidden shrink-0 font-black text-2xl">
                {photoUrl ? (
                  <img src={photoUrl} alt={staff.name} className="size-full object-cover" />
                ) : (
                  String(staff.name || "S").charAt(0).toUpperCase()
                )}
              </div>

              <div className="flex-1 min-w-0 space-y-2.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-xl sm:text-2xl font-black tracking-tight truncate">
                    {staff.name}
                  </h1>
                  <StatusBadge status={isActive ? "active" : isPending ? "pending" : "inactive"} />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {profile.employee_id && (
                    <Badge variant="outline" className="rounded-full font-mono text-xs px-3 py-0.5">
                      ID: {profile.employee_id}
                    </Badge>
                  )}
                  <Badge className="rounded-full bg-primary/10 text-primary border-primary/20 text-xs px-3 py-0.5">
                    {roleName}
                  </Badge>
                  {profile.designation && (
                    <Badge variant="secondary" className="rounded-full text-xs px-3 py-0.5">
                      {profile.designation}
                    </Badge>
                  )}
                  <Badge variant="outline" className="rounded-full text-xs px-3 py-0.5">
                    {categoryLabel}
                  </Badge>
                  {profile.joining_date && (
                    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground font-medium ml-1">
                      <Calendar className="size-3.5 text-primary" />
                      Joined {String(profile.joining_date).slice(0, 10)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Main 2-Column Info Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Contact & Identity Details */}
          <SectionCard title="Contact & Identity Information" icon={User}>
            <div className="divide-y">
              <InfoRow icon={Mail} label="Email Address" value={staff.email} />
              <InfoRow icon={Phone} label="Mobile Number" value={staff.mobile} mono />
              <InfoRow icon={Phone} label="Alternate Mobile" value={profile.alternate_mobile} mono />
              <InfoRow icon={User} label="Father's / Spouse Name" value={profile.father_spouse_name} />
              <InfoRow icon={Calendar} label="Date of Birth" value={profile.dob ? String(profile.dob).slice(0, 10) : null} mono />
              <InfoRow icon={User} label="Gender" value={profile.gender} />
              <InfoRow icon={Droplets} label="Blood Group" value={profile.blood_group} />
              <InfoRow icon={Heart} label="Marital Status" value={profile.marital_status} />
              <InfoRow icon={CreditCard} label="Aadhaar Number" value={profile.aadhaar_no} mono />
              <InfoRow icon={ShieldCheck} label="PAN Number" value={profile.pan_no} mono />
            </div>
          </SectionCard>

          {/* Employment & Qualifications */}
          <div className="space-y-6">
            <SectionCard title="Employment & Academic Qualifications" icon={Briefcase}>
              <div className="divide-y">
                <InfoRow icon={Hash} label="Employee ID" value={profile.employee_id} mono />
                <InfoRow icon={Briefcase} label="Designation / Post" value={profile.designation} />
                <InfoRow icon={ShieldCheck} label="Role & Category" value={`${roleName} • ${categoryLabel}`} />
                <InfoRow icon={Calendar} label="Joining Date" value={profile.joining_date ? String(profile.joining_date).slice(0, 10) : null} mono />
                <InfoRow icon={Briefcase} label="Appointment Type" value={profile.appointment_type} />
                <InfoRow icon={GraduationCap} label="Academic Qualification" value={profile.qualification} />
                <InfoRow icon={Award} label="Professional Qualification" value={profile.professional_qualification} />
                <InfoRow
                  icon={ShieldCheck}
                  label="Trained Status"
                  value={profile.trained_status ? "Professionally Trained" : "Not Marked"}
                />
                <InfoRow
                  icon={Clock}
                  label="Experience"
                  value={
                    profile.experience_years != null
                      ? `${profile.experience_years} Year(s)`
                      : null
                  }
                />
                <InfoRow icon={Building2} label="Previous Organization" value={profile.previous_organization} />
              </div>

              {(departmentsList.length > 0 || subjectsList.length > 0) && (
                <div className="mt-4 pt-4 border-t space-y-3">
                  {departmentsList.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Departments
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {departmentsList.map((d) => (
                          <Badge key={d.id} variant="secondary" className="text-xs">
                            {d.name}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  {subjectsList.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Subjects
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {subjectsList.map((s) => (
                          <Badge key={s.id} variant="outline" className="text-xs">
                            {s.name}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {profile.bio && (
                <div className="mt-4 pt-4 border-t">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                    Bio / Remarks
                  </p>
                  <p className="text-sm text-foreground leading-relaxed">{profile.bio}</p>
                </div>
              )}
            </SectionCard>

            {/* Address & Emergency Contact */}
            <SectionCard title="Address & Emergency Contact" icon={MapPin}>
              <div className="divide-y">
                <InfoRow icon={MapPin} label="Residential Address" value={fullAddress} />
                <InfoRow icon={User} label="Emergency Contact Person" value={profile.emergency_contact_name} />
                <InfoRow icon={Heart} label="Relation" value={profile.emergency_contact_relation} />
                <InfoRow icon={Phone} label="Emergency Phone" value={profile.emergency_contact_phone} mono />
              </div>
            </SectionCard>

            {/* Bank Details */}
            <SectionCard title="Bank Account Details (Payroll)" icon={Landmark}>
              <div className="divide-y">
                <InfoRow icon={Landmark} label="Bank Name" value={profile.bank_name} />
                <InfoRow icon={CreditCard} label="Account Number" value={profile.bank_account_no} mono />
                <InfoRow icon={Hash} label="IFSC Code" value={profile.bank_ifsc} mono />
              </div>
            </SectionCard>
          </div>
        </div>

        {/* Uploaded Documents Section */}
        <VerifiedDocumentsCard documents={formattedDocuments} />
      </div>
    </>
  );
}
