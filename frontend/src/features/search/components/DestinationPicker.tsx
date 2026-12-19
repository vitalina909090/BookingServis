import { keepPreviousData } from "@tanstack/react-query";
import { MapPin } from "lucide-react";
import { useGetApiListingsDestinations } from "@/shared/api/generated/endpoints";
import { useDebounced } from "@/shared/lib/useDebounced";
import { plural } from "@/shared/utils/format";

type Props = { query: string; onPick: (name: string) => void };

export function DestinationPicker({ query, onPick }: Props) {
  const q = useDebounced(query.trim(), 250);
  const { data } = useGetApiListingsDestinations(
    { q: q || undefined },
    { query: { placeholderData: keepPreviousData } },
  );

  const trending = q === "";

  return (
    <div className="absolute left-0 top-full z-30 mt-2 w-80 rounded-panel border border-line bg-surface p-4 shadow-panel">
      {trending && (
        <p className="mb-2 text-sm font-extrabold">Trending destinations</p>
      )}

      {data && data.length === 0 && (
        <p className="px-2 py-3 text-sm text-ink-muted">
          No matching places. Press Search to try anyway.
        </p>
      )}

      <ul>
        {data?.map((d) => (
          <li key={`${d.kind}-${d.name}-${d.country ?? ""}`}>
            <button
              type="button"
              onClick={() => onPick(d.name)}
              className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-wash"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-wash text-accent">
                <MapPin className="size-4" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-extrabold">
                  {d.name}
                </span>
                <span className="block text-xs text-ink-muted">
                  {d.kind === "City" && d.country ? `${d.country} · ` : ""}
                  {plural(d.staysCount, "stay")}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
