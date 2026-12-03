"use client";

import { Fieldset } from "@base-ui/react/fieldset";
import { Radio as BaseRadio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { createContext, useContext, type ReactNode } from "react";
import { cx } from "../lib/cx";
import { fieldLabel, ring } from "../lib/styles";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

type Variant = "list" | "cards";
const VariantContext = createContext<Variant>("list");

export type RadioGroupProps = {
  /** Names the group: "Plan". */
  legend: string;
  /** `cards` draws each choice as a bordered card, for choices that need a sentence of explanation. */
  variant?: Variant;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
  disabled?: boolean;
  children: ReactNode;
  /** Layout only. */
  className?: string;
};

/** One choice out of a few, all visible. More than about six choices is a Select. */
export function RadioGroup({ legend, variant = "list", value, defaultValue, onValueChange, name, disabled, children, className }: RadioGroupProps) {
  return (
    <VariantContext.Provider value={variant}>
      <Fieldset.Root data-kit="RadioGroup" render={<BaseRadioGroup value={value} defaultValue={defaultValue} onValueChange={onValueChange} name={name} disabled={disabled} />} className={cx("flex flex-col gap-3", className)}>
        <Fieldset.Legend className={fieldLabel}>{legend}</Fieldset.Legend>
        <div className={cx("grid gap-3", variant === "cards" ? "grid-cols-1 tablet:grid-cols-2" : "grid-cols-1")}>{children}</div>
      </Fieldset.Root>
    </VariantContext.Provider>
  );
}

export type RadioProps = {
  value: string;
  label: string;
  description?: ReactNode;
  disabled?: boolean;
};

/** One choice of a RadioGroup. The whole row, or the whole card, is the target. */
export function Radio({ value, label, description, disabled }: RadioProps) {
  const variant = useContext(VariantContext);
  return (
    <label
      data-kit="Radio"
      className={cx(
        "flex cursor-pointer items-start gap-3 has-[[data-disabled]]:cursor-not-allowed pointer-coarse:min-h-11",
        variant === "cards" && "rounded-panel border border-border-control bg-surface p-4 transition-colors duration-(--motion-duration-color) ease-hover has-[[data-checked]]:border-primary has-[[data-checked]]:bg-surface-raised has-[[data-disabled]]:bg-surface-raised",
      )}
    >
      <BaseRadio.Root
        value={value}
        disabled={disabled}
        className={cx(
          "mt-0.5 flex size-5 flex-none cursor-pointer items-center justify-center rounded-full border border-border-control bg-surface transition-colors duration-(--motion-duration-color) ease-hover data-[checked]:border-primary data-[disabled]:cursor-not-allowed data-[disabled]:border-border data-[disabled]:bg-surface-raised",
          ring,
        )}
      >
        <BaseRadio.Indicator className="size-2.5 rounded-full bg-primary data-[disabled]:bg-text-faint" />
      </BaseRadio.Root>
      <span className="flex min-w-0 flex-col">
        <span className="text-body text-text">{label}</span>
        {description ? <span className="text-meta text-text-muted">{description}</span> : null}
      </span>
    </label>
  );
}
