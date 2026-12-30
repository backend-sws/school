import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import lmsApi from "@/lib/api/lmsApi";
import { CheckCircle2, Clock, Loader2, Award } from "lucide-react";
import { cn } from "@/lib/utils";

interface LmsStudentTestResultDialogProps {
  open: boolean;
  onClose: () => void;
  classId: number;
  test: { id: number; title: string } | null;
}

function stripHtml(raw?: string | null): string {
  if (!raw) return "";
  return raw.replace(/<\s*br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").trim();
}

export function LmsStudentTestResultDialog({ open, onClose, classId, test }: LmsStudentTestResultDialogProps) {
  const { data: res, isLoading } = useQuery({
    queryKey: ["lms-test-my-attempts", classId, test?.id],
    queryFn: () => lmsApi.tests.myAttempts(classId, test!.id),
    enabled: open && Boolean(test?.id),
  });

  const attempts = ((res as any)?.data ?? []) as any[];

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Award className="size-5 text-primary" />
            Assessment Result — {test?.title}
          </DialogTitle>
          <DialogDescription>
            View your submitted attempts, awarded scores, and teacher feedback.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-12 gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-5 animate-spin text-primary" />
            Loading attempts...
          </div>
        ) : attempts.length === 0 ? (
          <div className="py-10 text-center text-sm text-muted-foreground">
            No attempts recorded yet for this assessment.
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto space-y-4 pr-1">
            {attempts.map((attempt, idx) => (
              <div key={attempt.id} className="rounded-2xl border border-border bg-card p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">Attempt #{attempts.length - idx}</span>
                    <Badge
                      variant="outline"
                      className={cn(
                        "capitalize text-[11px]",
                        attempt.status === "graded" && "bg-emerald-500/10 text-emerald-700 border-emerald-500/20",
                        attempt.status === "submitted" && "bg-amber-500/10 text-amber-700 border-amber-500/20",
                        attempt.status === "in_progress" && "bg-blue-500/10 text-blue-700 border-blue-500/20"
                      )}
                    >
                      {attempt.status === "graded" ? (
                        <CheckCircle2 className="size-3 mr-1" />
                      ) : (
                        <Clock className="size-3 mr-1" />
                      )}
                      {attempt.status === "submitted" ? "Pending Teacher Review" : attempt.status.replace("_", " ")}
                    </Badge>
                  </div>

                  <div className="text-sm font-black text-primary">
                    {attempt.score !== null && attempt.score !== undefined
                      ? `${attempt.score} / ${attempt.total_points ?? 0} pts`
                      : "In Progress"}
                  </div>
                </div>

                {attempt.feedback && (
                  <div className="rounded-xl bg-muted/40 border border-border/60 p-3 text-xs">
                    <span className="font-bold text-foreground">Teacher Feedback: </span>
                    <span className="text-muted-foreground">{attempt.feedback}</span>
                  </div>
                )}

                {Array.isArray(attempt.review) && attempt.review.length > 0 && (
                  <div className="space-y-2 pt-1">
                    {attempt.review.map((q: any, qIdx: number) => (
                      <div key={q.question_id} className="rounded-xl border border-border/60 bg-muted/15 p-3 text-xs space-y-1">
                        <div className="flex items-start justify-between gap-2 font-semibold">
                          <span>
                            Q{qIdx + 1}. {stripHtml(q.question_text)}
                          </span>
                          <span className="shrink-0 text-primary">
                            {q.awarded_points !== null && q.awarded_points !== undefined
                              ? `${q.awarded_points}/${q.max_points}`
                              : `Max ${q.max_points}`}
                          </span>
                        </div>
                        <div className="text-muted-foreground">
                          <span className="font-medium text-foreground">Your Answer: </span>
                          {q.student_answer != null && String(q.student_answer).trim() !== ""
                            ? String(q.student_answer)
                            : "—"}
                        </div>
                        {q.correct_answer && (
                          <div className="text-emerald-700 dark:text-emerald-400">
                            <span className="font-medium">Correct Answer: </span>
                            {q.correct_answer}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
