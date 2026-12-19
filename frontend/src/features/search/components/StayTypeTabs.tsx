import { useHomeStats } from "@/features/home/useHomeStats";
import { cn } from "@/shared/lib/cn";
import type { StayTab } from "../stayTabs";
import { icons, type IconComponent } from "../icons";

const tabs: { id: StayTab; label: string; icon: IconComponent }[] = [
  { id: "all", label: "All stays", icon: icons.all },
  { id: "homes", label: "Homes", icon: icons.homes },
  { id: "apartments", label: "Apartments", icon: icons.apartments },
  { id: "hotels", label: "Hotels", icon: icons.hotels },
];

type Props = { value: StayTab | null; onChange: (tab: StayTab) => void };

export function StayTypeTabs({ value, onChange }: Props) {
  const { stats } = useHomeStats();

  return (
    <div
      role="tablist"
      aria-label="Stay type"
      className="flex justify-center gap-2"
    >
      {tabs.map(({ id, label, icon: Icon }) => {
        const active = value === id;
        const count = id === "all" ? stats?.total : stats?.groups[id];
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(id)}
            className={cn(
              "group inline-flex h-12 cursor-pointer items-center gap-2 rounded-full px-5 text-sm font-extrabold transition-colors duration-200",
              active
                ? "bg-ink text-surface hover:bg-hover hover:text-white"
                : "bg-surface/85 text-ink hover:text-hover",
            )}
          >
            <Icon className="size-5" />
            {label}
            {count !== undefined && (
              <span
                className={cn(
                  "rounded-full px-2 text-xs leading-5 transition-colors",
                  active
                    ? "bg-accent text-white"
                    : "text-ink-muted group-hover:bg-accent group-hover:text-white",
                )}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
