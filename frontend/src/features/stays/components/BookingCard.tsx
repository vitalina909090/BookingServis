import type { ListingDto, RoomTypeDto } from "@/shared/api/generated/model";
import { Button } from "@/shared/ui/Button";
import { formatEuro, formatTime } from "@/shared/utils/format";

type Props = { listing: ListingDto; room: RoomTypeDto | undefined };

export function BookingCard({ listing, room }: Props) {
  const checkIn = formatTime(listing.checkInFrom);
  const checkOut = formatTime(listing.checkOutUntil);

  const extras: { label: string; value: string }[] = [];
  if (room?.cleaningFee) extras.push({ label: "Cleaning fee", value: formatEuro(room.cleaningFee) });
  if (room?.weekendPremiumPercent) {
    extras.push({ label: "Weekend premium", value: `+${room.weekendPremiumPercent}%` });
  }
  if (room?.weeklyDiscountPercent) {
    extras.push({ label: "Weekly discount", value: `−${room.weeklyDiscountPercent}%` });
  }
  if (room?.monthlyDiscountPercent) {
    extras.push({ label: "Monthly discount", value: `−${room.monthlyDiscountPercent}%` });
  }

  return (
    <aside className="sticky top-24 w-104 space-y-3 rounded-panel border border-line bg-surface p-5 shadow-panel">
      <p className="flex items-baseline gap-1.5">
        <span className="font-display text-3xl font-bold leading-none">
          {room?.pricePerNight != null ? formatEuro(room.pricePerNight) : "–"}
        </span>
        <span className="text-xs text-ink-muted">night</span>
      </p>

      <div className="grid grid-cols-2 rounded-xl border border-line">
        <div className="border-r border-line px-4 py-2.5">
          <p className="text-xs font-extrabold">Check-in from</p>
          <p className="text-xs text-ink-muted">{checkIn ?? "–"}</p>
        </div>
        <div className="px-4 py-2.5">
          <p className="text-xs font-extrabold">Checkout until</p>
          <p className="text-xs text-ink-muted">{checkOut ?? "–"}</p>
        </div>
        <div className="col-span-2 border-t border-line px-4 py-2.5">
          <p className="text-xs font-extrabold">Guests</p>
          <p className="text-xs text-ink-muted">
            {room?.maxGuests != null ? `Up to ${room.maxGuests}` : "–"}
          </p>
        </div>
      </div>

      <Button size="lg" className="w-full" disabled>
        Reserve
      </Button>
      <p className="text-center text-xs text-ink-muted">Booking will open soon</p>

      {extras.length > 0 && (
        <dl className="space-y-2 border-t border-line pt-3 text-xs text-ink-subtle">
          {extras.map((e) => (
            <div key={e.label} className="flex justify-between">
              <dt>{e.label}</dt>
              <dd>{e.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </aside>
  );
}
