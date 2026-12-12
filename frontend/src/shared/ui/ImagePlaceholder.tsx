import { ImageIcon } from "lucide-react";
import { cn } from "@/shared/lib/cn";

export function ImagePlaceholder({
  src,
  alt = "",
  className,
}: {
  src?: string;
  alt?: string;
  className?: string;
}) {
  if (src) return <img src={src} alt={alt} className={cn("size-full object-cover", className)} />;
  return (
    <div aria-hidden className={cn("grid size-full place-items-center bg-surface-2 text-line", className)}>
      <ImageIcon className="size-10" strokeWidth={1.25} />
    </div>
  );
}
