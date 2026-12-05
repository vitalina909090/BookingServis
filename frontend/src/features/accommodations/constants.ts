import type {
  AccommodationType,
  CancellationPolicy,
  CheckInMethod,
} from "@/shared/api/generated/model";

type TypeInfo = {
  value: AccommodationType;
  label: string;
  description: string;
  multiRoom: boolean;
};

export const ACCOMMODATION_TYPES: TypeInfo[] = [
  { value: "House", label: "House", description: "A whole separate house", multiRoom: false },
  { value: "Apartment", label: "Apartment", description: "A unit in a multi-unit building", multiRoom: false },
  { value: "Cabin", label: "Cabin", description: "A small wooden house, usually in the mountains or forest", multiRoom: false },
  { value: "Villa", label: "Villa", description: "A large house with its own grounds", multiRoom: false },
  { value: "GuestHouse", label: "Guest house", description: "Rooms in the host's home or a small family hotel", multiRoom: true },
  { value: "Hotel", label: "Hotel", description: "Many rooms of several kinds", multiRoom: true },
  { value: "Hostel", label: "Hostel", description: "Beds in shared rooms and private rooms", multiRoom: true },
];

export function isMultiRoom(type: AccommodationType | null | undefined): boolean {
  return ACCOMMODATION_TYPES.find((t) => t.value === type)?.multiRoom ?? false;
}

export const HOURS = Array.from({ length: 24 }, (_, h) => {
  const hh = String(h).padStart(2, "0");
  return { value: `${hh}:00:00`, label: `${hh}:00` };
});

export const CHECK_IN_METHODS: {
  value: NonNullable<CheckInMethod>;
  label: string;
}[] = [
  { value: "SmartLock", label: "Smart lock: a personal code" },
  { value: "Keypad", label: "Keypad: a new code for every stay" },
  { value: "Lockbox", label: "Lockbox: a key box by the door" },
  { value: "HostGreets", label: "Host greets you" },
];

export const CANCELLATION_POLICIES: {
  value: NonNullable<CancellationPolicy>;
  label: string;
  description: string;
}[] = [
  { value: "Flexible", label: "Flexible", description: "Full refund up to 24 hours before check-in" },
  { value: "Moderate", label: "Moderate", description: "Full refund up to 5 days before check-in" },
  { value: "Strict", label: "Strict", description: "Full refund up to 14 days before check-in, 50% up to 7 days" },
];

export const AMENITY_GROUPS = [
  { value: "Essentials", label: "Essentials" },
  { value: "Standout", label: "Standout features" },
  { value: "Safety", label: "Safety" },
] as const;