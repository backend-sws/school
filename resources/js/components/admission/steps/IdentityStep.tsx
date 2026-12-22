import React from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { StepCard } from "../StepCard";
import { StepNavFooter } from "../StepNavFooter";
import { SectionHeader } from "../SectionHeader";
import { FormFieldsFromConfig, type FieldConfig } from "../FormFieldsFromConfig";
import type { ApplicationDeskFormValues } from "@/lib/validations/admission/application";
import {
  APPLICATION_DESK_STEP_LABELS,
  APPLICATION_DESK_STEP_SUBTITLES,
  type ApplicationDeskFlowStep,
} from "@/constants/admission/application";
import { useInstitutionContent } from "@/hooks/useInstitutionContent";

interface IdentityStepProps {
  stepKey: ApplicationDeskFlowStep;
  stepIndex: number;
  totalSteps: number;
  fields: FieldConfig[];
  onContinue: () => void;
}



export function IdentityStep({
  stepKey,
  stepIndex,
  totalSteps,
  fields,
  onContinue,
}: IdentityStepProps) {
  const { control } = useFormContext<ApplicationDeskFormValues>();
  const applicationId = useWatch({ control, name: "application_id" });
  const content = useInstitutionContent();
  const contentMap = content as unknown as Record<string, string>;
  const stepLabel =
    contentMap[`step_${stepKey}`] ?? APPLICATION_DESK_STEP_LABELS[stepKey];
  const stepSubtitle =
    contentMap[`step_${stepKey}_subtitle`] ??
    APPLICATION_DESK_STEP_SUBTITLES[stepKey];
  return (
    <StepCard
      title={stepLabel}
      subtitle={stepSubtitle}
      stepIndex={stepIndex}
      totalSteps={totalSteps}
      className="shadow-none border-none rounded-none"
      footer={
        <StepNavFooter
          cancelHref="/admission/applications"
          onPrimary={onContinue}
          primaryLabel="Continue"
        />
      }
    >
      <div className="space-y-6">
        {applicationId && (
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold px-2 py-0.5 rounded bg-purple-600 text-white text-[11px]">
                {applicationId}
              </span>
              <span className="font-semibold text-purple-900 dark:text-purple-200">
                Application Number Preserved from Online Desk
              </span>
            </div>
            <span className="text-muted-foreground text-[11px] hidden sm:inline">
              Pre-filled Data • Review and Click Continue
            </span>
          </div>
        )}
        <FormFieldsFromConfig<ApplicationDeskFormValues>
          control={control}
          fields={fields}
          columns="2"
          compact={true}
          renderSectionHeader={(section, isFirst) => (
            <SectionHeader title={section} isFirstSection={isFirst} />
          )}
        />
      </div>
    </StepCard>
  );
}
