import { ACCOMMODATION_TYPES } from "@/features/accommodations/constants";
import type { AccommodationType, RoomTypeDto } from "@/shared/api/generated/model";

export function typeLabel(type: AccommodationType | undefined): string {
  return ACCOMMODATION_TYPES.find((t) => t.value === type)?.label ?? "Stay";
}

export function minPrice(rooms: RoomTypeDto[]): number | null {
  const prices = rooms
    .map((r) => r.pricePerNight)
    .filter((p): p is number => p !== null);
  return prices.length > 0 ? Math.min(...prices) : null;
}

export function locationOf(city: string | null, country: string | null): string {
  return [city, country].filter(Boolean).join(", ");
}
