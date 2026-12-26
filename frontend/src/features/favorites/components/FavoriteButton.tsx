import { Heart } from "lucide-react";
import { useCallback, useState } from "react";
import { Link } from "react-router";
import { useAuthStore } from "@/features/auth/store";
import { useSavedStayIds } from "@/features/favorites/api";
import { SaveToListDialog } from "@/features/favorites/components/SaveToListDialog";
import { cn } from "@/shared/lib/cn";

const base =
  "grid size-10 cursor-pointer place-items-center rounded-full bg-page/85 backdrop-blur transition-colors duration-200 hover:bg-page disabled:cursor-default disabled:opacity-50";

// Opens the "Save to a wishlist" dialog. The heart is filled when the stay is in any list.
export function FavoriteButton({
  accommodationId,
  className,
}: {
  accommodationId: string;
  className?: string;
}) {
  const token = useAuthStore((s) => s.token);
  const { data: savedIds } = useSavedStayIds();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  if (!token) {
    return (
      <Link to="/login" aria-label="Log in to save to wishlist" className={cn(base, className)}>
        <Heart className="size-5 text-ink" />
      </Link>
    );
  }

  const saved = savedIds?.includes(accommodationId) ?? false;

  return (
    <>
      <button
        type="button"
        aria-label={saved ? "Saved to a wishlist" : "Save to a wishlist"}
        aria-haspopup="dialog"
        disabled={!savedIds}
        onClick={() => setOpen(true)}
        className={cn(base, className)}
      >
        <Heart className={cn("size-5", saved ? "fill-accent text-accent" : "text-ink")} />
      </button>
      {open && <SaveToListDialog accommodationId={accommodationId} onClose={close} />}
    </>
  );
}
