import type { ReactNode } from "react";
import { cx } from "../lib/cx";
import { Button } from "../basic/Button";

// Written for React 19 and Tailwind CSS 4.3. No client code of its own: it works in a server component.

export type BulkActionBarProps = {
  /** How many rows are selected. At zero the bar is gone. */
  count: number;
  /** What the rows are, in the singular: "invoice". The bar says "3 invoices selected". */
  noun?: string;
  /** Clears the selection. */
  onClear: () => void;
  /** The actions for the selection: Buttons, the destructive one last. */
  children: ReactNode;
  /** Layout only. */
  className?: string;
};

/** Appears under a list when rows are selected: how many, what can be done to them, and a way to let go. */
export function BulkActionBar({ count, noun = "item", onClear, children, className }: BulkActionBarProps) {
  const text = `${count} ${noun}${count === 1 ? "" : "s"} selected`;
  return (
    <div data-kit="BulkActionBar" className={cx("sticky bottom-4 z-(--layer-sticky) flex justify-center px-4", count === 0 && "h-0", className)}>
      <p role="status" className="sr-only">
        {count > 0 ? text : ""}
      </p>
      {count > 0 ? (
        <div
          role="region"
          aria-label="Bulk actions"
          className="flex w-fit max-w-full flex-wrap items-center gap-x-4 gap-y-2 rounded-panel border border-border bg-surface p-2 pl-4 shadow-floating transition-[opacity,transform] duration-(--motion-duration-popup) ease-out-strong starting:translate-y-2 starting:opacity-0"
        >
          <span aria-hidden="true" className="text-body font-medium tabular-nums text-text">
            {text}
          </span>
          <div className="flex flex-wrap items-center gap-2">{children}</div>
          <Button variant="ghost" onClick={onClear}>
            Clear selection
          </Button>
        </div>
      ) : null}
    </div>
  );
}
