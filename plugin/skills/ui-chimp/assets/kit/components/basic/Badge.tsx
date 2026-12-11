import type { ReactNode } from "react";
import { cx } from "../lib/cx";
import { toneClass, type Tone } from "../lib/identity";
import { CircleCheck, CircleX, Info, iconProps, TriangleAlert } from "../lib/icons";

// Written for React 19 and Tailwind CSS 4.3. No client code: it works in a server component.

const base = "inline-flex h-5 flex-none items-center gap-1 whitespace-nowrap rounded-chip px-2 text-meta font-medium";

export type BadgeProps = {
  tone?: Tone;
  /** An icon before the word. A badge never carries meaning by colour alone: the word is always there. */
  icon?: ReactNode;
  children: ReactNode;
  /** Layout only. */
  className?: string;
};

/** A small label beside a value or in a row: a pale tint with dark text of the same hue. Never above a heading. */
export function Badge({ tone = "neutral", icon, children, className }: BadgeProps) {
  return (
    <span data-kit="Badge" className={cx(base, toneClass[tone], className)}>
      {icon}
      {children}
    </span>
  );
}

const statusIcon = { success: CircleCheck, warning: TriangleAlert, error: CircleX, info: Info } as const;

export type StatusPillProps = {
  /** A state: it carries an icon and a word. */
  status: "success" | "warning" | "error" | "info" | "neutral";
  /** The word: "Paid", "Overdue", "Draft". */
  children: ReactNode;
  /** Layout only. */
  className?: string;
};

/** A state of a row or an object, with an icon and a word. One status mark per row. */
export function StatusPill({ status, children, className }: StatusPillProps) {
  const Icon = status === "neutral" ? null : statusIcon[status];
  return (
    <span data-kit="StatusPill" className={cx(base, toneClass[status], className)}>
      {Icon ? <Icon {...iconProps} size={12} /> : <span className="size-1.5 rounded-full bg-text-muted" aria-hidden="true" />}
      {children}
    </span>
  );
}
