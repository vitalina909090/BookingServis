import { Heart } from "lucide-react";
import { Link } from "react-router";
import { useAuthStore } from "@/features/auth/store";
import { useFavorites, useToggleFavorite } from "@/features/favorites/api";
import { cn } from "@/shared/lib/cn";

const base =
  "grid size-10 place-items-center rounded-full bg-page/85 backdrop-blur transition-colors duration-200 hover:bg-page disabled:opacity-50";

export function FavoriteButton({
  accommodationId,
  className,
}: {
  accommodationId: string;
  className?: string;
}) {
  const token = useAuthStore((s) => s.token);
  const { data: favorites } = useFavorites();
  const toggle = useToggleFavorite();

  if (!token) {
    return (
      <Link to="/login" aria-label="Log in to save to wishlist" className={cn(base, className)}>
        <Heart className="size-5 text-ink" />
      </Link>
    );
  }

  const saved = favorites?.some((f) => f.id === accommodationId) ?? false;

  return (
    <button
      type="button"
      aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={saved}
      disabled={!favorites || toggle.isPending}
      onClick={() => toggle.mutate({ accommodationId, saved })}
      className={cn(base, className)}
    >
      <Heart className={cn("size-5", saved ? "fill-accent text-accent" : "text-ink")} />
    </button>
  );
}
