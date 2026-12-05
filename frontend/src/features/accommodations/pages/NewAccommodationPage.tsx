import { useState } from "react";
import { useNavigate } from "react-router";
import { AccommodationTypePicker } from "@/features/accommodations/components/AccommodationTypePicker";
import { emptyRequest } from "@/features/accommodations/mappers";
import { stepPath } from "@/features/accommodations/wizard/wizardSteps";
import { usePostApiAccommodations } from "@/shared/api/generated/endpoints";
import type { AccommodationType } from "@/shared/api/generated/model";
import { ErrorText } from "@/shared/components/FormField";

export function NewAccommodationPage() {
  const navigate = useNavigate();
  const create = usePostApiAccommodations();
  const [type, setType] = useState<AccommodationType | null>(null);

  const handleCreate = () => {
    if (!type) return;

    create.mutate(
      { data: emptyRequest(type) },
      {
        onSuccess: (accommodation) =>
          navigate(stepPath(accommodation.id, "address")),
      },
    );
  };

  return (
    <div className="max-w-2xl">
      <h1 className="mb-1 text-xl font-bold">Create a new listing</h1>
      <p className="mb-4 text-sm text-gray-600">
        What kind of place will you host? You can change this later.
      </p>

      <AccommodationTypePicker value={type} onChange={setType} />

      {create.isError && (
        <div className="mb-3">
          <ErrorText>Could not create the listing. Try again.</ErrorText>
        </div>
      )}

      <button
        type="button"
        onClick={handleCreate}
        disabled={!type || create.isPending}
        className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
      >
        {create.isPending ? "Creating..." : "Create draft"}
      </button>
    </div>
  );
}
