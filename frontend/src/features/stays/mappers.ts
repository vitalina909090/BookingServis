import { CalendarCheck, KeyRound, Moon, Zap, type LucideIcon } from "lucide-react";
import { CANCELLATION_POLICIES } from "@/features/accommodations/constants";
import { typeLabel } from "@/features/listings/utils";
import type { ListingDto, RoomTypeDto } from "@/shared/api/generated/model";
import { formatTime, plural } from "@/shared/utils/format";

const CHECK_IN_TITLES: Record<string, string> = {
  SmartLock: "Self check-in with a smart lock",
  Keypad: "Self check-in with a keypad",
  Lockbox: "Self check-in with a lockbox",
  HostGreets: "The host greets you",
};

export type Feature = { icon: LucideIcon; title: string; text: string };

export function stayFeatures(l: ListingDto): Feature[] {
  const features: Feature[] = [];

  if (l.checkInMethod) {
    const from = formatTime(l.checkInFrom);
    features.push({
      icon: KeyRound,
      title: CHECK_IN_TITLES[l.checkInMethod],
      text: from ? `Check-in from ${from}` : "Details arrive before check-in",
    });
  }

  const policy = CANCELLATION_POLICIES.find((p) => p.value === l.cancellationPolicy);
  if (policy) {
    features.push({
      icon: CalendarCheck,
      title: `${policy.label} cancellation`,
      text: policy.description,
    });
  }

  if (l.instantBook !== null) {
    features.push(
      l.instantBook
        ? { icon: Zap, title: "Instant book", text: "Confirmed right away, no waiting" }
        : { icon: Zap, title: "Request to book", text: "The host confirms each request" },
    );
  }

  if (l.minNights !== null && l.maxNights !== null) {
    features.push({
      icon: Moon,
      title: "Length of stay",
      text: `${l.minNights} to ${plural(l.maxNights, "night")}`,
    });
  }

  return features;
}

export function describeUnit(room: RoomTypeDto | undefined): string {
  if (!room) return "";
  const parts: string[] = [];
  if (room.maxGuests !== null) parts.push(plural(room.maxGuests, "guest"));
  if (room.bedrooms !== null) parts.push(plural(room.bedrooms, "bedroom"));
  if (room.beds !== null) parts.push(plural(room.beds, "bed"));
  if (room.bathrooms !== null) parts.push(plural(room.bathrooms, "bath"));
  return parts.join(" · ");
}

export function describeRoom(room: RoomTypeDto): string {
  const parts: string[] = [];
  if (room.beds !== null) parts.push(plural(room.beds, "bed"));
  if (room.sizeSquareMeters !== null) parts.push(`${room.sizeSquareMeters} m²`);
  if (room.maxGuests !== null) parts.push(`up to ${plural(room.maxGuests, "guest")}`);
  return parts.join(" · ");
}

export function maxGuestsOf(rooms: RoomTypeDto[]): number | null {
  const values = rooms.map((r) => r.maxGuests).filter((n): n is number => n !== null);
  return values.length > 0 ? Math.max(...values) : null;
}

export function stayHeadline(l: ListingDto, hostName: string, multiRoom: boolean): string {
  const label = typeLabel(l.type);
  return multiRoom
    ? `${label} in ${l.city ?? "town"}`
    : `${label} hosted by ${hostName.split(" ")[0]}`;
}
