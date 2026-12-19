"use client";

import { Drawer } from "@base-ui/react/drawer";
import type { ReactElement, ReactNode } from "react";
import { cx } from "../lib/cx";
import { iconProps, X } from "../lib/icons";
import { useMediaQuery } from "../lib/use-media-query";
import { dialogBackdrop } from "../lib/styles";
import { Button } from "./Button";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type SheetProps = {
  /** The control that opens it. */
  trigger: ReactElement;
  /** What it holds: "Filters", "Invoice INV-4821". Names the sheet for screen readers. */
  title: string;
  description?: string;
  children: ReactNode;
  /** The buttons, pinned under the content. */
  footer?: ReactNode;
  /** `auto` is the right edge on a desktop and the bottom on a phone. */
  side?: "auto" | "right" | "bottom";
  /** Controls it from state, so a screen can close it itself: AppShell closes its menu when a link is chosen. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Opens at first render. For showing the sheet; people open it themselves. */
  defaultOpen?: boolean;
};

const popup =
  "fixed z-(--layer-dialog) flex flex-col gap-4 border-border bg-surface p-6 text-body text-text shadow-overlay outline-none transition-transform duration-(--motion-duration-sheet) ease-drawer";
const edge = {
  right: "inset-y-0 right-0 w-full max-w-md border-l data-[starting-style]:translate-x-full data-[ending-style]:translate-x-full",
  bottom: "inset-x-0 bottom-0 top-12 rounded-t-panel border-t data-[starting-style]:translate-y-full data-[ending-style]:translate-y-full",
} as const;

/** Details or a short task beside the work: it slides in from the right on a desktop and up from the bottom on a phone. */
export function Sheet({ trigger, title, description, children, footer, side = "auto", open, onOpenChange, defaultOpen }: SheetProps) {
  const wide = useMediaQuery("(min-width: 641px)");
  const edgeName = side === "auto" ? (wide ? "right" : "bottom") : side;
  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange} defaultOpen={defaultOpen} swipeDirection={edgeName === "right" ? "right" : "down"}>
      <Drawer.Trigger render={trigger} />
      <Drawer.Portal>
        <Drawer.Backdrop className={dialogBackdrop} />
        <Drawer.Viewport>
          <Drawer.Popup data-kit="Sheet" className={cx(popup, edge[edgeName])}>
            <div className="flex items-start justify-between gap-4">
              <div className="flex min-w-0 flex-col gap-1">
                <Drawer.Title className="text-lead font-semibold text-text">{title}</Drawer.Title>
                {description ? <Drawer.Description className="text-body text-text-muted">{description}</Drawer.Description> : null}
              </div>
              <Drawer.Close render={<Button iconOnly variant="ghost" size="sm" aria-label="Close" />}>
                <X {...iconProps} />
              </Drawer.Close>
            </div>
            {/* room for a focus ring at the edge of the body: 4px of padding, taken back by the margin */}
            <div className="-m-1 min-h-0 flex-1 overflow-y-auto p-1">{children}</div>
            {footer ? <div className="flex flex-wrap items-center justify-end gap-2">{footer}</div> : null}
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
