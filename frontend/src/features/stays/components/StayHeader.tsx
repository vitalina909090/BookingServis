import { ChevronLeft, Star } from "lucide-react";
import { Link } from "react-router";
import { FavoriteButton } from "@/features/favorites/components/FavoriteButton";
import { locationOf } from "@/features/listings/utils";
import type { ListingDto, ReviewsDto } from "@/shared/api/generated/model";


type Props = { listing: ListingDto; reviews: ReviewsDto };

export function StayHeader({ listing, reviews }: Props) {

  return (
    <header>
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-xs font-bold text-ink-muted transition-colors duration-200 hover:text-hover"
      >
        <ChevronLeft className="size-4" />
        All stays
      </Link>

      <div className="mt-2 flex items-start justify-between gap-6">
        <div>
          <h1 className="text-3xl leading-tight">{listing.title ?? "Untitled"}</h1>
          <p className="mt-2 flex items-center gap-2 text-xs">
            {reviews.count > 0 && reviews.average !== null ? (
              <>
                <span className="flex items-center gap-1 font-extrabold">
                  <Star className="size-3.5 fill-gold text-gold" />
                  {reviews.average.toFixed(2)}
                </span>
                <span aria-hidden>·</span>
                <span className="underline underline-offset-2">{reviews.count} reviews</span>
              </>
            ) : (
              <span className="text-ink-muted">No reviews yet</span>
            )}
            <span aria-hidden>·</span>
            <span>{locationOf(listing.city, listing.country)}</span>
          </p>
        </div>

        <FavoriteButton accommodationId={listing.id} className="shrink-0" />
      </div>
    </header>
  );
}
