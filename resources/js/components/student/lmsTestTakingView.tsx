import React, { useState, useEffect, useRef, useCallback } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import lmsApi from "@/lib/api/lmsApi";
import { toast } from "sonner";
import { ChevronLeft, ChevronRight, Timer, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import Each from "@/components/Each";
import { LmsClassesQueryKeys } from "@/lib/querykey/lmsClasses";

interface LmsTestTakingViewProps {
  open: boolean;
  onClose: () => void;
  classId: string | number;
  testId: string | number;
}

/**
 * Safely convert stored HTML from question editor into readable plain text with line breaks.
 */
function formatQuestionText(raw?: string | null): string {
  if (!raw) return "";
  return raw
    .replace(/<\s*br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h[1-6])>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function LmsTestTakingView({ open, onClose, classId, testId }: LmsTestTakingViewProps) {
  const queryClient = useQueryClient();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, any>>({});
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const autoSubmittedRef = useRef(false);

  // Reset local state whenever dialog opens for a test
  useEffect(() => {
    if (open) {
      setCurrentQuestionIndex(0);
      setAnswers({});
      setTimeLeft(null);
      autoSubmittedRef.current = false;
    }
  }, [open, testId]);

  const { data: testSessionRes, isLoading, isError, error } = useQuery({
    queryKey: ["lms-test-session", classId, testId],
    queryFn: () => lmsApi.tests.startAttempt(classId, testId),
    enabled: !!open && !!testId,
    retry: false,
    gcTime: 0,
    staleTime: 0,
  });

  const session = (testSessionRes as any)?.data;
  const questions = session?.questions ?? [];
  const test = session?.test;
  const attempt = session?.attempt;

  const currentQuestion = questions[currentQuestionIndex];

  // Hydrate timer accurately using server remaining_seconds (fallback to elapsed started_at)
  useEffect(() => {
    if (!session || !attempt) return;

    if (session.saved_answers && typeof session.saved_answers === "object") {
      setAnswers(session.saved_answers);
    }

    if (typeof session.remaining_seconds === "number") {
      setTimeLeft(Math.max(0, session.remaining_seconds));
    } else if (test?.duration_minutes) {
      const startedMs = attempt.started_at ? new Date(attempt.started_at).getTime() : Date.now();
      const elapsedSec = Math.max(0, Math.floor((Date.now() - startedMs) / 1000));
      setTimeLeft(Math.max(0, Number(test.duration_minutes) * 60 - elapsedSec));
    } else {
      setTimeLeft(null);
    }
  }, [session, attempt, test]);

  const submitMutation = useMutation({
    mutationFn: () => lmsApi.tests.submitAttempt(classId, testId, attempt.id, { answers }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LmsClassesQueryKeys.tests(classId) });
      queryClient.invalidateQueries({ queryKey: ["lms-test-my-attempts", classId, testId] });
      toast.success("Test submitted successfully!");
      onClose();
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Failed to submit test");
    },
  });

  const triggerAutoSubmit = useCallback(() => {
    if (autoSubmittedRef.current || !attempt?.id || submitMutation.isPending) return;
    autoSubmittedRef.current = true;
    toast.info("Time expired — submitting your answers automatically.");
    submitMutation.mutate();
  }, [attempt?.id, submitMutation]);

  useEffect(() => {
    if (!open || timeLeft === null) return;
    if (timeLeft <= 0) {
      triggerAutoSubmit();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [open, timeLeft !== null, timeLeft === 0, triggerAutoSubmit]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleAnswerChange = (questionId: number, answer: any) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
  };

  const handleManualSubmit = () => {
    const answeredCount = questions.filter((q: any) => {
      const val = answers[q.id];
      return val !== undefined && val !== null && String(val).trim() !== "";
    }).length;

    if (answeredCount < questions.length) {
      if (!confirm(`You have answered ${answeredCount} of ${questions.length} questions. Submit anyway?`)) {
        return;
      }
    }
    submitMutation.mutate();
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  if (!open) return null;

  if (isLoading) {
    return (
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-sm">
          <div className="flex flex-col items-center justify-center py-10 gap-3">
            <Loader2 className="size-8 animate-spin text-primary" />
            <p className="text-sm font-medium text-muted-foreground">Preparing assessment...</p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (isError) {
    const errMsg =
      (error as any)?.response?.data?.message ||
      "Maximum attempts reached or test is currently unavailable.";

    return (
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md">
          <div className="text-center py-8">
            <AlertCircle className="size-12 text-destructive mx-auto mb-4" />
            <p className="text-lg font-semibold">Cannot open assessment</p>
            <p className="text-sm text-muted-foreground mt-2">{errMsg}</p>
            <Button onClick={onClose} className="mt-6">
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (questions.length === 0) {
    return (
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md">
          <div className="text-center py-8">
            <AlertCircle className="size-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg font-semibold">No questions available</p>
            <p className="text-sm text-muted-foreground mt-2">
              Your teacher has not added any questions to this assessment yet.
            </p>
            <Button onClick={onClose} className="mt-6">
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  const answeredCount = questions.filter((q: any) => {
    const v = answers[q.id];
    return v !== undefined && v !== null && String(v).trim() !== "";
  }).length;
  const progressValue = questions.length <= 1 ? 100 : (currentQuestionIndex / (questions.length - 1)) * 100;

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 bg-background overflow-y-auto transition-opacity",
        open ? "opacity-100" : "opacity-0 pointer-events-none"
      )}
    >
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold">{test?.title}</h1>
            <p className="text-sm text-muted-foreground">
              Class Assessment
              {test?.total_points ? ` • ${test.total_points} Total Points` : ""}
              {session?.resumed ? " • Resumed Attempt" : ""}
            </p>
          </div>
          <div className="flex items-center gap-4">
            {timeLeft !== null && (
              <div
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-full font-mono font-bold border",
                  timeLeft < 60
                    ? "text-destructive border-destructive bg-destructive/5 animate-pulse"
                    : "border-border bg-muted/50"
                )}
              >
                <Timer className="size-4" />
                {formatTime(timeLeft)}
              </div>
            )}
            <Button variant="outline" size="sm" onClick={onClose}>
              Exit
            </Button>
          </div>
        </div>

        {/* Progress */}
        <div className="mb-8 space-y-2">
          <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-muted-foreground">
            <span>
              Question {currentQuestionIndex + 1} of {questions.length}
            </span>
            <span>{Math.round((answeredCount / questions.length) * 100)}% Answered</span>
          </div>
          <Progress value={progressValue} className="h-1.5" />
        </div>

        {/* Question Area */}
        {currentQuestion && (
          <div className="bg-card border border-border/60 rounded-3xl p-6 sm:p-10 mb-8 min-h-[380px] flex flex-col shadow-sm">
            <div className="space-y-6 flex-1">
              <div className="flex items-start justify-between gap-4">
                <div className="flex gap-4">
                  <span className="flex-shrink-0 size-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                    {currentQuestionIndex + 1}
                  </span>
                  <div className="text-lg font-medium leading-relaxed pt-0.5 whitespace-pre-line">
                    {formatQuestionText(currentQuestion.question_text)}
                  </div>
                </div>
                {currentQuestion.points != null && (
                  <span className="shrink-0 text-xs font-bold text-muted-foreground bg-muted/60 px-2.5 py-1 rounded-lg">
                    {currentQuestion.points} pts
                  </span>
                )}
              </div>

              {/* MCQ Options */}
              {currentQuestion.type === "mcq" && (
                <div className="grid gap-3 mt-6">
                  <Each
                    of={currentQuestion.options || []}
                    keyExtractor={(opt: any) => opt.key}
                    render={(opt: any) => (
                      <Button
                        key={opt.key}
                        type="button"
                        variant="ghost"
                        onClick={() => handleAnswerChange(currentQuestion.id, opt.key)}
                        className={cn(
                          "flex items-start justify-start gap-4 p-5 rounded-2xl border-2 text-left transition-all h-auto w-full whitespace-normal",
                          answers[currentQuestion.id] === opt.key
                            ? "border-primary bg-primary/5 ring-1 ring-primary/20 hover:bg-primary/5 hover:border-primary"
                            : "border-border/60 hover:border-primary/20 hover:bg-muted/50"
                        )}
                      >
                        <span
                          className={cn(
                            "flex-shrink-0 size-6 rounded-full border-2 flex items-center justify-center text-xs font-bold mt-0.5",
                            answers[currentQuestion.id] === opt.key
                              ? "border-primary bg-primary text-white"
                              : "border-muted-foreground/30 text-muted-foreground/50"
                          )}
                        >
                          {opt.key}
                        </span>
                        <p className="text-base font-medium">{opt.text}</p>
                      </Button>
                    )}
                  />
                </div>
              )}

              {/* True/False */}
              {currentQuestion.type === "true_false" && (
                <div className="flex gap-4 mt-6">
                  {["true", "false"].map((val) => (
                    <Button
                      key={val}
                      type="button"
                      variant="ghost"
                      onClick={() => handleAnswerChange(currentQuestion.id, val)}
                      className={cn(
                        "flex-1 py-4 rounded-2xl border-2 font-bold capitalize transition-all h-auto",
                        answers[currentQuestion.id] === val
                          ? "border-primary bg-primary/5 text-primary hover:bg-primary/5 hover:border-primary"
                          : "border-border/60 hover:bg-muted/50"
                      )}
                    >
                      {val}
                    </Button>
                  ))}
                </div>
              )}

              {/* Short Answer & Essay */}
              {(currentQuestion.type === "short_answer" || currentQuestion.type === "essay") && (
                <div className="mt-6 space-y-2">
                  <textarea
                    className="w-full bg-muted/30 border border-border/60 rounded-2xl p-4 focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-muted-foreground/50 text-sm"
                    placeholder={
                      currentQuestion.type === "essay"
                        ? "Write your detailed response here..."
                        : "Type your short answer here..."
                    }
                    rows={currentQuestion.type === "essay" ? 8 : 4}
                    value={answers[currentQuestion.id] || ""}
                    onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
                  />
                </div>
              )}
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between mt-10 pt-6 border-t border-border/40">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCurrentQuestionIndex((i) => Math.max(0, i - 1))}
                disabled={currentQuestionIndex === 0}
                className="rounded-xl px-6"
              >
                <ChevronLeft className="size-4 mr-2" /> Previous
              </Button>

              {currentQuestionIndex === questions.length - 1 ? (
                <Button
                  type="button"
                  onClick={handleManualSubmit}
                  disabled={submitMutation.isPending}
                  className="rounded-xl px-8 bg-primary hover:bg-primary/90 font-bold"
                >
                  <CheckCircle className="size-4 mr-2" />
                  {submitMutation.isPending ? "Submitting..." : "Finish & Submit"}
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={() => setCurrentQuestionIndex((i) => Math.min(questions.length - 1, i + 1))}
                  className="rounded-xl px-8"
                >
                  Next <ChevronRight className="size-4 ml-2" />
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
