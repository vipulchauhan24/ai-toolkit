"use client";

import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area";
import type { ReactNode } from "react";
import { cx } from "../lib/cx";
import { ringInset } from "../lib/styles";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type ScrollAreaProps = {
  /** Names the scrolling region for screen readers: "Skill files", "Recent payments". */
  label: string;
  /** Which way it scrolls. A table that must stay a table scrolls sideways inside its own frame. */
  direction?: "vertical" | "horizontal" | "both";
  children: ReactNode;
  /** Layout only: the height or the width that makes it scroll, and its margin. */
  className?: string;
};

const thumb = "rounded-full bg-border-control transition-colors duration-(--motion-duration-color) ease-hover hover:bg-text-faint";
const bar = "flex touch-none select-none p-0.5 opacity-0 transition-opacity duration-(--motion-duration-color) ease-hover data-[hovering]:opacity-100 data-[scrolling]:opacity-100";

/** A region that scrolls on its own, with a thin scrollbar that appears on hover and while scrolling. It is reachable by keyboard. */
export function ScrollArea({ label, direction = "vertical", children, className }: ScrollAreaProps) {
  return (
    <BaseScrollArea.Root data-kit="ScrollArea" className={cx("relative min-h-0 min-w-0 overflow-hidden", className)}>
      <BaseScrollArea.Viewport role="region" aria-label={label} tabIndex={0} className={cx("size-full overscroll-contain", ringInset)}>
        <BaseScrollArea.Content>{children}</BaseScrollArea.Content>
      </BaseScrollArea.Viewport>
      {direction !== "horizontal" ? (
        <BaseScrollArea.Scrollbar orientation="vertical" className={cx(bar, "w-3")}>
          <BaseScrollArea.Thumb className={cx("w-full", thumb)} />
        </BaseScrollArea.Scrollbar>
      ) : null}
      {direction !== "vertical" ? (
        <BaseScrollArea.Scrollbar orientation="horizontal" className={cx(bar, "h-3 flex-col")}>
          <BaseScrollArea.Thumb className={cx("h-full", thumb)} />
        </BaseScrollArea.Scrollbar>
      ) : null}
    </BaseScrollArea.Root>
  );
}
