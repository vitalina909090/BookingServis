import type {
  AccommodationDto,
  RoomTypeDto,
} from "@/shared/api/generated/model";
import { MIN_PHOTOS, MIN_PHOTOS_LABEL } from "@/features/accommodations/photoRules";

export type MissingSection = {
  step: string;
  title: string;
  problems: string[];
};

const blank = (v: string | null | undefined) => !v || v.trim() === "";

export function isRoomTypeComplete(r: RoomTypeDto): boolean {
  return (
    r.maxGuests != null &&
    r.bedrooms != null &&
    r.beds != null &&
    r.bathrooms != null &&
    r.pricePerNight != null
  );
}

export function getMissingSections(
  a: AccommodationDto,
  rooms: RoomTypeDto[] | undefined,
): MissingSection[] {
  const result: MissingSection[] = [];
  const add = (step: string, title: string, problems: string[]) => {
    if (problems.length > 0) result.push({ step, title, problems });
  };

  const address: string[] = [];
  if (blank(a.country)) address.push("Country");
  if (blank(a.city)) address.push("City or town");
  if (blank(a.street)) address.push("Street and house number");
  if (blank(a.postalCode)) address.push("Postal code");
  if (a.latitude == null || a.longitude == null) {
    address.push("Location on the map");
  }
  add("address", "Location", address);

  if (rooms) {
    const problems: string[] = [];
    if (rooms.length === 0) problems.push("Add at least one room type");
    rooms
      .filter((r) => !isRoomTypeComplete(r))
      .forEach((r) => problems.push(`Room type "${r.name}" is incomplete`));
    add("rooms", "Room types", problems);
  }

  if (a.amenities.length === 0) {
    add("amenities", "Amenities", ["Choose at least one amenity"]);
  }

  if (a.photos.length < MIN_PHOTOS) {
    add("photos", "Photos", [`Add at least ${MIN_PHOTOS_LABEL}`]);
  }

  const description: string[] = [];
  if (blank(a.title)) description.push("Title");
  if (blank(a.description)) description.push("Description");
  add("description", "Title and description", description);

  const rules: string[] = [];
  if (blank(a.checkInFrom)) rules.push("Check-in time");
  if (blank(a.checkOutUntil)) rules.push("Checkout time");
  if (a.checkInMethod == null) rules.push("Check-in method");
  add("rules", "House rules", rules);

  const booking: string[] = [];
  if (a.instantBook == null) booking.push("How guests book");
  if (a.minNights == null) booking.push("Minimum nights");
  if (a.maxNights == null) booking.push("Maximum nights");
  if (a.advanceNoticeDays == null) booking.push("Advance notice");
  if (a.cancellationPolicy == null) booking.push("Cancellation policy");
  add("booking", "Booking settings", booking);

  return result;
}