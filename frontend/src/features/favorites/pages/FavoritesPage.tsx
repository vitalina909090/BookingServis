import { Link } from "react-router";
import { useFavorites } from "@/features/favorites/api";
import { StayCard } from "@/features/listings/components/StayCard";
import { cn } from "@/shared/lib/cn";
import { buttonVariants } from "@/shared/ui/Button";

export function FavoritesPage() {
  const { data, isPending, isError } = useFavorites();

  if (isPending) return <p className="page-container py-12 text-ink-muted">Loading...</p>;
  if (isError) return <p className="page-container py-12 text-red-500">Failed to load wishlist.</p>;

  if (data.length === 0) {
    return (
      <section className="page-container space-y-8 py-12">
        <Heading subtitle="Tap the heart on any stay to start a list." />
        <div className="flex flex-col items-center py-20 text-center">
          <h2 className="text-base font-bold">No wishlists yet</h2>
          <p className="mt-2 max-w-sm text-sm text-ink-muted">
            Save stays you like into lists, one for each trip, and compare them later.
          </p>
          <Link to="/stays" className={cn(buttonVariants({ variant: "cream", size: "sm" }), "mt-6")}>
            Explore stays
          </Link>
        </div>
      </section>
    );
  }

  const count = data.length;

  return (
    <section className="page-container space-y-8 py-12">
      <Heading subtitle={`${count} ${count === 1 ? "stay" : "stays"} saved`} />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((item) => (
          <StayCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}

function Heading({ subtitle }: { subtitle: string }) {
  return (
    <header>
      <h1 className="text-4xl leading-tight">Wishlists</h1>
      <p className="mt-2 text-sm text-ink-muted">{subtitle}</p>
    </header>
  );
}
