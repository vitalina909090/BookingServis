import { lazy, Suspense, useState } from "react";
import { tagIdsWith } from "@/features/accommodations/mappers";
import {
  addressDraftSchema,
  addressSchema,
  type AddressValues,
} from "@/features/accommodations/schemas";
import { StepForm } from "@/features/accommodations/wizard/StepForm";
import { useWizardForm } from "@/features/accommodations/wizard/useWizardForm";
import { useAddressLocation } from "@/features/accommodations/useAddressLocation";
import { useWizardStep } from "@/features/accommodations/wizard/useWizardStep";
import { useGetApiTags } from "@/shared/api/generated/endpoints";
import { CheckboxGroup } from "@/shared/components/CheckboxGroup";
import { FormField } from "@/shared/components/FormField";

const LocationPicker = lazy(() =>
  import("@/features/accommodations/components/LocationPicker").then((m) => ({
    default: m.LocationPicker,
  })),
);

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
    getValues,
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

  const location = useAddressLocation(accommodation);
  const [pointRequired, setPointRequired] = useState(false);

  const withLocation = async (v: AddressValues) => {
    const point = await location.locate(v);
    return {
      ...toPatch(v),
      latitude: point?.latitude ?? null,
      longitude: point?.longitude ?? null,
    };
  };

  return (
    <StepForm
      {...step.status}
      isSaving={step.status.isSaving || location.status === "searching"}
      onSubmit={submit("next", async (v) => {
        const patch = await withLocation(v);
        if (patch.latitude === null) {
          setPointRequired(true);
          return;
        }
        step.goNext(patch);
      })}
      onSaveAndExit={submit("draft", async (v) =>
        step.saveAndExit(await withLocation(v)),
      )}
    >
      <div className="space-y-3" onBlur={() => void location.locate(getValues())}>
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
      </div>

      <Suspense fallback={<div className="h-72 animate-pulse rounded-card bg-surface" />}>
        <LocationPicker
          point={location.point}
          status={location.status}
          onSearch={() => void location.locate(getValues(), true)}
          onPick={(point) => location.pick(point, getValues())}
        />
      </Suspense>
      {pointRequired && !location.point && (
        <p role="alert" className="text-sm text-red-600">
          Choose the location on the map to continue.
        </p>
      )}

      <fieldset>
        <legend className="mb-1 text-sm">What’s around it? (optional)</legend>
        <CheckboxGroup
          options={surroundings.map((t) => ({ id: t.id, label: t.name }))}
          selected={surroundingIds}
          onChange={setSurroundingIds}
        />
      </fieldset>

    </StepForm>
  );
}
