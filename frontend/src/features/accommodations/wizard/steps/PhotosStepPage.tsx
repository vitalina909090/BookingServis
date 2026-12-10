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

    </StepForm>
  );
}
