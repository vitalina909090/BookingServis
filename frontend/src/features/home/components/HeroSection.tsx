import { useCallback, useRef } from "react";
import { useNavigate } from "react-router";
import { SearchBar, type TripValue } from "@/features/search/components/SearchBar";
import { StayTypeTabs } from "@/features/search/components/StayTypeTabs";
import { DEFAULT_FILTERS, searchUrl } from "@/features/search/searchParams";
import { typesForTab } from "@/features/search/stayTabs";
import { useHomeStats } from "../useHomeStats";
import { HeroSlideshow } from "./HeroSlideshow";

const number = (value: number | undefined) =>
  value === undefined ? "–" : value.toLocaleString("en-US");

export function HeroSection() {
  const { stats } = useHomeStats();
  const navigate = useNavigate();
  const draft = useRef<TripValue>(DEFAULT_FILTERS);
  const keepDraft = useCallback((value: TripValue) => {
    draft.current = value;
  }, []);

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
          Homes, flats and unusual stays across Europe and beyond. The full
          price is shown upfront, nothing added at the last step.
        </p>
        <dl className="mt-14 flex gap-10">
          <div>
            <dt className="font-display text-3xl font-bold leading-none">
              {number(stats?.total)}
            </dt>
            <dd className="mt-2 text-sm leading-tight text-ink-muted">
              stays
              <br />
              listed
            </dd>
          </div>
          <div>
            <dt className="font-display text-3xl font-bold leading-none">
              {number(stats?.countries)}
            </dt>
            <dd className="mt-2 text-sm leading-tight text-ink-muted">
              countries
              <br />
              to visit
            </dd>
          </div>
        </dl>
      </div>

      <div className="absolute inset-x-0 -bottom-12 z-20">
        <div className="page-container space-y-3">
          <StayTypeTabs
            value="all"
            onChange={(tab) =>
              navigate(
                searchUrl({
                  ...draft.current,
                  where: draft.current.where.trim(),
                  types: typesForTab(tab),
                }),
              )
            }
          />
          <SearchBar
            value={DEFAULT_FILTERS}
            onSubmit={(trip) => navigate(searchUrl(trip))}
            onDraftChange={keepDraft}
          />
        </div>
      </div>
    </section>
  );
}
