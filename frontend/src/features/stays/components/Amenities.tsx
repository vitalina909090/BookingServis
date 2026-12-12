import type { AmenityDto } from "@/shared/api/generated/model";
import { amenityIcon } from "../amenityIcons";

export function Amenities({ amenities }: { amenities: AmenityDto[] }) {
  const items = amenities.filter((a) => a.group !== "Safety");
  if (items.length === 0) return null;

  return (
    <section className="border-t border-line py-6">
      <h2 className="font-sans text-base font-bold">What this place offers</h2>
      <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3.5">
        {items.map((a) => {
          const Icon = amenityIcon(a.code);
          return (
            <li key={a.id} className="flex items-center gap-3 text-xs">
              <Icon className="size-4 text-ink-subtle" />
              {a.name}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
