"use client";

import { Menu as BaseMenu } from "@base-ui/react/menu";
import type { ReactElement } from "react";
import { MenuPopup, type MenuEntry } from "../lib/menu-items";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type { MenuEntry };

export type MenuProps = {
  /** The control that opens it: usually a Button, or an icon-only Button named "More actions". */
  trigger: ReactElement;
  /**
   * What is in it. An item has a label and, if it needs one, a shortcut; a danger item is red and goes last, after
   * a separator. Also: checkbox, radio-group, group (with a label), submenu and separator.
   */
  entries: MenuEntry[];
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  /** Opens at first render. For showing the menu; people open it themselves. */
  defaultOpen?: boolean;
};

/** A list of actions on a control. Arrow keys move, Enter chooses, a letter jumps, Escape closes. */
export function Menu({ trigger, entries, side = "bottom", align = "start", defaultOpen }: MenuProps) {
  return (
    <BaseMenu.Root defaultOpen={defaultOpen}>
      <BaseMenu.Trigger data-kit="Menu" render={trigger} />
      <MenuPopup entries={entries} P={BaseMenu} positionerProps={{ side, align }} />
    </BaseMenu.Root>
  );
}
