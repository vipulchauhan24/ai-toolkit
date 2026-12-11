"use client";

import { Button } from "@base-ui/react/button";
import type { ReactNode } from "react";
import { cx } from "../lib/cx";
import { iconProps, X } from "../lib/icons";
import { ring } from "../lib/styles";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type TagProps = {
  children: ReactNode;
  /** Makes the tag removable: shows a remove button named "Remove <text>". */
  onRemove?: () => void;
  /** Spoken name of the remove button when the tag's content is not plain text. */
  removeLabel?: string;
  /** Layout only. */
  className?: string;
};

/** A chosen value you can take away: a filter, a recipient, a label. A tag is never squeezed. */
export function Tag({ children, onRemove, removeLabel, className }: TagProps) {
  const text = typeof children === "string" ? children : "";
  return (
    <span data-kit="Tag" className={cx("inline-flex h-6 flex-none items-center gap-1 pointer-coarse:h-11 whitespace-nowrap rounded-chip border border-border bg-surface-raised pl-2 text-meta text-text", onRemove ? "pr-0.5" : "pr-2", className)}>
      {children}
      {onRemove ? (
        <Button
          aria-label={removeLabel ?? `Remove ${text}`.trim()}
          onClick={onRemove}
          className={cx("inline-flex size-5 cursor-pointer items-center justify-center rounded-chip text-text-muted transition-colors duration-(--motion-duration-color) ease-hover hover:bg-surface-active hover:text-text pointer-coarse:size-11", ring)}
        >
          <X {...iconProps} size={12} />
        </Button>
      ) : null}
    </span>
  );
}
