import type { ReactNode } from "react";
import { cx } from "../lib/cx";
import { CircleCheck, CircleX, iconProps, Info, TriangleAlert } from "../lib/icons";

// Written for React 19 and Tailwind CSS 4.3. No client code: it works in a server component.

export type InlineAlertProps = {
  tone: "info" | "success" | "warning" | "error";
  /** What happened, in a few words: "Could not load invoices". */
  title?: string;
  /** What it means and what to do: "The last good data is from 09:14. Try again, or check your connection." */
  children: ReactNode;
  /** The way out: a Retry button, a link. */
  action?: ReactNode;
  /** Announce it when it appears after the page has loaded: an error after a save. Leave off for one drawn with the page. */
  live?: boolean;
  /** Layout only. */
  className?: string;
};

const icon = { info: Info, success: CircleCheck, warning: TriangleAlert, error: CircleX } as const;
const iconTone = { info: "text-info", success: "text-success", warning: "text-warning", error: "text-error" } as const;

/** A message beside what it is about: in a form, a card, a block that failed. A quiet box; the colour only on its icon. */
export function InlineAlert({ tone, title, children, action, live = false, className }: InlineAlertProps) {
  const Icon = icon[tone];
  return (
    <div
      data-kit="InlineAlert"
      data-tone={tone}
      role={live ? (tone === "error" ? "alert" : "status") : undefined}
      className={cx("flex gap-3 rounded-control border border-border bg-surface-raised p-3 text-body", className)}
    >
      <Icon {...iconProps} className={cx("mt-0.5 flex-none", iconTone[tone])} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {title ? <p className="m-0 font-medium text-text">{title}</p> : null}
        <div className="text-text-muted">{children}</div>
        {action ? <div className="flex pt-1">{action}</div> : null}
      </div>
    </div>
  );
}
