import { useEffect, useRef } from "react";
import type { Map as MapLibreMap, MapMouseEvent } from "maplibre-gl";
import { MapPin } from "lucide-react";
import { MapMarker } from "@/shared/map/MapMarker";
import { MapView } from "@/shared/map/MapView";
import type { Point } from "../geocode";
import type { LocationStatus } from "../useAddressLocation";

type Props = {
  point: Point | null;
  status: LocationStatus;
  onSearch: () => void;
  onPick: (point: Point) => void;
};

const HINTS: Record<LocationStatus, string> = {
  idle: "Drag the pin or click the map to correct the location.",
  searching: "Looking for the address…",
  approximate: "Only the city was found. Drag the pin to the exact place.",
  notFound: "Address not found. Click the map to place the pin.",
  error: "The address search is unavailable. Click the map to place the pin.",
};

export function LocationPicker({ point, status, onSearch, onPick }: Props) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3 text-sm">
        <span>Location on the map</span>
        <button
          type="button"
          onClick={onSearch}
          disabled={status === "searching"}
          className="cursor-pointer font-bold text-accent hover:text-hover disabled:opacity-50"
        >
          Find by address
        </button>
      </div>
      <MapView
        expandable
        className="h-72 rounded-card"
        options={point ? { center: [point.longitude, point.latitude], zoom: 15 } : undefined}
      >
        {(map) => <Pin map={map} point={point} onPick={onPick} />}
      </MapView>
      <p className="text-xs text-ink-muted" role="status">
        {HINTS[status]}
      </p>
    </div>
  );
}

function Pin({
  map,
  point,
  onPick,
}: Pick<Props, "point" | "onPick"> & { map: MapLibreMap }) {
  const pick = useRef(onPick);
  const own = useRef(point);
  useEffect(() => {
    pick.current = onPick;
  });

  const choose = (latitude: number, longitude: number) => {
    own.current = { latitude, longitude };
    pick.current({ latitude, longitude });
  };
  const chooseRef = useRef(choose);
  useEffect(() => {
    chooseRef.current = choose;
  });

  useEffect(() => {
    const onClick = (e: MapMouseEvent) => {
      if ((e.originalEvent.target as Element).closest(".maplibregl-marker")) return;
      const { lat, lng } = e.lngLat.wrap();
      chooseRef.current(lat, lng);
    };
    map.on("click", onClick);
    return () => {
      map.off("click", onClick);
    };
  }, [map]);

  useEffect(() => {
    if (!point) return;
    const moved =
      own.current?.latitude !== point.latitude || own.current?.longitude !== point.longitude;
    if (!moved) return;
    own.current = point;
    map.jumpTo({ center: [point.longitude, point.latitude], zoom: 15 });
  }, [map, point]);

  if (!point) return null;

  return (
    <MapMarker
      map={map}
      latitude={point.latitude}
      longitude={point.longitude}
      anchor="bottom"
      onDragEnd={choose}
    >
      <MapPin className="size-9 cursor-grab fill-accent text-white drop-shadow" />
    </MapMarker>
  );
}
