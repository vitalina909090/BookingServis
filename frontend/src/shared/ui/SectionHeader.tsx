import type { ReactNode } from "react";

type Props = { title: ReactNode; subtitle?: string; action?: ReactNode };

export function SectionHeader({ title, subtitle, action }: Props) {
  return (
    <div className="flex items-end justify-between gap-6">
      <div>
        <h2 className="text-5xl leading-tight tracking-tight">{title}</h2>
        {subtitle && <p className="mt-2 text-base text-ink-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
