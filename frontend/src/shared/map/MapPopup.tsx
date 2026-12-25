import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Popup, type Map as MapLibreMap } from "maplibre-gl";

type Props = {
  map: MapLibreMap;
  latitude: number;
  longitude: number;
  className: string;
  children: ReactNode;
};

export function MapPopup({ map, latitude, longitude, className, children }: Props) {
  const [element] = useState(() => {
    const node = document.createElement("div");
    node.className = className;
    return node;
  });

  useEffect(() => {
    const popup = new Popup({
      closeButton: false,
      closeOnClick: false,
      focusAfterOpen: false,
      maxWidth: "none",
      offset: 18,
    })
      .setLngLat([longitude, latitude])
      .setDOMContent(element)
      .addTo(map);
    return () => {
      popup.remove();
    };
  }, [map, element, latitude, longitude]);

  return createPortal(children, element);
}
