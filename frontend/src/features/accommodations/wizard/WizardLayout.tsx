import { Outlet, useLocation, useParams } from "react-router";
import { WIZARD_STEPS } from "@/features/accommodations/wizard/wizardSteps";
import { useGetApiAccommodationsId } from "@/shared/api/generated/endpoints";
import type { AccommodationDto } from "@/shared/api/generated/model";
import { ErrorText } from "@/shared/components/FormField";

export type WizardContext = { accommodation: AccommodationDto };

export function WizardLayout() {
  const { id } = useParams();
  const location = useLocation();
  const { data, isPending, isError } = useGetApiAccommodationsId(id!);

  if (isPending) return <p>Loading...</p>;
  if (isError) return <ErrorText>Could not load this listing.</ErrorText>;

  const segment = location.pathname.split("/").pop();
  const index = WIZARD_STEPS.findIndex((s) => s.path === segment);
  const step = WIZARD_STEPS[index];

  const context: WizardContext = { accommodation: data };

  return (
    <div className="max-w-2xl">
      {step && (
        <p className="mb-1 text-sm text-gray-600">
          Step {index + 1} of {WIZARD_STEPS.length}
        </p>
      )}
      <h1 className="mb-4 text-xl font-bold">{step?.title ?? "Listing"}</h1>
      <Outlet context={context} />
    </div>
  );
}
