import React, { useEffect } from "react";
import { ModalDialog } from "../shared/Modal";
import ControlledFormComponent from "../shared/ControlledFormComponent";
import Each from "@/components/Each";
import { useForm, type Resolver } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import lmsApi from "@/lib/api/lmsApi";
import { LmsClassesQueryKeys } from "@/lib/querykey/lmsClasses";
import { LmsTestSchema, type LmsTestFormValues } from "@/lib/validations/lms";
import { LMS_TEST_FORM_LAYOUT } from "@/constants/page/admin/lmsForms";
import { toast } from "sonner";

export interface LmsTestEditData {
  id: number;
  title: string;
  description?: string | null;
  duration_minutes?: number | null;
  max_attempts?: number | null;
  available_from?: string | null;
  available_until?: string | null;
  shuffle_questions?: boolean;
}

interface LmsTestDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  classId: number;
  allocationId?: number;
  initialData?: LmsTestEditData | null;
}

function toDatetimeLocalValue(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function LmsTestDialog({ open, onClose, onSuccess, classId, allocationId, initialData }: LmsTestDialogProps) {
  const queryClient = useQueryClient();
  const isEditing = Boolean(initialData?.id);

  const { handleSubmit, control, reset } = useForm<LmsTestFormValues>({
    resolver: zodResolver(LmsTestSchema) as Resolver<LmsTestFormValues>,
    defaultValues: {
      title: "",
      description: "",
      duration_minutes: "",
      max_attempts: 1,
      available_from: "",
      available_until: "",
      shuffle_questions: true,
    },
    mode: "onChange",
  });

  useEffect(() => {
    if (!open) return;
    if (initialData) {
      reset({
        title: initialData.title || "",
        description: initialData.description || "",
        duration_minutes: initialData.duration_minutes ?? "",
        max_attempts: initialData.max_attempts ?? 1,
        available_from: toDatetimeLocalValue(initialData.available_from),
        available_until: toDatetimeLocalValue(initialData.available_until),
        shuffle_questions: initialData.shuffle_questions ?? true,
      });
    } else {
      reset({
        title: "",
        description: "",
        duration_minutes: "",
        max_attempts: 1,
        available_from: "",
        available_until: "",
        shuffle_questions: true,
      });
    }
  }, [open, initialData, reset]);

  const { mutate, isPending } = useMutation({
    mutationFn: (payload: LmsTestFormValues) => {
      const body = {
        title: payload.title,
        description: payload.description || null,
        duration_minutes: payload.duration_minutes === "" ? null : Number(payload.duration_minutes),
        max_attempts: payload.max_attempts === "" ? 1 : Number(payload.max_attempts),
        available_from: payload.available_from ? payload.available_from : null,
        available_until: payload.available_until ? payload.available_until : null,
        shuffle_questions: payload.shuffle_questions ?? true,
        ...(allocationId != null && !isEditing ? { class_subject_allocation_id: allocationId } : {}),
      };

      return isEditing && initialData
        ? lmsApi.tests.update(classId, initialData.id, body)
        : lmsApi.tests.store(classId, body);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LmsClassesQueryKeys.tests(classId) });
      if (allocationId != null) {
        queryClient.invalidateQueries({ queryKey: LmsClassesQueryKeys.tests(classId, { allocation_id: allocationId }) });
      }
      toast.success(isEditing ? "Test updated successfully!" : "Test created successfully!");
      reset();
      onClose();
      onSuccess?.();
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Failed to save test.");
    },
  });

  return (
    <ModalDialog
      title={isEditing ? "Edit Assessment" : "Add Assessment"}
      description="Configure test instructions, duration, attempt limit, and availability window."
      open={open}
      onClose={onClose}
      handleSubmit={handleSubmit((data: LmsTestFormValues) => mutate(data))}
      isLoading={isPending}
      submitLabel={isEditing ? "Update Test" : "Create Test"}
    >
      <div className="grid gap-4 py-4">
        <Each
          of={LMS_TEST_FORM_LAYOUT}
          keyExtractor={(field) => field.name}
          nodatafound={<p className="text-sm text-muted-foreground">No form fields configured.</p>}
          render={(field) => (
            <ControlledFormComponent
              key={field.name}
              control={control}
              {...field}
              options={(field as any).options}
            />
          )}
        />
      </div>
    </ModalDialog>
  );
}
