import { X } from "lucide-react";
import { Link } from "react-router";
import { locationOf, typeLabel } from "@/features/listings/utils";
import type { MapPointDto } from "@/shared/api/generated/model";
import { ImagePlaceholder } from "@/shared/ui/ImagePlaceholder";
import { formatEuro } from "@/shared/utils/format";
import { photoUrl } from "@/shared/utils/photos";
import { shownPrice } from "../price";

type Props = {
  point: MapPointDto;
  nights: number;
  showTotal: boolean;
  trip: string;
  onClose: () => void;
};

export function MapCard({ point, nights, showTotal, trip, onClose }: Props) {
  const withTotal = showTotal && nights > 0;

  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-card border border-line-soft bg-surface text-ink shadow-card">
      <div className="relative h-32 shrink-0 overflow-hidden">
        <ImagePlaceholder
          src={point.photoUrl ? photoUrl(point.photoUrl, 600) : undefined}
          alt={point.title ?? ""}
        />
      </div>
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute right-2 top-2 z-10 grid size-7 cursor-pointer place-items-center rounded-full bg-surface/85 text-ink hover:text-hover"
      >
        <X className="size-4" />
      </button>
      <div className="space-y-1 p-3">
        <h3 className="truncate font-sans text-sm font-extrabold">
          <Link
            to={`/stays/${point.id}${trip ? `?${trip}` : ""}`}
            className="after:absolute after:inset-0"
          >
            {point.title ?? "Untitled"}
          </Link>
        </h3>
        <p className="truncate text-xs text-ink-muted">
          {typeLabel(point.type)} · {locationOf(point.city, point.country)}
        </p>
        <p className="pt-1 text-sm">
          <span className="font-bold">
            {formatEuro(shownPrice(point.priceFrom, nights, showTotal))}
          </span>
          <span className="text-ink-muted">
            {withTotal ? ` · ${formatEuro(point.priceFrom)} night` : " night"}
          </span>
        </p>
      </div>
    </article>
  );
}
