import { ACCOMMODATION_TYPES } from "@/features/accommodations/constants";
import type { AccommodationType } from "@/shared/api/generated/model";

type Props = {
  value: AccommodationType | null | undefined;
  onChange: (type: AccommodationType) => void;
};

export function AccommodationTypePicker({ value, onChange }: Props) {
  return (
    <div className="mb-4 grid grid-cols-2 gap-3">
      {ACCOMMODATION_TYPES.map((t) => (
        <button
          key={t.value}
          type="button"
          onClick={() => onChange(t.value)}
          aria-pressed={value === t.value}
          className={`rounded border bg-white p-3 text-left ${
            value === t.value ? "border-2 border-blue-600" : ""
          }`}
        >
          <p className="font-medium">{t.label}</p>
          <p className="text-sm text-gray-600">{t.description}</p>
        </button>
      ))}
    </div>
  );
}
