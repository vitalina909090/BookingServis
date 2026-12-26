import type { RoomTypeValues } from "@/features/accommodations/schemas";
import type {
  AccommodationDto,
  AccommodationRequest,
  AccommodationType,
  RoomTypeDto,
  RoomTypeRequest,
  TagKind,
} from "@/shared/api/generated/model";
import { numberToString as str, toNumberOrNull } from "@/shared/utils/numbers";

export function toRequest(
  dto: AccommodationDto,
  patch: Partial<AccommodationRequest> = {},
): AccommodationRequest {
  const { id, status, createdAt, amenities, tags, photos, ...fields } = dto;

  return {
    ...fields,
    amenityIds: amenities.map((a) => a.id),
    tagIds: tags.map((t) => t.id),
    ...patch,
  };
}

export function emptyRequest(type: AccommodationType): AccommodationRequest {
  return {
    type,
    country: null,
    city: null,
    street: null,
    building: null,
    postalCode: null,
    latitude: null,
    longitude: null,
    title: null,
    description: null,
    checkInFrom: null,
    checkOutUntil: null,
    quietHoursFrom: null,
    petsAllowed: false,
    smokingAllowed: false,
    eventsAllowed: false,
    additionalRules: null,
    checkInMethod: null,
    checkInInstructions: null,
    instantBook: null,
    minNights: null,
    maxNights: null,
    advanceNoticeDays: null,
    cancellationPolicy: null,
    registrationNumber: null,
    amenityIds: [],
    tagIds: [],
  };
}

export function tagIdsWith(
  dto: AccommodationDto,
  kind: TagKind,
  ids: string[],
): string[] {
  const others = dto.tags.filter((t) => t.kind !== kind).map((t) => t.id);
  return [...others, ...ids];
}

export function roomTypeToValues(room?: RoomTypeDto): RoomTypeValues {
  return {
    name: room?.name ?? "Whole place",
    quantity: room ? String(room.quantity) : "1",
    maxGuests: str(room?.maxGuests),
    bedrooms: str(room?.bedrooms),
    beds: str(room?.beds),
    bathrooms: str(room?.bathrooms),
    sizeSquareMeters: str(room?.sizeSquareMeters),
    pricePerNight: str(room?.pricePerNight),
    cleaningFee: str(room?.cleaningFee),
    weekendPremiumPercent: str(room?.weekendPremiumPercent),
    weeklyDiscountPercent: str(room?.weeklyDiscountPercent),
    monthlyDiscountPercent: str(room?.monthlyDiscountPercent),
  };
}

export function roomTypeToRequest(v: RoomTypeValues): RoomTypeRequest {
  return {
    name: v.name,
    quantity: Number(v.quantity),
    maxGuests: toNumberOrNull(v.maxGuests),
    bedrooms: toNumberOrNull(v.bedrooms),
    beds: toNumberOrNull(v.beds),
    bathrooms: toNumberOrNull(v.bathrooms),
    sizeSquareMeters: toNumberOrNull(v.sizeSquareMeters),
    pricePerNight: toNumberOrNull(v.pricePerNight),
    cleaningFee: toNumberOrNull(v.cleaningFee),
    weekendPremiumPercent: toNumberOrNull(v.weekendPremiumPercent),
    weeklyDiscountPercent: toNumberOrNull(v.weeklyDiscountPercent),
    monthlyDiscountPercent: toNumberOrNull(v.monthlyDiscountPercent),
  };
}

export function describeRoomType(r: RoomTypeDto): string {
  const price =
    r.pricePerNight != null ? `\u20ac${r.pricePerNight}` : "no price";
  return `${r.quantity} available \u00b7 ${r.maxGuests ?? "?"} guests \u00b7 ${price}`;
}
