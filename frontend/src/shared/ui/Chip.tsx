import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: ReactNode;

  dotClassName?: string;

  active?: boolean;

  solid?: boolean;
};

export function Chip({
  icon,
  dotClassName,
  active,
  solid,
  className,
  children,
  type = "button",
  ...props
}: Props) {
  return (
    <button
      type={type}
      aria-pressed={active}
      className={cn(
        "inline-flex cursor-pointer items-center gap-2 rounded-full border p-1.5 pr-4 text-sm font-bold transition-colors duration-200 hover:border-hover",
        solid ? "border-ink bg-ink text-surface" : "border-line text-ink",
        active && "border-hover",
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          "grid size-8 place-items-center rounded-full text-white [&>svg]:size-4",
          solid ? "bg-page" : dotClassName,
        )}
      >
        {icon}
      </span>
      {children}
    </button>
  );
}
