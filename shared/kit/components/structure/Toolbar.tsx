"use client";

import { Toolbar as BaseToolbar } from "@base-ui/react/toolbar";
import { Fragment, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "../lib/cx";
import { ringInset } from "../lib/styles";
import { Tooltip } from "../basic/Tooltip";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type ToolbarItem = {
  id: string;
  /** What it does: "Bold". It is the control's name, and the tooltip. */
  label: string;
  icon: ReactNode;
  onClick?: () => void;
  /** Makes it a toggle: true while it is on. */
  pressed?: boolean;
  disabled?: boolean;
  /** Shown in the tooltip: ["Ctrl", "B"]. */
  shortcut?: string[];
};

export type ToolbarGroup = {
  /** Names the group for screen readers: "Text style". */
  label: string;
  items: ToolbarItem[];
};

export type ToolbarProps = {
  /** Names the toolbar for screen readers: "Formatting". */
  label: string;
  groups: ToolbarGroup[];
  /** Layout only. */
  className?: string;
};

const button =
  "inline-flex size-(--control-h-md) flex-none cursor-pointer items-center justify-center rounded-chip text-text-muted transition-colors duration-(--motion-duration-color) ease-hover hover:bg-surface-active hover:text-text aria-pressed:bg-surface-active aria-pressed:text-text disabled:cursor-not-allowed disabled:text-text-faint pointer-coarse:size-11";

// Base UI's toolbar moves with the arrow keys, and a disabled button stays in that order. Home and End to the first and
// last button are added here.
function jumpToEnds(event: KeyboardEvent<HTMLDivElement>) {
  if (event.key !== "Home" && event.key !== "End") return;
  const buttons = [...event.currentTarget.querySelectorAll<HTMLElement>("button")];
  const target = event.key === "Home" ? buttons[0] : buttons[buttons.length - 1];
  if (!target) return;
  event.preventDefault();
  target.focus();
}

/** Icon actions in groups on one row. One tab stop; the arrow keys move along it. Every icon has a name and a tooltip. */
export function Toolbar({ label, groups, className }: ToolbarProps) {
  return (
    <BaseToolbar.Root data-kit="Toolbar" aria-label={label} onKeyDown={jumpToEnds} className={cx("flex w-fit max-w-full items-center gap-1 overflow-x-auto rounded-control border border-border bg-surface p-1", className)}>
      {groups.map((group, g) => (
        <Fragment key={group.label}>
          {g > 0 ? <BaseToolbar.Separator orientation="vertical" className="mx-1 h-5 w-px flex-none bg-border" /> : null}
          <BaseToolbar.Group aria-label={group.label} className="flex items-center gap-0.5">
            {group.items.map((item) => (
              <Tooltip key={item.id} content={item.label} shortcut={item.shortcut} side="bottom">
                <BaseToolbar.Button aria-label={item.label} aria-pressed={item.pressed} disabled={item.disabled} onClick={item.onClick} className={cx(button, ringInset)}>
                  {item.icon}
                </BaseToolbar.Button>
              </Tooltip>
            ))}
          </BaseToolbar.Group>
        </Fragment>
      ))}
    </BaseToolbar.Root>
  );
}
