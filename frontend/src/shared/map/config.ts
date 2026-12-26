import { setWorkerUrl } from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import "maplibre-gl/dist/maplibre-gl.css";

setWorkerUrl(workerUrl);

export const MAP_STYLE = "https://tiles.openfreemap.org/styles/fiord";
export const DEFAULT_CENTER: [number, number] = [10, 50];
export const DEFAULT_ZOOM = 3.5;
