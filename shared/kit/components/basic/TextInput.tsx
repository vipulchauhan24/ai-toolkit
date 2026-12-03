"use client";

import { Field } from "@base-ui/react/field";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cx } from "../lib/cx";
import { variants } from "../lib/variants";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

// The box: a border, a ground and a focus ring around the whole row, so a prefix and a suffix sit inside it.
const box = variants({
  base: "flex w-full items-center rounded-field border border-border-control bg-surface text-body text-text transition-[border-color,box-shadow] duration-(--motion-duration-color) ease-hover focus-within:outline-2 focus-within:outline-offset-0 focus-within:outline-focus group-data-[invalid]/field:border-error group-data-[disabled]/field:cursor-not-allowed group-data-[disabled]/field:border-border group-data-[disabled]/field:bg-surface-raised group-data-[disabled]/field:text-text-faint pointer-coarse:min-h-12",
  variants: {
    size: { sm: "h-(--control-h-sm)", md: "h-(--control-h-md)", lg: "h-(--control-h-lg)" },
  },
  defaults: { size: "lg" },
});

const control = "min-w-0 flex-1 self-stretch bg-transparent px-3 text-body text-text outline-none placeholder:text-text-faint disabled:cursor-not-allowed read-only:text-text-muted";

export type TextInputProps = Omit<ComponentPropsWithoutRef<"input">, "className" | "size" | "prefix"> & {
  /** What the field is. Always shown above it; a placeholder never stands in for it. */
  label: string;
  /** Marks the field as not needed, in the label. Mark the optional fields, not the required ones. */
  optional?: boolean;
  /** One line of help under the field. */
  description?: ReactNode;
  /** Replaces the description when something is wrong: say what happened and what to do. */
  error?: ReactNode;
  /** Text or an icon inside the box, before the value (a currency sign, a search icon). */
  prefix?: ReactNode;
  /** Text or an icon inside the box, after the value (a unit, a button). */
  suffix?: ReactNode;
  /** `lg` for form fields (40px), `md` for toolbars and filters (34px), `sm` for dense rows (28px). */
  size?: "sm" | "md" | "lg";
  /** Layout only: margin, grid placement, width. */
  className?: string;
};

/** A labelled text field with help, an error, and room for a prefix and a suffix. */
export function TextInput({ label, optional, description, error, prefix, suffix, size, className, disabled, ...input }: TextInputProps) {
  return (
    <Field.Root data-kit="TextInput" invalid={Boolean(error)} disabled={disabled} className={cx("group/field flex min-w-0 flex-col gap-2", className)}>
      <Field.Label className="text-body font-medium text-text">
        {label}
        {optional ? <span className="font-normal text-text-muted"> (optional)</span> : null}
      </Field.Label>
      <div className={box({ size })}>
        {prefix ? <span className="flex shrink-0 items-center pl-3 text-text-muted">{prefix}</span> : null}
        <Field.Control className={control} {...input} />
        {suffix ? <span className="flex shrink-0 items-center pr-3 text-text-muted">{suffix}</span> : null}
      </div>
      {error ? (
        <Field.Error match className="text-meta text-error">
          {error}
        </Field.Error>
      ) : description ? (
        <Field.Description className="text-meta text-text-muted">{description}</Field.Description>
      ) : null}
    </Field.Root>
  );
}
