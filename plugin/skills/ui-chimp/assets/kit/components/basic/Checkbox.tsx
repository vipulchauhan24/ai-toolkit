"use client";

import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";
import { Fieldset } from "@base-ui/react/fieldset";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "../lib/cx";
import { Check, iconProps, Minus } from "../lib/icons";
import { fieldLabel, ring } from "../lib/styles";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type CheckboxProps = Omit<ComponentProps<typeof BaseCheckbox.Root>, "children" | "className"> & {
  /** What ticking it means. Always visible; the whole row is the target. */
  label: string;
  /** One line under the label. */
  description?: ReactNode;
  /** Layout only. */
  className?: string;
};

/** A tick box with its label. `indeterminate` shows a dash: some of the items it stands for are chosen. */
export function Checkbox({ label, description, indeterminate, className, ...root }: CheckboxProps) {
  return (
    <label data-kit="Checkbox" className={cx("flex cursor-pointer items-start gap-3 has-[[data-disabled]]:cursor-not-allowed pointer-coarse:min-h-11", className)}>
      <BaseCheckbox.Root
        indeterminate={indeterminate}
        className={cx(
          "mt-0.5 flex size-5 flex-none cursor-pointer items-center justify-center rounded-chip border border-border-control bg-surface text-primary-text transition-colors duration-(--motion-duration-color) ease-hover data-[checked]:border-primary data-[checked]:bg-primary data-[indeterminate]:border-primary data-[indeterminate]:bg-primary data-[disabled]:cursor-not-allowed data-[disabled]:border-border data-[disabled]:bg-surface-raised data-[disabled]:data-[checked]:text-text-faint",
          ring,
        )}
        {...root}
      >
        <BaseCheckbox.Indicator className="flex">{indeterminate ? <Minus {...iconProps} size={14} /> : <Check {...iconProps} size={14} />}</BaseCheckbox.Indicator>
      </BaseCheckbox.Root>
      <span className="flex min-w-0 flex-col">
        <span className="text-body text-text">{label}</span>
        {description ? <span className="text-meta text-text-muted">{description}</span> : null}
      </span>
    </label>
  );
}

export type CheckboxGroupProps = {
  /** Names the group: "Notify me about". */
  legend: string;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  children: ReactNode;
  /** Layout only. */
  className?: string;
};

/** Several checkboxes that answer one question, with a legend. The group's value is the list of ticked values. */
export function CheckboxGroup({ legend, value, defaultValue, onValueChange, children, className }: CheckboxGroupProps) {
  return (
    <Fieldset.Root data-kit="CheckboxGroup" render={<BaseCheckboxGroup value={value} defaultValue={defaultValue} onValueChange={onValueChange} />} className={cx("flex flex-col gap-3", className)}>
      <Fieldset.Legend className={fieldLabel}>{legend}</Fieldset.Legend>
      {children}
    </Fieldset.Root>
  );
}
