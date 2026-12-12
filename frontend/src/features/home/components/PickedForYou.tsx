import { useState } from "react";
import {
  Building2, ChevronRight, Droplet, LayoutGrid, Mountain, Sun, TreePine, Umbrella, Waves,
} from "lucide-react";
import { useGetApiListings } from "@/shared/api/generated/endpoints";
import { Button } from "@/shared/ui/Button";
import { Chip } from "@/shared/ui/Chip";
import { SectionHeader } from "@/shared/ui/SectionHeader";
import { ListingTile } from "./ListingTile";

const categories = [
  { id: "sea", label: "By the sea", icon: <Waves />, dot: "bg-cat-sea" },
  { id: "mountains", label: "Mountains", icon: <Mountain />, dot: "bg-cat-mountains" },
  { id: "cities", label: "Cities", icon: <Building2 />, dot: "bg-accent" },
  { id: "forest", label: "Forest", icon: <TreePine />, dot: "bg-cat-forest" },
  { id: "lakes", label: "Lakes", icon: <Droplet />, dot: "bg-cat-lakes" },
  { id: "desert", label: "Desert", icon: <Sun />, dot: "bg-gold" },
  { id: "unusual", label: "Unusual", icon: <Umbrella />, dot: "bg-accent" },
];

export function PickedForYou() {
  const [selected, setSelected] = useState<string[]>([]);
  const { data, isPending, isError } = useGetApiListings(
    { take: 8 },
    { query: { staleTime: Infinity } },
  );

  const allSelected = selected.length === 0;

  const toggle = (id: string) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <section className="page-container">
      <SectionHeader
        title="Picked for you"
        subtitle="Explore places you might love"
        action={
          <Button variant="dark">
            See all stays
            <ChevronRight className="size-4" />
          </Button>
        }
      />

      <div className="mt-6 flex flex-wrap gap-2.5">
        <Chip
          icon={<LayoutGrid />}
          dotClassName="bg-line"
          solid={allSelected}
          active={allSelected}
          onClick={() => setSelected([])}
        >
          All
        </Chip>
        {categories.map((c) => (
          <Chip
            key={c.id}
            icon={c.icon}
            dotClassName={c.dot}
            active={selected.includes(c.id)}
            onClick={() => toggle(c.id)}
          >
            {c.label}
          </Chip>
        ))}
      </div>

      <div className="mt-6">
        {isPending && (
          <div className="grid grid-cols-4 gap-6">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="h-80 animate-pulse rounded-card bg-surface" />
            ))}
          </div>
        )}
        {isError && (
          <p className="text-base text-ink-muted">Could not load stays. Please refresh the page.</p>
        )}
        {data && data.length === 0 && (
          <p className="text-base text-ink-muted">No stays have been published yet.</p>
        )}
        {data && data.length > 0 && (
          <div className="grid grid-cols-4 gap-6">
            {data.map((l) => (
              <ListingTile key={l.id} listing={l} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
