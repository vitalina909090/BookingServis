import { useState } from "react";
import { Building2, Hotel, House, LayoutGrid, Search, type LucideIcon } from "lucide-react";
import { Button } from "@/shared/ui/Button";
import { cn } from "@/shared/lib/cn";
import { useHomeStats } from "../useHomeStats";
import type { StayGroupId } from "../groups";
import { HeroSlideshow } from "./HeroSlideshow";

type Tab = { id: "all" | StayGroupId; label: string; icon: LucideIcon };

const tabs: Tab[] = [
  { id: "all", label: "All stays", icon: LayoutGrid },
  { id: "homes", label: "Homes", icon: House },
  { id: "apartments", label: "Apartments", icon: Building2 },
  { id: "hotels", label: "Hotels", icon: Hotel },
];

const number = (value: number | undefined) => (value === undefined ? "–" : value.toLocaleString("en-US"));

export function HeroSection() {
  const [tab, setTab] = useState<Tab["id"]>("all");
  const { stats } = useHomeStats();

  const countFor = (id: Tab["id"]) => (id === "all" ? undefined : stats?.groups[id]);

  return (
    <section className="relative -mt-19 h-192">
      <div className="absolute inset-0 overflow-hidden">
        <HeroSlideshow />
        <div className="absolute inset-0 bg-linear-to-r from-page to-transparent to-60%" />
        <div className="absolute inset-x-0 bottom-0 h-108 bg-linear-to-t from-page to-transparent" />
      </div>

      <div className="page-container relative pt-40">
        <h1 className="text-7xl leading-none">
          Find a place that
          <br />
          feels like yours
        </h1>
        <p className="mt-5 max-w-120 text-lg leading-snug text-ink/80">
          Homes, flats and unusual stays across Europe and beyond. The full price is shown upfront,
          nothing added at the last step.
        </p>
        <dl className="mt-14 flex gap-10">
          <div>
            <dt className="font-display text-3xl font-bold leading-none">{number(stats?.total)}</dt>
            <dd className="mt-2 text-sm leading-tight text-ink-muted">
              stays
              <br />
              listed
            </dd>
          </div>
          <div>
            <dt className="font-display text-3xl font-bold leading-none">{number(stats?.countries)}</dt>
            <dd className="mt-2 text-sm leading-tight text-ink-muted">
              countries
              <br />
              to visit
            </dd>
          </div>
        </dl>
      </div>

      <div className="absolute inset-x-0 -bottom-12">
        <div className="page-container space-y-3">
          <div role="tablist" aria-label="Stay type" className="flex justify-center gap-2">
            {tabs.map(({ id, label, icon: Icon }) => {
              const active = tab === id;
              const count = id === "all" ? stats?.total : countFor(id);
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(id)}
                  className={cn(
                    "group inline-flex h-12 cursor-pointer items-center gap-2 rounded-full px-5 text-sm font-extrabold transition-colors duration-200",
                    active
                      ? "bg-ink text-surface hover:bg-hover hover:text-white"
                      : "bg-surface/85 text-ink hover:text-hover",
                  )}
                >
                  <Icon className="size-4" />
                  {label}
                  {count !== undefined && (
                    <span
                      className={cn(
                        "rounded-full px-2 text-xs leading-5 transition-colors",
                        active
                          ? "bg-accent text-white"
                          : "text-ink-muted group-hover:bg-accent group-hover:text-white",
                      )}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 rounded-form bg-surface p-2 shadow-panel">
            <div className="flex-1 px-6 py-3">
              <p className="text-xs font-extrabold">Where</p>
              <p className="text-base text-ink-muted">City, country or region</p>
            </div>
            <div className="flex-1 border-l border-line px-6 py-3">
              <p className="text-xs font-extrabold">Dates</p>
              <p className="text-base text-ink-muted">8 Dec – 12 Dec</p>
            </div>
            <div className="flex-1 border-l border-line px-6 py-3">
              <p className="text-xs font-extrabold">Guests</p>
              <p className="text-base text-ink-muted">2 guests</p>
            </div>
            <Button size="lg" className="h-16 px-9">
              <Search className="size-4" />
              Search
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
