import { lazy, Suspense } from "react";
import { MapPin } from "lucide-react";
import { locationOf } from "@/features/listings/utils";
import type { ListingDto } from "@/shared/api/generated/model";

const LocationMap = lazy(() =>
  import("./LocationMap").then((m) => ({ default: m.LocationMap })),
);

export function LocationSection({ listing }: { listing: ListingDto }) {
  const location = locationOf(listing.city, listing.country);
  if (!location) return null;
  const { latitude, longitude } = listing;

  return (
    <section className="mt-14 border-t border-line pt-8">
      <h2 className="font-sans text-base font-bold">Where you’ll be</h2>
      <p className="mt-3 flex items-center gap-2 text-sm">
        <MapPin className="size-4 text-accent" />
        {location}
      </p>
      {latitude !== null && longitude !== null && (
        <Suspense fallback={<div className="mt-4 h-80 animate-pulse rounded-panel bg-surface" />}>
          <LocationMap
            key={`${latitude},${longitude}`}
            latitude={latitude}
            longitude={longitude}
          />
        </Suspense>
      )}
      <p className="mt-2 text-xs text-ink-muted">
        The exact address arrives after your booking is confirmed.
      </p>
    </section>
  );
}
