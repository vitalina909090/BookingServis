import { Minus, Plus } from "lucide-react";
import { MAX_GUESTS, MAX_PETS } from "../searchParams";

type Value = { adults: number; children: number; pets: number };
type Props = { value: Value; onChange: (patch: Partial<Value>) => void };

function Counter({
  value,
  onDec,
  onInc,
  decDisabled,
  incDisabled,
  label,
}: {
  value: number;
  onDec: () => void;
  onInc: () => void;
  decDisabled: boolean;
  incDisabled: boolean;
  label: string;
}) {
  const btn =
    "grid size-8 cursor-pointer place-items-center rounded-full border border-line transition-colors hover:border-hover hover:text-hover disabled:pointer-events-none disabled:opacity-40";
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        aria-label={`Fewer ${label}`}
        className={btn}
        disabled={decDisabled}
        onClick={onDec}
      >
        <Minus className="size-3.5" />
      </button>
      <span className="w-4 text-center text-sm font-extrabold">{value}</span>
      <button
        type="button"
        aria-label={`More ${label}`}
        className={btn}
        disabled={incDisabled}
        onClick={onInc}
      >
        <Plus className="size-3.5" />
      </button>
    </div>
  );
}

export function GuestsPicker({ value, onChange }: Props) {
  const total = value.adults + value.children;
  const full = total >= MAX_GUESTS;

  return (
    <div className="absolute left-0 top-full z-30 mt-2 w-72 rounded-panel border border-line bg-surface p-5 shadow-panel">
      <div className="divide-y divide-line">
        <div className="flex items-center justify-between pb-3">
          <div>
            <p className="text-sm font-extrabold">Adults</p>
            <p className="text-xs text-ink-muted">Ages 13 or above</p>
          </div>
          <Counter
            label="adults"
            value={value.adults}
            decDisabled={value.adults <= (value.children > 0 ? 1 : 0)}
            incDisabled={full}
            onDec={() => onChange({ adults: value.adults - 1 })}
            onInc={() => onChange({ adults: value.adults + 1 })}
          />
        </div>
        <div className="flex items-center justify-between py-3">
          <div>
            <p className="text-sm font-extrabold">Children</p>
            <p className="text-xs text-ink-muted">Ages 2–12</p>
          </div>
          <Counter
            label="children"
            value={value.children}
            decDisabled={value.children <= 0}
            incDisabled={full}
            onDec={() => onChange({ children: value.children - 1 })}
            onInc={() =>
              onChange({
                children: value.children + 1,
                adults: Math.max(1, value.adults),
              })
            }
          />
        </div>
        <div className="flex items-center justify-between pt-3">
          <div>
            <p className="text-sm font-extrabold">Pets</p>
            <p className="text-xs text-ink-muted">Dogs and cats</p>
          </div>
          <Counter
            label="pets"
            value={value.pets}
            decDisabled={value.pets <= 0}
            incDisabled={value.pets >= MAX_PETS}
            onDec={() => onChange({ pets: value.pets - 1 })}
            onInc={() => onChange({ pets: value.pets + 1 })}
          />
        </div>
      </div>
      <p className="mt-4 border-t border-line pt-3 text-xs text-ink-muted">
        Up to {MAX_GUESTS} guests. Infants under 2 don't count.
      </p>
    </div>
  );
}
