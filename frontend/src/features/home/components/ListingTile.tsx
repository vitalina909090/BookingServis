import { Link } from "react-router";
import { FavoriteButton } from "@/features/favorites/components/FavoriteButton";
import { locationOf, minPrice, typeLabel } from "@/features/listings/utils";
import type { ListingDto } from "@/shared/api/generated/model";
import { formatEuro } from "@/shared/utils/format";
import { ImagePlaceholder } from "@/shared/ui/ImagePlaceholder";
import { photoUrl } from "@/shared/utils/photos";

export function ListingTile({ listing: l }: { listing: ListingDto }) {
  const price = minPrice(l.roomTypes);
  const cover = l.photos[0]?.url;

  // The heart sits outside the link: a button inside an <a> is invalid HTML
  return (
    <div className="relative">
      <Link
        to={`/stays/${l.id}`}
        className="block overflow-hidden rounded-card border border-line-soft bg-surface transition-colors duration-200 hover:border-hover"
      >
        <div className="aspect-square">
          <ImagePlaceholder src={cover ? photoUrl(cover, 600) : undefined} alt={l.title ?? ""} />
        </div>
        <div className="space-y-1 p-4">
          <h3 className="truncate font-sans text-base font-extrabold">{l.title ?? "Untitled"}</h3>
          <p className="truncate text-sm text-ink-muted">
            {typeLabel(l.type)} · {locationOf(l.city, l.country)}
          </p>
          {price !== null && (
            <p className="pt-2 text-sm">
              <span className="text-ink-muted">from </span>
              <span className="font-bold">{formatEuro(price)}</span>
              <span className="text-ink-muted"> night</span>
            </p>
          )}
        </div>
      </Link>
      <FavoriteButton accommodationId={l.id} className="absolute right-3 top-3 z-10" />
    </div>
  );
}
