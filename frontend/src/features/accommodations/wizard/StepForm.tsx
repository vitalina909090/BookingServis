import type { ComponentProps, ReactNode } from "react";
import { SaveError } from "@/features/accommodations/components/SaveError";
import { WizardFooter } from "@/features/accommodations/wizard/WizardFooter";

type Props = ComponentProps<typeof WizardFooter> & {
  onSubmit: ComponentProps<"form">["onSubmit"];
  error: unknown;
  children?: ReactNode;
};

export function StepForm({ onSubmit, error, children, ...footer }: Props) {
  return (
    <form onSubmit={onSubmit} className="space-y-3" noValidate>
      {children}
      <SaveError error={error} />
      <WizardFooter {...footer} />
    </form>
  );
}
