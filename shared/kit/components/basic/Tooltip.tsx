"use client";

import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import type { ReactElement } from "react";
import { cx } from "../lib/cx";
import { Kbd } from "./Kbd";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type TooltipProps = {
  /** The words. One short line; the control already has a name, so this adds, never replaces. */
  content: string;
  /** The shortcut of the action, shown after the words: ["Ctrl", "K"]. */
  shortcut?: string[];
  /** The control that shows it. It must be able to take the focus. */
  children: ReactElement;
  side?: "top" | "bottom" | "left" | "right";
  /** Opens at first render. For showing the tooltip; people hover or focus. */
  defaultOpen?: boolean;
};

/**
 * A short hint on hover and on keyboard focus. It never holds anything a person needs to act: a touch screen has no
 * hover, so the same words belong in the control's name or in text beside it.
 */
export function Tooltip({ content, shortcut, children, side = "top", defaultOpen }: TooltipProps) {
  return (
    <BaseTooltip.Root defaultOpen={defaultOpen}>
      <BaseTooltip.Trigger render={children} />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner side={side} sideOffset={6} className="z-(--layer-tooltip)">
          <BaseTooltip.Popup
            data-kit="Tooltip"
            className={cx(
              "flex max-w-xs items-center gap-2 rounded-control border border-border bg-surface px-2 py-1 text-meta text-text shadow-floating",
              "origin-(--transform-origin) transition-[opacity,transform] duration-(--motion-duration-tooltip) ease-out-strong data-[starting-style]:scale-(--motion-scale-tooltip-from) data-[starting-style]:opacity-0 data-[ending-style]:opacity-0",
            )}
          >
            {content}
            {shortcut ? <Kbd keys={shortcut} /> : null}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
}
