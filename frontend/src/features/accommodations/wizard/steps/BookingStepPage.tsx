import {
  bookingDraftSchema,
  bookingSchema,
  type BookingValues,
} from "@/features/accommodations/schemas";
import { CANCELLATION_POLICIES } from "@/features/accommodations/constants";
import { StepForm } from "@/features/accommodations/wizard/StepForm";
import { useWizardForm } from "@/features/accommodations/wizard/useWizardForm";
import { useWizardStep } from "@/features/accommodations/wizard/useWizardStep";
import type { CancellationPolicy } from "@/shared/api/generated/model";
import { ErrorText, FormField } from "@/shared/components/FormField";
import { numberToString as str, toNumberOrNull } from "@/shared/utils/numbers";

export function BookingStepPage() {
  const step = useWizardStep("booking");
  const { accommodation } = step;

  const {
    register,
    submit,
    formState: { errors },
  } = useWizardForm<BookingValues>({
    schema: bookingSchema,
    draftSchema: bookingDraftSchema,
    defaultValues: {
      instantBook:
        accommodation.instantBook === true
          ? "yes"
          : accommodation.instantBook === false
            ? "no"
            : "",
      minNights: str(accommodation.minNights),
      maxNights: str(accommodation.maxNights),
      advanceNoticeDays: str(accommodation.advanceNoticeDays),
      cancellationPolicy: accommodation.cancellationPolicy ?? "",
    },
  });

  const toPatch = (v: BookingValues) => ({
    instantBook: v.instantBook === "" ? null : v.instantBook === "yes",
    minNights: toNumberOrNull(v.minNights),
    maxNights: toNumberOrNull(v.maxNights),
    advanceNoticeDays: toNumberOrNull(v.advanceNoticeDays),
    cancellationPolicy: (v.cancellationPolicy ||
      null) as CancellationPolicy | null,
  });

  return (
    <StepForm
      {...step.status}
      onSubmit={submit("next", (v) => step.goNext(toPatch(v)))}
      onSaveAndExit={submit("draft", (v) => step.saveAndExit(toPatch(v)))}
    >
      <fieldset className="space-y-1 text-sm">
        <legend className="mb-1 font-medium">How guests book</legend>
        <label className="flex items-center gap-2">
          <input type="radio" value="yes" {...register("instantBook")} />{" "}
          Instant book: guests book without waiting for approval
        </label>
        <label className="flex items-center gap-2">
          <input type="radio" value="no" {...register("instantBook")} /> Approve
          every request: you reply within 24 hours
        </label>
        <ErrorText>{errors.instantBook?.message}</ErrorText>
      </fieldset>

      <div className="grid grid-cols-3 gap-4">
        <FormField
          label="Minimum nights"
          inputMode="numeric"
          error={errors.minNights?.message}
          {...register("minNights")}
        />
        <FormField
          label="Maximum nights"
          inputMode="numeric"
          error={errors.maxNights?.message}
          {...register("maxNights")}
        />
        <FormField
          label="Advance notice, days"
          inputMode="numeric"
          error={errors.advanceNoticeDays?.message}
          {...register("advanceNoticeDays")}
        />
      </div>

      <fieldset className="space-y-1 text-sm">
        <legend className="mb-1 font-medium">Cancellation policy</legend>
        {CANCELLATION_POLICIES.map((p) => (
          <label key={p.value} className="flex items-start gap-2">
            <input
              type="radio"
              value={p.value}
              className="mt-1"
              {...register("cancellationPolicy")}
            />
            <span>
              <span className="font-medium">{p.label}</span>
              <span className="block text-gray-600">{p.description}</span>
            </span>
          </label>
        ))}
        <ErrorText>{errors.cancellationPolicy?.message}</ErrorText>
      </fieldset>
    </StepForm>
  );
}
