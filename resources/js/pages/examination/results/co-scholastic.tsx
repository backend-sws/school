import { Head, Link, router, useForm } from "@inertiajs/react";
import { FormEventHandler, useMemo, useState } from "react";
import { EXAM_LIST_BREADCRUMBS } from "@/constants/examination/breadcrumbs";
import { MainPageHeader } from "@/components/shared/page/MainPageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Award, ClipboardCheck, Save, Search, Sparkles } from "lucide-react";
import { toast } from "sonner";

interface ClassItem {
  id: number;
  name: string;
}

interface CoScholasticRow {
  student_profile_id: number;
  lms_class_id: number;
  name: string;
  admission_no: string;
  roll_no: string | number;
  teacher_remarks: string;
  drawing_grade: string;
  behaviour_grade: string;
  cleanliness_grade: string;
  total_working_days: number | string;
  total_attendance: number | string;
  auto_working_days?: number | null;
  auto_attendance?: number | null;
}

interface CoScholasticPageProps {
  exam: {
    id: number;
    name: string;
  };
  classes: ClassItem[];
  selectedClassId?: number | null;
  rows: CoScholasticRow[];
}

export default function CoScholasticEntry({
  exam,
  classes,
  selectedClassId,
  rows,
}: CoScholasticPageProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const { data, setData, post, processing } = useForm({
    entries: rows.map((r) => ({
      student_profile_id: r.student_profile_id,
      lms_class_id: r.lms_class_id,
      teacher_remarks: r.teacher_remarks ?? "",
      drawing_grade: r.drawing_grade ?? "",
      behaviour_grade: r.behaviour_grade ?? "",
      cleanliness_grade: r.cleanliness_grade ?? "",
      total_working_days: r.total_working_days ?? "",
      total_attendance: r.total_attendance ?? "",
    })),
  });

  const filteredIndices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rows
      .map((r, idx) => ({ r, idx }))
      .filter(({ r }) => {
        if (!q) return true;
        return (
          r.name.toLowerCase().includes(q) ||
          (r.admission_no || "").toLowerCase().includes(q) ||
          String(r.roll_no || "").toLowerCase().includes(q)
        );
      });
  }, [rows, searchQuery]);

  const updateEntry = (index: number, field: string, value: string) => {
    const next = [...data.entries];
    next[index] = { ...next[index], [field]: value };
    setData("entries", next);
  };

  const handleClassChange = (classId: string) => {
    router.get(`/examination/exams/${exam.id}/co-scholastic`, {
      lms_class_id: classId,
    });
  };

  const handleAutoFillAttendance = () => {
    let filled = 0;
    const next = data.entries.map((entry, idx) => {
      const source = rows[idx];
      if (!source || source.auto_working_days === null || source.auto_working_days === undefined) {
        return entry;
      }
      filled++;
      return {
        ...entry,
        total_working_days:
          entry.total_working_days === "" ? source.auto_working_days : entry.total_working_days,
        total_attendance:
          entry.total_attendance === "" && source.auto_attendance !== null && source.auto_attendance !== undefined
            ? source.auto_attendance
            : entry.total_attendance,
      };
    });
    setData("entries", next);
    if (filled > 0) {
      toast.success("Empty attendance fields auto-filled from attendance records.");
    } else {
      toast.info("No attendance records found for this class.");
    }
  };

  const handleSubmit: FormEventHandler = (e) => {
    e.preventDefault();
    post(`/examination/exams/${exam.id}/co-scholastic`, {
      preserveScroll: true,
      onSuccess: () => toast.success("Co-scholastic grades, remarks & attendance saved."),
      onError: () => toast.error("Failed to save entries. Please check values."),
    });
  };

  return (
    <>
      <Head title={`Co-Scholastic & Remarks: ${exam.name}`} />
      <div className="space-y-6">
        <MainPageHeader
          breadcrumbs={[
            ...EXAM_LIST_BREADCRUMBS,
            { title: exam.name, href: `/examination/exams/${exam.id}` },
            { title: "Results", href: `/examination/exams/${exam.id}/results` },
            { title: "Co-Scholastic & Remarks", href: "#" },
          ]}
          icon={ClipboardCheck}
          title="CO-SCHOLASTIC, REMARKS & ATTENDANCE"
          subtitle={`Enter Drawing, Behaviour, Cleanliness grades, Class Teacher Remarks, and Attendance for ${exam.name}.`}
        />

        <form onSubmit={handleSubmit} className="space-y-4">
          <Card>
            <CardHeader className="py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-3">
                <select
                  className="h-9 px-3 border rounded-md text-sm bg-background"
                  value={selectedClassId || ""}
                  onChange={(e) => handleClassChange(e.target.value)}
                >
                  {classes.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.name}
                    </option>
                  ))}
                </select>

                <div className="relative w-60">
                  <Search className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search student..."
                    className="pl-9 h-9"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button type="button" variant="outline" onClick={handleAutoFillAttendance}>
                  <Sparkles className="size-4 mr-2" />
                  Auto-Fill Attendance
                </Button>
                <Button type="button" variant="outline" asChild>
                  <Link href={`/examination/exams/${exam.id}/results`}>
                    <Award className="size-4 mr-2" />
                    Back to Results
                  </Link>
                </Button>
                <Button type="submit" disabled={processing || rows.length === 0}>
                  <Save className="size-4 mr-2" />
                  Save All
                </Button>
              </div>
            </CardHeader>

            <CardContent className="p-4">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-16">Roll</TableHead>
                      <TableHead>Student</TableHead>
                      <TableHead className="w-28">Drawing</TableHead>
                      <TableHead className="w-28">Behaviour</TableHead>
                      <TableHead className="w-36">Cleanliness</TableHead>
                      <TableHead className="w-28 text-center">Working Days</TableHead>
                      <TableHead className="w-28 text-center">Attendance</TableHead>
                      <TableHead className="min-w-[200px]">Class Teacher Remarks</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredIndices.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                          No students found for this class.
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredIndices.map(({ r, idx }) => (
                        <TableRow key={r.student_profile_id}>
                          <TableCell className="text-xs font-medium">{r.roll_no}</TableCell>
                          <TableCell>
                            <div className="text-xs font-semibold">{r.name}</div>
                            <div className="text-[11px] text-muted-foreground">{r.admission_no}</div>
                          </TableCell>
                          <TableCell>
                            <Input
                              value={data.entries[idx]?.drawing_grade ?? ""}
                              onChange={(e) => updateEntry(idx, "drawing_grade", e.target.value)}
                              placeholder="e.g. A1"
                              className="h-8 text-xs"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              value={data.entries[idx]?.behaviour_grade ?? ""}
                              onChange={(e) => updateEntry(idx, "behaviour_grade", e.target.value)}
                              placeholder="e.g. GOOD"
                              className="h-8 text-xs"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              value={data.entries[idx]?.cleanliness_grade ?? ""}
                              onChange={(e) => updateEntry(idx, "cleanliness_grade", e.target.value)}
                              placeholder="e.g. Very Neat"
                              className="h-8 text-xs"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min="0"
                              max="366"
                              value={data.entries[idx]?.total_working_days ?? ""}
                              onChange={(e) => updateEntry(idx, "total_working_days", e.target.value)}
                              placeholder={r.auto_working_days ? String(r.auto_working_days) : "Days"}
                              className="h-8 text-xs text-center"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min="0"
                              max="366"
                              value={data.entries[idx]?.total_attendance ?? ""}
                              onChange={(e) => updateEntry(idx, "total_attendance", e.target.value)}
                              placeholder={r.auto_attendance !== null && r.auto_attendance !== undefined ? String(r.auto_attendance) : "Present"}
                              className="h-8 text-xs text-center"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              value={data.entries[idx]?.teacher_remarks ?? ""}
                              onChange={(e) => updateEntry(idx, "teacher_remarks", e.target.value)}
                              placeholder="Class teacher remark..."
                              className="h-8 text-xs"
                            />
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </form>
      </div>
    </>
  );
}
