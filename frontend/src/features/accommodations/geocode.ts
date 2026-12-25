export type Point = { latitude: number; longitude: number };

export type Address = {
  country: string;
  city: string;
  street: string;
  postalCode: string;
};

const ENDPOINT = "https://nominatim.openstreetmap.org/search";

const pause = () => new Promise((resolve) => setTimeout(resolve, 1100));

async function query(params: Record<string, string>): Promise<Point | null> {
  const search = new URLSearchParams({ ...params, format: "jsonv2", limit: "1" });
  const response = await fetch(`${ENDPOINT}?${search}`, {
    headers: { "Accept-Language": "en" },
  });
  if (!response.ok) throw new Error(`Geocoder responded ${response.status}`);
  const [hit] = (await response.json()) as { lat: string; lon: string }[];
  return hit ? { latitude: Number(hit.lat), longitude: Number(hit.lon) } : null;
}

export async function geocodeAddress({
  country,
  city,
  street,
  postalCode,
}: Address): Promise<{ point: Point; exact: boolean } | null> {
  const attempts = [
    ...(postalCode ? [{ exact: true, params: { street, city, country, postalcode: postalCode } }] : []),
    { exact: true, params: { street, city, country } },
    { exact: false, params: { city, country } },
  ];

  for (const [i, { exact, params }] of attempts.entries()) {
    if (i > 0) await pause();
    const point = await query(params as Record<string, string>);
    if (point) return { point, exact };
  }
  return null;
}
