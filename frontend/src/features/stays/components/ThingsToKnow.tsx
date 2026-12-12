import type { ReactNode } from "react";
import { CANCELLATION_POLICIES } from "@/features/accommodations/constants";
import type { ListingDto } from "@/shared/api/generated/model";
import { formatTime, plural } from "@/shared/utils/format";
import { maxGuestsOf } from "../mappers";

export function ThingsToKnow({ listing: l }: { listing: ListingDto }) {
  const checkIn = formatTime(l.checkInFrom);
  const checkOut = formatTime(l.checkOutUntil);
  const quiet = formatTime(l.quietHoursFrom);
  const guests = maxGuestsOf(l.roomTypes);
  const safety = l.amenities.filter((a) => a.group === "Safety");
  const policy = CANCELLATION_POLICIES.find((p) => p.value === l.cancellationPolicy);
  const extraRules = (l.additionalRules ?? "").split("\n").filter(Boolean);

  return (
    <section className="mt-14 border-t border-line pt-8">
      <h2 className="font-sans text-base font-bold">Things to know</h2>
      <div className="mt-5 grid grid-cols-3 gap-x-12">
        <Column title="House rules">
          {checkIn && <li>Check-in after {checkIn}</li>}
          {checkOut && <li>Checkout before {checkOut}</li>}
          {guests !== null && <li>Up to {plural(guests, "guest")}</li>}
          <li>{l.petsAllowed ? "Pets allowed" : "No pets"}</li>
          <li>{l.smokingAllowed ? "Smoking allowed" : "No smoking"}</li>
          <li>{l.eventsAllowed ? "Events allowed" : "No parties or events"}</li>
          {quiet && <li>Quiet hours after {quiet}</li>}
          {extraRules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </Column>
        <Column title="Safety and property">
          {safety.length > 0 ? (
            safety.map((a) => <li key={a.id}>{a.name}</li>)
          ) : (
            <li>Nothing listed</li>
          )}
        </Column>
        <Column title="Cancellation">
          {policy && (
            <li>
              {policy.label}: {policy.description}
            </li>
          )}
          {l.minNights !== null && l.maxNights !== null && (
            <li>
              Stay {l.minNights} to {plural(l.maxNights, "night")}
            </li>
          )}
          {l.advanceNoticeDays !== null && l.advanceNoticeDays > 0 && (
            <li>Book at least {plural(l.advanceNoticeDays, "day")} ahead</li>
          )}
        </Column>
      </div>
    </section>
  );
}

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="font-sans text-xs font-bold">{title}</h3>
      <ul className="mt-3 space-y-2.5 text-xs leading-snug text-ink-muted">{children}</ul>
    </div>
  );
}
