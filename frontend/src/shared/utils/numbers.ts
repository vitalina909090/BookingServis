export function numberToString(
  n: number | string | null | undefined,
): string {
  return n == null ? "" : String(n);
}

export function toNumberOrNull(value: string): number | null {
  const trimmed = value.trim();
  if (trimmed === "") return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : null;
}