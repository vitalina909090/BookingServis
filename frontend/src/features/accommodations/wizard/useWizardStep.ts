import { useNavigate, useOutletContext } from "react-router";
import { useSaveAccommodation } from "@/features/accommodations/api";
import type { WizardContext } from "@/features/accommodations/wizard/WizardLayout";
import {
  getStepNav,
  LIST_PATH,
  stepPath,
  type WizardStepPath,
} from "@/features/accommodations/wizard/wizardSteps";
import type { AccommodationRequest } from "@/shared/api/generated/model";

export function useWizardStep(step: WizardStepPath) {
  const { accommodation } = useOutletContext<WizardContext>();
  const navigate = useNavigate();
  const { save, isSaving, error } = useSaveAccommodation(accommodation);
  const { prev, next } = getStepNav(step);

  const backTo = prev ? stepPath(accommodation.id, prev) : LIST_PATH;
  const nextPath = next ? stepPath(accommodation.id, next) : LIST_PATH;

  const persist = (patch: Partial<AccommodationRequest>, to: string) =>
    save(patch, () => navigate(to));

  return {
    accommodation,
    navigate,
    nextPath,
    save,
    goNext: (patch: Partial<AccommodationRequest>) => persist(patch, nextPath),
    saveAndExit: (patch: Partial<AccommodationRequest>) =>
      persist(patch, LIST_PATH),
    status: { backTo, isSaving, error },
  };
}