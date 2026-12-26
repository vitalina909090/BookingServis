import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { keepPreviousData } from "@tanstack/react-query";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { StayCard } from "@/features/listings/components/StayCard";
import { useGetApiListingsSearch } from "@/shared/api/generated/endpoints";
import { cn } from "@/shared/lib/cn";
import { useDismiss } from "@/shared/lib/useDismiss";
import { Button } from "@/shared/ui/Button";
import { Switch } from "@/shared/ui/Switch";
import { CategoryChips } from "../components/CategoryChips";
import { FiltersPanel } from "../components/FiltersPanel";
import { SearchBar } from "../components/SearchBar";
import { StayTypeTabs } from "../components/StayTypeTabs";
import { nightsBetween } from "../dates";
import { SORTS, toApiParams, tripQuery, type SortValue } from "../searchParams";
import { tabFromTypes, typesForTab } from "../stayTabs";
import { useSearchFilters } from "../useSearchFilters";

const DEFAULT_ERROR = "Could not load stays. Please try again.";

const MapPanel = lazy(() =>
  import("../components/MapPanel").then((m) => ({ default: m.MapPanel })),
);

export function SearchPage() {
  const { filters, update, reset } = useSearchFilters();
  const [showTotal, setShowTotal] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const closeFilters = useCallback(() => setFiltersOpen(false), []);
  const filtersRef = useDismiss<HTMLDivElement>(filtersOpen, closeFilters);

  const { data, error, isPending, isError, isPlaceholderData, refetch } =
    useGetApiListingsSearch(toApiParams(filters), {
      query: { placeholderData: keepPreviousData },
    });

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [filters.page]);

  const trip = tripQuery(filters);
  const nights =
    filters.checkIn && filters.checkOut
      ? nightsBetween(filters.checkIn, filters.checkOut)
      : 0;
  const totalPages = data
    ? Math.max(1, Math.ceil(data.total / data.pageSize))
    : 1;

  useEffect(() => {
    if (data && !isPlaceholderData && filters.page > totalPages) {
      update({ page: totalPages });
    }
  }, [data, isPlaceholderData, filters.page, totalPages, update]);

  const activeFilters =
    (tabFromTypes(filters.types) === null ? 1 : 0) +
    (filters.priceMin !== null || filters.priceMax !== null ? 1 : 0) +
    filters.amenities.length +
    (filters.instantBook ? 1 : 0);

  const barKey = [
    filters.where,
    filters.checkIn,
    filters.checkOut,
    filters.adults,
    filters.children,
    filters.pets,
  ].join("|");

  const serverMessage =
    error instanceof Error && error.message && error.message !== "Error"
      ? error.message
      : null;
  const errorText = serverMessage
    ? `Could not load stays. ${serverMessage}`
    : DEFAULT_ERROR;

  return (
    <div className="page-container pb-24 pt-6 text-ink">
      <div className="space-y-3">
        <StayTypeTabs
          value={tabFromTypes(filters.types)}
          onChange={(tab) => update({ types: typesForTab(tab) })}
        />
        <SearchBar
          key={barKey}
          value={filters}
          onSubmit={(value) => update(value)}
        />
      </div>

      <div className="mt-5 flex items-center justify-between gap-6">
        <div className="min-w-0 flex-1">
          <CategoryChips
            compact
            tags={filters.tags}
            onChange={(tags) => update({ tags })}
          />
        </div>
        <div
          ref={filtersRef}
          className="relative flex shrink-0 items-center gap-[0.5rem]"
        >
          <Button
            variant="dark"
            aria-expanded={filtersOpen}
            onClick={() => setFiltersOpen((open) => !open)}
            className="h-[2.17rem] gap-[0.375rem] rounded-[0.52rem] px-[0.68rem] py-[0.52rem] text-[0.7rem]"
          >
            <SlidersHorizontal className="size-[0.8rem]" />
            Filters
            {activeFilters > 0 && (
              <span className="rounded-full bg-accent px-[0.4rem] text-[0.6rem] leading-[1.1rem] text-white">
                {activeFilters}
              </span>
            )}
          </Button>
          <div className="flex h-[2.17rem] items-center gap-[0.47rem] px-[0.19rem] text-[0.65rem] font-extrabold">
            Total price
            <Switch
              checked={showTotal}
              onChange={setShowTotal}
              label="Show total price"
            />
          </div>
          <div className="relative">
            <select
              aria-label="Sort"
              value={filters.sort}
              onChange={(e) => update({ sort: e.target.value as SortValue })}
              className="h-[2.16rem] w-[8.06rem] cursor-pointer appearance-none rounded-[0.52rem] border border-line bg-surface pl-[0.8rem] pr-[2rem] text-[0.7rem] font-extrabold text-ink"
            >
              {SORTS.map((s) => (
                <option key={s.value} value={s.value} disabled={s.disabled}>
                  {s.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-[0.7rem] top-1/2 size-[0.8rem] -translate-y-1/2 text-ink-muted" />
          </div>

          {filtersOpen && (
            <FiltersPanel
              filters={filters}
              onChange={update}
              onClose={closeFilters}
            />
          )}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 items-start gap-5">
        <div>
          {isPending && (
            <div className="grid grid-cols-2 gap-5">
              {Array.from({ length: 6 }, (_, i) => (
                <div
                  key={i}
                  className="h-80 animate-pulse rounded-card bg-surface"
                />
              ))}
            </div>
          )}

          {isError && (
            <div className="py-8">
              <p className="text-base text-ink-muted">{errorText}</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => refetch()}
              >
                Try again
              </Button>
            </div>
          )}

          {data && data.items.length === 0 && filters.page <= totalPages && (
            <div className="py-16 text-center">
              <p className="text-lg font-bold">No stays match your search</p>
              <p className="mt-1 text-sm text-ink-muted">
                {filters.bounds
                  ? "Zoom out or move the map to see other places."
                  : "Try other dates, fewer guests or another place."}
              </p>
              <Button variant="dark" className="mt-6" onClick={reset}>
                Clear search
              </Button>
            </div>
          )}

          {data && data.items.length > 0 && (
            <div
              className={cn(
                "grid grid-cols-2 gap-5 transition-opacity",
                isPlaceholderData && "opacity-60",
              )}
            >
              {data.items.map((item) => (
                <StayCard
                  key={item.id}
                  item={item}
                  trip={trip}
                  nights={nights}
                  showTotal={showTotal}
                  onHover={setHoveredId}
                />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-4">
              <Button
                variant="outline"
                size="sm"
                disabled={filters.page <= 1}
                onClick={() => update({ page: filters.page - 1 })}
              >
                Previous
              </Button>
              <span className="text-sm text-ink-muted">
                Page {filters.page} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={filters.page >= totalPages}
                onClick={() => update({ page: filters.page + 1 })}
              >
                Next
              </Button>
            </div>
          )}
        </div>

        <Suspense
          fallback={
            <div className="sticky top-24 h-[calc(100vh-8rem)] animate-pulse rounded-panel bg-surface" />
          }
        >
          <MapPanel
            filters={filters}
            nights={nights}
            showTotal={showTotal}
            trip={trip}
            hoveredId={hoveredId}
            onBoundsChange={(bounds) =>
              update({ bounds, where: "" }, { replace: true })
            }
          />
        </Suspense>
      </div>
    </div>
  );
}
