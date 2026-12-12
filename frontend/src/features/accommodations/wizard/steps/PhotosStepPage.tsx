import { useRef, useState } from "react";
import { ImagePlus } from "lucide-react";
import {
  MAX_PHOTOS,
  MIN_PHOTOS_LABEL,
} from "@/features/accommodations/photoRules";
import {
  photoErrorMessage,
  usePhotoActions,
} from "@/features/accommodations/photosApi";
import { StepForm } from "@/features/accommodations/wizard/StepForm";
import { LIST_PATH } from "@/features/accommodations/wizard/wizardSteps";
import { useWizardStep } from "@/features/accommodations/wizard/useWizardStep";
import { ErrorText } from "@/shared/components/FormField";
import { photoUrl } from "@/shared/utils/photos";

const buttonClass =
  "rounded border bg-white px-2 py-1 text-sm disabled:opacity-50";

export function PhotosStepPage() {
  const step = useWizardStep("photos");
  const { upload, remove, reorder } = usePhotoActions(step.accommodation.id);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const photos = step.accommodation.photos;
  const busy = upload.isPending || remove.isPending || reorder.isPending;

  const run = async (action: () => Promise<unknown>) => {
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(photoErrorMessage(e));
    }
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files) return;
    setError(null);
    for (const file of Array.from(files)) {
      try {
        await upload.mutateAsync(file);
      } catch (e) {
        setError(photoErrorMessage(e));
        break;
      }
    }
    if (input.current) input.current.value = "";
  };

  const move = (from: number, to: number) => {
    const ids = photos.map((p) => p.id);
    const [moved] = ids.splice(from, 1);
    ids.splice(to, 0, moved);
    run(() => reorder.mutateAsync(ids));
  };

  return (
    <StepForm
      {...step.status}
      onSubmit={(e) => {
        e.preventDefault();
        step.navigate(step.nextPath);
      }}
      onSaveAndExit={() => step.navigate(LIST_PATH)}
    >
      <p className="mb-3 text-sm text-gray-600">
        {photos.length} of {MAX_PHOTOS} photos. At least {MIN_PHOTOS_LABEL}{" "}
        required to publish. The first photo is the cover.
      </p>

      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        hidden
        onChange={(e) => handleFiles(e.target.files)}
      />
      <button
        type="button"
        onClick={() => input.current?.click()}
        disabled={busy || photos.length >= MAX_PHOTOS}
        className="inline-flex items-center gap-2 rounded bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <ImagePlus className="size-5" />
        {upload.isPending ? "Uploading..." : "Add photos"}
      </button>
      {(remove.isPending || reorder.isPending) && (
        <p className="mt-2 text-sm text-gray-600">Updating...</p>
      )}
      {error && <ErrorText>{error}</ErrorText>}

      {photos.length === 0 && (
        <p className="mt-4 rounded border border-dashed bg-white p-6 text-center text-sm text-gray-500">
          No photos yet. Click "Add photos" to choose files.
        </p>
      )}

      <ul className="mt-4 space-y-3">
        {photos.map((p, i) => (
          <li
            key={p.id}
            className="flex items-center gap-3 rounded border bg-white p-2"
          >
            <img
              src={photoUrl(p.url, 200)}
              alt=""
              className="h-16 w-24 rounded object-cover"
            />
            <span className="text-sm">
              {i === 0 ? "Cover" : `Photo ${i + 1}`}
            </span>
            <div className="ml-auto flex gap-2">
              {i > 0 && (
                <button
                  type="button"
                  className={buttonClass}
                  disabled={busy}
                  onClick={() => move(i, 0)}
                >
                  Make cover
                </button>
              )}
              <button
                type="button"
                className={buttonClass}
                disabled={busy || i === 0}
                onClick={() => move(i, i - 1)}
              >
                Up
              </button>
              <button
                type="button"
                className={buttonClass}
                disabled={busy || i === photos.length - 1}
                onClick={() => move(i, i + 1)}
              >
                Down
              </button>
              <button
                type="button"
                className={buttonClass}
                disabled={busy}
                onClick={() => run(() => remove.mutateAsync(p.id))}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </StepForm>
  );
}
