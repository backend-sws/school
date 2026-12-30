import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import lmsApi from "@/lib/api/lmsApi";
import { LmsClassesQueryKeys } from "@/lib/querykey/lmsClasses";
import { toast } from "sonner";
import {
  CheckCircle2,
  Clock,
  Loader2,
  Users,
  Trophy,
  ChevronDown,
  ChevronUp,
  Save,
  UserX,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface LmsTestAttemptsDialogProps {
  open: boolean;
  onClose: () => void;
  classId: number;
  test: { id: number; title: string } | null;
}

type ReviewItem = {
  question_id: number;
  question_text: string;
  type: string;
  options?: Array<{ key: string; text: string }> | null;
  max_points: number;
  student_answer?: any;
  correct_answer?: string | null;
  awarded_points?: number | null;
};

type AttemptRow = {
  id: number;
  user_id: number;
  student: {
    id: number;
    name: string;
    email?: string | null;
    roll_no?: string | null;
    reg_no?: string | null;
  };
  status: "in_progress" | "submitted" | "graded";
  score?: number | null;
  total_points: number;
  feedback?: string | null;
  started_at?: string | null;
  submitted_at?: string | null;
  graded_at?: string | null;
  graded_by_name?: string | null;
  question_scores?: Record<string, number>;
  review: ReviewItem[];
};

function stripHtml(raw?: string | null): string {
  if (!raw) return "";
  return raw.replace(/<\s*br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").trim();
}

const STATUS_BADGE: Record<string, string> = {
  graded: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20",
  submitted: "bg-amber-500/10 text-amber-700 border-amber-500/20",
  in_progress: "bg-blue-500/10 text-blue-700 border-blue-500/20",
};

export function LmsTestAttemptsDialog({ open, onClose, classId, test }: LmsTestAttemptsDialogProps) {
  const queryClient = useQueryClient();
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [showNotAttempted, setShowNotAttempted] = useState(false);
  const [scoresDraft, setScoresDraft] = useState<Record<number, Record<string, string>>>({});
  const [feedbackDraft, setFeedbackDraft] = useState<Record<number, string>>({});

  const { data: res, isLoading } = useQuery({
    queryKey: ["lms-test-all-attempts", classId, test?.id],
    queryFn: () => lmsApi.tests.allAttempts(classId, test!.id),
    enabled: open && Boolean(test?.id),
  });

  const payload = (res as any)?.data;
  const stats = payload?.stats;
  const attempts: AttemptRow[] = payload?.attempts ?? [];
  const notAttempted: Array<{ id: number; name: string; email?: string }> = payload?.not_attempted_students ?? [];

  useEffect(() => {
    if (!open) {
      setExpandedId(null);
      setShowNotAttempted(false);
    }
  }, [open, test?.id]);

  const handleExpand = (attempt: AttemptRow) => {
    if (expandedId === attempt.id) {
      setExpandedId(null);
      return;
    }

    const qScores: Record<string, string> = {};
    attempt.review.forEach((item) => {
      const qKey = String(item.question_id);
      const val = attempt.question_scores?.[qKey] ?? item.awarded_points ?? 0;
      qScores[qKey] = String(val);
    });

    setScoresDraft((prev) => ({ ...prev, [attempt.id]: qScores }));
    setFeedbackDraft((prev) => ({ ...prev, [attempt.id]: attempt.feedback || "" }));
    setExpandedId(attempt.id);
  };

  const gradeMutation = useMutation({
    mutationFn: ({ attemptId }: { attemptId: number }) => {
      const qScoresRaw = scoresDraft[attemptId] ?? {};
      const question_scores: Record<string, number> = {};
      Object.entries(qScoresRaw).forEach(([k, v]) => {
        const parsed = parseFloat(v);
        question_scores[k] = Number.isNaN(parsed) ? 0 : Math.max(0, parsed);
      });

      return lmsApi.tests.gradeAttempt(classId, test!.id, attemptId, {
        question_scores,
        feedback: feedbackDraft[attemptId] ?? "",
      });
    },
    onSuccess: () => {
      toast.success("Assessment graded successfully!");
      queryClient.invalidateQueries({ queryKey: ["lms-test-all-attempts", classId, test?.id] });
      queryClient.invalidateQueries({ queryKey: LmsClassesQueryKeys.tests(classId) });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Failed to save grade.");
    },
  });

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-3xl max-h-[88vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Trophy className="size-5 text-primary" />
            Assessment Results &amp; Grading — {test?.title}
          </DialogTitle>
          <DialogDescription>
            Review student test attempts, inspect descriptive answers, and assign or adjust scores.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-14 gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-5 animate-spin text-primary" />
            Loading student submissions...
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto space-y-4 pr-1">
            {/* Summary Stats */}
            {stats && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-xl border border-border bg-muted/20 p-3">
                  <div className="text-[11px] font-bold uppercase text-muted-foreground">Submitted</div>
                  <div className="text-lg font-black text-foreground">
                    {stats.attempted_students} / {stats.total_enrolled}
                  </div>
                </div>
                <div className="rounded-xl border border-border bg-muted/20 p-3">
                  <div className="text-[11px] font-bold uppercase text-muted-foreground">Pending Review</div>
                  <div className="text-lg font-black text-amber-600">{stats.pending_grading_count}</div>
                </div>
                <div className="rounded-xl border border-border bg-muted/20 p-3">
                  <div className="text-[11px] font-bold uppercase text-muted-foreground">Graded</div>
                  <div className="text-lg font-black text-emerald-600">{stats.graded_count}</div>
                </div>
                <div className="rounded-xl border border-border bg-muted/20 p-3">
                  <div className="text-[11px] font-bold uppercase text-muted-foreground">Avg. Score</div>
                  <div className="text-lg font-black text-primary">
                    {stats.average_score} / {payload?.test?.total_points ?? 0}
                  </div>
                </div>
              </div>
            )}

            {/* Toggle Not Attempted list */}
            {notAttempted.length > 0 && (
              <div className="rounded-xl border border-border/70 bg-muted/10 px-4 py-2.5">
                <button
                  type="button"
                  onClick={() => setShowNotAttempted((p) => !p)}
                  className="flex w-full items-center justify-between text-xs font-semibold text-muted-foreground hover:text-foreground"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <UserX className="size-3.5 text-amber-600" />
                    {notAttempted.length} enrolled student(s) have not attempted yet
                  </span>
                  {showNotAttempted ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
                </button>
                {showNotAttempted && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-border/50 pt-2.5">
                    {notAttempted.map((stu) => (
                      <Badge key={stu.id} variant="outline" className="text-[11px] font-normal">
                        {stu.name}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Attempts List */}
            {attempts.length === 0 ? (
              <div className="rounded-2xl border border-dashed py-12 text-center text-sm text-muted-foreground flex flex-col items-center gap-2">
                <Users className="size-8 opacity-30" />
                <span>No student attempts recorded for this assessment yet.</span>
              </div>
            ) : (
              <div className="space-y-3">
                {attempts.map((attempt) => {
                  const isExpanded = expandedId === attempt.id;
                  const initials = attempt.student.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase();

                  const draftMap = scoresDraft[attempt.id] ?? {};
                  const liveTotal = Object.values(draftMap).reduce((sum, val) => {
                    const n = parseFloat(val);
                    return sum + (Number.isNaN(n) ? 0 : n);
                  }, 0);

                  return (
                    <div key={attempt.id} className="rounded-2xl border border-border bg-card overflow-hidden">
                      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <Avatar className="size-9 rounded-xl bg-primary/10 text-primary">
                            <AvatarFallback className="rounded-xl bg-primary/10 text-primary font-bold text-xs">
                              {initials || "ST"}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-semibold text-sm text-foreground">{attempt.student.name}</span>
                              {attempt.student.roll_no && (
                                <Badge variant="outline" className="text-[10px]">
                                  Roll #{attempt.student.roll_no}
                                </Badge>
                              )}
                              <Badge
                                variant="outline"
                                className={cn("text-[10px] capitalize", STATUS_BADGE[attempt.status] || "")}
                              >
                                {attempt.status === "submitted"
                                  ? "Needs Review"
                                  : attempt.status.replace("_", " ")}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {attempt.submitted_at
                                ? `Submitted ${new Date(attempt.submitted_at).toLocaleString()}`
                                : `Started ${attempt.started_at ? new Date(attempt.started_at).toLocaleString() : "—"}`}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <div className="text-right">
                            <div className="text-sm font-black text-foreground">
                              {attempt.score !== null && attempt.score !== undefined
                                ? `${attempt.score} / ${attempt.total_points}`
                                : `— / ${attempt.total_points}`}
                            </div>
                            <div className="text-[10px] text-muted-foreground uppercase font-bold">Score</div>
                          </div>

                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => handleExpand(attempt)}
                            className="h-8 rounded-xl text-xs"
                          >
                            {isExpanded ? "Hide" : "Review & Grade"}
                            {isExpanded ? <ChevronUp className="ml-1.5 size-3.5" /> : <ChevronDown className="ml-1.5 size-3.5" />}
                          </Button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="border-t border-border bg-muted/20 p-4 space-y-4">
                          <div className="space-y-3">
                            {attempt.review.map((q, idx) => {
                              const qKey = String(q.question_id);
                              const isObjective = q.type === "mcq" || q.type === "true_false";
                              const isCorrect =
                                isObjective &&
                                q.student_answer != null &&
                                q.correct_answer != null &&
                                String(q.student_answer).trim().toLowerCase() ===
                                  String(q.correct_answer).trim().toLowerCase();

                              return (
                                <div key={q.question_id} className="rounded-xl border border-border/70 bg-background p-3.5 space-y-2">
                                  <div className="flex items-start justify-between gap-3">
                                    <div className="text-xs font-semibold text-foreground">
                                      <span className="text-primary mr-1.5">Q{idx + 1}.</span>
                                      {stripHtml(q.question_text)}
                                      <span className="ml-2 text-[10px] uppercase text-muted-foreground">
                                        ({q.type.replace("_", " ")})
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-1.5 shrink-0">
                                      <Input
                                        type="number"
                                        min={0}
                                        max={q.max_points}
                                        step="0.5"
                                        value={draftMap[qKey] ?? "0"}
                                        onChange={(e) =>
                                          setScoresDraft((prev) => ({
                                            ...prev,
                                            [attempt.id]: {
                                              ...(prev[attempt.id] ?? {}),
                                              [qKey]: e.target.value,
                                            },
                                          }))
                                        }
                                        className="w-16 h-7 text-xs text-center font-bold"
                                      />
                                      <span className="text-xs text-muted-foreground">/ {q.max_points}</span>
                                    </div>
                                  </div>

                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
                                    <div className="rounded-lg bg-muted/40 p-2.5">
                                      <span className="text-[10px] font-bold uppercase text-muted-foreground block mb-0.5">
                                        Student Answer
                                      </span>
                                      <span className="font-medium text-foreground whitespace-pre-wrap break-words">
                                        {q.student_answer != null && String(q.student_answer).trim() !== ""
                                          ? String(q.student_answer)
                                          : "— Not answered —"}
                                      </span>
                                    </div>
                                    <div className="rounded-lg bg-muted/40 p-2.5">
                                      <span className="text-[10px] font-bold uppercase text-muted-foreground block mb-0.5">
                                        {isObjective ? "Expected Answer" : "Reference Note"}
                                      </span>
                                      <div className="flex items-center gap-1.5">
                                        {isObjective &&
                                          (isCorrect ? (
                                            <CheckCircle2 className="size-3.5 text-emerald-600 shrink-0" />
                                          ) : (
                                            <Clock className="size-3.5 text-rose-500 shrink-0" />
                                          ))}
                                        <span className="font-medium text-foreground">
                                          {q.correct_answer || (isObjective ? "—" : "Manual grading")}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          <div className="flex flex-col sm:flex-row items-stretch sm:items-end justify-between gap-3 pt-2 border-t border-border/60">
                            <div className="flex-1 space-y-1">
                              <label className="text-xs font-semibold text-foreground">Teacher Remarks / Feedback</label>
                              <Input
                                value={feedbackDraft[attempt.id] ?? ""}
                                onChange={(e) =>
                                  setFeedbackDraft((prev) => ({ ...prev, [attempt.id]: e.target.value }))
                                }
                                placeholder="Optional feedback shown to student & parent..."
                                className="h-9 text-xs bg-background"
                              />
                            </div>
                            <div className="flex items-center gap-3 shrink-0">
                              <div className="text-xs font-bold text-foreground">
                                Computed Total: <span className="text-primary">{liveTotal} / {attempt.total_points}</span>
                              </div>
                              <Button
                                type="button"
                                size="sm"
                                onClick={() => gradeMutation.mutate({ attemptId: attempt.id })}
                                disabled={gradeMutation.isPending}
                                className="h-9 rounded-xl"
                              >
                                {gradeMutation.isPending ? (
                                  <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                                ) : (
                                  <Save className="mr-1.5 size-3.5" />
                                )}
                                Save Grade
                              </Button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
