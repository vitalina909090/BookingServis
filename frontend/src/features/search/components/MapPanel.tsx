import { useEffect, useMemo, useRef, useState } from "react";
import { keepPreviousData } from "@tanstack/react-query";
import type { Map as MapLibreMap, MapLibreEvent } from "maplibre-gl";
import { useGetApiListingsMap } from "@/shared/api/generated/endpoints";
import type { MapPointDto } from "@/shared/api/generated/model";
import { cn } from "@/shared/lib/cn";
import { MapMarker } from "@/shared/map/MapMarker";
import { MapPopup } from "@/shared/map/MapPopup";
import { MapView } from "@/shared/map/MapView";
import { formatEuro } from "@/shared/utils/format";
import { normalizeBounds, serializeBounds, toLngLatBounds, type Bounds } from "../bounds";
import { shownPrice } from "../price";
import { toApiParams, type SearchFilters } from "../searchParams";
import { MapCard } from "./MapCard";

const MOVE_DELAY_MS = 400;

type Props = {
  filters: SearchFilters;
  nights: number;
  showTotal: boolean;
  trip: string;
  hoveredId: string | null;
  onBoundsChange: (bounds: Bounds) => void;
};

export function MapPanel(props: Props) {
  const { data, isPlaceholderData, isError, refetch } = useGetApiListingsMap(
    toApiParams({ ...props.filters, page: 1 }),
    { query: { placeholderData: keepPreviousData } },
  );

  return (
    <MapView
      expandable
      className="sticky top-24 h-[calc(100vh-8rem)]"
      options={
        props.filters.bounds
          ? { bounds: toLngLatBounds(props.filters.bounds) }
          : undefined
      }
    >
      {(map) => (
        <>
          <SearchLayer
            {...props}
            map={map}
            points={data ?? []}
            ready={!!data && !isPlaceholderData}
          />
          {isError && (
            <button
              type="button"
              onClick={() => refetch()}
              className="absolute left-1/2 top-3 z-10 -translate-x-1/2 cursor-pointer rounded-full bg-page px-4 py-2 text-xs font-bold text-ink"
            >
              Could not load the map points. Try again
            </button>
          )}
        </>
      )}
    </MapView>
  );
}

type LayerProps = Props & {
  map: MapLibreMap;
  points: MapPointDto[];
  ready: boolean;
};

function SearchLayer({
  map,
  points,
  ready,
  filters,
  nights,
  showTotal,
  trip,
  hoveredId,
  onBoundsChange,
}: LayerProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = points.find((p) => p.id === selectedId);

  const boundsKey = filters.bounds ? serializeBounds(filters.bounds) : "";
  const ownKey = useRef(boundsKey);
  const report = useRef(onBoundsChange);
  useEffect(() => {
    report.current = onBoundsChange;
  });

  useEffect(() => {
    let timer: number | undefined;
    let byPerson = false;
    const isByPerson = (e: MapLibreEvent<unknown>) => "originalEvent" in e && !!e.originalEvent;
    const onWheel = () => {
      byPerson = true;
    };
    const cancel = () => window.clearTimeout(timer);
    const onMoveStart = (e: MapLibreEvent<unknown>) => {
      cancel();
      if (isByPerson(e)) byPerson = true;
    };
    const onMoveEnd = (e: MapLibreEvent<unknown>) => {
      if (!byPerson && !isByPerson(e)) return;
      byPerson = false;
      cancel();
      timer = window.setTimeout(() => {
        const b = map.getBounds();
        const next = normalizeBounds({
          south: b.getSouth(),
          west: b.getWest(),
          north: b.getNorth(),
          east: b.getEast(),
        });
        ownKey.current = serializeBounds(next);
        report.current(next);
      }, MOVE_DELAY_MS);
    };
    const onClick = () => setSelectedId(null);

    map.on("wheel", onWheel);
    map.on("movestart", onMoveStart);
    map.on("moveend", onMoveEnd);
    map.on("click", onClick);
    return () => {
      cancel();
      map.off("wheel", onWheel);
      map.off("movestart", onMoveStart);
      map.off("moveend", onMoveEnd);
      map.off("click", onClick);
    };
  }, [map]);

  useEffect(() => {
    if (!filters.bounds || boundsKey === ownKey.current) return;
    ownKey.current = boundsKey;
    map.fitBounds(toLngLatBounds(filters.bounds));
  }, [map, boundsKey, filters.bounds]);

  const pointsKey = useMemo(() => points.map((p) => p.id).join(), [points]);
  useEffect(() => {
    if (filters.bounds) return;
    ownKey.current = "";
    if (!ready || points.length === 0) return;
    const lats = points.map((p) => p.latitude);
    const lngs = points.map((p) => p.longitude);
    map.fitBounds(
      [
        [Math.min(...lngs), Math.min(...lats)],
        [Math.max(...lngs), Math.max(...lats)],
      ],
      { padding: 60, maxZoom: 12 },
    );
  }, [map, ready, pointsKey, boundsKey]);

  return (
    <>
      {points.map((p) => {
        const active = p.id === hoveredId || p.id === selectedId;
        return (
          <MapMarker
            key={p.id}
            map={map}
            latitude={p.latitude}
            longitude={p.longitude}
            zIndex={active ? 1 : 0}
          >
            <button
              type="button"
              aria-label={`${p.title ?? "Stay"}, ${formatEuro(shownPrice(p.priceFrom, nights, showTotal))}`}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedId((id) => (id === p.id ? null : p.id));
              }}
              className={cn(
                "cursor-pointer whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-extrabold shadow-[0_2px_8px_rgb(0_0_0/0.45)] transition-transform hover:scale-110",
                active ? "scale-110 bg-accent text-white" : "bg-ink text-page",
              )}
            >
              {formatEuro(shownPrice(p.priceFrom, nights, showTotal))}
            </button>
          </MapMarker>
        );
      })}

      {selected && (
        <MapPopup
          key={selected.id}
          map={map}
          latitude={selected.latitude}
          longitude={selected.longitude}
          className="h-60 w-56"
        >
          <MapCard
            point={selected}
            nights={nights}
            showTotal={showTotal}
            trip={trip}
            onClose={() => setSelectedId(null)}
          />
        </MapPopup>
      )}
    </>
  );
}
