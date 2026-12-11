"use client";

import { Popover as BasePopover } from "@base-ui/react/popover";
import type { ReactElement, ReactNode } from "react";
import { cx } from "../lib/cx";
import { popup, popupMotion, positioner } from "../lib/styles";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type PopoverProps = {
  /** The control that opens it. It must be able to take the focus: usually a Button. */
  trigger: ReactElement;
  /** Names the panel for screen readers, and heads it. */
  title: string;
  description?: string;
  children: ReactNode;
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  /** Opens at first render. For showing the panel; people open it themselves. */
  defaultOpen?: boolean;
};

/** A panel anchored to a control, for a small task that does not need the whole screen: a filter, a date, a share link. Escape closes it. */
export function Popover({ trigger, title, description, children, side = "bottom", align = "start", defaultOpen }: PopoverProps) {
  return (
    <BasePopover.Root defaultOpen={defaultOpen}>
      <BasePopover.Trigger render={trigger} />
      <BasePopover.Portal>
        <BasePopover.Positioner side={side} align={align} sideOffset={6} className={positioner}>
          <BasePopover.Popup data-kit="Popover" className={cx(popup, popupMotion, "flex w-80 max-w-(--available-width) flex-col gap-3 p-4 outline-none")}>
            <div className="flex flex-col gap-1">
              <BasePopover.Title className="text-lead font-semibold text-text">{title}</BasePopover.Title>
              {description ? <BasePopover.Description className="text-meta text-text-muted">{description}</BasePopover.Description> : null}
            </div>
            {children}
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}
