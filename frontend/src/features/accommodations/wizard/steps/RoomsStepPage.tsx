import { useState } from "react";
import { useRoomTypeActions } from "@/features/accommodations/api";
import { RoomTypeForm } from "@/features/accommodations/components/RoomTypeForm";
import { isRoomTypeComplete } from "@/features/accommodations/completeness";
import { isMultiRoom } from "@/features/accommodations/constants";
import {
  describeRoomType,
  roomTypeToRequest,
  roomTypeToValues,
} from "@/features/accommodations/mappers";
import type { RoomTypeValues } from "@/features/accommodations/schemas";
import { useWizardStep } from "@/features/accommodations/wizard/useWizardStep";
import { WizardFooter } from "@/features/accommodations/wizard/WizardFooter";
import { LIST_PATH } from "@/features/accommodations/wizard/wizardSteps";
import { useGetApiAccommodationsAccommodationIdRoomTypes } from "@/shared/api/generated/endpoints";
import type { RoomTypeDto } from "@/shared/api/generated/model";
import { ErrorText } from "@/shared/components/FormField";

type Step = ReturnType<typeof useWizardStep>;

export function RoomsStepPage() {
  const step = useWizardStep("rooms");
  const { data, isPending, isError } =
    useGetApiAccommodationsAccommodationIdRoomTypes(step.accommodation.id);

  if (isPending) return <p>Loading...</p>;
  if (isError) return <ErrorText>Could not load room types.</ErrorText>;

  return isMultiRoom(step.accommodation.type) ? (
    <MultiRooms step={step} roomTypes={data} />
  ) : (
    <SingleRoom step={step} existing={data[0]} />
  );
}

function SingleRoom({
  step,
  existing,
}: {
  step: Step;
  existing?: RoomTypeDto;
}) {
  const { accommodation, navigate, nextPath, status } = step;
  const { saveRoomType, isSaving, isError } = useRoomTypeActions(
    accommodation.id,
  );

  const persist = (values: RoomTypeValues, to: string) =>
    saveRoomType(existing?.id ?? null, roomTypeToRequest(values), () =>
      navigate(to),
    );

  return (
    <RoomTypeForm
      defaultValues={roomTypeToValues(existing)}
      showNameAndQuantity={false}
      onSubmit={(values) => persist(values, nextPath)}
      onDraftSubmit={(values) => persist(values, LIST_PATH)}
      actions={({ submitDraft }) => (
        <>
          {isError && <ErrorText>Could not save. Try again.</ErrorText>}
          <WizardFooter
            backTo={status.backTo}
            isSaving={isSaving}
            onSaveAndExit={submitDraft}
          />
        </>
      )}
    />
  );
}

function MultiRooms({
  step,
  roomTypes,
}: {
  step: Step;
  roomTypes: RoomTypeDto[];
}) {
  const { accommodation, navigate, nextPath, status } = step;
  const { saveRoomType, deleteRoomType, isSaving, isError } =
    useRoomTypeActions(accommodation.id);
  const [editing, setEditing] = useState<RoomTypeDto | "new" | null>(null);
  const [nextError, setNextError] = useState<string | null>(null);

  const tryNext = () => {
    if (roomTypes.length === 0) {
      setNextError(
        "Add at least one room type to continue, or save as a draft.",
      );
      return;
    }
    const incomplete = roomTypes.filter((r) => !isRoomTypeComplete(r));
    if (incomplete.length > 0) {
      setNextError(
        `Fill in all required details for: ${incomplete.map((r) => r.name).join(", ")}.`,
      );
      return;
    }
    setNextError(null);
    navigate(nextPath);
  };

  return (
    <div>
      <ul className="mb-4 space-y-2">
        {roomTypes.length === 0 && (
          <li className="text-sm text-gray-600">No room types yet.</li>
        )}
        {roomTypes.map((r) => (
          <li
            key={r.id}
            className="flex items-center gap-3 rounded border bg-white p-3"
          >
            <span className="font-medium">{r.name}</span>
            <span className="text-sm text-gray-600">{describeRoomType(r)}</span>
            {!isRoomTypeComplete(r) && (
              <span className="rounded bg-amber-100 px-2 py-0.5 text-xs text-amber-800">
                Incomplete
              </span>
            )}
            <button
              type="button"
              onClick={() => setEditing(r)}
              className="ml-auto text-blue-600"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() =>
                window.confirm("Delete this room type?") && deleteRoomType(r.id)
              }
              className="text-red-600"
            >
              Delete
            </button>
          </li>
        ))}
      </ul>

      {editing ? (
        <div className="mb-4 rounded border bg-white p-4">
          <RoomTypeForm
            key={editing === "new" ? "new" : editing.id}
            defaultValues={roomTypeToValues(
              editing === "new" ? undefined : editing,
            )}
            showNameAndQuantity
            softValidation
            onSubmit={(values) =>
              saveRoomType(
                editing === "new" ? null : editing.id,
                roomTypeToRequest(values),
                () => setEditing(null),
              )
            }
            actions={() => (
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
                >
                  {isSaving ? "Saving..." : "Save room type"}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded border px-4 py-2"
                >
                  Cancel
                </button>
              </div>
            )}
          />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setEditing("new")}
          className="mb-4 rounded border px-4 py-2"
        >
          + Add room type
        </button>
      )}

      <div className="mb-2 space-y-1">
        {isError && <ErrorText>Something went wrong. Try again.</ErrorText>}
        <ErrorText>{nextError}</ErrorText>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          tryNext();
        }}
      >
        <WizardFooter
          backTo={status.backTo}
          isSaving={false}
          onSaveAndExit={() => navigate(LIST_PATH)}
        />
      </form>
    </div>
  );
}
