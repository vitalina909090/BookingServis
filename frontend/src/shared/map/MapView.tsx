import { useEffect, useRef, useState, type ReactNode } from "react";
import { Map as MapLibreMap, type MapOptions } from "maplibre-gl";
import { Maximize2, Minimize2, Minus, Plus } from "lucide-react";
import { cn } from "@/shared/lib/cn";
import { DEFAULT_CENTER, DEFAULT_ZOOM, MAP_STYLE } from "./config";

type Props = {
  options?: Partial<MapOptions>;
  className?: string;
  expandable?: boolean;
  children?: (map: MapLibreMap) => ReactNode;
};

const control =
  "grid size-8 cursor-pointer place-items-center bg-page/90 text-ink transition-colors hover:text-hover";

export function MapView({ options, className, expandable, children }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const initialOptions = useRef(options);
  const [map, setMap] = useState<MapLibreMap | null>(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const instance = new MapLibreMap({
      container: container.current!,
      style: MAP_STYLE,
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      attributionControl: { compact: true },
      dragRotate: false,
      pitchWithRotate: false,
      ...initialOptions.current,
    });
    instance.touchZoomRotate.disableRotation();
    setMap(instance);

    return () => {
      setMap(null);
      instance.remove();
    };
  }, []);

  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExpanded(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [expanded]);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-panel border border-line bg-surface",
        className,
        expanded && "fixed inset-0 top-0 z-[60] m-0 h-auto rounded-none! border-0",
      )}
    >
      <div ref={container} className="h-full w-full" />

      <div className="absolute right-3 top-3 z-10 flex flex-col gap-2">
        {expandable && (
          <button
            type="button"
            aria-label={expanded ? "Exit full screen" : "Full screen"}
            onClick={() => setExpanded((v) => !v)}
            className={cn(control, "rounded-lg")}
          >
            {expanded ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
          </button>
        )}
        <div className="flex flex-col overflow-hidden rounded-lg">
          <button
            type="button"
            aria-label="Zoom in"
            onClick={(e) => map?.zoomIn({}, { originalEvent: e.nativeEvent })}
            className={control}
          >
            <Plus className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Zoom out"
            onClick={(e) => map?.zoomOut({}, { originalEvent: e.nativeEvent })}
            className={cn(control, "border-t border-line")}
          >
            <Minus className="size-4" />
          </button>
        </div>
      </div>

      {map && children?.(map)}
    </div>
  );
}
