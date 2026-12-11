"use client";

import { Meter as BaseMeter } from "@base-ui/react/meter";
import type { ReactNode } from "react";
import { cx } from "../lib/cx";
import { CircleX, iconProps, TriangleAlert } from "../lib/icons";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type UsageMeterProps = {
  /** What is used: "Storage", "API calls this month". */
  label: string;
  used: number;
  /** The plan's limit. Null for an unlimited plan: no bar is drawn. */
  limit: number | null;
  /** How a number is written: (n) => `${n} GB`. A thousands separator by default. */
  format?: (n: number) => string;
  /** When the count starts again: "Resets on 1 January". */
  resets?: string;
  /** What to do near or at the limit: a standalone link or a small Button, "Upgrade plan". */
  action?: ReactNode;
  /** Share of the limit at which it warns. 0.8 by default. */
  warnAt?: number;
  /** "card" is a tile of its own; "none" is a cell of a FiguresGrid; "plain" sits inside a panel that has its own padding. */
  frame?: "card" | "none" | "plain";
  /** Layout only. */
  className?: string;
};

const whole = new Intl.NumberFormat();

/** How much of a plan's limit is used: the reading, an 8px bar at the true ratio, and what happens near and at the limit. */
export function UsageMeter({ label, used, limit, format = (n) => whole.format(n), resets, action, warnAt = 0.8, frame = "card", className }: UsageMeterProps) {
  const ratio = limit ? used / limit : 0;
  const state = limit === null ? "unlimited" : ratio >= 1 ? "at" : ratio >= warnAt ? "near" : "under";
  const fill = state === "at" ? "bg-error" : state === "near" ? "bg-warning" : "bg-accent";
  const box = frame === "card" ? "rounded-panel border border-border bg-surface p-(--card-pad)" : frame === "none" ? "bg-surface p-4" : "";
  const reading = limit === null ? `${format(used)} used` : `${format(used)} of ${format(limit)}`;
  return (
    <div data-kit="UsageMeter" data-state={state} className={cx("flex min-w-0 flex-col gap-2", box, className)}>
      {limit === null ? (
        <div className="flex flex-col gap-1">
          <span className="text-body text-text-muted">{label}</span>
          <span className="flex items-baseline gap-2">
            <span className="text-title font-semibold tabular-nums text-text">{format(used)}</span>
            <span className="text-body text-text-muted">used, no limit on this plan</span>
          </span>
        </div>
      ) : (
        <BaseMeter.Root value={Math.min(used, limit)} min={0} max={limit} aria-valuetext={reading} className="flex flex-col gap-2">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <BaseMeter.Label className="text-body text-text-muted">{label}</BaseMeter.Label>
            <span className="text-body tabular-nums">
              <span className="font-semibold text-text">{format(used)}</span>
              <span className="text-text-muted"> of {format(limit)}</span>
            </span>
          </div>
          <BaseMeter.Track className="h-2 overflow-hidden rounded-full bg-surface-active">
            <BaseMeter.Indicator className={cx("h-full rounded-full transition-[width] duration-(--motion-duration-modal) ease-out-strong", fill)} />
          </BaseMeter.Track>
        </BaseMeter.Root>
      )}
      {state === "near" || state === "at" || resets || action ? (
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-meta">
          {state === "at" ? (
            <span className="flex items-center gap-1 font-medium text-error">
              <CircleX {...iconProps} size={14} />
              Limit reached
            </span>
          ) : state === "near" ? (
            <span className="flex items-center gap-1 font-medium text-warning">
              <TriangleAlert {...iconProps} size={14} />
              Near your limit
            </span>
          ) : (
            <span className="text-text-muted">{resets}</span>
          )}
          {(state === "near" || state === "at") && resets ? <span className="text-text-muted">{resets}</span> : null}
          {action ? <span className="flex items-center">{action}</span> : null}
        </div>
      ) : null}
    </div>
  );
}
