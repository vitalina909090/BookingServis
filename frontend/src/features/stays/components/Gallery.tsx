import { ImagePlaceholder } from "@/shared/ui/ImagePlaceholder";

export function Gallery() {
  return (
    <div className="grid h-96 grid-cols-4 grid-rows-2 gap-1.5 overflow-hidden rounded-3xl">
      <div className="col-span-2 row-span-2">
        <ImagePlaceholder />
      </div>
      {[0, 1, 2, 3].map((i) => (
        <div key={i}>
          <ImagePlaceholder />
        </div>
      ))}
    </div>
  );
}
