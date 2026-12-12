import { Check } from "lucide-react";
import type { RoomTypeDto } from "@/shared/api/generated/model";
import { cn } from "@/shared/lib/cn";
import { ImagePlaceholder } from "@/shared/ui/ImagePlaceholder";
import { formatEuro, plural } from "@/shared/utils/format";
import { describeRoom } from "../mappers";

type Props = { rooms: RoomTypeDto[]; selectedId?: string; onSelect: (id: string) => void };

export function RoomPicker({ rooms, selectedId, onSelect }: Props) {
  return (
    <section className="border-t border-line py-6">
      <h2 className="font-sans text-base font-bold">Choose your room</h2>
      <p className="mt-1 text-xs text-ink-muted">Prices per night.</p>

      <div role="radiogroup" aria-label="Room type" className="mt-4 space-y-3">
        {rooms.map((room) => {
          const selected = room.id === selectedId;
          return (
            <button
              key={room.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onSelect(room.id)}
              className={cn(
                "flex w-full cursor-pointer items-center gap-4 rounded-xl border p-3 text-left transition-colors duration-200",
                selected
                  ? "border-accent bg-wash ring-1 ring-inset ring-accent"
                  : "border-line bg-surface hover:border-hover",
              )}
            >
              <div className="h-24 w-36 shrink-0 overflow-hidden rounded-lg">
                <ImagePlaceholder />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold">{room.name}</p>
                <p className="mt-1 text-xs text-ink-muted">{describeRoom(room)}</p>
                <p className="mt-2 text-xs text-ink-subtle">{plural(room.quantity, "room")}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-2">
                <div className="text-right">
                  <p className="font-brand text-base font-bold">
                    {room.pricePerNight !== null ? formatEuro(room.pricePerNight) : "–"}
                  </p>
                  <p className="text-xs text-ink-muted">night</p>
                </div>
                <span
                  className={cn(
                    "inline-flex h-7 items-center gap-1 rounded-lg px-3 text-xs font-extrabold",
                    selected ? "bg-accent text-white" : "border border-line text-ink",
                  )}
                >
                  {selected && <Check className="size-3.5" />}
                  {selected ? "Selected" : "Select"}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
