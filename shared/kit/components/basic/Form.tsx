"use client";

import { Field as BaseField } from "@base-ui/react/field";
import { Fieldset as BaseFieldset } from "@base-ui/react/fieldset";
import { Form as BaseForm } from "@base-ui/react/form";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "../lib/cx";
import { fieldError, fieldHelp, fieldLabel } from "../lib/styles";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type FormProps = Omit<ComponentProps<typeof BaseForm>, "className"> & {
  /** Layout only. */
  className?: string;
};

/**
 * A form: its fields stacked 16px apart, validated on submit, with errors under the field they belong to. Pass
 * `errors` from the server ({ fieldName: "message" }) and each lands on its field. Put one primary button last.
 */
export function Form({ className, children, ...rest }: FormProps) {
  return (
    <BaseForm data-kit="Form" className={cx("flex min-w-0 flex-col gap-4", className)} {...rest}>
      {children}
    </BaseForm>
  );
}

export type FieldProps = {
  /** What the field is. Always visible. */
  label: string;
  optional?: boolean;
  /** The name the form submits and the server's errors are keyed by. */
  name?: string;
  description?: ReactNode;
  error?: ReactNode;
  /** The control. Use a kit field control (FieldControl) so the label, the help and the error are linked to it. */
  children: ReactNode;
  /** Layout only. */
  className?: string;
};

/** A label, a control, help and an error, for a control the kit has no ready-made field for. */
export function Field({ label, optional, name, description, error, children, className }: FieldProps) {
  return (
    <BaseField.Root data-kit="Field" name={name} invalid={Boolean(error)} className={cx("flex min-w-0 flex-col gap-2", className)}>
      <BaseField.Label className={fieldLabel}>
        {label}
        {optional ? <span className="font-normal text-text-muted"> (optional)</span> : null}
      </BaseField.Label>
      {children}
      {error ? (
        <BaseField.Error match className={fieldError}>
          {error}
        </BaseField.Error>
      ) : description ? (
        <BaseField.Description className={fieldHelp}>{description}</BaseField.Description>
      ) : null}
    </BaseField.Root>
  );
}

export type FieldsetProps = {
  /** Names the group: "Billing address". */
  legend: string;
  description?: ReactNode;
  children: ReactNode;
  /** Layout only. */
  className?: string;
};

/** A group of fields that belong together, with a legend. */
export function Fieldset({ legend, description, children, className }: FieldsetProps) {
  return (
    <BaseFieldset.Root data-kit="Fieldset" className={cx("flex min-w-0 flex-col gap-4", className)}>
      <div className="flex flex-col gap-1">
        <BaseFieldset.Legend className="text-lead font-semibold text-text">{legend}</BaseFieldset.Legend>
        {description ? <p className={fieldHelp}>{description}</p> : null}
      </div>
      {children}
    </BaseFieldset.Root>
  );
}

/**
 * The control inside a Field. Render the element you need through `render`, and the label, the help and the error
 * are linked to it: <FieldControl render={<input type="color" />} />.
 */
export function FieldControl(props: ComponentProps<typeof BaseField.Control>) {
  return <BaseField.Control data-kit="FieldControl" {...props} />;
}
