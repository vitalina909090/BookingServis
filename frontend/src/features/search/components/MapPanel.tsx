import { MapPin } from "lucide-react";

export function MapPanel() {
  return (
    <div className="sticky top-24 grid h-[calc(100vh-8rem)] place-items-center rounded-panel border border-line bg-surface">
      <div className="text-center text-ink-muted">
        <MapPin className="mx-auto size-8" />
      </div>
    </div>
  );
}
