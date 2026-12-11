import type { ReactNode } from "react";
import { Badge } from "../basic/Badge";
import { cx } from "../lib/cx";
import { Check, iconProps } from "../lib/icons";

// Written for React 19 and Tailwind CSS 4.3. No client code: it works in a server component.

export type PlanCardProps = {
  /** The plan's name: "Team". */
  name: string;
  /** The price, formatted: "€49". "Custom" for a plan sold by talking. */
  price: string;
  /** What the price is per: "per seat a month". */
  period?: string;
  /** Who it is for, in one line. */
  description?: string;
  /** What it includes, three to six lines; the differences from the plan below it first. */
  features: string[];
  /** The plan the workspace is on: marked "Current plan", with its renewal in `footnote`. */
  current?: boolean;
  /** One plan in a row may be marked: the one most workspaces of this size choose. */
  recommended?: boolean;
  /** The one action: "Upgrade to Team" (primary on the recommended plan), "Switch to Starter", "Contact sales". None on the current plan, or "Manage billing". */
  action?: ReactNode;
  /** A grey line under the action: "Renews on 1 January", "Billed yearly". */
  footnote?: ReactNode;
  /** Layout only. */
  className?: string;
};

/** One plan: its price and period, what it includes, whether the workspace is on it, and the one way to change. */
export function PlanCard({ name, price, period, description, features, current = false, recommended = false, action, footnote, className }: PlanCardProps) {
  return (
    <section
      data-kit="PlanCard"
      aria-label={`${name} plan`}
      className={cx("flex min-w-0 flex-col gap-4 rounded-panel border bg-surface p-(--card-pad)", current ? "border-border-control" : "border-border", className)}
    >
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="m-0 text-lead font-semibold text-text">{name}</h3>
          {current ? <Badge>Current plan</Badge> : null}
          {recommended && !current ? <Badge tone="accent">Recommended</Badge> : null}
        </div>
        {description ? <p className="m-0 text-body text-text-muted">{description}</p> : null}
      </div>
      <p className="m-0 flex items-baseline gap-1">
        <span className="text-title font-semibold tabular-nums text-text">{price}</span>
        {period ? <span className="text-body text-text-muted">{period}</span> : null}
      </p>
      <ul className="m-0 flex flex-1 list-none flex-col gap-2 p-0">
        {features.map((f) => (
          <li key={f} className="flex gap-2 text-body text-text">
            <Check {...iconProps} className="mt-0.5 flex-none text-text-muted" />
            {f}
          </li>
        ))}
      </ul>
      {action || footnote ? (
        <div className="flex flex-col gap-2">
          {action ? <div className="flex *:flex-1">{action}</div> : null}
          {footnote ? <p className="m-0 text-meta text-text-muted">{footnote}</p> : null}
        </div>
      ) : null}
    </section>
  );
}
