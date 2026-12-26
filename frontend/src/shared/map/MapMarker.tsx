import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Marker, type Map as MapLibreMap, type PositionAnchor } from "maplibre-gl";

type Props = {
  map: MapLibreMap;
  latitude: number;
  longitude: number;
  anchor?: PositionAnchor;
  zIndex?: number;
  onDragEnd?: (latitude: number, longitude: number) => void;
  children: ReactNode;
};

export function MapMarker({
  map,
  latitude,
  longitude,
  anchor = "center",
  zIndex = 0,
  onDragEnd,
  children,
}: Props) {
  const [element] = useState(() => document.createElement("div"));
  const marker = useRef<Marker | null>(null);
  const draggable = !!onDragEnd;
  const dragEnd = useRef(onDragEnd);

  useEffect(() => {
    dragEnd.current = onDragEnd;
  });

  useEffect(() => {
    const instance = new Marker({ element, anchor, draggable })
      .setLngLat([0, 0])
      .addTo(map);
    instance.on("dragend", () => {
      const { lat, lng } = instance.getLngLat().wrap();
      dragEnd.current?.(lat, lng);
    });
    marker.current = instance;
    return () => {
      instance.remove();
    };
  }, [map, element, anchor, draggable]);

  useEffect(() => {
    marker.current?.setLngLat([longitude, latitude]);
  }, [map, latitude, longitude, anchor, draggable]);

  useEffect(() => {
    const node = marker.current?.getElement();
    if (node) node.style.zIndex = String(zIndex);
  }, [map, zIndex, anchor, draggable]);

  return createPortal(children, element);
}
