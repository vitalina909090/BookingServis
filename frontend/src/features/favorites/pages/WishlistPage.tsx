import { Link, useNavigate, useParams } from "react-router";
import { useDeleteWishlist, useWishlist } from "@/features/favorites/api";
import { StayCard } from "@/features/listings/components/StayCard";
import { Button } from "@/shared/ui/Button";

export function WishlistPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { data: list, isPending, isError } = useWishlist(id);
  const deleteList = useDeleteWishlist();

  if (isPending) return <p className="page-container py-12 text-ink-muted">Loading...</p>;
  if (isError) return <p className="page-container py-12 text-red-500">This wishlist could not be loaded.</p>;

  const { name, stays } = list;
  const stayCount = stays.length;

  async function handleDelete() {
    if (!window.confirm(`Delete "${name}"? The stays themselves stay on the site.`)) return;
    await deleteList.mutateAsync(id);
    navigate("/favorites");
  }

  return (
    <section className="page-container space-y-8 py-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link to="/favorites" className="text-sm text-ink-muted transition-colors hover:text-hover">
            ← Wishlists
          </Link>
          <h1 className="mt-2 text-4xl leading-tight">{name}</h1>
          <p className="mt-2 text-sm text-ink-muted">
            {stayCount} {stayCount === 1 ? "stay" : "stays"}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={handleDelete} disabled={deleteList.isPending}>
          Delete list
        </Button>
      </header>

      {stayCount === 0 ? (
        <p className="text-ink-muted">This list is empty. Tap the heart on a stay to add it here.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {stays.map((item) => (
            <StayCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </section>
  );
}
