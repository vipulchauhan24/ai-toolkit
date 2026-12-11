"use client";

import { Field } from "@base-ui/react/field";
import { OTPField } from "@base-ui/react/otp-field";
import type { ReactNode } from "react";
import { cx } from "../lib/cx";
import { fieldError, fieldHelp, fieldLabel } from "../lib/styles";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type CodeInputProps = {
  /** What the code is: "Verification code". Always visible. */
  label: string;
  /** How many characters. Six for a sign-in code. */
  length?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Called once when every slot is filled, with the whole code. */
  onComplete?: (value: string) => void;
  /** `numeric` for digits only; `alphanumeric` for letters and digits. */
  type?: "numeric" | "alphanumeric";
  description?: ReactNode;
  error?: ReactNode;
  name?: string;
  disabled?: boolean;
  autoFocus?: boolean;
  /** Layout only. */
  className?: string;
};

/** A one-time code in separate slots: typing moves on, backspace goes back, pasting fills them all. */
export function CodeInput({ label, length = 6, value, defaultValue, onValueChange, onComplete, type = "numeric", description, error, name, disabled, autoFocus, className }: CodeInputProps) {
  return (
    <Field.Root data-kit="CodeInput" invalid={Boolean(error)} disabled={disabled} className={cx("flex min-w-0 flex-col gap-2", className)}>
      <Field.Label className={fieldLabel}>{label}</Field.Label>
      <OTPField.Root length={length} value={value} defaultValue={defaultValue} onValueChange={onValueChange} onValueComplete={onComplete} validationType={type} name={name} disabled={disabled} className="flex flex-wrap items-center gap-2 pointer-coarse:gap-1">
        {Array.from({ length }, (_, index) => (
          <OTPField.Input
            key={index}
            autoFocus={autoFocus && index === 0}
            // the first slot takes its name from the label above; the others say which character they are
            aria-label={index === 0 ? undefined : `${label}, character ${index + 1} of ${length}`}
            aria-invalid={error ? true : undefined}
            className={cx(
              "size-(--control-h-lg) min-w-0 flex-1 rounded-field border border-border-control bg-surface text-center font-mono text-lead text-text tabular-nums transition-[border-color] duration-(--motion-duration-color) ease-hover focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-focus disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-raised disabled:text-text-faint pointer-coarse:size-11 pointer-coarse:flex-none",
              error ? "border-error" : null,
            )}
          />
        ))}
      </OTPField.Root>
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
