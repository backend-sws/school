import React, { useState } from "react";
import { Head } from "@inertiajs/react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { Camera, CalendarDays, MapPin, UserCheck } from "lucide-react";
import api from "@/lib/api/api";
import { MainPageHeader } from "@/components/shared/page/MainPageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  StaffSelfAttendanceWidget,
  type SelfAttendanceRecord,
} from "@/components/hr/StaffSelfAttendanceWidget";
import { cn } from "@/lib/utils";

const breadcrumbs = [
  { title: "Dashboard", href: "/dashboard" },
  { title: "My Attendance", href: "/staff/my-attendance" },
];

export default function StaffMyAttendancePage() {
  const [month, setMonth] = useState(format(new Date(), "yyyy-MM"));
  const [previewRecord, setPreviewRecord] = useState<SelfAttendanceRecord | null>(null);

  const { data: history = [], isLoading } = useQuery<SelfAttendanceRecord[]>({
    queryKey: ["staff-self-attendance-history", month],
    queryFn: async () => {
      const res = await api.get(`/staff/self-attendance/history?month=${encodeURIComponent(month)}`);
      return res.data?.data ?? [];
    },
  });

  return (
    <>
      <Head title="My Self Attendance" />
      <div className="space-y-6 pb-8">
        <MainPageHeader
          breadcrumbs={breadcrumbs}
          icon={UserCheck}
          title="My Self Attendance"
          subtitle="Mark daily GPS geofenced check-in/check-out with live selfie and review your monthly log."
        />

        <StaffSelfAttendanceWidget />

        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 space-y-0 pb-3">
            <div>
              <CardTitle className="text-base font-semibold">Monthly Attendance Log</CardTitle>
              <CardDescription>Daily check-in/check-out timestamps and verification snapshots</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-muted-foreground" />
              <Input
                type="month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="w-[170px] h-9"
              />
            </div>
          </CardHeader>

          <CardContent>
            {isLoading ? (
              <div className="space-y-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-14 rounded-lg bg-muted/50 animate-pulse" />
                ))}
              </div>
            ) : history.length === 0 ? (
              <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                No attendance records found for {month}.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-xs uppercase text-muted-foreground">
                      <th className="py-2.5 pr-4">Date</th>
                      <th className="py-2.5 pr-4">Status</th>
                      <th className="py-2.5 pr-4">Check In</th>
                      <th className="py-2.5 pr-4">Check Out</th>
                      <th className="py-2.5 pr-4">Source</th>
                      <th className="py-2.5 text-right">Photo</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {history.map((rec) => (
                      <tr key={rec.id} className="hover:bg-muted/20">
                        <td className="py-3 pr-4 font-medium">{rec.date}</td>
                        <td className="py-3 pr-4">
                          <Badge
                            variant="outline"
                            className={cn(
                              "capitalize text-[11px]",
                              rec.status === "present" && "bg-emerald-500/10 text-emerald-700 border-emerald-500/20",
                              rec.status === "half_day" && "bg-amber-500/10 text-amber-700 border-amber-500/20",
                              rec.status === "on_leave" && "bg-blue-500/10 text-blue-700 border-blue-500/20",
                              rec.status === "absent" && "bg-rose-500/10 text-rose-700 border-rose-500/20"
                            )}
                          >
                            {rec.status.replace("_", " ")}
                          </Badge>
                        </td>
                        <td className="py-3 pr-4 text-xs">
                          {rec.check_in_time ? (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3 w-3 text-emerald-600" />
                              {rec.check_in_time}
                              {rec.check_in_distance_meters !== null && rec.check_in_distance_meters !== undefined
                                ? ` (${rec.check_in_distance_meters}m)`
                                : ""}
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="py-3 pr-4 text-xs">
                          {rec.check_out_time ? (
                            <span>
                              {rec.check_out_time}
                              {rec.check_out_distance_meters !== null && rec.check_out_distance_meters !== undefined
                                ? ` (${rec.check_out_distance_meters}m)`
                                : ""}
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="py-3 pr-4 text-xs capitalize text-muted-foreground">
                          {rec.source.replace("_", " ")}
                        </td>
                        <td className="py-3 text-right">
                          {rec.check_in_photo_url || rec.check_out_photo_url ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setPreviewRecord(rec)}
                            >
                              <Camera className="mr-1 h-3.5 w-3.5" />
                              View
                            </Button>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={Boolean(previewRecord)} onOpenChange={(open) => !open && setPreviewRecord(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Verification Photos — {previewRecord?.date}</DialogTitle>
            <DialogDescription>Selfie snapshots captured during campus GPS check-in and check-out.</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border p-3 space-y-2">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-emerald-700">Check-In</span>
                <span>{previewRecord?.check_in_time || "—"}</span>
              </div>
              {previewRecord?.check_in_photo_url ? (
                <img
                  src={previewRecord.check_in_photo_url}
                  alt="Check-in selfie"
                  className="w-full aspect-square object-cover rounded-lg border"
                />
              ) : (
                <div className="w-full aspect-square rounded-lg bg-muted/40 flex items-center justify-center text-xs text-muted-foreground">
                  No photo
                </div>
              )}
            </div>
            <div className="rounded-xl border p-3 space-y-2">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-blue-700">Check-Out</span>
                <span>{previewRecord?.check_out_time || "—"}</span>
              </div>
              {previewRecord?.check_out_photo_url ? (
                <img
                  src={previewRecord.check_out_photo_url}
                  alt="Check-out selfie"
                  className="w-full aspect-square object-cover rounded-lg border"
                />
              ) : (
                <div className="w-full aspect-square rounded-lg bg-muted/40 flex items-center justify-center text-xs text-muted-foreground">
                  No photo
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setPreviewRecord(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
