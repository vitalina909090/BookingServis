type Option = { id: string; label: string };

type Props = {
  options: Option[];
  selected: string[];
  onChange: (ids: string[]) => void;
  max?: number;
};

export function CheckboxGroup({ options, selected, onChange, max }: Props) {
  const toggle = (id: string) =>
    onChange(
      selected.includes(id)
        ? selected.filter((x) => x !== id)
        : [...selected, id],
    );

  return (
    <div className="flex flex-wrap gap-x-4 gap-y-2">
      {options.map((o) => {
        const checked = selected.includes(o.id);
        const limitReached = max !== undefined && selected.length >= max;
        return (
          <label key={o.id} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={checked}
              disabled={!checked && limitReached}
              onChange={() => toggle(o.id)}
            />
            {o.label}
          </label>
        );
      })}
    </div>
  );
}
