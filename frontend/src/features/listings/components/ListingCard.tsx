import type { ReactNode } from "react";
import { ACCOMMODATION_TYPES } from "@/features/accommodations/constants";
import { describeRoomType } from "@/features/accommodations/mappers";
import type { ListingDto } from "@/shared/api/generated/model";

const time = (t: string | null | undefined) => (t ? t.slice(0, 5) : "not set");
const yesNo = (v: boolean) => (v ? "yes" : "no");
const names = (items: { name: string }[]) =>
  items.map((i) => i.name).join(", ") || "none";

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <p>
      <span className="font-medium">{label}: </span>
      {children}
    </p>
  );
}

export function ListingCard({ listing: l }: { listing: ListingDto }) {
  const surroundings = l.tags.filter((t) => t.kind === "Surrounding");
  const highlights = l.tags.filter((t) => t.kind === "Highlight");

  return (
    <article className="space-y-1 rounded border bg-white p-4 text-sm">
      <h2 className="text-lg font-bold">{l.title}</h2>
      <Row label="Type">
        {ACCOMMODATION_TYPES.find((t) => t.value === l.type)?.label}
      </Row>
      <Row label="Location">
        {l.city}, {l.country}
      </Row>
      <Row label="Description">{l.description}</Row>
      <Row label="Amenities">{names(l.amenities)}</Row>
      <Row label="Around">{names(surroundings)}</Row>
      <Row label="Highlights">{names(highlights)}</Row>
      <Row label="Room types">
        {l.roomTypes.map((r) => (
          <span key={r.id} className="block pl-4">
            {r.name}: {describeRoomType(r)}
          </span>
        ))}
      </Row>
      <Row label="Check-in from">{time(l.checkInFrom)}</Row>
      <Row label="Checkout until">{time(l.checkOutUntil)}</Row>
      {l.quietHoursFrom && (
        <Row label="Quiet hours from">{time(l.quietHoursFrom)}</Row>
      )}
      <Row label="Pets">{yesNo(l.petsAllowed)}</Row>
      <Row label="Smoking">{yesNo(l.smokingAllowed)}</Row>
      <Row label="Events">{yesNo(l.eventsAllowed)}</Row>
      {l.additionalRules && (
        <Row label="Additional rules">{l.additionalRules}</Row>
      )}
      <Row label="Booking">
        {l.instantBook ? "instant book" : "approve every request"}
      </Row>
      <Row label="Nights">
        {l.minNights} to {l.maxNights}
      </Row>
      <Row label="Advance notice">{l.advanceNoticeDays} days</Row>
      <Row label="Cancellation">{l.cancellationPolicy}</Row>
    </article>
  );
}
