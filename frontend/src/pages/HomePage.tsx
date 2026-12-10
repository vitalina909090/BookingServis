import { ListingCard } from "@/features/listings/components/ListingCard";
import { useGetApiListings } from "@/shared/api/generated/endpoints";
import { ErrorText } from "@/shared/components/FormField";

export function HomePage() {
  const { data, isPending, isError } = useGetApiListings();

  if (isPending) return <p>Loading...</p>;
  if (isError) return <ErrorText>Could not load listings.</ErrorText>;

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold">Places to stay</h1>
      {data.length === 0 && <p>No listings yet.</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {data.map((l) => (
          <ListingCard key={l.id} listing={l} />
        ))}
      </div>
    </div>
  );
}
