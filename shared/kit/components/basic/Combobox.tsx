"use client";

import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { useId, type ReactNode } from "react";
import { cx } from "../lib/cx";
import { Check, ChevronDown, iconProps, X } from "../lib/icons";
import { fieldBox, fieldError, fieldHeight, fieldHelp, fieldLabel, listItem, popup, popupMotion, positioner, ring } from "../lib/styles";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type ComboboxOption = { value: string; label: string };

type Shared = {
  /** What is being chosen: "Assignee". Always visible. */
  label: string;
  options: ComboboxOption[];
  /** Shown while nothing is typed. It is not the label. */
  placeholder?: string;
  /** Shown in the list when nothing matches what was typed. */
  emptyText?: string;
  optional?: boolean;
  description?: ReactNode;
  error?: ReactNode;
  name?: string;
  disabled?: boolean;
  size?: "sm" | "md" | "lg";
  /** Opens the list at first render. For showing the list; people open it themselves. */
  defaultOpen?: boolean;
  /** Layout only. */
  className?: string;
};

export type ComboboxProps =
  | (Shared & { multiple?: false; value?: string | null; defaultValue?: string | null; onValueChange?: (value: string | null) => void })
  | (Shared & { multiple: true; value?: string[]; defaultValue?: string[]; onValueChange?: (value: string[]) => void });

const clearButton = cx("flex size-6 flex-none cursor-pointer items-center justify-center rounded-chip text-text-muted hover:bg-surface-active hover:text-text pointer-coarse:size-11", ring);

/** Search a list and pick from it: one value, or several shown as removable chips. Use it when the list is long enough to search. */
export function Combobox(props: ComboboxProps) {
  const { label, options, placeholder = "Search", emptyText = "No matches", optional, description, error, name, disabled, size = "lg", defaultOpen, className } = props;
  const help = useId();
  const inputId = useId();
  const find = (v: string) => options.find((o) => o.value === v);
  const pick = (v: string | null | undefined) => (v == null ? null : (find(v) ?? null));
  const picks = (v: string[] | undefined) => v?.map(find).filter((o): o is ComboboxOption => Boolean(o));

  const list = (
    <BaseCombobox.Portal>
      <BaseCombobox.Positioner sideOffset={4} className={cx(positioner, "min-w-(--anchor-width)")}>
        <BaseCombobox.Popup className={cx(popup, popupMotion, "outline-none")}>
          <BaseCombobox.Empty className="px-3 py-2 text-body text-text-muted empty:hidden">{emptyText}</BaseCombobox.Empty>
          <BaseCombobox.List className="max-h-(--available-height) overflow-y-auto p-1 outline-none">
            {(item: ComboboxOption) => (
              <BaseCombobox.Item key={item.value} value={item} className={listItem}>
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                <BaseCombobox.ItemIndicator className="flex text-text-muted">
                  <Check {...iconProps} />
                </BaseCombobox.ItemIndicator>
              </BaseCombobox.Item>
            )}
          </BaseCombobox.List>
        </BaseCombobox.Popup>
      </BaseCombobox.Positioner>
    </BaseCombobox.Portal>
  );

  const input = "min-w-0 flex-1 self-stretch bg-transparent px-3 text-body text-text outline-none placeholder:text-text-faint disabled:cursor-not-allowed";
  const trigger = (
    <BaseCombobox.Trigger aria-label={`Show ${label} options`} className={cx("mr-1 flex size-6 flex-none cursor-pointer items-center justify-center rounded-chip text-text-muted hover:bg-surface-active pointer-coarse:size-11", ring)}>
      <ChevronDown {...iconProps} />
    </BaseCombobox.Trigger>
  );
  const frame = cx(fieldBox, "group-data-[invalid]/field:border-error");

  const head = (
    <label htmlFor={inputId} className={fieldLabel}>
      {label}
      {optional ? <span className="font-normal text-text-muted"> (optional)</span> : null}
    </label>
  );
  const foot = error ? (
    <p id={help} role="alert" className={fieldError}>
      {error}
    </p>
  ) : description ? (
    <p id={help} className={fieldHelp}>
      {description}
    </p>
  ) : null;

  if (props.multiple) {
    return (
      <div data-kit="Combobox" data-invalid={error ? "" : undefined} className={cx("group/field flex min-w-0 flex-col gap-2", className)}>
        <BaseCombobox.Root items={options} multiple value={picks(props.value)} defaultValue={picks(props.defaultValue)} onValueChange={(v: ComboboxOption[]) => props.onValueChange?.(v.map((o) => o.value))} name={name} disabled={disabled} defaultOpen={defaultOpen}>
          {head}
          <BaseCombobox.Chips className={cx(frame, "min-h-(--control-h-lg) flex-wrap items-center gap-1 p-1")}>
            <BaseCombobox.Value>
              {(selected: ComboboxOption[]) => (
                <>
                  {selected.map((o) => (
                    <BaseCombobox.Chip key={o.value} className="inline-flex h-6 flex-none items-center gap-1 pointer-coarse:h-11 rounded-chip border border-border bg-surface-raised pl-2 text-meta text-text">
                      {o.label}
                      <BaseCombobox.ChipRemove aria-label={`Remove ${o.label}`} className={cx("flex size-5 cursor-pointer items-center justify-center rounded-chip text-text-muted hover:bg-surface-active hover:text-text pointer-coarse:size-11", ring)}>
                        <X {...iconProps} size={12} />
                      </BaseCombobox.ChipRemove>
                    </BaseCombobox.Chip>
                  ))}
                  <BaseCombobox.Input id={inputId} aria-describedby={foot ? help : undefined} placeholder={selected.length ? "" : placeholder} className={cx(input, "min-w-24 px-2 pointer-coarse:min-h-11")} />
                </>
              )}
            </BaseCombobox.Value>
            {trigger}
          </BaseCombobox.Chips>
          {list}
        </BaseCombobox.Root>
        {foot}
      </div>
    );
  }

  return (
    <div data-kit="Combobox" data-invalid={error ? "" : undefined} className={cx("group/field flex min-w-0 flex-col gap-2", className)}>
      <BaseCombobox.Root items={options} value={pick(props.value)} defaultValue={pick(props.defaultValue)} onValueChange={(v: ComboboxOption | null) => props.onValueChange?.(v ? v.value : null)} name={name} disabled={disabled} defaultOpen={defaultOpen}>
        {head}
        <div className={cx(frame, fieldHeight[size], "pointer-coarse:min-h-12")}>
          <BaseCombobox.Input id={inputId} aria-describedby={foot ? help : undefined} placeholder={placeholder} className={input} />
          <BaseCombobox.Clear aria-label={`Clear ${label}`} className={clearButton}>
            <X {...iconProps} />
          </BaseCombobox.Clear>
          {trigger}
        </div>
        {list}
      </BaseCombobox.Root>
      {foot}
    </div>
  );
}
