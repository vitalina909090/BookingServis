import { useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router";
import { useSaveAccommodation } from "@/features/accommodations/api";
import { AccommodationTypePicker } from "@/features/accommodations/components/AccommodationTypePicker";
import { isMultiRoom } from "@/features/accommodations/constants";
import type { WizardContext } from "@/features/accommodations/wizard/WizardLayout";
import { stepPath } from "@/features/accommodations/wizard/wizardSteps";
import type { AccommodationType } from "@/shared/api/generated/model";
import { ErrorText } from "@/shared/components/FormField";

export function TypeStepPage() {
  const { accommodation } = useOutletContext<WizardContext>();
  const navigate = useNavigate();
  const { save, isSaving, isError } = useSaveAccommodation(accommodation);
  const [type, setType] = useState<AccommodationType | null | undefined>(
    accommodation.type,
  );

  const reviewPath = stepPath(accommodation.id, "review");
  const changed = type != null && type !== accommodation.type;
  const layoutChanged =
    changed && isMultiRoom(type) !== isMultiRoom(accommodation.type);

  const handleSave = () => {
    if (!type) return;
    if (!changed) {
      navigate(reviewPath);
      return;
    }
    if (
      layoutChanged &&
      !window.confirm(
        "This changes how rooms are set up (one place vs. several room types). Check the Rooms step afterwards. Continue?",
      )
    ) {
      return;
    }
    save({ type }, () =>
      navigate(
        layoutChanged ? stepPath(accommodation.id, "rooms") : reviewPath,
      ),
    );
  };

  return (
    <div>
      <p className="mb-4 text-sm text-gray-600">
        What kind of place will you host?
      </p>
      <AccommodationTypePicker value={type} onChange={setType} />

      {isError && (
        <div className="mb-3">
          <ErrorText>Could not save. Try again.</ErrorText>
        </div>
      )}

      <div className="flex items-center gap-3 border-t pt-4">
        <Link to={reviewPath} className="rounded border px-4 py-2">
          Cancel
        </Link>
        <button
          type="button"
          onClick={handleSave}
          disabled={!type || isSaving}
          className="ml-auto rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
        >
          {isSaving ? "Saving..." : "Save"}
        </button>
      </div>
    </div>
  );
}
