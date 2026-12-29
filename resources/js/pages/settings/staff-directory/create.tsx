import HeadingSmall from "@/components/heading-small";
import { Head, Link, router, usePage } from "@inertiajs/react";
import React, { useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  User,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  KeyRound,
  Briefcase,
  GraduationCap,
  MapPin,
  Landmark,
  Eye,
  Phone,
} from "lucide-react";
import ControlledFormComponent from "@/components/shared/ControlledFormComponent";
import Each from "@/components/Each";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import StaffApi from "@/lib/api/staffApi";
import RoleApi from "@/lib/api/roleApi";
import { useDepartments } from "@/hooks/useDepartments";
import { useCollegeSubject } from "@/hooks/useSubjects";
import {
  ADD_STAFF_FORM_LAYOUT,
  STAFF_APPOINTMENT_TYPE_OPTIONS,
  STAFF_BLOOD_GROUP_OPTIONS,
  STAFF_GENDER_OPTIONS,
  STAFF_MARITAL_STATUS_OPTIONS,
} from "@/constants/page/admin/staffDirectory";
import { STAFF_DIRECTORY_GUIDE } from "@/constants/guides/settings";
import { useRegisterGuide } from "@/components/GuideProvider";
import { staffFormSchema } from "@/lib/validations/staffForm";
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react";
import StaffPermissionsTab from "@/components/admin/StaffPermissionsTab";
import { PermissionGate } from "@/components/PermissionGate";
import { cn } from "@/lib/utils";
import SettingsFooter from "@/components/shared/SettingsFooter";
import { PasswordInput } from "@/components/ui/password-input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  StaffDocumentsSection,
  type StaffDocumentItem,
} from "@/components/staff/StaffDocumentsSection";

interface PageProps {
  id?: number;
  name?: string;
}

const DEFAULT_VALUES = {
  avatar: "",
  name: "",
  email: "",
  mobile: "",
  alternate_mobile: "",
  role_id: "",
  category: "",
  department_ids: [] as string[],
  subject_ids: [] as string[],
  send_invitation: true,
  password: "",
  status: 1,

  employee_id: "",
  designation: "",
  joining_date: "",
  appointment_type: "",
  qualification: "",
  professional_qualification: "",
  trained_status: false,
  experience_years: "",
  previous_organization: "",
  bio: "",

  father_spouse_name: "",
  gender: "",
  dob: "",
  blood_group: "",
  marital_status: "",
  aadhaar_no: "",
  pan_no: "",

  address: "",
  city: "",
  state: "",
  pincode: "",
  emergency_contact_name: "",
  emergency_contact_relation: "",
  emergency_contact_phone: "",

  bank_name: "",
  bank_account_no: "",
  bank_ifsc: "",

  documents: [] as StaffDocumentItem[],
};

const StaffDirectoryCreate = () => {
  const queryClient = useQueryClient();
  useRegisterGuide(STAFF_DIRECTORY_GUIDE);
  const pageProps = usePage().props as unknown as PageProps;
  const staffId = pageProps.id;
  const isEditMode = !!staffId;

  const { data: rolesResponse } = useQuery({
    queryKey: ["roles"],
    queryFn: () => RoleApi.getRoles(),
  });
  const rolesList = Array.isArray(rolesResponse?.data)
    ? rolesResponse.data
    : Array.isArray(rolesResponse)
      ? rolesResponse
      : [];
  const roleOptions = rolesList.map((r: { id: number; name: string; key?: string }) => ({
    key: String(r.id),
    text: r.name,
    value: String(r.id),
  }));

  const { departments = [] } = useDepartments({ per_page: 200 });
  const { subjects = [] } = useCollegeSubject({ params: { all: true }, enabled: true });
  const departmentOptions = departments.map((d: { key: number; text: string; value: number }) => ({
    key: String(d.key),
    text: d.text,
    value: String(d.value),
  }));
  const subjectOptions = subjects.map((s: { key: string; text: string; value: string }) => ({
    key: s.key,
    text: s.text,
    value: s.value,
  }));

  const { data: staffResponse } = useQuery({
    queryKey: ["staff", staffId],
    queryFn: () => StaffApi.getStaffById(String(staffId!)),
    enabled: isEditMode && !!staffId,
  });
  const staffData = (staffResponse?.data ?? staffResponse) as Record<string, any> | undefined;

  const formLayout = ADD_STAFF_FORM_LAYOUT.map((field) => {
    if (field.name === "role_id") return { ...field, options: roleOptions };
    if (field.name === "department_ids") return { ...field, options: departmentOptions };
    if (field.name === "subject_ids") return { ...field, options: subjectOptions };
    if (field.name === "email" && isEditMode) return { ...field, disabled: true };
    return field;
  }).filter((field) => {
    if (isEditMode && field.name === "send_invitation") return false;
    return true;
  });

  const avatarField = formLayout.find((f) => f.name === "avatar");
  const restLayout = formLayout.filter((f) => f.name !== "avatar");

  const {
    control,
    handleSubmit,
    register,
    formState: { errors },
    reset,
    watch,
    setValue,
  } = useForm({
    resolver: zodResolver(staffFormSchema),
    mode: "onChange",
    defaultValues: DEFAULT_VALUES,
  });

  const watchStatus = watch("status") ?? 1;
  const watchDocuments = (watch("documents") as StaffDocumentItem[] | undefined) ?? [];

  useEffect(() => {
    if (!isEditMode || !staffData) return;
    const u = staffData;
    const p = (u.staff_profile ?? u.staffProfile ?? {}) as Record<string, any>;
    const roleId =
      Array.isArray(u.roles) && u.roles[0] ? u.roles[0].id : u.role_id ?? "";

    const rawDocs: StaffDocumentItem[] = Array.isArray(u.documents)
      ? u.documents
      : Array.isArray(p.documents)
        ? p.documents
        : [];

    reset({
      ...DEFAULT_VALUES,
      avatar: (u.photo_url || p.photo_url || "") as string,
      name: (u.name ?? "") as string,
      email: (u.email ?? "") as string,
      mobile: (u.mobile ?? "") as string,
      alternate_mobile: (p.alternate_mobile ?? "") as string,
      role_id: String(roleId),
      category: u.category != null ? String(u.category) : p.category != null ? String(p.category) : "",
      department_ids: Array.isArray(u.department_ids) ? (u.department_ids as number[]).map(String) : [],
      subject_ids: Array.isArray(u.subject_ids) ? (u.subject_ids as number[]).map(String) : [],
      send_invitation: false,
      password: "",
      status: u.status !== undefined && u.status !== null ? Number(u.status) : 1,

      employee_id: (p.employee_id ?? "") as string,
      designation: (p.designation ?? "") as string,
      joining_date: p.joining_date ? String(p.joining_date).slice(0, 10) : "",
      appointment_type: (p.appointment_type ?? "") as string,
      qualification: (p.qualification ?? "") as string,
      professional_qualification: (p.professional_qualification ?? "") as string,
      trained_status: Boolean(p.trained_status),
      experience_years: p.experience_years != null ? String(p.experience_years) : "",
      previous_organization: (p.previous_organization ?? "") as string,
      bio: (p.bio ?? "") as string,

      father_spouse_name: (p.father_spouse_name ?? "") as string,
      gender: (p.gender ?? "") as string,
      dob: p.dob ? String(p.dob).slice(0, 10) : "",
      blood_group: (p.blood_group ?? "") as string,
      marital_status: (p.marital_status ?? "") as string,
      aadhaar_no: (p.aadhaar_no ?? "") as string,
      pan_no: (p.pan_no ?? "") as string,

      address: (p.address ?? "") as string,
      city: (p.city ?? "") as string,
      state: (p.state ?? "") as string,
      pincode: (p.pincode ?? "") as string,
      emergency_contact_name: (p.emergency_contact_name ?? "") as string,
      emergency_contact_relation: (p.emergency_contact_relation ?? "") as string,
      emergency_contact_phone: (p.emergency_contact_phone ?? "") as string,

      bank_name: (p.bank_name ?? "") as string,
      bank_account_no: (p.bank_account_no ?? "") as string,
      bank_ifsc: (p.bank_ifsc ?? "") as string,

      documents: rawDocs.map((d) => ({
        id: d.id,
        doc_type: d.doc_type,
        doc_title: d.doc_title ?? "",
        file_url: d.file_url,
        remarks: d.remarks ?? "",
      })),
    });
  }, [isEditMode, staffData, reset]);

  const createMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      const norm = (x: unknown) =>
        typeof x === "object" && x != null && "value" in (x as object)
          ? Number((x as { value: unknown }).value)
          : Number(x);
      const deptIds = Array.isArray(data.department_ids)
        ? data.department_ids.map(norm).filter((n) => !Number.isNaN(n))
        : [];
      const subjIds = Array.isArray(data.subject_ids)
        ? data.subject_ids.map(norm).filter((n) => !Number.isNaN(n))
        : [];

      const payload: Record<string, unknown> = {
        name: data.name,
        mobile: data.mobile || null,
        alternate_mobile: data.alternate_mobile || null,
        role_id: data.role_id ? Number(data.role_id) : undefined,
        category: data.category ? Number(data.category) : undefined,
        status: data.status !== undefined ? Number(data.status) : 1,
        send_invitation: data.send_invitation === true,

        employee_id: data.employee_id || null,
        designation: data.designation || null,
        joining_date: data.joining_date || null,
        appointment_type: data.appointment_type || null,
        qualification: data.qualification || null,
        professional_qualification: data.professional_qualification || null,
        trained_status: Boolean(data.trained_status),
        experience_years:
          data.experience_years !== "" && data.experience_years !== undefined
            ? Number(data.experience_years)
            : null,
        previous_organization: data.previous_organization || null,
        bio: data.bio || null,

        father_spouse_name: data.father_spouse_name || null,
        gender: data.gender || null,
        dob: data.dob || null,
        blood_group: data.blood_group || null,
        marital_status: data.marital_status || null,
        aadhaar_no: data.aadhaar_no || null,
        pan_no: data.pan_no || null,

        address: data.address || null,
        city: data.city || null,
        state: data.state || null,
        pincode: data.pincode || null,
        emergency_contact_name: data.emergency_contact_name || null,
        emergency_contact_relation: data.emergency_contact_relation || null,
        emergency_contact_phone: data.emergency_contact_phone || null,

        bank_name: data.bank_name || null,
        bank_account_no: data.bank_account_no || null,
        bank_ifsc: data.bank_ifsc || null,

        documents: Array.isArray(data.documents) ? data.documents : [],
      };

      if (typeof data.password === "string" && data.password.trim().length > 0) {
        payload.password = data.password.trim();
      }
      if (!isEditMode) payload.email = data.email;
      const photoUrl = data.avatar;
      if (typeof photoUrl === "string" && photoUrl) payload.photo_url = photoUrl;
      if (deptIds.length || isEditMode) payload.department_ids = deptIds;
      if (subjIds.length || isEditMode) payload.subject_ids = subjIds;

      if (isEditMode && staffId) return StaffApi.updateStaff(String(staffId), payload);
      return StaffApi.createStaff(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff", "staff-directory"] });
      if (staffId) queryClient.invalidateQueries({ queryKey: ["staff", staffId] });
      toast.success(isEditMode ? "Staff updated successfully" : "Staff user created successfully");
      router.visit(
        isEditMode && staffId ? `/settings/staff-directory/${staffId}` : "/settings/staff-directory"
      );
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message ??
          (isEditMode ? "Failed to update staff" : "Failed to create staff user")
      );
    },
  });

  const onSubmit = (data: Record<string, unknown>) => {
    createMutation.mutate(data);
  };

  const renderAccountStatusCard = () => (
    <div className="rounded-xl border p-4 bg-card/60 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-start sm:items-center gap-3">
        <div
          className={cn(
            "size-10 rounded-lg flex items-center justify-center shrink-0 border",
            Number(watchStatus) === 1
              ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400"
              : "bg-destructive/10 text-destructive border-destructive/20"
          )}
        >
          {Number(watchStatus) === 1 ? (
            <ShieldCheck className="size-5" />
          ) : (
            <ShieldOff className="size-5" />
          )}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h4 className="font-semibold text-sm">Account Status</h4>
            <Badge
              variant={Number(watchStatus) === 1 ? "default" : "destructive"}
              className="text-xs"
            >
              {Number(watchStatus) === 1 ? "Active / Enabled" : "Disabled / Inactive"}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            {Number(watchStatus) === 1
              ? "Staff member can log in and access assigned modules."
              : "Account is disabled. Staff member cannot log into the portal."}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2.5 self-end sm:self-center">
        <span className="text-xs font-medium text-muted-foreground">
          {Number(watchStatus) === 1 ? "Active" : "Disabled"}
        </span>
        <Switch
          checked={Number(watchStatus) === 1}
          onCheckedChange={(checked) =>
            setValue("status", checked ? 1 : 0, { shouldDirty: true })
          }
        />
      </div>
    </div>
  );

  const renderStaffFormFields = () => (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pb-8">
      {renderAccountStatusCard()}

      {/* 1. Account & Role Details */}
      <Card className="rounded-2xl border shadow-xs">
        <CardHeader className="pb-4 border-b bg-muted/20">
          <div className="flex items-center gap-2.5">
            <div className="size-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <Briefcase className="size-4" />
            </div>
            <div>
              <CardTitle className="text-base font-bold">Account, Role &amp; Employment Details</CardTitle>
              <CardDescription className="text-xs">
                Basic login details, designation, employee ID, and joining info
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-5 space-y-5">
          {avatarField && (
            <div>
              <ControlledFormComponent
                control={control}
                {...(avatarField as any)}
                error={(errors as Record<string, { message?: string }>).avatar?.message}
              />
            </div>
          )}

          <div className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2">
            <Each
              of={restLayout}
              render={(field: Record<string, unknown>) => {
                const fieldEl = (
                  <ControlledFormComponent
                    control={control}
                    {...(field as any)}
                    error={
                      (errors as Record<string, { message?: string }>)[String(field.name)]
                        ?.message
                    }
                  />
                );
                const canPermission = field.can as string | undefined;
                return canPermission ? (
                  <PermissionGate key={String(field.name)} can={canPermission}>
                    {fieldEl}
                  </PermissionGate>
                ) : (
                  <React.Fragment key={String(field.name)}>{fieldEl}</React.Fragment>
                );
              }}
            />

            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Mobile Number</Label>
              <Input
                {...register("mobile")}
                placeholder="e.g. 9876543210"
                className="h-10 rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Employee ID</Label>
              <Input
                {...register("employee_id")}
                placeholder="Auto-generated if left blank (e.g. EMP-001)"
                className="h-10 rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Designation / Post</Label>
              <Input
                {...register("designation")}
                placeholder="e.g. Senior Maths Teacher, PGT, Clerk, Accountant"
                className="h-10 rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Date of Joining</Label>
              <Input type="date" {...register("joining_date")} className="h-10 rounded-xl" />
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Appointment Type</Label>
              <Controller
                control={control}
                name="appointment_type"
                render={({ field }) => (
                  <Select
                    value={(field.value as string) || ""}
                    onValueChange={field.onChange}
                  >
                    <SelectTrigger className="h-10 rounded-xl">
                      <SelectValue placeholder="Select appointment type" />
                    </SelectTrigger>
                    <SelectContent>
                      {STAFF_APPOINTMENT_TYPE_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            {!isEditMode && (
              <div className="space-y-1.5">
                <Label className="text-sm font-medium">Account Password (Optional)</Label>
                <Controller
                  control={control}
                  name="password"
                  render={({ field }) => (
                    <PasswordInput
                      {...field}
                      value={(field.value as string) || ""}
                      placeholder="Set password directly (min. 6 chars)"
                    />
                  )}
                />
                <p className="text-[11px] text-muted-foreground">
                  Leave blank to send an email setup link instead.
                </p>
                {errors.password && (
                  <p className="text-xs text-destructive">{errors.password.message as string}</p>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 2. Personal & Identity Details */}
      <Card className="rounded-2xl border shadow-xs">
        <CardHeader className="pb-4 border-b bg-muted/20">
          <div className="flex items-center gap-2.5">
            <div className="size-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <User className="size-4" />
            </div>
            <div>
              <CardTitle className="text-base font-bold">Personal &amp; Identity Details</CardTitle>
              <CardDescription className="text-xs">
                DOB, gender, blood group, Aadhaar, PAN, and guardian/spouse info
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-5 grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Father&apos;s / Spouse Name</Label>
            <Input
              {...register("father_spouse_name")}
              placeholder="e.g. Ramesh Sharma"
              className="h-10 rounded-xl"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Date of Birth</Label>
            <Input type="date" {...register("dob")} className="h-10 rounded-xl" />
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Gender</Label>
            <Controller
              control={control}
              name="gender"
              render={({ field }) => (
                <Select value={(field.value as string) || ""} onValueChange={field.onChange}>
                  <SelectTrigger className="h-10 rounded-xl">
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    {STAFF_GENDER_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Blood Group</Label>
            <Controller
              control={control}
              name="blood_group"
              render={({ field }) => (
                <Select value={(field.value as string) || ""} onValueChange={field.onChange}>
                  <SelectTrigger className="h-10 rounded-xl">
                    <SelectValue placeholder="Select blood group" />
                  </SelectTrigger>
                  <SelectContent>
                    {STAFF_BLOOD_GROUP_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Marital Status</Label>
            <Controller
              control={control}
              name="marital_status"
              render={({ field }) => (
                <Select value={(field.value as string) || ""} onValueChange={field.onChange}>
                  <SelectTrigger className="h-10 rounded-xl">
                    <SelectValue placeholder="Select marital status" />
                  </SelectTrigger>
                  <SelectContent>
                    {STAFF_MARITAL_STATUS_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Alternate Mobile</Label>
            <Input
              {...register("alternate_mobile")}
              placeholder="Secondary phone number"
              className="h-10 rounded-xl"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Aadhaar Number</Label>
            <Input
              {...register("aadhaar_no")}
              maxLength={12}
              placeholder="12-digit Aadhaar number"
              className="h-10 rounded-xl font-mono"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm font-medium">PAN Number</Label>
            <Input
              {...register("pan_no")}
              maxLength={20}
              placeholder="e.g. ABCDE1234F"
              className="h-10 rounded-xl font-mono uppercase"
            />
          </div>
        </CardContent>
      </Card>

      {/* 3. Qualifications & Experience */}
      <Card className="rounded-2xl border shadow-xs">
        <CardHeader className="pb-4 border-b bg-muted/20">
          <div className="flex items-center gap-2.5">
            <div className="size-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <GraduationCap className="size-4" />
            </div>
            <div>
              <CardTitle className="text-base font-bold">Qualifications &amp; Teaching Experience</CardTitle>
              <CardDescription className="text-xs">
                Academic degree, professional training (B.Ed/D.El.Ed), prior school experience
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-5 space-y-4">
          <div className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Highest Academic Qualification</Label>
              <Input
                {...register("qualification")}
                placeholder="e.g. M.Sc (Mathematics), B.A., M.Com"
                className="h-10 rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Professional Qualification</Label>
              <Input
                {...register("professional_qualification")}
                placeholder="e.g. B.Ed, M.Ed, D.El.Ed, CTET/TET"
                className="h-10 rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Total Experience (Years)</Label>
              <Input
                type="number"
                step="0.5"
                min="0"
                {...register("experience_years")}
                placeholder="e.g. 4.5"
                className="h-10 rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Previous School / Organization</Label>
              <Input
                {...register("previous_organization")}
                placeholder="Last workplace name"
                className="h-10 rounded-xl"
              />
            </div>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl border bg-muted/20">
            <div>
              <p className="text-sm font-medium">Professionally Trained Staff</p>
              <p className="text-xs text-muted-foreground">
                Has completed teacher training or specialized certification (UDISE)
              </p>
            </div>
            <Controller
              control={control}
              name="trained_status"
              render={({ field }) => (
                <Switch
                  checked={Boolean(field.value)}
                  onCheckedChange={(checked) => field.onChange(checked)}
                />
              )}
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Short Bio / Notes</Label>
            <Textarea
              {...register("bio")}
              rows={2}
              placeholder="Specialization, achievements, or administrative notes..."
              className="rounded-xl"
            />
          </div>
        </CardContent>
      </Card>

      {/* 4. Address & Emergency Contact */}
      <Card className="rounded-2xl border shadow-xs">
        <CardHeader className="pb-4 border-b bg-muted/20">
          <div className="flex items-center gap-2.5">
            <div className="size-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <MapPin className="size-4" />
            </div>
            <div>
              <CardTitle className="text-base font-bold">Residential Address &amp; Emergency Contact</CardTitle>
              <CardDescription className="text-xs">
                Home address and emergency contact person details
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-5 space-y-4">
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Full Address</Label>
            <Textarea
              {...register("address")}
              rows={2}
              placeholder="House No, Street, Village/Mohalla, Post..."
              className="rounded-xl"
            />
          </div>

          <div className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-3">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">City / District</Label>
              <Input {...register("city")} placeholder="City / District" className="h-10 rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">State</Label>
              <Input {...register("state")} placeholder="State" className="h-10 rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Pincode</Label>
              <Input {...register("pincode")} maxLength={12} placeholder="e.g. 800001" className="h-10 rounded-xl font-mono" />
            </div>
          </div>

          <div className="pt-2 border-t grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-3">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium flex items-center gap-1.5">
                <Phone className="size-3.5 text-muted-foreground" />
                Emergency Contact Name
              </Label>
              <Input {...register("emergency_contact_name")} placeholder="Contact person" className="h-10 rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Relation</Label>
              <Input {...register("emergency_contact_relation")} placeholder="e.g. Spouse, Father, Brother" className="h-10 rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Emergency Phone</Label>
              <Input {...register("emergency_contact_phone")} placeholder="Emergency mobile" className="h-10 rounded-xl font-mono" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 5. Bank & Payroll Details */}
      <Card className="rounded-2xl border shadow-xs">
        <CardHeader className="pb-4 border-b bg-muted/20">
          <div className="flex items-center gap-2.5">
            <div className="size-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <Landmark className="size-4" />
            </div>
            <div>
              <CardTitle className="text-base font-bold">Bank Account Details (Payroll / Salary)</CardTitle>
              <CardDescription className="text-xs">
                Bank details for salary disbursement and payslips
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-5 grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-3">
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Bank Name</Label>
            <Input {...register("bank_name")} placeholder="e.g. State Bank of India" className="h-10 rounded-xl" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Account Number</Label>
            <Input {...register("bank_account_no")} placeholder="Account number" className="h-10 rounded-xl font-mono" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">IFSC Code</Label>
            <Input {...register("bank_ifsc")} placeholder="e.g. SBIN0001234" className="h-10 rounded-xl font-mono uppercase" />
          </div>
        </CardContent>
      </Card>

      {/* 6. Documents Upload */}
      <StaffDocumentsSection
        documents={watchDocuments}
        onChange={(docs) => setValue("documents", docs, { shouldDirty: true })}
      />

      {isEditMode && (
        <div className="rounded-xl border p-4 bg-card/60 shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <KeyRound className="size-4 text-primary" />
            <h4 className="text-sm font-semibold">Change / Reset Password</h4>
          </div>
          <div className="max-w-md space-y-2">
            <Controller
              control={control}
              name="password"
              render={({ field }) => (
                <PasswordInput
                  {...field}
                  value={(field.value as string) || ""}
                  placeholder="Enter new password (min. 6 characters)"
                />
              )}
            />
            <p className="text-[11px] text-muted-foreground">
              Leave blank to keep the current password unchanged.
            </p>
            {errors.password && (
              <p className="text-xs text-destructive">{errors.password.message as string}</p>
            )}
          </div>
        </div>
      )}

      <SettingsFooter
        isPending={createMutation.isPending}
        alwaysShow={true}
        cancelLink={
          isEditMode && staffId
            ? `/settings/staff-directory/${staffId}`
            : "/settings/staff-directory"
        }
        submitLabel={
          createMutation.isPending
            ? isEditMode
              ? "Updating..."
              : "Creating..."
            : isEditMode
              ? "Update staff"
              : "Create staff"
        }
        className="mt-8"
      />
    </form>
  );

  return (
    <>
      <Head title={isEditMode ? "Edit staff" : "Add staff user"} />

      <div className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="text-muted-foreground hover:text-foreground"
            >
              <Link href="/settings/staff-directory" className="inline-flex items-center gap-2">
                <ArrowLeft className="size-4" aria-hidden />
                Back
              </Link>
            </Button>

            {isEditMode && staffId && (
              <Button variant="outline" size="sm" asChild className="rounded-xl gap-1.5">
                <Link href={`/settings/staff-directory/${staffId}`}>
                  <Eye className="size-4 text-primary" />
                  View Full Profile
                </Link>
              </Button>
            )}
          </div>
          <HeadingSmall id="staff-create-header" guidance={STAFF_DIRECTORY_GUIDE} />
        </div>

        {!isEditMode ? (
          renderStaffFormFields()
        ) : (
          <TabGroup>
            <TabList className="flex gap-4 border-b">
              <Tab
                className={({ selected }: { selected: boolean }) =>
                  cn(
                    "flex items-center gap-2 px-4 py-2 text-sm font-medium transition-all border-b-2 outline-none",
                    selected
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  )
                }
              >
                <User className="size-4" />
                Profile &amp; Documents
              </Tab>
              <Tab
                className={({ selected }: { selected: boolean }) =>
                  cn(
                    "flex items-center gap-2 px-4 py-2 text-sm font-medium transition-all border-b-2 outline-none",
                    selected
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  )
                }
              >
                <ShieldAlert className="size-4" />
                Permissions &amp; Overrides
              </Tab>
            </TabList>

            <TabPanels className="mt-6">
              <TabPanel>{renderStaffFormFields()}</TabPanel>

              <TabPanel>
                <StaffPermissionsTab
                  userId={Number(staffId)}
                  userName={String(staffData?.name || "Staff")}
                />
              </TabPanel>
            </TabPanels>
          </TabGroup>
        )}
      </div>
    </>
  );
};

export default StaffDirectoryCreate;
