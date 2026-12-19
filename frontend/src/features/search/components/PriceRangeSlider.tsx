import { cn } from "@/shared/lib/cn";

type Props = {
  counts: number[];
  cap: number;
  min: number;
  max: number;
  onChange: (min: number, max: number) => void;
  onCommit: () => void;
};

const GAP = 5;

const thumb =
  "pointer-events-none absolute inset-0 h-5 w-full appearance-none bg-transparent " +
  "[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-white " +
  "[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-white";

export function PriceRangeSlider({
  counts,
  cap,
  min,
  max,
  onChange,
  onCommit,
}: Props) {
  const peak = Math.max(1, ...counts);
  const step = cap / counts.length;
  const left = (min / cap) * 100;
  const right = (max / cap) * 100;

  return (
    <div>
      <div className="flex h-20 items-end gap-1">
        {counts.map((count, i) => {
          const from = i * step;
          const to = (i + 1) * step;
          const inRange = to > min && from < max;
          return (
            <div
              key={i}
              className={cn(
                "flex-1 rounded-t-sm",
                inRange ? "bg-accent" : "bg-line",
              )}
              style={{ height: `${Math.max(4, (count / peak) * 100)}%` }}
            />
          );
        })}
      </div>

      <div className="relative mt-2 h-5">
        <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-line" />
        <div
          className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-accent"
          style={{ left: `${left}%`, width: `${right - left}%` }}
        />
        <input
          type="range"
          aria-label="Minimum price"
          min={0}
          max={cap}
          step={GAP}
          value={min}
          onChange={(e) =>
            onChange(Math.min(Number(e.target.value), max - GAP), max)
          }
          onPointerUp={onCommit}
          onKeyUp={onCommit}
          onBlur={onCommit}
          className={cn(thumb, min > cap - 25 ? "z-30" : "z-10")}
        />
        <input
          type="range"
          aria-label="Maximum price"
          min={0}
          max={cap}
          step={GAP}
          value={max}
          onChange={(e) =>
            onChange(min, Math.max(Number(e.target.value), min + GAP))
          }
          onPointerUp={onCommit}
          onKeyUp={onCommit}
          onBlur={onCommit}
          className={cn(thumb, "z-20")}
        />
      </div>

      <div className="mt-3 flex justify-between text-sm font-extrabold">
        <span>€{min}</span>
        <span>
          €{max}
          {max >= cap ? "+" : ""}
        </span>
      </div>
    </div>
  );
}
