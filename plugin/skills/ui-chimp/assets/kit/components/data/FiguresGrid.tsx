import { Children, type ReactNode } from "react";
import { cx } from "../lib/cx";

// Written for React 19 and Tailwind CSS 4.3. No client code: it works in a server component.

export type FiguresGridProps = {
  /** What the figures are about, for a screen reader: "This month". */
  label: string;
  /** One to six cells: StatCards with frame="none", or UsageMeters. The grid's columns match their count. */
  children: ReactNode;
  /** Layout only. */
  className?: string;
};

const columns = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-2 desktop:grid-cols-3",
  4: "grid-cols-2 desktop:grid-cols-4",
  5: "grid-cols-2 desktop:grid-cols-5",
  6: "grid-cols-2 desktop:grid-cols-3 wide:grid-cols-6",
} as const;

/** One container split by 1px rules into equal cells: the default home of a row of figures. The count sets the columns. */
export function FiguresGrid({ label, children, className }: FiguresGridProps) {
  const cells = Children.toArray(children).slice(0, 6);
  const n = Math.max(1, cells.length) as keyof typeof columns;
  return (
    <section
      data-kit="FiguresGrid"
      aria-label={label}
      className={cx("grid gap-px overflow-hidden rounded-panel border border-border bg-border", columns[n], className)}
    >
      {cells.map((cell, i) => (
        // an odd last cell on the two-column phone grid takes the whole row, so no blank cell is left
        <div key={i} className={cx("flex min-w-0 bg-surface *:flex-1", n % 2 === 1 && i === n - 1 && "col-span-2 desktop:col-span-1", n === 1 && "col-span-1")}>
          {cell}
        </div>
      ))}
    </section>
  );
}
