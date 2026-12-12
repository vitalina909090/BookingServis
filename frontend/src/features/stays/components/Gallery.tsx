import { ImagePlaceholder } from "@/shared/ui/ImagePlaceholder";
import { photoUrl } from "@/shared/utils/photos";

const MAX_VISIBLE = 5;

const LAYOUTS: Record<number, string[]> = {
  1: ["col-span-4 row-span-2"],
  2: ["col-span-3 row-span-2", "col-span-1 row-span-2"],
  3: ["col-span-2 row-span-2", "col-span-2", "col-span-2"],
  4: ["col-span-2 row-span-2", "col-span-2", "col-span-1", "col-span-1"],
  5: [
    "col-span-2 row-span-2",
    "col-span-1",
    "col-span-1",
    "col-span-1",
    "col-span-1",
  ],
};

export function Gallery({ photos }: { photos: string[] }) {
  const visible = photos.slice(0, MAX_VISIBLE);

  if (visible.length === 0) {
    return (
      <div className="h-96 overflow-hidden rounded-3xl">
        <ImagePlaceholder />
      </div>
    );
  }

  const layout = LAYOUTS[visible.length];

  return (
    <div className="grid h-96 grid-cols-4 grid-rows-2 gap-1.5 overflow-hidden rounded-3xl">
      {visible.map((url, i) => (
        <div key={url} className={layout[i]}>
          <ImagePlaceholder
            src={photoUrl(
              url,
              i === 0 ? (visible.length === 1 ? 1600 : 1200) : 800,
            )}
          />
        </div>
      ))}
    </div>
  );
}
