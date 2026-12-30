import React, { useState } from "react";
import { Head } from "@inertiajs/react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { Camera, CalendarDays, MapPin, UserCheck } from "lucide-react";
import api from "@/lib/api/api";
import { PageContainer } from "@/components/shared/page/PageContainer";
import { MainPageHeader } from "@/components/shared/page/MainPageHeader";
import DataTable, { TableEmptyState, TableSkeletonLoader } from "@/components/dataTable";
import Each from "@/components/Each";
import { TableCell, TableRow } from "@/components/ui/table";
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
    <PageContainer maxWidth="full">
      <Head title="My Self Attendance" />

      <div className="space-y-6 pb-8">
        <MainPageHeader
          breadcrumbs={breadcrumbs}
          icon={UserCheck}
          title="My Self Attendance"
          subtitle="Mark daily GPS geofenced check-in/check-out with live selfie and review your monthly log."
        />

        <StaffSelfAttendanceWidget />

        <div className="rounded-2xl border border-border bg-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-border bg-muted/30">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                <CalendarDays size={15} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground">Monthly Attendance Register</h3>
                <p className="text-xs text-muted-foreground">Check-in/out timestamps, campus distance, and selfies</p>
              </div>
            </div>
            <Input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="w-[170px] h-9 rounded-xl bg-background"
            />
          </div>

          <DataTable
            columns={[
              { label: "DATE", key: "date" },
              { label: "STATUS", key: "status" },
              { label: "CHECK IN", key: "check_in" },
              { label: "CHECK OUT", key: "check_out" },
              { label: "SOURCE", key: "source" },
              { label: "SELFIE", key: "photo", align: "right" },
            ]}
          >
            {isLoading ? (
              <TableSkeletonLoader columns={6} rows={5} />
            ) : history.length === 0 ? (
              <TableEmptyState
                colSpan={6}
                icon={CalendarDays}
                message={`No attendance records found for ${month}`}
              />
            ) : (
              <Each
                of={history}
                keyExtractor={(rec: SelfAttendanceRecord) => String(rec.id)}
                render={(rec: SelfAttendanceRecord) => (
                  <TableRow key={rec.id} className="hover:bg-muted/30 transition-colors">
                    <TableCell className="font-semibold text-foreground">{rec.date}</TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={cn(
                          "capitalize text-[11px] font-semibold",
                          rec.status === "present" && "bg-emerald-500/10 text-emerald-700 border-emerald-500/20",
                          rec.status === "half_day" && "bg-amber-500/10 text-amber-700 border-amber-500/20",
                          rec.status === "on_leave" && "bg-blue-500/10 text-blue-700 border-blue-500/20",
                          rec.status === "absent" && "bg-rose-500/10 text-rose-700 border-rose-500/20"
                        )}
                      >
                        {rec.status.replace("_", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs">
                      {rec.check_in_time ? (
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          <MapPin className="h-3.5 w-3.5 text-primary" />
                          {rec.check_in_time}
                          {rec.check_in_distance_meters !== null && rec.check_in_distance_meters !== undefined
                            ? ` (${rec.check_in_distance_meters}m)`
                            : ""}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-xs">
                      {rec.check_out_time ? (
                        <span className="font-medium">
                          {rec.check_out_time}
                          {rec.check_out_distance_meters !== null && rec.check_out_distance_meters !== undefined
                            ? ` (${rec.check_out_distance_meters}m)`
                            : ""}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-xs capitalize text-muted-foreground">
                      {rec.source.replace("_", " ")}
                    </TableCell>
                    <TableCell className="text-right">
                      {rec.check_in_photo_url || rec.check_out_photo_url ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setPreviewRecord(rec)}
                          className="h-8 rounded-lg text-xs"
                        >
                          <Camera className="mr-1.5 h-3.5 w-3.5" />
                          View
                        </Button>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                )}
              />
            )}
          </DataTable>
        </div>
      </div>

      <Dialog open={Boolean(previewRecord)} onOpenChange={(open) => !open && setPreviewRecord(null)}>
        <DialogContent className="sm:max-w-lg rounded-2xl">
          <DialogHeader>
            <DialogTitle>Verification Photos — {previewRecord?.date}</DialogTitle>
            <DialogDescription>Selfie snapshots captured during campus GPS check-in and check-out.</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-border p-3 space-y-2">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-primary">Check-In</span>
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
            <div className="rounded-xl border border-border p-3 space-y-2">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-foreground">Check-Out</span>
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
    </PageContainer>
  );
}
