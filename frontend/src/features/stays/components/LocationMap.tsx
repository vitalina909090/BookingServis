import { useEffect } from "react";
import type { Map as MapLibreMap } from "maplibre-gl";
import { MapView } from "@/shared/map/MapView";

const RADIUS_METERS = 300;

type Point = { latitude: number; longitude: number };

function circle({ latitude, longitude }: Point): [number, number][] {
  const latStep = RADIUS_METERS / 111_320;
  const lngStep = latStep / Math.cos((latitude * Math.PI) / 180);
  return Array.from({ length: 65 }, (_, i) => {
    const angle = (i / 64) * 2 * Math.PI;
    return [longitude + lngStep * Math.cos(angle), latitude + latStep * Math.sin(angle)];
  });
}

export function LocationMap({ latitude, longitude }: Point) {
  return (
    <MapView
      expandable
      className="mt-4 h-80"
      options={{ center: [longitude, latitude], zoom: 14, cooperativeGestures: true }}
    >
      {(map) => <Area map={map} latitude={latitude} longitude={longitude} />}
    </MapView>
  );
}

function Area({ map, latitude, longitude }: Point & { map: MapLibreMap }) {
  useEffect(() => {
    const draw = () => {
      if (map.getSource("area")) return;
      map.addSource("area", {
        type: "geojson",
        data: {
          type: "Feature",
          properties: {},
          geometry: { type: "Polygon", coordinates: [circle({ latitude, longitude })] },
        },
      });
      map.addLayer({
        id: "area-fill",
        type: "fill",
        source: "area",
        paint: { "fill-color": "#d97757", "fill-opacity": 0.25 },
      });
      map.addLayer({
        id: "area-line",
        type: "line",
        source: "area",
        paint: { "line-color": "#d97757", "line-width": 2 },
      });
    };
    map.once("load", draw);
    return () => {
      map.off("load", draw);
    };
  }, [map, latitude, longitude]);

  return null;
}
