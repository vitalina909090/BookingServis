import { Link } from "react-router";
import { locationOf, minPrice, typeLabel } from "@/features/listings/utils";
import type { ListingDto } from "@/shared/api/generated/model";
import { formatEuro } from "@/shared/utils/format";
import { ImagePlaceholder } from "@/shared/ui/ImagePlaceholder";

export function ListingTile({ listing: l }: { listing: ListingDto }) {
  const price = minPrice(l.roomTypes);

  return (
    <Link
      to={`/stays/${l.id}`}
      className="block overflow-hidden rounded-card border border-line-soft bg-surface transition-colors duration-200 hover:border-hover"
    >
      <div className="aspect-square">
        <ImagePlaceholder />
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
  );
}
