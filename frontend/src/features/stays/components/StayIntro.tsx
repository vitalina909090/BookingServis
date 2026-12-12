import { User } from "lucide-react";
import { isMultiRoom } from "@/features/accommodations/constants";
import { minPrice } from "@/features/listings/utils";
import type { HostDto, ListingDto, RoomTypeDto } from "@/shared/api/generated/model";
import { formatEuro, formatTime } from "@/shared/utils/format";
import { describeUnit, stayFeatures, stayHeadline } from "../mappers";

type Props = { listing: ListingDto; host: HostDto; room: RoomTypeDto | undefined };

export function StayIntro({ listing, host, room }: Props) {
  const multiRoom = isMultiRoom(listing.type);
  const rooms = listing.roomTypes;
  const from = minPrice(rooms);
  const features = stayFeatures(listing);
  const paragraphs = (listing.description ?? "").split("\n").filter(Boolean);
  const checkIn = formatTime(listing.checkInFrom);
  const checkOut = formatTime(listing.checkOutUntil);

  const subline = multiRoom
    ? `${rooms.length} room ${rooms.length === 1 ? "type" : "types"}${from !== null ? ` · rooms from ${formatEuro(from)}` : ""}`
    : describeUnit(room);

  return (
    <>
      <div className="flex items-center justify-between gap-6 pb-6">
        <div>
          <h2 className="font-sans text-lg font-extrabold">
            {stayHeadline(listing, host.name, multiRoom)}
          </h2>
          {subline && <p className="mt-1 text-xs text-ink-muted">{subline}</p>}
        </div>
        <div className="relative shrink-0">
          <span className="grid size-12 place-items-center rounded-full bg-cat-mountains text-ink">
            <User className="size-5" />
          </span>
        </div>
      </div>

      {features.length > 0 && (
        <ul className="space-y-5 border-t border-line py-6">
          {features.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-4">
              <Icon className="mt-0.5 size-5 shrink-0" />
              <div>
                <p className="text-xs font-bold">{title}</p>
                <p className="mt-0.5 text-xs text-ink-muted">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      )}

      {(paragraphs.length > 0 || checkIn || checkOut) && (
        <div className="space-y-3 border-t border-line py-6 text-sm leading-relaxed text-ink-subtle">
          {paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
          {(checkIn || checkOut) && (
            <p>
              {checkIn && `Check-in after ${checkIn}`}
              {checkIn && checkOut && ", "}
              {checkOut && `${checkIn ? "checkout" : "Checkout"} before ${checkOut}`}.
            </p>
          )}
        </div>
      )}
    </>
  );
}
