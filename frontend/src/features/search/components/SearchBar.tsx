import { useCallback, useEffect, useState } from "react";
import { icons } from "../icons";
import { Button } from "@/shared/ui/Button";
import { cn } from "@/shared/lib/cn";
import { useDismiss } from "@/shared/lib/useDismiss";
import { plural } from "@/shared/utils/format";
import { formatDay } from "../dates";
import type { SearchFilters } from "../searchParams";
import { DateRangePicker } from "./DateRangePicker";
import { DestinationPicker } from "./DestinationPicker";
import { GuestsPicker } from "./GuestsPicker";

export type TripValue = Pick<
  SearchFilters,
  "where" | "checkIn" | "checkOut" | "adults" | "children" | "pets"
>;

type Panel = "where" | "dates" | "guests" | null;
type Props = {
  value: TripValue;
  onSubmit: (value: TripValue) => void;
  onDraftChange?: (draft: TripValue) => void;
};

const field = "block w-full px-[1.3rem] py-3 text-left";

function Divider() {
  return (
    <span
      aria-hidden
      className="absolute left-0 top-1/2 h-[1.9rem] w-px -translate-y-1/2 bg-line"
    />
  );
}

function toTrip(draft: TripValue): TripValue {
  const complete = draft.checkIn && draft.checkOut;
  return {
    ...draft,
    where: draft.where.trim(),
    checkIn: complete ? draft.checkIn : null,
    checkOut: complete ? draft.checkOut : null,
  };
}

export function SearchBar({ value, onSubmit, onDraftChange }: Props) {
  const [draft, setDraft] = useState<TripValue>(value);
  const [panel, setPanel] = useState<Panel>(null);

  const close = useCallback(() => setPanel(null), []);
  const ref = useDismiss<HTMLDivElement>(panel !== null, close);

  const patch = (p: Partial<TripValue>) => setDraft((d) => ({ ...d, ...p }));
  const toggle = (p: Exclude<Panel, null>) =>
    setPanel((cur) => (cur === p ? null : p));

  useEffect(() => {
    onDraftChange?.(draft);
  }, [draft, onDraftChange]);

  const submit = () => {
    setPanel(null);
    onSubmit(toTrip(draft));
  };

  const datesLabel =
    draft.checkIn && draft.checkOut
      ? `${formatDay(draft.checkIn)} – ${formatDay(draft.checkOut)}`
      : draft.checkIn
        ? `${formatDay(draft.checkIn)} – …`
        : "Add dates";

  const guests = draft.adults + draft.children;
  const guestsLabel = [
    guests ? plural(guests, "guest") : "",
    draft.pets ? plural(draft.pets, "pet") : "",
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div
      ref={ref}
      className="relative flex items-center gap-2 rounded-form bg-surface p-2 text-ink shadow-panel"
    >
      <div className="relative flex-[1.18]">
        <div className={field} onClick={() => setPanel("where")}>
          <label
            htmlFor="search-where"
            className="block text-xs font-extrabold"
          >
            Where
          </label>
          <input
            id="search-where"
            value={draft.where}
            autoComplete="off"
            placeholder="City, country or region"
            onFocus={() => setPanel("where")}
            onChange={(e) => {
              patch({ where: e.target.value });
              setPanel("where");
            }}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            className="w-full bg-transparent text-base text-ink outline-none placeholder:text-ink-muted"
          />
        </div>
        {panel === "where" && (
          <DestinationPicker
            query={draft.where}
            onPick={(name) => {
              patch({ where: name });
              setPanel("dates");
            }}
          />
        )}
      </div>

      <div className="relative flex-1">
        <Divider />
        <button
          type="button"
          className={cn(field, "cursor-pointer")}
          onClick={() => toggle("dates")}
        >
          <span className="block text-xs font-extrabold">Dates</span>
          <span
            className={cn(
              "block text-base",
              draft.checkIn ? "text-ink" : "text-ink-muted",
            )}
          >
            {datesLabel}
          </span>
        </button>
      </div>

      <div className="relative flex-[0.84]">
        <Divider />
        <button
          type="button"
          className={cn(field, "cursor-pointer")}
          onClick={() => toggle("guests")}
        >
          <span className="block text-xs font-extrabold">Guests</span>
          <span
            className={cn(
              "block text-base",
              guestsLabel ? "text-ink" : "text-ink-muted",
            )}
          >
            {guestsLabel || "Add guests"}
          </span>
        </button>
        {panel === "guests" && <GuestsPicker value={draft} onChange={patch} />}
      </div>

      <Button size="lg" className="h-16 px-[1.9rem]" onClick={submit}>
        <icons.search className="size-4" />
        Search
      </Button>

      {panel === "dates" && (
        <div className="absolute left-1/2 top-full z-30 mt-2 -translate-x-1/2">
          <DateRangePicker
            checkIn={draft.checkIn}
            checkOut={draft.checkOut}
            onChange={(checkIn, checkOut) => {
              patch({ checkIn, checkOut });
              if (checkIn && checkOut) setPanel("guests");
            }}
          />
        </div>
      )}
    </div>
  );
}
