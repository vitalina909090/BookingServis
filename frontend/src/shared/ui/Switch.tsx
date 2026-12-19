import { cn } from "@/shared/lib/cn";

type Props = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
};

export function Switch({ checked, onChange, label }: Props) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-[1.3rem] w-[2.3rem] shrink-0 cursor-pointer rounded-full transition-colors duration-200",
        checked ? "bg-accent" : "bg-line",
      )}
    >
      <span
        className={cn(
          "absolute left-[0.15rem] top-[0.15rem] size-[1rem] rounded-full bg-white transition-transform duration-200",
          checked && "translate-x-[1rem]",
        )}
      />
    </button>
  );
}
