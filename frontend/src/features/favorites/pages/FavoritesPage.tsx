import { useFavorites } from "@/features/favorites/api";
import { ListingTile } from "@/features/home/components/ListingTile";

export function FavoritesPage() {
  const { data, isPending, isError } = useFavorites();

  if (isPending) return <p className="page-container py-8">Loading...</p>;
  if (isError) return <p className="page-container py-8 text-red-500">Failed to load wishlist.</p>;

  if (data.length === 0) {
    return (
      <p className="page-container py-8 text-ink-muted">
        Your wishlist is empty. Tap the heart on a stay to save it.
      </p>
    );
  }

  return (
    <section className="page-container space-y-6 py-8">
      <h1 className="text-3xl leading-tight">Wishlist</h1>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((listing) => (
          <ListingTile key={listing.id} listing={listing} />
        ))}
      </div>
    </section>
  );
}
