import { useMemo, useState } from "react";
import { CalendarDays } from "lucide-react";
import { DayPicker, type DateRange } from "react-day-picker";
import "react-day-picker/style.css";
import { cn } from "@/shared/lib/cn";
import { Button } from "@/shared/ui/Button";
import { plural } from "@/shared/utils/format";
import {
  FLEX_LENGTHS,
  flexibleRange,
  formatDay,
  fromIso,
  nightsBetween,
  startOfToday,
  toIso,
  upcomingMonths,
  type FlexLengthId,
} from "../dates";

type Mode = "exact" | "flexible";

type Props = {
  checkIn: string | null;
  checkOut: string | null;
  onChange: (checkIn: string | null, checkOut: string | null) => void;
};

const MODES: { id: Mode; label: string }[] = [
  { id: "exact", label: "Exact dates" },
  { id: "flexible", label: "Flexible" },
];

export function DateRangePicker({ checkIn, checkOut, onChange }: Props) {
  const [mode, setMode] = useState<Mode>("exact");

  return (
    <div className="w-[34rem] rounded-panel border border-line bg-surface p-4 text-ink shadow-panel">
      <div
        role="tablist"
        aria-label="Date selection"
        className="mx-auto flex w-max rounded-full bg-surface-2 p-1"
      >
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={mode === m.id}
            onClick={() => setMode(m.id)}
            className={cn(
              "h-[1.8rem] cursor-pointer rounded-full px-4 text-[0.65rem] font-medium transition-colors duration-200",
              mode === m.id
                ? "bg-surface text-ink"
                : "text-ink-muted hover:text-ink",
            )}
          >
            {m.label}
          </button>
        ))}
      </div>

      {mode === "exact" ? (
        <ExactDates checkIn={checkIn} checkOut={checkOut} onChange={onChange} />
      ) : (
        <FlexibleDates onApply={onChange} />
      )}
    </div>
  );
}

function ExactDates({ checkIn, checkOut, onChange }: Props) {
  const today = startOfToday();
  const selected: DateRange | undefined = checkIn
    ? { from: fromIso(checkIn), to: checkOut ? fromIso(checkOut) : undefined }
    : undefined;

  const handleSelect = (range: DateRange | undefined, triggerDate: Date) => {
    if (checkIn && checkOut) {
      onChange(toIso(triggerDate), null);
      return;
    }
    onChange(
      range?.from ? toIso(range.from) : null,
      range?.to ? toIso(range.to) : null,
    );
  };

  return (
    <div className="date-picker mt-4">
      <DayPicker
        mode="range"
        numberOfMonths={2}
        weekStartsOn={1}
        min={1}
        selected={selected}
        onSelect={handleSelect}
        disabled={{ before: today }}
        startMonth={today}
        defaultMonth={checkIn ? fromIso(checkIn) : today}
      />
      <div className="mt-3 flex items-center justify-between text-[0.65rem]">
        <span className="text-ink-muted">
          {checkIn && checkOut
            ? `${plural(nightsBetween(checkIn, checkOut), "night")}: ${formatDay(checkIn)} – ${formatDay(checkOut)}`
            : "Select check-in and check-out dates"}
        </span>
        <button
          type="button"
          onClick={() => onChange(null, null)}
          className="cursor-pointer font-medium underline transition-colors hover:text-hover"
        >
          Clear dates
        </button>
      </div>
    </div>
  );
}

function FlexibleDates({ onApply }: { onApply: Props["onChange"] }) {
  const months = useMemo(() => upcomingMonths(), []);
  const [length, setLength] = useState<FlexLengthId>("weekend");
  const [monthKey, setMonthKey] = useState(months[0].key);

  const month = months.find((m) => m.key === monthKey) ?? months[0];
  const range = flexibleRange(length, month.start);
  const nights = nightsBetween(range.checkIn, range.checkOut);

  return (
    <div className="mt-5">
      <h3 className="font-sans text-sm font-extrabold">How long?</h3>
      <div className="mt-3 flex gap-2">
        {FLEX_LENGTHS.map((l) => (
          <button
            key={l.id}
            type="button"
            aria-pressed={length === l.id}
            onClick={() => setLength(l.id)}
            className={cn(
              "h-[2.2rem] cursor-pointer rounded-control border px-4 text-xs font-medium transition-colors duration-200",
              length === l.id
                ? "border-ink bg-ink text-surface"
                : "border-line bg-surface-2 text-ink hover:border-hover hover:text-hover",
            )}
          >
            {l.label}
          </button>
        ))}
      </div>

      <h3 className="mt-6 font-sans text-sm font-extrabold">When?</h3>
      <div className="mt-3 grid grid-cols-6 gap-2">
        {months.map((m) => (
          <button
            key={m.key}
            type="button"
            aria-pressed={monthKey === m.key}
            onClick={() => setMonthKey(m.key)}
            className={cn(
              "flex cursor-pointer flex-col items-center gap-1 rounded-xl border px-1 py-3 transition-colors duration-200",
              monthKey === m.key
                ? "border-accent bg-wash"
                : "border-line bg-surface-2 hover:border-hover",
            )}
          >
            <CalendarDays className="size-4" />
            <span className="text-xs font-medium">{m.label}</span>
            <span className="text-[0.6rem] text-ink-muted">{m.year}</span>
          </button>
        ))}
      </div>

      <div className="mt-6 flex items-center justify-between">
        <span className="text-[0.65rem] text-ink-muted">
          {plural(nights, "night")}: {formatDay(range.checkIn)} –{" "}
          {formatDay(range.checkOut)}
        </span>
        <Button
          className="h-[2.2rem] px-4 text-xs"
          onClick={() => onApply(range.checkIn, range.checkOut)}
        >
          Apply dates
        </Button>
      </div>
    </div>
  );
}
