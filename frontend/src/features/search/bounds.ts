export type Bounds = { south: number; west: number; north: number; east: number };

const wrapLng = (lng: number) => ((((lng + 180) % 360) + 360) % 360) - 180;
const clampLat = (lat: number) => Math.max(-90, Math.min(90, lat));
const short = (value: number) => Math.round(value * 1e5) / 1e5;

export function normalizeBounds({ south, west, north, east }: Bounds): Bounds {
  const wholeWorld = east - west >= 360;
  return {
    south: short(clampLat(south)),
    west: wholeWorld ? -180 : short(wrapLng(west)),
    north: short(clampLat(north)),
    east: wholeWorld ? 180 : short(wrapLng(east)),
  };
}

export function parseBounds(raw: string | null): Bounds | null {
  if (!raw) return null;
  const parts = raw.split(",").map(Number);
  if (parts.length !== 4 || !parts.every(Number.isFinite)) return null;
  const [south, west, north, east] = parts;
  const valid =
    south >= -90 && north <= 90 && south <= north && Math.abs(west) <= 180 && Math.abs(east) <= 180;
  return valid ? { south, west, north, east } : null;
}

export function serializeBounds({ south, west, north, east }: Bounds): string {
  return [south, west, north, east].join(",");
}

export function toLngLatBounds({ south, west, north, east }: Bounds): [[number, number], [number, number]] {
  return [
    [west, south],
    [east < west ? east + 360 : east, north],
  ];
}
