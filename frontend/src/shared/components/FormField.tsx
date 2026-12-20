import type { ComponentProps, ReactNode } from "react";

type FieldProps = { label: string; error?: string };

export function ErrorText({ children }: { children?: ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className="text-sm text-red-500">
      {children}
    </p>
  );
}

function Field({
  label,
  error,
  htmlFor,
  children,
}: FieldProps & { htmlFor?: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <label htmlFor={htmlFor} className="block text-sm font-medium">
        {label}
      </label>
      {children}
      <ErrorText>{error}</ErrorText>
    </div>
  );
}

const controlClass =
  "w-full rounded-control border border-line bg-page px-3.5 py-2.5 text-ink placeholder:text-ink-subtle outline-none focus:border-hover";

export function FormField({
  label,
  error,
  id,
  ...props
}: ComponentProps<"input"> & FieldProps) {
  const inputId = id ?? props.name;
  return (
    <Field label={label} error={error} htmlFor={inputId}>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        className={controlClass}
        {...props}
      />
    </Field>
  );
}

export function SelectField({
  label,
  error,
  id,
  ...props
}: ComponentProps<"select"> & FieldProps) {
  const selectId = id ?? props.name;
  return (
    <Field label={label} error={error} htmlFor={selectId}>
      <select
        id={selectId}
        aria-invalid={error ? true : undefined}
        className={controlClass}
        {...props}
      />
    </Field>
  );
}

export function TextAreaField({
  label,
  error,
  id,
  ...props
}: ComponentProps<"textarea"> & FieldProps) {
  const areaId = id ?? props.name;
  return (
    <Field label={label} error={error} htmlFor={areaId}>
      <textarea
        id={areaId}
        rows={4}
        aria-invalid={error ? true : undefined}
        className={controlClass}
        {...props}
      />
    </Field>
  );
}
