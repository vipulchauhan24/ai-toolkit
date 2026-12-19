"use client";

import type { ReactNode } from "react";
import { cx } from "../lib/cx";
import { ChevronDown, iconProps, Plus } from "../lib/icons";
import type { MenuEntry } from "../lib/menu-items";
import { Button } from "../basic/Button";
import { Menu } from "../basic/Menu";
import { Tag } from "../basic/Tag";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type FilterField = {
  id: string;
  /** "Status", "Owner". */
  label: string;
  options: { value: string; label: string }[];
};

export type AppliedFilter = { field: string; value: string };

export type SavedView = { id: string; label: string };

export type FilterBarProps = {
  fields: FilterField[];
  applied: AppliedFilter[];
  onAdd: (field: string, value: string) => void;
  onRemove: (field: string, value: string) => void;
  onClear: () => void;
  /** Saved views: a named set of filters, such as "My open invoices". */
  views?: SavedView[];
  /** The id of the view in use. */
  view?: string;
  onViewChange?: (id: string) => void;
  /** The one search of the screen: a TextInput. */
  search?: ReactNode;
  /** Layout only. */
  className?: string;
};

/** What a list is narrowed by: saved views, the search, one menu to add a filter, and the chosen filters as chips you can remove. */
export function FilterBar({ fields, applied, onAdd, onRemove, onClear, views, view, onViewChange, search, className }: FilterBarProps) {
  const isApplied = (field: string, value: string) => applied.some((a) => a.field === field && a.value === value);
  const add: MenuEntry[] = fields.map((f) => ({
    type: "submenu",
    label: f.label,
    items: f.options.map((o) => ({ label: o.label, disabled: isApplied(f.id, o.value), onSelect: () => onAdd(f.id, o.value) })),
  }));
  const chips = applied.flatMap((a) => {
    const field = fields.find((f) => f.id === a.field);
    const option = field?.options.find((o) => o.value === a.value);
    return field && option ? [{ ...a, text: `${field.label}: ${option.label}` }] : [];
  });
  const current = views?.find((v) => v.id === view);
  return (
    <div data-kit="FilterBar" className={cx("flex min-w-0 flex-col gap-2", className)}>
      {/* on the foot of the row: the search field has its label above the box, so its middle is not the box's middle */}
      <div className="flex flex-wrap items-end gap-2">
        {views?.length ? (
          <Menu
            align="start"
            entries={[{ type: "radio-group", label: "Saved views", value: view, onValueChange: onViewChange, items: views.map((v) => ({ value: v.id, label: v.label })) }]}
            trigger={
              <Button variant="secondary">
                {current ? current.label : "Views"}
                <ChevronDown {...iconProps} />
              </Button>
            }
          />
        ) : null}
        {search ? <div className="w-full tablet:w-72">{search}</div> : null}
        {fields.length ? (
          <Menu
            align="start"
            entries={add}
            trigger={
              <Button variant="ghost">
                <Plus {...iconProps} />
                Add filter
              </Button>
            }
          />
        ) : null}
      </div>
      {chips.length ? (
        <div className="-m-1 flex items-center gap-2 overflow-x-auto p-1 tablet:flex-wrap tablet:overflow-visible">
          {chips.map((chip) => (
            <Tag key={`${chip.field}:${chip.value}`} onRemove={() => onRemove(chip.field, chip.value)}>
              {chip.text}
            </Tag>
          ))}
          <Button variant="ghost" size="sm" onClick={onClear} className="flex-none">
            Clear all
          </Button>
        </div>
      ) : null}
    </div>
  );
}
