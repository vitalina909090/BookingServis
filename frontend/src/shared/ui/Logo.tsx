import logoUrl from "@/assets/logo/rumi.svg";
import { cn } from "@/shared/lib/cn";

export function Logo({ className }: { className?: string }) {
  return <img src={logoUrl} alt="Rumi" className={cn("h-10 w-auto", className)} />;
}
