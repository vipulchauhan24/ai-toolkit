"use client";

import { Select as BaseSelect } from "@base-ui/react/select";
import { useId, type ReactNode } from "react";
import { cx } from "../lib/cx";
import { Check, ChevronsUpDown, iconProps } from "../lib/icons";
import { fieldBox, fieldError, fieldHeight, fieldHelp, fieldLabel, listItem, popup, popupMotion, positioner, ring } from "../lib/styles";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type SelectOption = { value: string; label: string; disabled?: boolean };
export type SelectGroup = { label: string; options: SelectOption[] };

export type SelectProps = {
  /** What is being chosen: "Role". Always visible. */
  label: string;
  /** A flat list of choices. */
  options?: SelectOption[];
  /** Or choices under group labels. */
  groups?: SelectGroup[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  /** Shown while nothing is chosen. It is not the label. */
  placeholder?: string;
  optional?: boolean;
  description?: ReactNode;
  error?: ReactNode;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  size?: "sm" | "md" | "lg";
  /** Opens the list at first render. For showing the list; people open it themselves. */
  defaultOpen?: boolean;
  /** Layout only. */
  className?: string;
};

/** One choice from a list of six or more. Fewer than six, all visible, is a RadioGroup. */
export function Select({ label, options, groups, value, defaultValue, onValueChange, placeholder = "Select an option", optional, description, error, name, disabled, required, size = "lg", defaultOpen, className }: SelectProps) {
  const help = useId();
  const all = groups ? groups.flatMap((g) => g.options) : (options ?? []);
  const item = (o: SelectOption) => (
    <BaseSelect.Item key={o.value} value={o.value} disabled={o.disabled} className={listItem}>
      <BaseSelect.ItemText>{o.label}</BaseSelect.ItemText>
      <BaseSelect.ItemIndicator className="ml-auto flex text-text-muted">
        <Check {...iconProps} />
      </BaseSelect.ItemIndicator>
    </BaseSelect.Item>
  );
  return (
    <div data-kit="Select" className={cx("group/field flex min-w-0 flex-col gap-2", className)} data-invalid={error ? "" : undefined}>
      <BaseSelect.Root items={all} value={value} defaultValue={defaultValue} onValueChange={onValueChange} name={name} disabled={disabled} required={required} defaultOpen={defaultOpen}>
        <BaseSelect.Label className={fieldLabel}>
          {label}
          {optional ? <span className="font-normal text-text-muted"> (optional)</span> : null}
        </BaseSelect.Label>
        <BaseSelect.Trigger aria-describedby={error || description ? help : undefined} className={cx(fieldBox, fieldHeight[size], "cursor-pointer justify-between gap-2 px-3 text-left group-data-[invalid]/field:border-error pointer-coarse:min-h-12", ring)}>
          <BaseSelect.Value placeholder={placeholder} className="min-w-0 flex-1 truncate data-[placeholder]:text-text-faint" />
          <BaseSelect.Icon className="flex flex-none text-text-muted">
            <ChevronsUpDown {...iconProps} />
          </BaseSelect.Icon>
        </BaseSelect.Trigger>
        <BaseSelect.Portal>
          <BaseSelect.Positioner sideOffset={4} alignItemWithTrigger={false} className={cx(positioner, "min-w-(--anchor-width)")}>
            <BaseSelect.Popup className={cx(popup, popupMotion, "max-h-(--available-height) overflow-y-auto p-1 outline-none")}>
              <BaseSelect.List className="outline-none">
                {groups
                  ? groups.map((g) => (
                      <BaseSelect.Group key={g.label}>
                        <BaseSelect.GroupLabel className="px-2 py-1.5 text-meta font-medium text-text-muted">{g.label}</BaseSelect.GroupLabel>
                        {g.options.map(item)}
                      </BaseSelect.Group>
                    ))
                  : all.map(item)}
              </BaseSelect.List>
            </BaseSelect.Popup>
          </BaseSelect.Positioner>
        </BaseSelect.Portal>
      </BaseSelect.Root>
      {error ? (
        <p id={help} role="alert" className={fieldError}>
          {error}
        </p>
      ) : description ? (
        <p id={help} className={fieldHelp}>
          {description}
        </p>
      ) : null}
    </div>
  );
}
