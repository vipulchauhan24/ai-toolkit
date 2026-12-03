"use client";

import { Field } from "@base-ui/react/field";
import { NumberField as BaseNumberField } from "@base-ui/react/number-field";
import type { ReactNode } from "react";
import { cx } from "../lib/cx";
import { iconProps, Minus, Plus } from "../lib/icons";
import { fieldBox, fieldError, fieldHeight, fieldHelp, fieldLabel, ringInset } from "../lib/styles";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type NumberFieldProps = {
  /** What the number is: "Seats". Always visible. */
  label: string;
  optional?: boolean;
  description?: ReactNode;
  error?: ReactNode;
  value?: number | null;
  defaultValue?: number;
  onValueChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Intl.NumberFormat options: a currency, a percent, a unit. */
  format?: Intl.NumberFormatOptions;
  name?: string;
  disabled?: boolean;
  size?: "sm" | "md" | "lg";
  /** Layout only. */
  className?: string;
};

const stepper = cx("flex w-9 flex-none cursor-pointer items-center justify-center self-stretch text-text-muted transition-colors duration-(--motion-duration-color) ease-hover hover:bg-surface-active hover:text-text data-[disabled]:cursor-not-allowed data-[disabled]:text-text-faint pointer-coarse:w-11", ringInset);

/** A number with a minus and a plus. Typing, the arrow keys and the buttons all work; the value stays inside min and max. */
export function NumberField({ label, optional, description, error, value, defaultValue, onValueChange, min, max, step, format, name, disabled, size = "lg", className }: NumberFieldProps) {
  return (
    <Field.Root data-kit="NumberField" invalid={Boolean(error)} disabled={disabled} className={cx("group/field flex min-w-0 flex-col gap-2", className)}>
      <BaseNumberField.Root value={value} defaultValue={defaultValue} onValueChange={onValueChange} min={min} max={max} step={step} format={format} name={name} disabled={disabled} className="flex min-w-0 flex-col gap-2">
        <Field.Label className={fieldLabel}>
          {label}
          {optional ? <span className="font-normal text-text-muted"> (optional)</span> : null}
        </Field.Label>
        <BaseNumberField.Group className={cx(fieldBox, fieldHeight[size], "overflow-hidden group-data-[invalid]/field:border-error pointer-coarse:min-h-12")}>
          <BaseNumberField.Decrement aria-label={`Decrease ${label}`} className={cx(stepper, "border-r border-border")}>
            <Minus {...iconProps} />
          </BaseNumberField.Decrement>
          <BaseNumberField.Input className="min-w-0 flex-1 self-stretch bg-transparent px-2 text-center text-body text-text tabular-nums outline-none disabled:cursor-not-allowed" />
          <BaseNumberField.Increment aria-label={`Increase ${label}`} className={cx(stepper, "border-l border-border")}>
            <Plus {...iconProps} />
          </BaseNumberField.Increment>
        </BaseNumberField.Group>
      </BaseNumberField.Root>
      {error ? (
        <Field.Error match className={fieldError}>
          {error}
        </Field.Error>
      ) : description ? (
        <Field.Description className={fieldHelp}>{description}</Field.Description>
      ) : null}
    </Field.Root>
  );
}
