import { useState } from "react";
import { AMENITY_GROUPS } from "@/features/accommodations/constants";
import { StepForm } from "@/features/accommodations/wizard/StepForm";
import { useWizardStep } from "@/features/accommodations/wizard/useWizardStep";
import { useGetApiAmenities } from "@/shared/api/generated/endpoints";
import { CheckboxGroup } from "@/shared/components/CheckboxGroup";
import { ErrorText } from "@/shared/components/FormField";

export function AmenitiesStepPage() {
  const step = useWizardStep("amenities");
  const {
    data: amenities,
    isPending,
    isError: isLoadError,
  } = useGetApiAmenities();
  const [selected, setSelected] = useState(
    step.accommodation.amenities.map((a) => a.id),
  );
  const [showRequired, setShowRequired] = useState(false);

  const handleChange = (ids: string[]) => {
    setSelected(ids);
    if (ids.length > 0) setShowRequired(false);
  };

  if (isPending) return <p>Loading...</p>;
  if (isLoadError || !amenities) {
    return <ErrorText>Could not load amenities. Try again.</ErrorText>;
  }

  return (
    <StepForm
      {...step.status}
      onSubmit={(e) => {
        e.preventDefault();
        if (selected.length === 0) {
          setShowRequired(true);
          return;
        }
        step.goNext({ amenityIds: selected });
      }}
      onSaveAndExit={() => step.saveAndExit({ amenityIds: selected })}
    >
      <p className="text-sm text-gray-600">Selected: {selected.length}</p>
      {showRequired && (
        <ErrorText>
          Choose at least one amenity to continue, or save as a draft.
        </ErrorText>
      )}
      {AMENITY_GROUPS.map((g) => {
        const items = amenities.filter((a) => a.group === g.value);
        if (items.length === 0) return null;
        return (
          <fieldset key={g.value}>
            <legend className="mb-1 font-medium">{g.label}</legend>
            <CheckboxGroup
              options={items.map((a) => ({ id: a.id, label: a.name }))}
              selected={selected}
              onChange={handleChange}
            />
          </fieldset>
        );
      })}
    </StepForm>
  );
}
