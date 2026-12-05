import { useState } from "react";
import { tagIdsWith } from "@/features/accommodations/mappers";
import {
  addressDraftSchema,
  addressSchema,
  type AddressValues,
} from "@/features/accommodations/schemas";
import { StepForm } from "@/features/accommodations/wizard/StepForm";
import { useWizardForm } from "@/features/accommodations/wizard/useWizardForm";
import { useWizardStep } from "@/features/accommodations/wizard/useWizardStep";
import { useGetApiTags } from "@/shared/api/generated/endpoints";
import { CheckboxGroup } from "@/shared/components/CheckboxGroup";
import { FormField } from "@/shared/components/FormField";

export function AddressStepPage() {
  const step = useWizardStep("address");
  const { accommodation } = step;
  const { data: tags } = useGetApiTags();
  const surroundings = tags?.filter((t) => t.kind === "Surrounding") ?? [];
  const [surroundingIds, setSurroundingIds] = useState(
    accommodation.tags.filter((t) => t.kind === "Surrounding").map((t) => t.id),
  );

  const {
    register,
    submit,
    formState: { errors },
  } = useWizardForm<AddressValues>({
    schema: addressSchema,
    draftSchema: addressDraftSchema,
    defaultValues: {
      country: accommodation.country ?? "",
      city: accommodation.city ?? "",
      street: accommodation.street ?? "",
      building: accommodation.building ?? "",
      postalCode: accommodation.postalCode ?? "",
    },
  });

  const toPatch = (v: AddressValues) => ({
    country: v.country || null,
    city: v.city || null,
    street: v.street || null,
    building: v.building || null,
    postalCode: v.postalCode || null,
    tagIds: tagIdsWith(accommodation, "Surrounding", surroundingIds),
  });

  return (
    <StepForm
      {...step.status}
      onSubmit={submit("next", (v) => step.goNext(toPatch(v)))}
      onSaveAndExit={submit("draft", (v) => step.saveAndExit(toPatch(v)))}
    >
      <FormField
        label="Country"
        error={errors.country?.message}
        {...register("country")}
      />
      <FormField
        label="City or town"
        error={errors.city?.message}
        {...register("city")}
      />
      <FormField
        label="Street and house number"
        error={errors.street?.message}
        {...register("street")}
      />
      <FormField
        label="Building or unit (optional)"
        error={errors.building?.message}
        {...register("building")}
      />
      <FormField
        label="Postal code"
        error={errors.postalCode?.message}
        {...register("postalCode")}
      />

      <fieldset>
        <legend className="mb-1 text-sm">What’s around it? (optional)</legend>
        <CheckboxGroup
          options={surroundings.map((t) => ({ id: t.id, label: t.name }))}
          selected={surroundingIds}
          onChange={setSurroundingIds}
        />
      </fieldset>

      <p className="text-sm text-gray-600">
        Map and exact location settings will be added later.
      </p>
    </StepForm>
  );
}
