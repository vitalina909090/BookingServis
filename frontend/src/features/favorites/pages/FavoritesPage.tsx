import { Link } from "react-router";
import { useSavedStayIds, useWishlists } from "@/features/favorites/api";
import { WishlistCard } from "@/features/favorites/components/WishlistCard";
import { cn } from "@/shared/lib/cn";
import { buttonVariants } from "@/shared/ui/Button";

const SUBTITLE = "Tap the heart on any stay to start a list.";

export function FavoritesPage() {
  const { data: lists, isPending, isError } = useWishlists();
  const { data: savedIds } = useSavedStayIds();

  if (isPending) return <p className="page-container py-12 text-ink-muted">Loading...</p>;
  if (isError) return <p className="page-container py-12 text-red-500">Failed to load wishlists.</p>;

  if (lists.length === 0) {
    return (
      <section className="page-container space-y-8 py-12">
        <Heading subtitle={SUBTITLE} />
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

  const listCount = lists.length;
  const stayCount = savedIds?.length ?? 0;

  return (
    <section className="page-container space-y-8 py-12">
      <Heading
        subtitle={`${listCount} ${listCount === 1 ? "list" : "lists"} · ${stayCount} ${stayCount === 1 ? "stay" : "stays"} saved`}
      />
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {lists.map((list) => (
          <WishlistCard key={list.id} list={list} />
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
