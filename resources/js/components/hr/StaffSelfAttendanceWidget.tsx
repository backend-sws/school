import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@inertiajs/react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Camera,
  CheckCircle2,
  Clock,
  Loader2,
  LogIn,
  LogOut,
  MapPin,
  Navigation,
  RefreshCcw,
  ShieldAlert,
  ArrowRight,
  RotateCcw,
} from "lucide-react";
import api from "@/lib/api/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type SelfAttendanceConfig = {
  enabled: boolean;
  geofence_configured: boolean;
  campus_latitude: number | null;
  campus_longitude: number | null;
  geofence_radius_meters: number;
  require_live_photo: boolean;
  allow_self_checkout: boolean;
  half_day_after_time: string | null;
};

export type SelfAttendanceRecord = {
  id: number;
  date: string;
  status: string;
  source: string;
  remarks?: string | null;
  check_in_at?: string | null;
  check_in_time?: string | null;
  check_in_distance_meters?: number | null;
  check_in_photo_url?: string | null;
  check_out_at?: string | null;
  check_out_time?: string | null;
  check_out_distance_meters?: number | null;
  check_out_photo_url?: string | null;
};

type SelfAttendanceStatusPayload = {
  date: string;
  staff: {
    user_id: number;
    name: string;
    employee_id: string;
    designation: string;
    has_left: boolean;
  };
  config: SelfAttendanceConfig;
  meta: {
    is_sunday: boolean;
    is_holiday: boolean;
    holiday_name?: string | null;
  };
  today_record: SelfAttendanceRecord | null;
  month_summary: {
    present: number;
    half_day: number;
    absent: number;
    on_leave: number;
    self_marked: number;
  };
};

type GpsFix = {
  latitude: number;
  longitude: number;
  accuracy: number;
};

function haversineMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function StaffSelfAttendanceWidget({ compact = false }: { compact?: boolean }) {
  const queryClient = useQueryClient();

  const { data, isLoading, isError } = useQuery<SelfAttendanceStatusPayload>({
    queryKey: ["staff-self-attendance-status"],
    queryFn: async () => {
      const res = await api.get("/staff/self-attendance/status");
      return res.data?.data ?? res.data;
    },
    retry: false,
  });

  const [gpsFix, setGpsFix] = useState<GpsFix | null>(null);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);

  const [modalMode, setModalMode] = useState<"check-in" | "check-out" | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [capturedBlob, setCapturedBlob] = useState<Blob | null>(null);
  const [capturedPreviewUrl, setCapturedPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const config = data?.config;
  const todayRecord = data?.today_record;

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraReady(false);
  }, []);

  const clearCapturedPhoto = useCallback(() => {
    setCapturedBlob(null);
    if (capturedPreviewUrl) {
      URL.revokeObjectURL(capturedPreviewUrl);
      setCapturedPreviewUrl(null);
    }
  }, [capturedPreviewUrl]);

  const startCamera = useCallback(async () => {
    setCameraError(null);
    setCameraReady(false);
    stopCamera();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError("Camera access is not supported in this browser or requires an HTTPS connection.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraReady(true);
    } catch (err: any) {
      const msg =
        err?.name === "NotAllowedError"
          ? "Camera permission denied. Please allow camera access in browser site settings and retry."
          : err?.message || "Unable to open camera device.";
      setCameraError(msg);
    }
  }, [stopCamera]);

  useEffect(() => {
    if (!modalMode) {
      stopCamera();
      clearCapturedPhoto();
      return;
    }
    if (!capturedBlob) {
      startCamera();
    }
    return () => {
      stopCamera();
    };
  }, [modalMode]); // eslint-disable-line react-hooks/exhaustive-deps

  const requestGpsFix = useCallback((): Promise<GpsFix | null> => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        setGpsError("GPS geolocation is not supported in this browser.");
        resolve(null);
        return;
      }

      setLocating(true);
      setGpsError(null);

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const fix: GpsFix = {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            accuracy: Math.round(pos.coords.accuracy),
          };
          setGpsFix(fix);
          setLocating(false);
          resolve(fix);
        },
        (err) => {
          setLocating(false);
          const msg =
            err.code === err.PERMISSION_DENIED
              ? "Location permission denied. Enable GPS access in browser settings."
              : err.message || "Could not determine your GPS coordinates.";
          setGpsError(msg);
          resolve(null);
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
      );
    });
  }, []);

  useEffect(() => {
    if (config?.enabled && config?.geofence_configured && !gpsFix && !gpsError) {
      requestGpsFix();
    }
  }, [config?.enabled, config?.geofence_configured]); // eslint-disable-line react-hooks/exhaustive-deps

  const distanceMeters = useMemo(() => {
    if (
      !gpsFix ||
      !config?.geofence_configured ||
      config.campus_latitude === null ||
      config.campus_longitude === null
    ) {
      return null;
    }
    return haversineMeters(gpsFix.latitude, gpsFix.longitude, config.campus_latitude, config.campus_longitude);
  }, [gpsFix, config]);

  const insideBoundary = useMemo(() => {
    if (distanceMeters === null || !config) return null;
    return distanceMeters <= config.geofence_radius_meters;
  }, [distanceMeters, config]);

  const handleOpenAction = async (mode: "check-in" | "check-out") => {
    const fix = await requestGpsFix();
    if (!fix) return;

    if (
      config?.campus_latitude !== null &&
      config?.campus_longitude !== null &&
      config?.geofence_radius_meters
    ) {
      const dist = haversineMeters(fix.latitude, fix.longitude, config.campus_latitude, config.campus_longitude);
      if (dist > config.geofence_radius_meters) {
        toast.error(
          `You are ${dist}m away from campus. Please move inside the ${config.geofence_radius_meters}m boundary.`
        );
        return;
      }
    }

    setModalMode(mode);
  };

  const handleCapturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const width = video.videoWidth || 640;
    const height = video.videoHeight || 480;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, width, height);
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          toast.error("Failed to capture image. Please retry.");
          return;
        }
        clearCapturedPhoto();
        setCapturedBlob(blob);
        setCapturedPreviewUrl(URL.createObjectURL(blob));
        stopCamera();
      },
      "image/jpeg",
      0.85
    );
  };

  const handleRetake = () => {
    clearCapturedPhoto();
    startCamera();
  };

  const handleSubmit = async () => {
    if (!modalMode) return;
    const fix = gpsFix || (await requestGpsFix());
    if (!fix) {
      toast.error("Location fix is required to submit attendance.");
      return;
    }

    if (config?.require_live_photo && !capturedBlob) {
      toast.error("Please capture a live selfie before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("latitude", String(fix.latitude));
      formData.append("longitude", String(fix.longitude));
      formData.append("accuracy_meters", String(fix.accuracy));
      if (capturedBlob) {
        formData.append("photo", capturedBlob, `${modalMode}_${Date.now()}.jpg`);
      }

      const endpoint =
        modalMode === "check-in"
          ? "/staff/self-attendance/check-in"
          : "/staff/self-attendance/check-out";

      await api.post(endpoint, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success(modalMode === "check-in" ? "Checked in successfully!" : "Checked out successfully!");
      setModalMode(null);
      queryClient.invalidateQueries({ queryKey: ["staff-self-attendance-status"] });
      queryClient.invalidateQueries({ queryKey: ["staff-self-attendance-history"] });
      queryClient.invalidateQueries({ queryKey: ["teacher-dashboard"] });
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || "Failed to record attendance.";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-14 w-full rounded-xl" />
      </div>
    );
  }

  if (isError || !data) {
    return null;
  }

  const canCheckIn =
    config?.enabled &&
    config?.geofence_configured &&
    !data.staff.has_left &&
    !todayRecord?.check_in_at &&
    todayRecord?.status !== "on_leave";

  const canCheckOut =
    config?.enabled &&
    config?.geofence_configured &&
    config?.allow_self_checkout &&
    !data.staff.has_left &&
    Boolean(todayRecord?.check_in_at) &&
    !todayRecord?.check_out_at;

  return (
    <>
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-border bg-muted/30">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
              <MapPin size={15} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-foreground">Self Check-In &amp; Check-Out</h3>
                {todayRecord?.status && (
                  <Badge
                    variant="outline"
                    className={cn(
                      "capitalize text-[10px] font-bold px-2 py-0",
                      todayRecord.status === "present" && "bg-emerald-500/10 text-emerald-700 border-emerald-500/20",
                      todayRecord.status === "half_day" && "bg-amber-500/10 text-amber-700 border-amber-500/20",
                      todayRecord.status === "on_leave" && "bg-blue-500/10 text-blue-700 border-blue-500/20",
                      todayRecord.status === "absent" && "bg-rose-500/10 text-rose-700 border-rose-500/20"
                    )}
                  >
                    {todayRecord.status.replace("_", " ")}
                  </Badge>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {data.staff.employee_id} • {data.staff.designation}
                {data.meta.is_holiday ? ` • Holiday: ${data.meta.holiday_name}` : ""}
              </p>
            </div>
          </div>

          {compact && (
            <Button variant="ghost" size="sm" asChild className="h-8 text-xs font-semibold text-primary">
              <Link href="/staff/my-attendance">
                Attendance Log
                <ArrowRight className="ml-1 h-3.5 w-3.5" />
              </Link>
            </Button>
          )}
        </div>

        <div className="p-5 space-y-4">
          {!config?.enabled || !config?.geofence_configured ? (
            <div className="flex items-center gap-3 rounded-xl border border-border/60 bg-muted/20 px-4 py-3 text-xs text-muted-foreground">
              <ShieldAlert className="h-4 w-4 shrink-0 text-primary" />
              <span>
                {!config?.enabled
                  ? "Self GPS check-in is currently disabled for this institution. Ask your administrator to enable it under Settings -> Institution Profile."
                  : "Campus GPS coordinates are not configured yet. Ask your administrator to set the campus boundary."}
              </span>
            </div>
          ) : (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-border/60 bg-muted/20 p-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {locating ? (
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                      Detecting high-accuracy GPS position...
                    </span>
                  ) : gpsError ? (
                    <span className="text-destructive font-medium">{gpsError}</span>
                  ) : distanceMeters !== null ? (
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 font-semibold",
                        insideBoundary ? "text-emerald-700 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                      )}
                    >
                      <Navigation className="h-3.5 w-3.5" />
                      {insideBoundary
                        ? `Inside Campus Boundary (${distanceMeters}m / ${config.geofence_radius_meters}m allowed)`
                        : `Outside Campus Boundary (${distanceMeters}m away • ${config.geofence_radius_meters}m allowed)`}
                    </span>
                  ) : (
                    <span className="text-muted-foreground">Tap Refresh GPS to verify location</span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <LogIn className="h-3.5 w-3.5 text-primary" />
                    In: <strong className="text-foreground">{todayRecord?.check_in_time || "Not marked"}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <LogOut className="h-3.5 w-3.5 text-muted-foreground" />
                    Out: <strong className="text-foreground">{todayRecord?.check_out_time || "Pending"}</strong>
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => requestGpsFix()}
                  disabled={locating}
                  className="rounded-xl"
                >
                  {locating ? (
                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <RefreshCcw className="mr-1.5 h-3.5 w-3.5" />
                  )}
                  Refresh GPS
                </Button>

                {canCheckIn && (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => handleOpenAction("check-in")}
                    disabled={locating}
                    className="rounded-xl"
                  >
                    <Camera className="mr-1.5 h-3.5 w-3.5" />
                    Check In
                  </Button>
                )}

                {canCheckOut && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => handleOpenAction("check-out")}
                    disabled={locating}
                    className="rounded-xl"
                  >
                    <Camera className="mr-1.5 h-3.5 w-3.5" />
                    Check Out
                  </Button>
                )}

                {todayRecord?.check_in_at && todayRecord?.check_out_at && (
                  <Badge className="bg-primary/10 text-primary border border-primary/20 hover:bg-primary/15">
                    <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                    Completed Today
                  </Badge>
                )}
              </div>
            </div>
          )}

          {/* Monthly counts aligned with app's micro-stat grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-border/60 bg-background px-3.5 py-2.5 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Present</span>
              <span className="text-lg font-black text-emerald-600">{data.month_summary.present}</span>
            </div>
            <div className="rounded-xl border border-border/60 bg-background px-3.5 py-2.5 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Half Day</span>
              <span className="text-lg font-black text-amber-600">{data.month_summary.half_day}</span>
            </div>
            <div className="rounded-xl border border-border/60 bg-background px-3.5 py-2.5 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Absent</span>
              <span className="text-lg font-black text-rose-600">{data.month_summary.absent}</span>
            </div>
            <div className="rounded-xl border border-border/60 bg-background px-3.5 py-2.5 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">On Leave</span>
              <span className="text-lg font-black text-primary">{data.month_summary.on_leave}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Live Camera Capture Dialog */}
      <Dialog open={Boolean(modalMode)} onOpenChange={(open) => !open && setModalMode(null)}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Camera className="h-5 w-5 text-primary" />
              {modalMode === "check-in" ? "Live Selfie Check-In" : "Live Selfie Check-Out"}
            </DialogTitle>
            <DialogDescription>
              {distanceMeters !== null
                ? `Verified within campus boundary (${distanceMeters}m away). Capture a live photo to confirm.`
                : "Capture a live photo using your camera to confirm attendance."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <div className="relative overflow-hidden rounded-xl border border-border bg-black aspect-[4/3] flex items-center justify-center">
              {capturedPreviewUrl ? (
                <img
                  src={capturedPreviewUrl}
                  alt="Captured selfie preview"
                  className="h-full w-full object-cover"
                />
              ) : cameraError ? (
                <div className="p-4 text-center text-xs text-rose-300 space-y-2">
                  <p>{cameraError}</p>
                  <Button type="button" size="sm" variant="secondary" onClick={startCamera}>
                    Retry Camera
                  </Button>
                </div>
              ) : (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="h-full w-full object-cover"
                />
              )}
              <canvas ref={canvasRef} className="hidden" />
            </div>

            {gpsFix && (
              <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
                <span className="inline-flex items-center gap-1">
                  <Navigation className="h-3.5 w-3.5 text-primary" />
                  GPS Accuracy: ~{gpsFix.accuracy}m
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2 sm:justify-between">
            <Button type="button" variant="outline" onClick={() => setModalMode(null)} disabled={submitting}>
              Cancel
            </Button>

            <div className="flex items-center gap-2">
              {capturedPreviewUrl ? (
                <>
                  <Button type="button" variant="outline" onClick={handleRetake} disabled={submitting}>
                    <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                    Retake
                  </Button>
                  <Button type="button" onClick={handleSubmit} disabled={submitting}>
                    {submitting ? (
                      <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="mr-1.5 h-4 w-4" />
                    )}
                    {modalMode === "check-in" ? "Confirm Check-In" : "Confirm Check-Out"}
                  </Button>
                </>
              ) : (
                <>
                  <Button type="button" onClick={handleCapturePhoto} disabled={!cameraReady || Boolean(cameraError)}>
                    <Camera className="mr-1.5 h-4 w-4" />
                    Capture Photo
                  </Button>
                  {config && !config.require_live_photo && (
                    <Button type="button" variant="secondary" onClick={handleSubmit} disabled={submitting}>
                      {submitting && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
                      Submit Without Photo
                    </Button>
                  )}
                </>
              )}
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
