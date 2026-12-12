import type { TypeCountDto } from "@/shared/api/generated/model";

export const STAY_GROUPS = [
  { id: "homes", label: "Homes", types: ["House", "Cabin", "Villa"] },
  { id: "apartments", label: "Apartments", types: ["Apartment"] },
  { id: "hotels", label: "Hotels", types: ["Hotel", "GuestHouse", "Hostel"] },
] as const;

export type StayGroupId = (typeof STAY_GROUPS)[number]["id"];

export function countByGroup(byType: TypeCountDto[]): Record<StayGroupId, number> {
  const result: Record<StayGroupId, number> = { homes: 0, apartments: 0, hotels: 0 };

  for (const group of STAY_GROUPS) {
    const types: readonly string[] = group.types;
    result[group.id] = byType
      .filter((t) => t.type !== null && types.includes(t.type))
      .reduce((sum, t) => sum + t.count, 0);
  }

  return result;
}
