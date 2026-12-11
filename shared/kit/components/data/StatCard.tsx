import type { ReactNode } from "react";
import { Skeleton } from "../basic/Skeleton";
import { Sparkline } from "../charts/Sparkline";
import { cx } from "../lib/cx";
import { ringInset } from "../lib/styles";

// Written for React 19 and Tailwind CSS 4.3. No client code of its own: the sparkline, when there is one, is a client
// component.

export type FigureChange = {
  /** The change, signed: 12.4 for a rise, -3 for a fall. Null when there is nothing to compare with: a grey dash. */
  value: number | null;
  /** The window in words: "vs prior 30 days". Always given: a change without its window means nothing. */
  window: string;
  /** How the change is written, without its sign: (n) => `${n}%`. One decimal by default. */
  format?: (n: number) => string;
  /** Which way is good for this measure. A good change takes the positive colour, a bad one the negative; "neither" stays grey. */
  better?: "up" | "down" | "neither";
  /** The figure rose from zero: written "+4 (new)", in grey. */
  fromZero?: boolean;
};

export type StatCardProps = {
  /** What the figure is, above it, in grey sentence case: "Revenue this month". */
  label: string;
  /** The figure, already formatted: "€48,210", "1,284". */
  value: ReactNode;
  /** A unit after the figure, smaller and grey: "GB", "invoices". */
  unit?: string;
  change?: FigureChange;
  /** A trend beside the figure. Use on one figure of a screen at most: sparklines on every KPI read as generated. */
  trend?: number[];
  /** The screen's answer figure: 30px, the one larger than its siblings. One per screen. */
  lead?: boolean;
  /** "card" is a tile of its own; "none" is a cell of a FiguresGrid. */
  frame?: "card" | "none";
  /** KPIs as tabs: the figure becomes a button; the selected one takes a 2px rule. */
  selected?: boolean;
  onSelect?: () => void;
  loading?: boolean;
  /** Layout only. */
  className?: string;
};

const oneDecimal = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });

function changeText(change: FigureChange): { text: string; tone: string } {
  if (change.value === null) return { text: "–", tone: "text-text-muted" };
  const format = change.format ?? ((n: number) => `${oneDecimal.format(n)}%`);
  const n = change.value;
  if (change.fromZero) return { text: `+${format(Math.abs(n))} (new)`, tone: "text-text-muted" };
  if (n === 0) return { text: format(0), tone: "text-text-muted" };
  const sign = n > 0 ? "+" : "−";
  const better = change.better ?? "up";
  const good = better === "neither" ? null : (n > 0) === (better === "up");
  return { text: `${sign}${format(Math.abs(n))}`, tone: good === null ? "text-text-muted" : good ? "text-success" : "text-error" };
}

/** One figure: its label above, the value, a change with its window, and at most a small trend. No icon, no tint. */
export function StatCard({ label, value, unit, change, trend, lead = false, frame = "card", selected, onSelect, loading = false, className }: StatCardProps) {
  const delta = change ? changeText(change) : null;
  const body = (
    <>
      <span className={cx("text-body", selected ? "font-medium text-text" : "text-text-muted")}>{label}</span>
      <span className="flex min-w-0 items-end justify-between gap-3">
        {loading ? (
          <Skeleton shape="figure" width="half" />
        ) : (
          <span className={cx("flex min-w-0 items-baseline gap-1 font-semibold tabular-nums text-text", lead ? "text-figure" : "text-title")}>
            <span className="truncate">{value}</span>
            {unit ? <span className="text-body font-normal text-text-muted">{unit}</span> : null}
          </span>
        )}
        {trend && trend.length > 1 && !loading ? <Sparkline label={label} values={trend} className="mb-1 w-24 flex-none" /> : null}
      </span>
      {delta && !loading ? (
        <span className="flex flex-wrap items-baseline gap-x-1 text-meta">
          <span className={cx("font-medium tabular-nums", delta.tone)}>{delta.text}</span>
          <span className="text-text-muted">{change?.window}</span>
        </span>
      ) : null}
    </>
  );
  const box = cx(
    "relative flex min-w-0 flex-col gap-1 text-left",
    frame === "card" ? "rounded-panel border border-border bg-surface p-(--card-pad)" : "bg-surface p-4",
    className,
  );
  if (onSelect) {
    return (
      <button
        type="button"
        data-kit="StatCard"
        aria-pressed={Boolean(selected)}
        onClick={onSelect}
        className={cx(
          box,
          "cursor-pointer transition-colors duration-(--motion-duration-color) ease-hover hover:bg-surface-raised",
          "before:absolute before:inset-x-0 before:top-0 before:h-0.5 before:content-['']",
          selected ? "before:bg-text" : "before:bg-transparent",
          ringInset,
        )}
      >
        {body}
      </button>
    );
  }
  return (
    <div data-kit="StatCard" aria-busy={loading || undefined} className={box}>
      {body}
    </div>
  );
}
