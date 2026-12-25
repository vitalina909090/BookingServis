import { useRef, useState } from "react";
import type { AccommodationDto } from "@/shared/api/generated/model";
import { geocodeAddress, type Address, type Point } from "./geocode";

export type LocationStatus = "idle" | "searching" | "approximate" | "notFound" | "error";

const keyOf = (a: Address) =>
  [a.country, a.city, a.street, a.postalCode].map((s) => s.trim().toLowerCase()).join("|");

export function useAddressLocation(saved: AccommodationDto) {
  const initial =
    saved.latitude !== null && saved.longitude !== null
      ? { latitude: saved.latitude, longitude: saved.longitude }
      : null;
  const [point, setPoint] = useState<Point | null>(initial);
  const [status, setStatus] = useState<LocationStatus>("idle");

  const key = useRef(
    initial
      ? keyOf({
          country: saved.country ?? "",
          city: saved.city ?? "",
          street: saved.street ?? "",
          postalCode: saved.postalCode ?? "",
        })
      : "",
  );
  const result = useRef<Promise<Point | null>>(Promise.resolve(initial));

  const locate = (address: Address, force = false): Promise<Point | null> => {
    const next = keyOf(address);
    if (!force && next === key.current) return result.current;

    const complete = address.country.trim() && address.city.trim() && address.street.trim();
    if (!complete) {
      return Promise.resolve(null);
    }

    key.current = next;
    setStatus("searching");
    const search: Promise<Point | null> = geocodeAddress(address).then(
      (found) => {
        if (result.current !== search) return result.current;
        setPoint(found?.point ?? null);
        setStatus(!found ? "notFound" : found.exact ? "idle" : "approximate");
        return found?.point ?? null;
      },
      () => {
        if (result.current !== search) return result.current;
        key.current = "";
        setPoint(null);
        setStatus("error");
        return null;
      },
    );
    result.current = search;
    return search;
  };

  const pick = (next: Point, address: Address) => {
    key.current = keyOf(address);
    result.current = Promise.resolve(next);
    setPoint(next);
    setStatus("idle");
  };

  return { point, status, locate, pick };
}
