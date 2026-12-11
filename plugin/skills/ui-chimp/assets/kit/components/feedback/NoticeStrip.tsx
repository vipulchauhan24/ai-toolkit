"use client";

import { useState, type ReactNode } from "react";
import { Button } from "../basic/Button";
import { cx } from "../lib/cx";
import { toneClass } from "../lib/identity";
import { iconProps, Info, TriangleAlert, X } from "../lib/icons";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type NoticeStripProps = {
  /** One line: what is true and what follows from it. "Exports run at 02:00; today's has not run yet." */
  children: ReactNode;
  /** "info" by default; "warning" for something that will go wrong if left; "neutral" for a quiet fact. */
  tone?: "info" | "warning" | "neutral";
  /** One action after the words: a standalone link. */
  action?: ReactNode;
  /** Shows a close button. Without it the notice stays. */
  dismissible?: boolean;
  /** Called when it is closed, so the screen can remember it. */
  onDismiss?: () => void;
  /** Layout only. */
  className?: string;
};

/** One line of news about the page or the section it heads: a soft tint, an icon, the words, one action, a close. */
export function NoticeStrip({ children, tone = "info", action, dismissible = false, onDismiss, className }: NoticeStripProps) {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  const Icon = tone === "warning" ? TriangleAlert : Info;
  return (
    <div
      data-kit="NoticeStrip"
      role="status"
      className={cx("flex min-h-(--control-h-lg) flex-wrap items-center gap-x-3 gap-y-1 rounded-control py-1 pr-1 pl-3 text-body", toneClass[tone], className)}
    >
      <Icon {...iconProps} className="flex-none" />
      <p className="m-0 min-w-0 flex-1">{children}</p>
      {action ? <span className="flex flex-none items-center">{action}</span> : null}
      {dismissible ? (
        <Button
          size="sm"
          variant="ghost"
          iconOnly
          aria-label="Dismiss notice"
          onClick={() => {
            setOpen(false);
            onDismiss?.();
          }}
        >
          <X {...iconProps} />
        </Button>
      ) : null}
    </div>
  );
}
