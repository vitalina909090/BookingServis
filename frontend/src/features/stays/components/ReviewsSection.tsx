import { Star } from "lucide-react";
import type { ReviewsDto } from "@/shared/api/generated/model";

const monthYear = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "long", year: "numeric" });

export function ReviewsSection({ reviews }: { reviews: ReviewsDto }) {
  if (reviews.count === 0) {
    return (
      <section className="mt-14 border-t border-line pt-8">
        <h2 className="text-2xl">Reviews</h2>
        <p className="mt-2 text-sm text-ink-muted">
          No reviews yet. Reviews appear after guests complete their stay.
        </p>
      </section>
    );
  }

  return (
    <section className="mt-14 border-t border-line pt-8">
      <h2 className="flex items-center gap-3 text-3xl">
        <Star className="size-6 fill-gold text-gold" />
        {reviews.average?.toFixed(2)}
        <span className="text-2xl">{reviews.count} reviews</span>
      </h2>

      <div className="mt-8 grid grid-cols-2 gap-x-12 gap-y-6">
        {reviews.items.map((r) => (
          <article key={r.id}>
            <div className="flex items-center gap-3">
              <span className="grid size-8 place-items-center rounded-full bg-accent text-xs font-extrabold text-white">
                {r.authorName[0]}
              </span>
              <div>
                <p className="text-xs font-bold">{r.authorName}</p>
                <p className="text-xs text-ink-muted">{monthYear(r.createdAt)}</p>
              </div>
            </div>
            <div className="mt-2 flex gap-0.5" role="img" aria-label={`${r.rating} out of 5 stars`}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  className={n <= r.rating ? "size-3 fill-gold text-gold" : "size-3 text-line"}
                />
              ))}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-ink-subtle">{r.text}</p>
            {r.ownerReply && (
              <div className="mt-3 rounded-r-lg border-l-2 border-accent bg-surface px-4 py-3">
                <p className="text-xs font-bold">Response from the host</p>
                <p className="mt-1 text-xs text-ink-muted">{r.ownerReply}</p>
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
