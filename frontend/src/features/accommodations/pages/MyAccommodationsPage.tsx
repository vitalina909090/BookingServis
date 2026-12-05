import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router";
import {
  NEW_PATH,
  stepPath,
} from "@/features/accommodations/wizard/wizardSteps";
import {
  getGetApiAccommodationsQueryKey,
  useDeleteApiAccommodationsId,
  useGetApiAccommodations,
} from "@/shared/api/generated/endpoints";
import { ErrorText } from "@/shared/components/FormField";

export function MyAccommodationsPage() {
  const queryClient = useQueryClient();
  const { data, isPending, isError } = useGetApiAccommodations();
  const remove = useDeleteApiAccommodationsId();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  if (isPending) return <p>Loading...</p>;
  if (isError) return <ErrorText>Could not load your listings.</ErrorText>;

  const handleDelete = (id: string, title: string) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    setDeletingId(id);
    remove.mutate(
      { id },
      {
        onSuccess: () =>
          queryClient.invalidateQueries({
            queryKey: getGetApiAccommodationsQueryKey(),
          }),
        onSettled: () => setDeletingId(null),
      },
    );
  };

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold">My listings</h1>
      <Link
        to={NEW_PATH}
        className="mb-4 inline-block rounded bg-blue-600 px-4 py-2 text-white"
      >
        Create a new listing
      </Link>

      {remove.isError && (
        <div className="mb-2">
          <ErrorText>Could not delete this listing. Try again.</ErrorText>
        </div>
      )}

      {data.length === 0 && <p>You have no listings yet.</p>}
      <ul className="space-y-2">
        {data.map((a) => {
          const title = a.title ?? "Untitled";
          return (
            <li
              key={a.id}
              className="flex items-center gap-3 rounded border bg-white p-3"
            >
              <span className="font-medium">{title}</span>
              <span className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-700">
                {a.status}
              </span>
              <Link
                to={stepPath(a.id, "address")}
                className="ml-auto text-blue-600"
              >
                {a.status === "Draft" ? "Continue editing" : "Edit"}
              </Link>
              {a.status === "Draft" && (
                <button
                  type="button"
                  disabled={deletingId === a.id}
                  onClick={() => handleDelete(a.id, title)}
                  className="text-red-600 disabled:opacity-50"
                >
                  {deletingId === a.id ? "Deleting..." : "Delete"}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
