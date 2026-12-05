import {
  rulesDraftSchema,
  rulesSchema,
  type RulesValues,
} from "@/features/accommodations/schemas";
import { CHECK_IN_METHODS, HOURS } from "@/features/accommodations/constants";
import { StepForm } from "@/features/accommodations/wizard/StepForm";
import { useWizardForm } from "@/features/accommodations/wizard/useWizardForm";
import { useWizardStep } from "@/features/accommodations/wizard/useWizardStep";
import type { CheckInMethod } from "@/shared/api/generated/model";
import { SelectField, TextAreaField } from "@/shared/components/FormField";

function HourOptions() {
  return (
    <>
      <option value="">Not set</option>
      {HOURS.map((h) => (
        <option key={h.value} value={h.value}>
          {h.label}
        </option>
      ))}
    </>
  );
}

export function RulesStepPage() {
  const step = useWizardStep("rules");
  const { accommodation } = step;

  const {
    register,
    submit,
    formState: { errors },
  } = useWizardForm<RulesValues>({
    schema: rulesSchema,
    draftSchema: rulesDraftSchema,
    defaultValues: {
      checkInFrom: accommodation.checkInFrom ?? "",
      checkOutUntil: accommodation.checkOutUntil ?? "",
      quietHoursFrom: accommodation.quietHoursFrom ?? "",
      petsAllowed: accommodation.petsAllowed,
      smokingAllowed: accommodation.smokingAllowed,
      eventsAllowed: accommodation.eventsAllowed,
      additionalRules: accommodation.additionalRules ?? "",
      checkInMethod: accommodation.checkInMethod ?? "",
      checkInInstructions: accommodation.checkInInstructions ?? "",
    },
  });

  const toPatch = (v: RulesValues) => ({
    checkInFrom: v.checkInFrom || null,
    checkOutUntil: v.checkOutUntil || null,
    quietHoursFrom: v.quietHoursFrom || null,
    petsAllowed: v.petsAllowed,
    smokingAllowed: v.smokingAllowed,
    eventsAllowed: v.eventsAllowed,
    additionalRules: v.additionalRules || null,
    checkInMethod: (v.checkInMethod || null) as CheckInMethod | null,
    checkInInstructions: v.checkInInstructions || null,
  });

  return (
    <StepForm
      {...step.status}
      onSubmit={submit("next", (v) => step.goNext(toPatch(v)))}
      onSaveAndExit={submit("draft", (v) => step.saveAndExit(toPatch(v)))}
    >
      <div className="grid grid-cols-3 gap-4">
        <SelectField
          label="Check-in from"
          error={errors.checkInFrom?.message}
          {...register("checkInFrom")}
        >
          <HourOptions />
        </SelectField>
        <SelectField
          label="Checkout until"
          error={errors.checkOutUntil?.message}
          {...register("checkOutUntil")}
        >
          <HourOptions />
        </SelectField>
        <SelectField
          label="Quiet hours from"
          error={errors.quietHoursFrom?.message}
          {...register("quietHoursFrom")}
        >
          <HourOptions />
        </SelectField>
      </div>

      <div className="space-y-1 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" {...register("petsAllowed")} /> Pets allowed
          (dogs and cats)
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" {...register("smokingAllowed")} /> Smoking
          allowed (including balconies and terraces)
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" {...register("eventsAllowed")} /> Events
          allowed (parties, meetings, photo shoots)
        </label>
      </div>

      <TextAreaField
        label="Anything else guests should know? (optional)"
        error={errors.additionalRules?.message}
        {...register("additionalRules")}
      />

      <SelectField
        label="How do guests get in?"
        error={errors.checkInMethod?.message}
        {...register("checkInMethod")}
      >
        <option value="">Not chosen</option>
        {CHECK_IN_METHODS.map((m) => (
          <option key={m.value} value={m.value}>
            {m.label}
          </option>
        ))}
      </SelectField>

      <TextAreaField
        label="Check-in instructions (optional)"
        error={errors.checkInInstructions?.message}
        {...register("checkInInstructions")}
      />
    </StepForm>
  );
}
