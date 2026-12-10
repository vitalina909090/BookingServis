import { getMissingFields } from "@/shared/api/apiError";
import { ErrorText } from "@/shared/components/FormField";

type Props = {
  error: unknown;
  fallback?: string;
};

export function SaveError({
  error,
  fallback = "Could not save. Try again.",
}: Props) {
  if (error == null) return null;

  const missing = getMissingFields(error);
  if (missing.length === 0) return <ErrorText>{fallback}</ErrorText>;

  return (
    <div
      role="alert"
      className="rounded border border-red-300 bg-red-50 p-3 text-sm text-red-700"
    >
      <p className="mb-1 font-medium">Required details are missing:</p>
      <ul className="list-disc pl-5">
        {missing.map((m) => (
          <li key={m}>{m}</li>
        ))}
      </ul>
    </div>
  );
}
