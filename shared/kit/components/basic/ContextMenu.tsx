"use client";

import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu";
import type { ReactNode } from "react";
import { cx } from "../lib/cx";
import { MenuPopup, type MenuEntry } from "../lib/menu-items";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type ContextMenuProps = {
  /** The same entries a Menu takes. */
  entries: MenuEntry[];
  /** The area it belongs to: a row, a file, a card. Right click, long press, or the menu key opens it. */
  children: ReactNode;
  /** Layout only. */
  className?: string;
};

/**
 * The menu of the thing under the pointer. It is a shortcut, never the only way: put every action in it on a visible
 * control too, because a touch screen and many people never right-click.
 */
export function ContextMenu({ entries, children, className }: ContextMenuProps) {
  return (
    <BaseContextMenu.Root>
      <BaseContextMenu.Trigger data-kit="ContextMenu" className={cx("select-none", className)}>
        {children}
      </BaseContextMenu.Trigger>
      <MenuPopup entries={entries} P={BaseContextMenu} />
    </BaseContextMenu.Root>
  );
}
