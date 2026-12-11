import type { ReactNode } from "react";
import { cx } from "../lib/cx";

// Written for React 19 and Tailwind CSS 4.3. No client code: it works in a server component.

export type SectionHeaderProps = {
  title: string;
  /** How many there are. It sits beside the title, in grey. */
  count?: number;
  /** One action at the right: a ghost Button or a standalone Link, such as "View all". */
  action?: ReactNode;
  /** 2 by default. Use 3 under another section. */
  level?: 2 | 3;
  /** Layout only. */
  className?: string;
};

/** The title of a block on a screen: a 16px heading, its count and one action. */
export function SectionHeader({ title, count, action, level = 2, className }: SectionHeaderProps) {
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <div data-kit="SectionHeader" className={cx("flex min-h-(--control-h-md) items-center justify-between gap-3", className)}>
      <div className="flex min-w-0 items-baseline gap-2">
        <Heading className="min-w-0 truncate text-lead font-semibold text-text">{title}</Heading>
        {count !== undefined ? <span className="flex-none text-body tabular-nums text-text-muted">{count}</span> : null}
      </div>
      {action ? <div className="flex flex-none items-center">{action}</div> : null}
    </div>
  );
}
