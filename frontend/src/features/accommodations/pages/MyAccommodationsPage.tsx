import { useGetApiAccommodations } from "@/shared/api/generated/endpoints";

export function MyAccommodationsPage() {
  const { data, isPending, isError } = useGetApiAccommodations();

  if (isPending) return <p>Loading...</p>;
  if (isError) return <p role="alert">Could not load your listings.</p>;

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold">My listings</h1>
      {data.length === 0 && <p>You have no listings yet.</p>}
      <ul className="space-y-2">
        {data.map((a) => (
          <li key={a.id} className="rounded border bg-white p-3">
            {a.title ?? "Untitled"} · {a.status}
          </li>
        ))}
      </ul>
    </div>
  );
}
