import { ChevronRight } from "lucide-react";
import { useNavigate } from "react-router";
import { StayCard } from "@/features/listings/components/StayCard";
import { CategoryChips } from "@/features/search/components/CategoryChips";
import { searchUrl } from "@/features/search/searchParams";
import { useGetApiListingsSearch } from "@/shared/api/generated/endpoints";
import { Button } from "@/shared/ui/Button";
import { SectionHeader } from "@/shared/ui/SectionHeader";

export function PickedForYou() {
  const navigate = useNavigate();
  const { data, isPending, isError } = useGetApiListingsSearch(
    { PageSize: 8 },
    { query: { staleTime: Infinity } },
  );

  return (
    <section className="page-container">
      <SectionHeader
        title="Picked for you"
        subtitle="Explore places you might love"
        action={
          <Button variant="dark" onClick={() => navigate(searchUrl())}>
            See all stays
            <ChevronRight className="size-4" />
          </Button>
        }
      />

      <div className="mt-6">
        <CategoryChips
          tags={[]}
          onChange={(tags) => navigate(searchUrl({ tags }))}
        />
      </div>

      <div className="mt-6">
        {isPending && (
          <div className="grid grid-cols-4 gap-6">
            {Array.from({ length: 8 }, (_, i) => (
              <div
                key={i}
                className="h-80 animate-pulse rounded-card bg-surface"
              />
            ))}
          </div>
        )}
        {isError && (
          <p className="text-base text-ink-muted">
            Could not load stays. Please refresh the page.
          </p>
        )}
        {data && data.items.length === 0 && (
          <p className="text-base text-ink-muted">
            No stays have been published yet.
          </p>
        )}
        {data && data.items.length > 0 && (
          <div className="grid grid-cols-4 gap-6">
            {data.items.map((item) => (
              <StayCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
