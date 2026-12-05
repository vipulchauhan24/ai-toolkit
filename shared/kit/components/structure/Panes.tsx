"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { cx } from "../lib/cx";
import { ringInset } from "../lib/styles";

// Written for React 19 and Tailwind CSS 4.3.
//
// A workspace is two or three panes side by side. From 1100px the list and the detail show together, and the aside
// (an Inspector) joins them from 1440px. Below that only one region shows, the one named by `active`; the app moves
// between them and back returns to the list where it was.

const MIN = 240;
const MAX = 480;
const STEP = 16;

export type PaneRegion = "list" | "detail" | "aside";

export type PanesProps = {
  /** `two` is a list and a detail, `three` adds an aside, `focus` is the detail alone. */
  layout?: "two" | "three" | "focus";
  /** The list, tree or queue. Not used by `focus`. */
  list?: ReactNode;
  detail: ReactNode;
  /** The Inspector. Used by `three`. */
  aside?: ReactNode;
  /** Names each region for screen readers. */
  labels?: { list?: string; detail?: string; aside?: string };
  /** The region that shows below 1100px, and the one that replaces the detail from 1100 to 1440px. */
  active?: PaneRegion;
  /** The list can be dragged wider or narrower with a mouse, and with the arrow keys. A touch screen keeps the default. */
  resizable?: boolean;
  /** The list's width at first, in pixels. */
  defaultListWidth?: number;
  /** Layout only. */
  className?: string;
};

const region = "min-h-0 min-w-0 flex-col bg-surface";
const clamp = (n: number) => Math.min(MAX, Math.max(MIN, n));

/** Two or three panes that fill the canvas, each scrolling on its own. The list can be resized. */
export function Panes({ layout = "two", list, detail, aside, labels, active = "detail", resizable = false, defaultListWidth = 320, className }: PanesProps) {
  const [width, setWidth] = useState(clamp(defaultListWidth));
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ x: number; width: number } | null>(null);
  const withList = layout !== "focus";
  const withAside = layout === "three" && aside != null;

  const onDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, width };
    setDragging(true);
  };
  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    if (drag.current) setWidth(clamp(drag.current.width + event.clientX - drag.current.x));
  };
  const onUp = () => {
    drag.current = null;
    setDragging(false);
  };
  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const next = { ArrowLeft: width - STEP, ArrowRight: width + STEP, Home: MIN, End: MAX }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setWidth(clamp(next));
  };

  return (
    <div data-kit="Panes" style={{ "--pane-w": `${width}px` } as CSSProperties} className={cx("flex h-full min-h-0 w-full", className)}>
      {withList ? (
        <section aria-label={labels?.list ?? "List"} className={cx(region, "relative border-r border-border desktop:w-(--pane-w) desktop:flex-none", active === "list" ? "flex flex-1 desktop:flex-none" : "hidden desktop:flex")}>
          {resizable ? (
            <div
              role="separator"
              tabIndex={0}
              aria-orientation="vertical"
              aria-label="Resize the list"
              aria-valuenow={width}
              aria-valuemin={MIN}
              aria-valuemax={MAX}
              data-dragging={dragging ? "" : undefined}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              onKeyDown={onKey}
              className={cx("absolute inset-y-0 -right-1 z-(--layer-sticky) hidden w-2 cursor-col-resize touch-none transition-colors duration-(--motion-duration-color) hover:bg-surface-active data-[dragging]:bg-surface-active desktop:block pointer-coarse:hidden", ringInset)}
            />
          ) : null}
          {list}
        </section>
      ) : null}
      <section
        aria-label={labels?.detail ?? "Detail"}
        className={cx(region, "flex-1", active === "detail" || !withList ? "flex" : active === "aside" && withAside ? "hidden wide:flex" : "hidden desktop:flex")}
      >
        {detail}
      </section>
      {withAside ? (
        <section aria-label={labels?.aside ?? "Details"} className={cx(region, "border-l border-border wide:w-96 wide:flex-none", active === "aside" ? "flex flex-1 wide:flex-none" : "hidden wide:flex")}>
          {aside}
        </section>
      ) : null}
    </div>
  );
}
