import { STAY_GROUPS, type StayGroupId } from "@/features/home/groups";
import type { StayType } from "./searchParams";

export type StayTab = "all" | StayGroupId;

export function typesForTab(tab: StayTab): StayType[] {
  const group = STAY_GROUPS.find((g) => g.id === tab);
  return group ? [...group.types] : [];
}

export function tabFromTypes(types: StayType[]): StayTab | null {
  if (types.length === 0) return "all";
  const group = STAY_GROUPS.find(
    (g) => g.types.length === types.length && g.types.every((t) => types.includes(t)),
  );
  return group ? group.id : null;
}