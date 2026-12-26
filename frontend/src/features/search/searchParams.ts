import { ACCOMMODATION_TYPES } from "@/features/accommodations/constants";
import type { AccommodationType, GetApiListingsSearchParams } from "@/shared/api/generated/model";
import { parseBounds, serializeBounds, type Bounds } from "./bounds";
import { startOfToday, toIso } from "./dates";

export const PAGE_SIZE = 12;
export const MAX_GUESTS = 16;
export const MAX_PETS = 5;

export const SORTS = [
  { value: "Recommended", label: "Recommended", disabled: false },
  { value: "PriceAsc", label: "Lowest price", disabled: false },
  { value: "PriceDesc", label: "Highest price", disabled: false },
  { value: "TopRated", label: "Top rated", disabled: true },
] as const;

export type SortValue = (typeof SORTS)[number]["value"];

export type StayType = NonNullable<AccommodationType>;

export type SearchFilters = {
  where: string;
  checkIn: string | null;
  checkOut: string | null;
  adults: number;
  children: number;
  pets: number;
  types: StayType[];
  priceMin: number | null;
  priceMax: number | null;
  amenities: string[];
  tags: string[];
  instantBook: boolean;
  sort: SortValue;
  page: number;
  bounds: Bounds | null;
};

export const DEFAULT_FILTERS: SearchFilters = {
  where: "",
  checkIn: null,
  checkOut: null,
  adults: 0,
  children: 0,
  pets: 0,
  types: [],
  priceMin: null,
  priceMax: null,
  amenities: [],
  tags: [],
  instantBook: false,
  sort: "Recommended",
  page: 1,
  bounds: null,
};

export function parseFilters(sp: URLSearchParams): SearchFilters {
  const int = (key: string, fallback: number, min = 0) => {
    const raw = sp.get(key);
    if (raw === null || raw === "") return fallback;
    const v = Number(raw);
    return Number.isInteger(v) && v >= min ? v : fallback;
  };
  const num = (key: string) => {
    const raw = sp.get(key);
    if (raw === null || raw === "") return null;
    const v = Number(raw);
    return Number.isFinite(v) && v >= 0 ? v : null;
  };

  const validTypes: string[] = ACCOMMODATION_TYPES.flatMap((t) => (t.value ? [t.value] : []));
  const types = sp
    .getAll("types")
    .filter((t): t is StayType => validTypes.includes(t));

  const adults = Math.min(int("adults", 0), MAX_GUESTS);
  const children = Math.min(int("children", 0), MAX_GUESTS - adults);

  let checkIn = sp.get("checkIn");
  let checkOut = sp.get("checkOut");
  const datesOk =
    !!checkIn && !!checkOut && checkIn >= toIso(startOfToday()) && checkOut > checkIn;
  if (!datesOk) {
    checkIn = null;
    checkOut = null;
  }

  const sortRaw = sp.get("sort");
  const sort = SORTS.some((s) => s.value === sortRaw && !s.disabled)
    ? (sortRaw as SortValue)
    : DEFAULT_FILTERS.sort;

  return {
    where: sp.get("where") ?? "",
    checkIn,
    checkOut,
    adults,
    children,
    pets: Math.min(int("pets", 0), MAX_PETS),
    types,
    priceMin: num("priceMin"),
    priceMax: num("priceMax"),
    amenities: sp.getAll("amenities"),
    tags: sp.getAll("tags"),
    instantBook: sp.get("instantBook") === "true",
    sort,
    page: int("page", 1, 1),
    bounds: parseBounds(sp.get("bounds")),
  };
}

export function serializeFilters(f: SearchFilters): URLSearchParams {
  const sp = new URLSearchParams();
  const d = DEFAULT_FILTERS;

  if (f.where) sp.set("where", f.where);
  if (f.checkIn && f.checkOut) {
    sp.set("checkIn", f.checkIn);
    sp.set("checkOut", f.checkOut);
  }
  if (f.adults) sp.set("adults", String(f.adults));
  if (f.children) sp.set("children", String(f.children));
  if (f.pets) sp.set("pets", String(f.pets));
  f.types.forEach((t) => sp.append("types", t));
  if (f.priceMin !== null) sp.set("priceMin", String(f.priceMin));
  if (f.priceMax !== null) sp.set("priceMax", String(f.priceMax));
  f.amenities.forEach((a) => sp.append("amenities", a));
  f.tags.forEach((t) => sp.append("tags", t));
  if (f.instantBook) sp.set("instantBook", "true");
  if (f.sort !== d.sort) sp.set("sort", f.sort);
  if (f.page > 1) sp.set("page", String(f.page));
  if (f.bounds) sp.set("bounds", serializeBounds(f.bounds));

  return sp;
}

export function toApiParams(f: SearchFilters): GetApiListingsSearchParams {
  return {
    Where: f.where || undefined,
    CheckIn: f.checkIn ?? undefined,
    CheckOut: f.checkOut ?? undefined,
    Adults: f.adults || undefined,
    Children: f.children || undefined,
    Pets: f.pets || undefined,
    Types: f.types.length ? f.types : undefined,
    PriceMin: f.priceMin ?? undefined,
    PriceMax: f.priceMax ?? undefined,
    Amenities: f.amenities.length ? f.amenities : undefined,
    Tags: f.tags.length ? f.tags : undefined,
    InstantBook: f.instantBook || undefined,
    Sort: f.sort,
    Page: f.page,
    PageSize: PAGE_SIZE,
    South: f.bounds?.south,
    West: f.bounds?.west,
    North: f.bounds?.north,
    East: f.bounds?.east,
  };
}

export function tripQuery(f: SearchFilters): string {
  const sp = new URLSearchParams();
  if (f.checkIn && f.checkOut) {
    sp.set("checkIn", f.checkIn);
    sp.set("checkOut", f.checkOut);
  }
  if (f.adults) sp.set("adults", String(f.adults));
  if (f.children) sp.set("children", String(f.children));
  if (f.pets) sp.set("pets", String(f.pets));
  return sp.toString();
}

export function searchUrl(patch: Partial<SearchFilters> = {}): string {
  const qs = serializeFilters({ ...DEFAULT_FILTERS, ...patch }).toString();
  return qs ? `/stays?${qs}` : "/stays";
}