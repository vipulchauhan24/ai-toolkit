"use client";

import { Meter as BaseMeter } from "@base-ui/react/meter";
import { Progress as BaseProgress } from "@base-ui/react/progress";
import type { ReactNode } from "react";
import { cx } from "../lib/cx";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

const fill = { accent: "bg-accent", success: "bg-success", warning: "bg-warning", error: "bg-error" } as const;
const stroke = { accent: "stroke-accent", success: "stroke-success", warning: "stroke-warning", error: "stroke-error" } as const;
type Tone = keyof typeof fill;

type BarProps = {
  /** What the bar measures: "Storage used". Always visible. */
  label: string;
  value: number;
  min?: number;
  max?: number;
  tone?: Tone;
  /** What the two ends mean, drawn under the bar: ["0", "20 GB"]. A bar with unlabelled ends says nothing. */
  ends?: [string, string];
  /** Layout only. */
  className?: string;
};

function Ends({ ends }: { ends?: [string, string] }) {
  return ends ? (
    <div className="flex justify-between text-meta text-text-muted" aria-hidden="true">
      <span>{ends[0]}</span>
      <span>{ends[1]}</span>
    </div>
  ) : null;
}

const column = "flex min-w-0 flex-col gap-2";

/** Progress toward a goal, at the true ratio: a track, a fill, a label and a value. */
export function Progress({ label, value, min = 0, max = 100, tone = "accent", ends, className }: BarProps) {
  return (
    <BaseProgress.Root data-kit="Progress" value={value} min={min} max={max} className={cx(column, className)}>
      <div className="flex items-baseline justify-between gap-3 text-body">
        <BaseProgress.Label className="font-medium text-text">{label}</BaseProgress.Label>
        <BaseProgress.Value className="text-text-muted tabular-nums" />
      </div>
      <BaseProgress.Track className="h-2 overflow-hidden rounded-full bg-surface-active">
        <BaseProgress.Indicator className={cx("h-full rounded-full transition-[width] duration-(--motion-duration-modal) ease-out-strong", fill[tone])} />
      </BaseProgress.Track>
      <Ends ends={ends} />
    </BaseProgress.Root>
  );
}

/** A reading inside a known range: how much of a limit is used. Colour the fill by how near the limit it is. */
export function Meter({ label, value, min = 0, max = 100, tone = "accent", ends, className }: BarProps) {
  return (
    <BaseMeter.Root data-kit="Meter" value={value} min={min} max={max} className={cx(column, className)}>
      <div className="flex items-baseline justify-between gap-3 text-body">
        <BaseMeter.Label className="font-medium text-text">{label}</BaseMeter.Label>
        <BaseMeter.Value className="text-text-muted tabular-nums" />
      </div>
      <BaseMeter.Track className="h-2 overflow-hidden rounded-full bg-surface-active">
        <BaseMeter.Indicator className={cx("h-full rounded-full transition-[width] duration-(--motion-duration-modal) ease-out-strong", fill[tone])} />
      </BaseMeter.Track>
      <Ends ends={ends} />
    </BaseMeter.Root>
  );
}

// The ring is drawn in a 100 x 100 box and scaled by its container, so its numbers never carry a pixel size.
const ringBox = { sm: "size-10", md: "size-16", lg: "size-24" } as const;
const ringStroke = { sm: 10, md: 8, lg: 5 } as const;
const RADIUS = 45;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export type ProgressRingProps = {
  label: string;
  value: number;
  max?: number;
  size?: keyof typeof ringBox;
  tone?: Tone;
  /** The total, in the centre: "62%", "12.7k". */
  children?: ReactNode;
  /** Layout only. */
  className?: string;
};

/** A thin ring for a share of a whole, with the total in the centre. Never labelled on the arc. */
export function ProgressRing({ label, value, max = 100, size = "md", tone = "accent", children, className }: ProgressRingProps) {
  const share = Math.min(1, Math.max(0, value / max));
  return (
    <div data-kit="ProgressRing" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} className={cx("relative inline-flex flex-none items-center justify-center", ringBox[size], className)}>
      <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden="true">
        <circle cx="50" cy="50" r={RADIUS} fill="none" strokeWidth={ringStroke[size]} className="stroke-surface-active" />
        <circle cx="50" cy="50" r={RADIUS} fill="none" strokeWidth={ringStroke[size]} strokeLinecap="round" strokeDasharray={CIRCUMFERENCE} strokeDashoffset={CIRCUMFERENCE * (1 - share)} className={stroke[tone]} />
      </svg>
      <span className="absolute text-meta font-semibold text-text tabular-nums">{children}</span>
    </div>
  );
}
