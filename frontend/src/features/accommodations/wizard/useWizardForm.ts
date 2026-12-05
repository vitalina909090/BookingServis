import { zodResolver } from "@hookform/resolvers/zod";
import { useRef, type BaseSyntheticEvent } from "react";
import {
  useForm,
  type DefaultValues,
  type FieldValues,
  type Resolver,
} from "react-hook-form";
import type { ZodType } from "zod";

export type SubmitMode = "next" | "draft";

type Options<T extends FieldValues> = {
  schema: ZodType;
  draftSchema: ZodType;
  defaultValues: DefaultValues<T>;
};

export function useWizardForm<T extends FieldValues>({
  schema,
  draftSchema,
  defaultValues,
}: Options<T>) {
  const modeRef = useRef<SubmitMode>("next");

  const resolver: Resolver<T> = (values, context, options) => {
    const active = modeRef.current === "draft" ? draftSchema : schema;
    const run = zodResolver(active as never) as unknown as Resolver<T>;
    return run(values, context, options);
  };

  const form = useForm<T>({ resolver, defaultValues });

  const submit =
    (mode: SubmitMode, onValid: (values: T) => void) =>
    (e?: BaseSyntheticEvent) => {
      modeRef.current = mode;
      return form.handleSubmit(onValid)(e);
    };

  return { ...form, submit };
}