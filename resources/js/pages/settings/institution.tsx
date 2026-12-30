import HeadingSmall from "@/components/heading-small";
import { Head, usePage } from "@inertiajs/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import SettingApi from "@/lib/api/settingApi";
import { processSettingsPayload } from "@/lib/uploadSettingsPayload";
import {
    COLLEGE_PROFILE_BASIC_INFO_GROUP,
    COLLEGE_PROFILE_IDENTITY_GROUP,
    COLLEGE_PROFILE_EXAMINATION_GROUP,
} from "@/constants/page/admin/collegeConfig";
import Each from "@/components/Each";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { collegeProfileSchema, type CollegeProfileFormValues } from "@/lib/validations/settings";
import { useEffect } from "react";
import { useRegisterGuide } from "@/components/GuideProvider";
import { INSTITUTION_GUIDE } from "@/constants/guides/institution";
import { toast } from "sonner";
import {
    Building2, ClipboardList, Loader2, MapPin, Navigation, Palette, ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useState } from "react";
import ControlledFormComponent from "@/components/shared/ControlledFormComponent";
import { type SharedData } from "@/types";
import SettingsFooter from "@/components/shared/SettingsFooter";
import SettingsSection from "@/components/shared/SettingsSection";


export default function InstitutionProfile() {
    const { institution } = usePage<SharedData>().props;
    const profileTitle = institution?.profile_settings_title ?? "Institution Profile";
    const queryClient = useQueryClient();
    useRegisterGuide(INSTITUTION_GUIDE);

    // ── Single unified form ─────────────────────────────────────────
    const [locatingCampus, setLocatingCampus] = useState(false);
    const { control, handleSubmit, reset, register, watch, setValue, formState: { isDirty, errors } } = useForm<CollegeProfileFormValues>({
        mode: "onChange",
        resolver: zodResolver(collegeProfileSchema) as any,
    });

    const selfAttendanceEnabled = watch("staff_self_attendance_enabled");
    const requireLivePhoto = watch("require_live_photo");
    const allowSelfCheckout = watch("allow_self_checkout");
    const watchedLat = watch("campus_latitude");
    const watchedLng = watch("campus_longitude");

    // ── Fetch both groups in parallel ───────────────────────────────
    const { data: generalSettings, isLoading: loadingGeneral } = useQuery({
        queryKey: ["settings", "general"],
        queryFn: () => SettingApi.getSettingsByGroup("general"),
    });


    // Merge settings into the form once loaded
    useEffect(() => {
        if (!generalSettings?.data) return;

        const merged: Record<string, any> = {};

        // General settings (profile fields)
        generalSettings?.data?.forEach((s: any) => {
            merged[s.setting_key] = s.setting_value;
        });

        merged.staff_self_attendance_enabled =
            merged.staff_self_attendance_enabled === "true" || merged.staff_self_attendance_enabled === "1";
        merged.require_live_photo =
            merged.require_live_photo === undefined
                ? true
                : merged.require_live_photo === "true" || merged.require_live_photo === "1";
        merged.allow_self_checkout =
            merged.allow_self_checkout === undefined
                ? true
                : merged.allow_self_checkout === "true" || merged.allow_self_checkout === "1";
        merged.geofence_radius_meters = merged.geofence_radius_meters || "150";
        merged.campus_latitude = merged.campus_latitude || "";
        merged.campus_longitude = merged.campus_longitude || "";
        merged.half_day_after_time = merged.half_day_after_time || "";

        reset(merged);
    }, [generalSettings, reset]);

    // ── Single save mutation — splits and saves both groups ─────────
    const saveMutation = useMutation({
        mutationFn: async (data: Record<string, unknown>) => {
            const processed = await processSettingsPayload(data);

            // Save general group
            return SettingApi.updateSettings("general", { 
                settings: Object.entries(processed).map(([key, value]) => ({
                    setting_key: key,
                    value: typeof value === "boolean" ? (value ? "true" : "false") : String(value ?? ""),
                    group: "general"
                }))
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["settings", "general"] });
            toast.success(`${profileTitle} updated successfully`);
        },
        onError: () => toast.error("Failed to update profile"),
    });

    const handleDetectCampusLocation = () => {
        if (!navigator.geolocation) {
            toast.error("Geolocation is not supported in this browser");
            return;
        }
        setLocatingCampus(true);
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setValue("campus_latitude", pos.coords.latitude.toFixed(6), { shouldDirty: true, shouldValidate: true });
                setValue("campus_longitude", pos.coords.longitude.toFixed(6), { shouldDirty: true, shouldValidate: true });
                setLocatingCampus(false);
                toast.success(`Detected campus location (accuracy ~${Math.round(pos.coords.accuracy)}m)`);
            },
            (err) => {
                setLocatingCampus(false);
                toast.error(err.message || "Unable to fetch GPS location. Check browser permission.");
            },
            { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
        );
    };

    if (loadingGeneral) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="h-8 w-8 animate-spin text-primary/60" />
            </div>
        );
    }

    return (
        <>
            <Head title={profileTitle} />

            <div className="space-y-8">
                <HeadingSmall
                    id="institution-profile-header"
                    guidance={INSTITUTION_GUIDE}
                />

                {/* ─── Single form wrapping all sections ─── */}
                <form
                    onSubmit={handleSubmit((data) => saveMutation.mutate(data))}
                    className="space-y-6"
                >
                    {/* ── Basic Information ── */}
                    <SettingsSection
                        icon={Building2}
                        title="Basic Information"
                        description="Core details about your institution — name, type, and establishment."
                        id="basic-info-section"
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                            <Each
                                of={COLLEGE_PROFILE_BASIC_INFO_GROUP}
                                render={(field) => (
                                    <ControlledFormComponent
                                        key={field.name}
                                        control={control}
                                        {...field}
                                        className={field.name === "college_name" ? "col-span-full" : ""}
                                    />
                                )}
                            />
                        </div>
                    </SettingsSection>

                    {/* ── Identity & Branding ── */}
                    <SettingsSection
                        icon={Palette}
                        title="Identity & Branding"
                        description="Logo and visual identity assets for your institution."
                        id="branding-section"
                    >
                        <div className="grid grid-cols-1 gap-y-6">
                            <Each
                                of={COLLEGE_PROFILE_IDENTITY_GROUP}
                                render={(field) => (
                                    <ControlledFormComponent
                                        key={field.name}
                                        control={control}
                                        {...field}
                                    />
                                )}
                            />
                        </div>
                    </SettingsSection>

                    {/* ── Examination & Admit Card ── */}
                    <SettingsSection
                        icon={ClipboardList}
                        title="Examination & Admit Card"
                        description="Customize examination hall ticket terms and instructions."
                        id="admit-card-settings-section"
                    >
                        <div className="grid grid-cols-1 gap-y-6">
                            <Each
                                of={COLLEGE_PROFILE_EXAMINATION_GROUP}
                                render={(field) => (
                                    <ControlledFormComponent
                                        key={field.name}
                                        control={control}
                                        {...field}
                                    />
                                )}
                            />
                        </div>
                    </SettingsSection>

                    {/* ── Campus Geofence & Staff Self-Attendance ── */}
                    <SettingsSection
                        icon={MapPin}
                        title="Campus Geofence & Staff Self-Attendance"
                        description="Allow teachers and staff to mark Check-In and Check-Out using GPS boundary and live camera photo."
                        id="geofence-attendance-section"
                    >
                        <div className="space-y-6">
                            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border/70 bg-muted/20 p-4">
                                <div className="space-y-0.5">
                                    <Label htmlFor="staff_self_attendance_enabled" className="text-sm font-semibold cursor-pointer">
                                        Enable Staff Self Check-In / Check-Out
                                    </Label>
                                    <p className="text-xs text-muted-foreground">
                                        Existing manual HR attendance and payroll continue unchanged when off or alongside self check-in.
                                    </p>
                                </div>
                                <Checkbox
                                    id="staff_self_attendance_enabled"
                                    checked={Boolean(selfAttendanceEnabled)}
                                    onCheckedChange={(checked) =>
                                        setValue("staff_self_attendance_enabled", Boolean(checked), { shouldDirty: true })
                                    }
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                <div className="space-y-1.5">
                                    <Label htmlFor="campus_latitude">Campus Latitude</Label>
                                    <Input
                                        id="campus_latitude"
                                        placeholder="e.g., 25.594095"
                                        {...register("campus_latitude")}
                                    />
                                    {errors.campus_latitude && (
                                        <p className="text-xs text-destructive">{errors.campus_latitude.message as string}</p>
                                    )}
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="campus_longitude">Campus Longitude</Label>
                                    <Input
                                        id="campus_longitude"
                                        placeholder="e.g., 85.137566"
                                        {...register("campus_longitude")}
                                    />
                                    {errors.campus_longitude && (
                                        <p className="text-xs text-destructive">{errors.campus_longitude.message as string}</p>
                                    )}
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="geofence_radius_meters">Allowed Radius (meters)</Label>
                                    <Input
                                        id="geofence_radius_meters"
                                        type="number"
                                        min={25}
                                        max={5000}
                                        placeholder="150"
                                        {...register("geofence_radius_meters")}
                                    />
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-3">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={handleDetectCampusLocation}
                                    disabled={locatingCampus}
                                >
                                    {locatingCampus ? (
                                        <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                                    ) : (
                                        <Navigation className="mr-1.5 h-3.5 w-3.5" />
                                    )}
                                    Use My Current Campus Location
                                </Button>

                                {watchedLat && watchedLng && (
                                    <a
                                        href={`https://maps.google.com/?q=${watchedLat},${watchedLng}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                                    >
                                        Preview on Google Maps
                                        <ExternalLink className="h-3 w-3" />
                                    </a>
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-3 pt-2">
                                <label className="flex items-start gap-2.5 rounded-xl border border-border/60 p-3.5 cursor-pointer">
                                    <Checkbox
                                        checked={Boolean(requireLivePhoto)}
                                        onCheckedChange={(checked) =>
                                            setValue("require_live_photo", Boolean(checked), { shouldDirty: true })
                                        }
                                        className="mt-0.5"
                                    />
                                    <div>
                                        <div className="text-sm font-medium">Require Live Camera Photo</div>
                                        <div className="text-xs text-muted-foreground">Selfie captured at check-in & check-out</div>
                                    </div>
                                </label>

                                <label className="flex items-start gap-2.5 rounded-xl border border-border/60 p-3.5 cursor-pointer">
                                    <Checkbox
                                        checked={Boolean(allowSelfCheckout)}
                                        onCheckedChange={(checked) =>
                                            setValue("allow_self_checkout", Boolean(checked), { shouldDirty: true })
                                        }
                                        className="mt-0.5"
                                    />
                                    <div>
                                        <div className="text-sm font-medium">Allow Self Check-Out</div>
                                        <div className="text-xs text-muted-foreground">Staff log departure time inside boundary</div>
                                    </div>
                                </label>

                                <div className="space-y-1.5 rounded-xl border border-border/60 p-3.5">
                                    <Label htmlFor="half_day_after_time" className="text-sm font-medium">
                                        Half-Day Cutoff Time (Optional)
                                    </Label>
                                    <Input
                                        id="half_day_after_time"
                                        type="time"
                                        {...register("half_day_after_time")}
                                    />
                                    <p className="text-[11px] text-muted-foreground">Leave empty to always mark Present</p>
                                </div>
                            </div>
                        </div>
                    </SettingsSection>


                    {/* ── Single Footer ── */}
                    <SettingsFooter
                        isDirty={isDirty}
                        isPending={saveMutation.isPending}
                        isSuccess={saveMutation.isSuccess}
                        onDiscard={() => reset()}
                    />
                </form>
            </div>
        </>
    );
}
