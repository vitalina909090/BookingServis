import type { ComponentProps, ReactNode } from "react";
import { WizardFooter } from "@/features/accommodations/wizard/WizardFooter";
import { ErrorText } from "@/shared/components/FormField";

type Props = ComponentProps<typeof WizardFooter> & {
  onSubmit: ComponentProps<"form">["onSubmit"];
  isError: boolean;
  children?: ReactNode;
};

export function StepForm({ onSubmit, isError, children, ...footer }: Props) {
  return (
    <form onSubmit={onSubmit} className="space-y-3" noValidate>
      {children}
      {isError && <ErrorText>Could not save. Try again.</ErrorText>}
      <WizardFooter {...footer} />
    </form>
  );
}
