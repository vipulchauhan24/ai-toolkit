"use client";

import { useId, type ReactNode } from "react";
import { cx } from "../lib/cx";
import { iconProps, X } from "../lib/icons";
import { Button } from "../basic/Button";
import { ScrollArea } from "../basic/ScrollArea";
import { PaneHeader } from "./PaneHeader";

// Written for React 19 and Tailwind CSS 4.3.

export type InspectorProps = {
  /** What is being inspected: "Invoice INV-4821". */
  title: string;
  /** Icon-only ghost Buttons beside the close button. */
  actions?: ReactNode;
  /** Adds a close button. */
  onClose?: () => void;
  closeLabel?: string;
  /** Sections of details: InspectorSection, DescriptionList. */
  children: ReactNode;
  /** Pinned under the details: the primary action for the selected object. */
  footer?: ReactNode;
  /** Layout only. */
  className?: string;
};

/** Details of the selected object beside the work: a head, a body that scrolls, a foot. A 384px column in Panes. */
export function Inspector({ title, actions, onClose, closeLabel = "Close details", children, footer, className }: InspectorProps) {
  return (
    <aside data-kit="Inspector" aria-label={title} className={cx("flex h-full min-h-0 w-full flex-col", className)}>
      <PaneHeader
        title={title}
        actions={
          <>
            {actions}
            {onClose ? (
              <Button iconOnly variant="ghost" size="sm" aria-label={closeLabel} onClick={onClose}>
                <X {...iconProps} />
              </Button>
            ) : null}
          </>
        }
      />
      <ScrollArea label={`${title}, details`} className="min-h-0 flex-1">
        <div className="flex flex-col gap-6 p-4">{children}</div>
      </ScrollArea>
      {footer ? <div className="flex flex-none flex-wrap items-center justify-end gap-2 border-t border-border p-4">{footer}</div> : null}
    </aside>
  );
}

/** One titled block of an Inspector. */
export function InspectorSection({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return (
    <section data-kit="InspectorSection" aria-labelledby={id} className="flex flex-col gap-2">
      <h3 id={id} className="text-meta font-medium text-text-muted">
        {title}
      </h3>
      {children}
    </section>
  );
}
