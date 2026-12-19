export const toIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const fromIso = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export const nightsBetween = (checkIn: string, checkOut: string) =>
  Math.round((fromIso(checkOut).getTime() - fromIso(checkIn).getTime()) / 86_400_000);

export const formatDay = (iso: string) =>
  fromIso(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export const addDays = (d: Date, n: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

export const FLEX_LENGTHS = [
  { id: "weekend", label: "A weekend", nights: 2 },
  { id: "week", label: "A week", nights: 7 },
  { id: "month", label: "A month", nights: 30 },
] as const;

export type FlexLengthId = (typeof FLEX_LENGTHS)[number]["id"];

export type FlexMonth = { key: string; label: string; year: number; start: Date };

export function upcomingMonths(count = 6): FlexMonth[] {
  const today = startOfToday();
  return Array.from({ length: count }, (_, i) => {
    const start = new Date(today.getFullYear(), today.getMonth() + i, 1);
    return {
      key: toIso(start),
      label: start.toLocaleDateString("en-US", { month: "short" }),
      year: start.getFullYear(),
      start,
    };
  });
}

export function flexibleRange(length: FlexLengthId, monthStart: Date) {
  const nights = FLEX_LENGTHS.find((l) => l.id === length)?.nights ?? 2;
  const tomorrow = addDays(startOfToday(), 1);
  let start = monthStart > tomorrow ? monthStart : tomorrow;
  if (length === "weekend") start = addDays(start, (5 - start.getDay() + 7) % 7);
  return { checkIn: toIso(start), checkOut: toIso(addDays(start, nights)) };
}