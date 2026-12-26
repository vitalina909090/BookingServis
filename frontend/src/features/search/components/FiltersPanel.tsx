import { useEffect, useRef, useState, type ReactNode } from "react";
import { keepPreviousData } from "@tanstack/react-query";
import { X } from "lucide-react";
import {
  ACCOMMODATION_TYPES,
  AMENITY_GROUPS,
} from "@/features/accommodations/constants";
import {
  useGetApiAmenities,
  useGetApiListingsPriceHistogram,
} from "@/shared/api/generated/endpoints";
import { cn } from "@/shared/lib/cn";
import { useDebounced } from "@/shared/lib/useDebounced";
import { Switch } from "@/shared/ui/Switch";
import { toApiParams, type SearchFilters } from "../searchParams";
import { PriceRangeSlider } from "./PriceRangeSlider";

type Props = {
  filters: SearchFilters;
  onChange: (patch: Partial<SearchFilters>) => void;
  onClose: () => void;
};

const typeOptions = ACCOMMODATION_TYPES.flatMap((t) =>
  t.value ? [{ value: t.value, label: t.label }] : [],
);

const mealPlans = [
  "Breakfast",
  "Lunch",
  "Dinner",
  "Breakfast & Dinner",
  "Full Board",
  "All Inclusive",
];
const ratings = ["Any", "4.8+", "4.9+", "4.95+"];

function toggle<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

function Option({
  active,
  disabled,
  onClick,
  children,
}: {
  active?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex h-9 cursor-pointer items-center rounded-control border px-3.5 text-xs font-extrabold transition-colors duration-200 disabled:pointer-events-none disabled:opacity-50",
        active
          ? "border-accent bg-wash text-ink"
          : "border-line text-ink hover:border-hover hover:text-hover",
      )}
    >
      {children}
    </button>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="font-sans text-sm font-extrabold">{title}</h3>
      <div className="mt-3">{children}</div>
    </section>
  );
}

export function FiltersPanel({ filters, onChange, onClose }: Props) {
  const [priceMin, setPriceMin] = useState<number | null>(filters.priceMin);
  const [priceMax, setPriceMax] = useState<number | null>(filters.priceMax);
  const latest = useRef({ priceMin, priceMax });
  latest.current = { priceMin, priceMax };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const settled = useDebounced(filters, 300);
  const histogram = useGetApiListingsPriceHistogram(
    toApiParams({ ...settled, priceMin: null, priceMax: null, page: 1 }),
    { query: { placeholderData: keepPreviousData } },
  );
  const amenities = useGetApiAmenities();

  const cap = histogram.data?.cap ?? 250;
  const min = priceMin ?? 0;
  const max = priceMax ?? cap;

  const commitPrice = () => {
    const { priceMin: lo, priceMax: hi } = latest.current;
    if (lo !== filters.priceMin || hi !== filters.priceMax)
      onChange({ priceMin: lo, priceMax: hi });
  };

  return (
    <div
      role="dialog"
      aria-label="Filters"
      className="absolute right-0 top-full z-40 mt-2 max-h-[60vh] w-96 overflow-y-auto overscroll-contain rounded-panel border border-line bg-surface text-ink shadow-panel"
    >
      <div className="flex items-center justify-between px-6 pb-2 pt-5">
        <h2 className="text-lg">Filters</h2>
        <button
          type="button"
          aria-label="Close filters"
          onClick={onClose}
          className="grid size-8 cursor-pointer place-items-center rounded-full transition-colors hover:text-hover"
        >
          <X className="size-5" />
        </button>
      </div>

      <div className="space-y-7 px-6 pb-6 pt-4">
        <Section title="Price per night">
          {histogram.data ? (
            <PriceRangeSlider
              counts={histogram.data.counts}
              cap={cap}
              min={min}
              max={max}
              onChange={(lo, hi) => {
                setPriceMin(lo <= 0 ? null : lo);
                setPriceMax(hi >= cap ? null : hi);
              }}
              onCommit={commitPrice}
            />
          ) : (
            <div className="h-32 animate-pulse rounded-card bg-surface-2" />
          )}
        </Section>

        <Section title="Type of place">
          <div className="flex flex-wrap gap-2">
            {typeOptions.map((t) => (
              <Option
                key={t.value}
                active={filters.types.includes(t.value)}
                onClick={() =>
                  onChange({ types: toggle(filters.types, t.value) })
                }
              >
                {t.label}
              </Option>
            ))}
          </div>
        </Section>

        {AMENITY_GROUPS.map((g) => {
          const items =
            amenities.data?.filter((a) => a.group === g.value) ?? [];
          if (items.length === 0) return null;
          return (
            <Section key={g.value} title={g.label}>
              <div className="flex flex-wrap gap-2">
                {items.map((a) => (
                  <Option
                    key={a.id}
                    active={filters.amenities.includes(a.code)}
                    onClick={() =>
                      onChange({ amenities: toggle(filters.amenities, a.code) })
                    }
                  >
                    {a.name}
                  </Option>
                ))}
              </div>
            </Section>
          );
        })}

        <Section title="Meal plan">
          <div className="flex flex-wrap gap-2">
            {mealPlans.map((m) => (
              <Option key={m} disabled>
                {m}
              </Option>
            ))}
          </div>
        </Section>

        <Section title="Hotel class">
          <div className="flex flex-wrap gap-2">
            {[3, 4, 5].map((n) => (
              <Option key={n} disabled>
                {"★".repeat(n)}
              </Option>
            ))}
          </div>
        </Section>

        <Section title="Guest rating">
          <div className="flex flex-wrap gap-2">
            {ratings.map((r) => (
              <Option key={r} active={r === "Any"} disabled>
                {r}
              </Option>
            ))}
          </div>
        </Section>

        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-extrabold">Instant book</p>
            <p className="text-xs text-ink-muted">
              Confirmed right away, no waiting for the host
            </p>
          </div>
          <Switch
            checked={filters.instantBook}
            onChange={(v) => onChange({ instantBook: v })}
            label="Instant book"
          />
        </div>
      </div>
    </div>
  );
}
