import { Link } from "react-router";
import type { WishlistSummary } from "@/features/favorites/api";
import { ImagePlaceholder } from "@/shared/ui/ImagePlaceholder";
import { formatEuro } from "@/shared/utils/format";
import { photoUrl } from "@/shared/utils/photos";

// One list on the wishlists page: a mosaic of up to three stay photos (one large, two small),
// the name, and how many stays it holds with the cheapest price.
export function WishlistCard({ list }: { list: WishlistSummary }) {
  const [large, ...rest] = list.photos;
  const small = rest.slice(0, 2);
  const stays = list.staysCount === 1 ? "stay" : "stays";

  return (
    <Link to={`/favorites/${list.id}`} className="group block">
      <div className="grid aspect-[4/3] grid-cols-[2fr_1fr] grid-rows-2 gap-1 overflow-hidden rounded-gallery">
        <div className="row-span-2 overflow-hidden">
          <ImagePlaceholder src={large ? photoUrl(large.url, 800) : undefined} alt="" />
        </div>
        {[0, 1].map((i) => (
          <div key={i} className="overflow-hidden">
            <ImagePlaceholder src={small[i] ? photoUrl(small[i].url, 400) : undefined} alt="" />
          </div>
        ))}
      </div>

      <h3 className="mt-3 truncate font-sans text-base font-bold group-hover:text-hover">
        {list.name}
      </h3>
      <p className="text-sm text-ink-muted">
        {list.staysCount} {stays}
        {list.priceFrom != null && (
          <>
            {" · from "}
            {formatEuro(list.priceFrom)}
          </>
        )}
      </p>
    </Link>
  );
}
