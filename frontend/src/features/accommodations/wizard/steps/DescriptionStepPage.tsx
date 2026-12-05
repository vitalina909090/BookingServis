import { useState } from "react";
import { tagIdsWith } from "@/features/accommodations/mappers";
import {
  descriptionDraftSchema,
  descriptionSchema,
  type DescriptionValues,
} from "@/features/accommodations/schemas";
import { StepForm } from "@/features/accommodations/wizard/StepForm";
import { useWizardForm } from "@/features/accommodations/wizard/useWizardForm";
import { useWizardStep } from "@/features/accommodations/wizard/useWizardStep";
import { useGetApiTags } from "@/shared/api/generated/endpoints";
import { CheckboxGroup } from "@/shared/components/CheckboxGroup";
import { FormField, TextAreaField } from "@/shared/components/FormField";

const MAX_HIGHLIGHTS = 2;

export function DescriptionStepPage() {
  const step = useWizardStep("description");
  const { accommodation } = step;
  const { data: tags } = useGetApiTags();
  const highlights = tags?.filter((t) => t.kind === "Highlight") ?? [];
  const [highlightIds, setHighlightIds] = useState(
    accommodation.tags.filter((t) => t.kind === "Highlight").map((t) => t.id),
  );

  const {
    register,
    submit,
    formState: { errors },
  } = useWizardForm<DescriptionValues>({
    schema: descriptionSchema,
    draftSchema: descriptionDraftSchema,
    defaultValues: {
      title: accommodation.title ?? "",
      description: accommodation.description ?? "",
    },
  });

  const toPatch = (v: DescriptionValues) => ({
    title: v.title || null,
    description: v.description || null,
    tagIds: tagIdsWith(accommodation, "Highlight", highlightIds),
  });

  return (
    <StepForm
      {...step.status}
      onSubmit={submit("next", (v) => step.goNext(toPatch(v)))}
      onSaveAndExit={submit("draft", (v) => step.saveAndExit(toPatch(v)))}
    >
      <FormField
        label="Title (up to 50 characters)"
        error={errors.title?.message}
        {...register("title")}
      />
      <TextAreaField
        label="Description (up to 600 characters)"
        error={errors.description?.message}
        {...register("description")}
      />
      <p className="text-sm text-gray-600">
        “Write a draft for me” will be added later.
      </p>

      <fieldset>
        <legend className="mb-1 text-sm">
          Highlights (optional, choose up to {MAX_HIGHLIGHTS})
        </legend>
        <CheckboxGroup
          options={highlights.map((t) => ({ id: t.id, label: t.name }))}
          selected={highlightIds}
          onChange={setHighlightIds}
          max={MAX_HIGHLIGHTS}
        />
      </fieldset>
    </StepForm>
  );
}
