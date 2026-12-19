import type { ReactNode } from "react";
import { cx } from "../lib/cx";

// Written for React 19 and Tailwind CSS 4.3. No client code: it works in a server component.

export type PaneHeaderProps = {
  title: string;
  /** A 16px icon before the title. */
  icon?: ReactNode;
  /** Icon-only ghost Buttons, each with a name. Two or three at most; more go in a menu. */
  actions?: ReactNode;
  /** 2 by default. */
  level?: 2 | 3;
  /** Layout only. */
  className?: string;
};

/** The head of a pane: 48px high in every pane, so the rules line up across a workspace. */
export function PaneHeader({ title, icon, actions, level = 2, className }: PaneHeaderProps) {
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <div data-kit="PaneHeader" className={cx("flex h-12 flex-none items-center justify-between gap-2 border-b border-border px-4 pointer-coarse:h-13", className)}>
      <div className="flex min-w-0 items-center gap-2 text-text">
        {icon ? <span className="flex size-4 flex-none items-center justify-center text-text-muted">{icon}</span> : null}
        <Heading className="min-w-0 truncate text-body font-semibold">{title}</Heading>
      </div>
      {actions ? <div className="flex flex-none items-center gap-1">{actions}</div> : null}
    </div>
  );
}
