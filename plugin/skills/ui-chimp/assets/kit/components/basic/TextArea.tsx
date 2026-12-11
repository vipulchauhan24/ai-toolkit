"use client";

import { Field } from "@base-ui/react/field";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cx } from "../lib/cx";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type TextAreaProps = Omit<ComponentPropsWithoutRef<"textarea">, "className"> & {
  /** What the field is. Always shown above it. */
  label: string;
  /** Marks the field as not needed, in the label. */
  optional?: boolean;
  /** One line of help under the field. */
  description?: ReactNode;
  /** Replaces the description when something is wrong: say what happened and what to do. */
  error?: ReactNode;
  /** Layout only: margin, grid placement, width. */
  className?: string;
};

/** A labelled text area. It grows with its text, from three lines to sixteen, then scrolls. */
export function TextArea({ label, optional, description, error, className, disabled, ...textarea }: TextAreaProps) {
  return (
    <Field.Root data-kit="TextArea" invalid={Boolean(error)} disabled={disabled} className={cx("group/field flex min-w-0 flex-col gap-2", className)}>
      <Field.Label className="text-body font-medium text-text">
        {label}
        {optional ? <span className="font-normal text-text-muted"> (optional)</span> : null}
      </Field.Label>
      <Field.Control
        render={<textarea />}
        className="field-sizing-content min-h-20 max-h-64 w-full resize-y rounded-field border border-border-control bg-surface px-3 py-2 text-body text-text transition-[border-color] duration-(--motion-duration-color) ease-hover placeholder:text-text-faint focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-focus read-only:text-text-muted disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-raised disabled:text-text-faint data-[invalid]:border-error"
        // Field.Control is typed for an <input>; rendered as a <textarea> it takes the same props
        {...(textarea as unknown as ComponentPropsWithoutRef<typeof Field.Control>)}
      />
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
