import { StepForm } from "@/features/accommodations/wizard/StepForm";
import { LIST_PATH } from "@/features/accommodations/wizard/wizardSteps";
import { useWizardStep } from "@/features/accommodations/wizard/useWizardStep";

export function PhotosStepPage() {
  const step = useWizardStep("photos");

  return (
    <StepForm
      {...step.status}
      onSubmit={(e) => {
        e.preventDefault();
        step.navigate(step.nextPath);
      }}
      onSaveAndExit={() => step.navigate(LIST_PATH)}
    >
      <p className="rounded border border-dashed bg-white p-6 text-gray-600">
        Photo upload (up to 10 JPG or PNG files) will be added later.
      </p>
    </StepForm>
  );
}
