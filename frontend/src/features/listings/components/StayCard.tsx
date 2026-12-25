import { useState } from "react";
import { Link } from "react-router";
import { ChevronLeft, ChevronRight, Heart, Star } from "lucide-react";
import { locationOf, typeLabel } from "@/features/listings/utils";
import { shownPrice } from "@/features/search/price";
import type { SearchItemDto } from "@/shared/api/generated/model";
import { cn } from "@/shared/lib/cn";
import { ImagePlaceholder } from "@/shared/ui/ImagePlaceholder";
import { formatEuro } from "@/shared/utils/format";
import { photoUrl } from "@/shared/utils/photos";

type Props = {
  item: SearchItemDto;
  trip?: string;
  nights?: number;
  showTotal?: boolean;
  onHover?: (id: string | null) => void;
};

const arrow =
  "absolute inset-y-0 z-10 my-auto grid size-8 cursor-pointer place-items-center rounded-full bg-surface/80 text-ink opacity-0 transition-opacity duration-200 hover:text-hover group-hover:opacity-100";

export function StayCard({
  item,
  trip = "",
  nights = 0,
  showTotal = false,
  onHover,
}: Props) {
  const [index, setIndex] = useState(0);
  const photos = item.photos;
  const current = photos[index]?.url;
  const withTotal = showTotal && nights > 0;
  const total = shownPrice(item.priceFrom, nights, true);

  const step = (delta: number) =>
    setIndex((i) => (i + delta + photos.length) % photos.length);

  return (
    <article
      onMouseEnter={() => onHover?.(item.id)}
      onMouseLeave={() => onHover?.(null)}
      onFocus={() => onHover?.(item.id)}
      onBlur={() => onHover?.(null)}
      className="group relative overflow-hidden rounded-card border border-line-soft bg-surface text-ink transition-colors duration-200 hover:border-hover">
      <div className="relative aspect-[16/15]">
        <ImagePlaceholder
          src={current ? photoUrl(current, 600) : undefined}
          alt={item.title ?? ""}
        />

        <button
          type="button"
          aria-label="Add to wishlist"
          className="absolute right-3 top-3 z-10 grid size-8 cursor-pointer place-items-center text-white drop-shadow transition-colors hover:text-hover"
        >
          <Heart className="size-5" />
        </button>

        {photos.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous photo"
              className={cn(arrow, "left-2")}
              onClick={() => step(-1)}
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              aria-label="Next photo"
              className={cn(arrow, "right-2")}
              onClick={() => step(1)}
            >
              <ChevronRight className="size-4" />
            </button>
            <div className="absolute inset-x-0 bottom-3 z-10 flex justify-center gap-1.5">
              {photos.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  aria-label={`Photo ${i + 1}`}
                  onClick={() => setIndex(i)}
                  className={cn(
                    "h-1.5 cursor-pointer rounded-full bg-white transition-all duration-200",
                    i === index ? "w-5" : "w-1.5 opacity-50",
                  )}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="space-y-1 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="truncate font-sans text-base font-extrabold">
            <Link
              to={`/stays/${item.id}${trip ? `?${trip}` : ""}`}
              className="after:absolute after:inset-0"
            >
              {item.title ?? "Untitled"}
            </Link>
          </h3>
          {item.rating != null && (
            <span className="flex shrink-0 items-center gap-1 text-sm">
              <Star className="size-3.5 fill-gold text-gold" />
              <span className="font-bold">{item.rating.toFixed(2)}</span>
              <span className="text-ink-muted">({item.reviewsCount})</span>
            </span>
          )}
        </div>
        <p className="truncate text-sm text-ink-muted">
          {typeLabel(item.type)} · {locationOf(item.city, item.country)}
        </p>
        <p className="pt-2 text-sm">
          {withTotal ? (
            <>
              <span className="font-bold">{formatEuro(total)}</span>
              <span className="text-ink-muted">
                {" "}
                · {formatEuro(item.priceFrom)} night
              </span>
            </>
          ) : (
            <>
              <span className="font-bold">{formatEuro(item.priceFrom)}</span>
              <span className="text-ink-muted"> night</span>
            </>
          )}
        </p>
      </div>
    </article>
  );
}
