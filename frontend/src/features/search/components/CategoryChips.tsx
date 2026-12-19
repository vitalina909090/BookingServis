
import { cn } from "@/shared/lib/cn";
import { Chip } from "@/shared/ui/Chip";
import { CATEGORIES, isCategoryActive, toggleCategory } from "../categories";
import { icons } from "../icons";

type Props = {
  tags: string[];
  onChange: (tags: string[]) => void;
  compact?: boolean;
};

const compactChip = (active: boolean, solid = false) =>
  cn(
    "inline-flex h-[2.16rem] shrink-0 cursor-pointer items-center gap-[0.375rem] rounded-full border py-[0.28rem] pl-[0.4rem] pr-[0.87rem] text-[0.65rem] font-extrabold transition-colors duration-200",
    active
      ? solid
        ? "border-ink bg-ink text-surface hover:border-hover hover:bg-hover hover:text-white"
        : "border-accent bg-wash text-ink hover:text-hover"
      : "border-line text-ink hover:border-hover hover:text-hover",
  );

const dot = "grid size-6 place-items-center rounded-full";
const icon = "size-[0.8rem]";

export function CategoryChips({ tags, onChange, compact = false }: Props) {
  const All = icons.all;

  if (compact) {
    return (
      <div className="flex flex-nowrap gap-[0.375rem] overflow-x-auto">
        <button
          type="button"
          onClick={() => onChange([])}
          className={compactChip(tags.length === 0, true)}
        >
          <span className={cn(dot, "bg-surface text-ink")}>
            <All className={icon} />
          </span>
          All
        </button>
        {CATEGORIES.map((c) => {
          const Icon = c.icon;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => onChange(toggleCategory(c, tags))}
              className={compactChip(isCategoryActive(c, tags))}
            >
              <span className={cn(dot, "text-white", c.dot)}>
                <Icon className={icon} />
              </span>
              {c.label}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-2.5">
      <Chip
        icon={<All />}
        dotClassName="bg-line"
        solid
        active={tags.length === 0}
        onClick={() => onChange([])}
      >
        All
      </Chip>
      {CATEGORIES.map((c) => {
        const Icon = c.icon;
        return (
          <Chip
            key={c.id}
            icon={<Icon />}
            dotClassName={c.dot}
            active={isCategoryActive(c, tags)}
            onClick={() => onChange(toggleCategory(c, tags))}
          >
            {c.label}
          </Chip>
        );
      })}
    </div>
  );
}
