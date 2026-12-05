import type { MouseEvent } from "react";
import { Link } from "react-router";

const DEFAULT_HINT =
  "“Next” needs every required field. “Save draft and exit” saves the page as it is.";

type Props = {
  backTo: string;
  isSaving: boolean;
  onSaveAndExit: (e: MouseEvent<HTMLButtonElement>) => void;
  nextLabel?: string;
  nextDisabled?: boolean;
  hint?: string | null;
};

export function WizardFooter({
  backTo,
  isSaving,
  onSaveAndExit,
  nextLabel = "Next",
  nextDisabled = false,
  hint = DEFAULT_HINT,
}: Props) {
  return (
    <div className="mt-6 border-t pt-4">
      <div className="flex items-center gap-3">
        <Link to={backTo} className="rounded border px-4 py-2">
          Back
        </Link>
        <button
          type="button"
          onClick={onSaveAndExit}
          disabled={isSaving}
          className="ml-auto rounded border px-4 py-2 disabled:opacity-50"
        >
          Save draft and exit
        </button>
        <button
          type="submit"
          disabled={isSaving || nextDisabled}
          className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
        >
          {isSaving ? "Saving..." : nextLabel}
        </button>
      </div>
      {hint && <p className="mt-2 text-right text-xs text-gray-500">{hint}</p>}
    </div>
  );
}
