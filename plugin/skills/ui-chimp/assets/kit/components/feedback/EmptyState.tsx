import type { ReactNode } from "react";
import { cx } from "../lib/cx";
import { Drawing, type DrawingName } from "../lib/drawings";

// Written for React 19 and Tailwind CSS 4.3. No client code: it works in a server component.

export type EmptyStateProps = {
  /** What is missing, as a fact: "No invoices yet". Not "Oops" and not a joke. */
  title: string;
  /** One sentence on what to do, or why it is empty: "Invoices you send appear here." */
  description?: ReactNode;
  /** The one action that fills it: a Button, the screen's primary when this is the screen's main block. */
  action?: ReactNode;
  /** A second, quieter way in: a standalone link to the docs, "Import from CSV". */
  secondary?: ReactNode;
  /**
   * "illustrated": a drawing above, for a first run or a whole empty screen. "icon": a 40px tile, for an empty card or
   * panel. "inline": one dashed line inside a section that keeps its frame, for an empty list or a filter with no hits.
   */
  variant?: "illustrated" | "icon" | "inline";
  /** Illustrated only: one of the kit's 12 drawings. */
  drawing?: DrawingName;
  /** Icon only: a 16px Lucide icon. */
  icon?: ReactNode;
  /** Layout only. */
  className?: string;
};

/** What to show where data will be: what is missing, what to do, and the action that does it. Never a picture in an empty chart. */
export function EmptyState({ title, description, action, secondary, variant = "icon", drawing = "box", icon, className }: EmptyStateProps) {
  if (variant === "inline") {
    return (
      <div
        data-kit="EmptyState"
        className={cx("flex min-h-10 flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-control border border-dashed border-border-control px-3 py-2 text-body", className)}
      >
        <p className="m-0 text-text-muted">
          <span className="text-text">{title}.</span>
          {description ? <> {description}</> : null}
        </p>
        {action || secondary ? (
          <span className="flex items-center gap-3">
            {secondary}
            {action}
          </span>
        ) : null}
      </div>
    );
  }
  return (
    <div data-kit="EmptyState" className={cx("flex flex-col items-center gap-4 px-4 py-10 text-center", className)}>
      {variant === "illustrated" ? (
        <Drawing name={drawing} className="w-30 flex-none" />
      ) : icon ? (
        <span aria-hidden="true" className="flex size-10 items-center justify-center rounded-control border border-border bg-surface-raised text-text-muted">
          {icon}
        </span>
      ) : null}
      <div className="flex max-w-sm flex-col gap-1">
        <h3 className="m-0 text-lead font-semibold text-text">{title}</h3>
        {description ? <p className="m-0 text-body text-text-muted">{description}</p> : null}
      </div>
      {action || secondary ? (
        <div className="flex flex-wrap items-center justify-center gap-3">
          {action}
          {secondary}
        </div>
      ) : null}
    </div>
  );
}
