"use client";

import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import type { ReactElement, ReactNode } from "react";
import { cx } from "../lib/cx";
import { iconProps, X } from "../lib/icons";
import { dialogBackdrop, dialogPanel, dialogViewport } from "../lib/styles";
import { Button } from "./Button";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

const width = { sm: "max-w-sm", md: "max-w-lg", lg: "max-w-2xl" } as const;

export type DialogProps = {
  /** The control that opens it. Leave it out to open the dialog from state with `open`. */
  trigger?: ReactElement;
  /** What this is: "Invite a member". Names the dialog for screen readers. */
  title: string;
  description?: string;
  /** The body: a form, a list, a paragraph. */
  children: ReactNode;
  /** The buttons, right-aligned: the primary one last. Close and Cancel are the person's, not the dialog's. */
  footer?: ReactNode;
  size?: keyof typeof width;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Opens at first render. For showing the dialog; people open it themselves. */
  defaultOpen?: boolean;
};

/** A window over the page for one task that needs the whole of a person's attention. Focus stays inside; Escape closes it. */
export function Dialog({ trigger, title, description, children, footer, size = "md", open, onOpenChange, defaultOpen }: DialogProps) {
  return (
    <BaseDialog.Root open={open} onOpenChange={onOpenChange} defaultOpen={defaultOpen}>
      {trigger ? <BaseDialog.Trigger render={trigger} /> : null}
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className={dialogBackdrop} />
        <BaseDialog.Viewport className={dialogViewport}>
          <BaseDialog.Popup data-kit="Dialog" className={cx(dialogPanel, width[size])}>
            <div className="flex items-start justify-between gap-4">
              <div className="flex min-w-0 flex-col gap-1">
                <BaseDialog.Title className="text-lead font-semibold text-text">{title}</BaseDialog.Title>
                {description ? <BaseDialog.Description className="text-body text-text-muted">{description}</BaseDialog.Description> : null}
              </div>
              <BaseDialog.Close render={<Button iconOnly variant="ghost" size="sm" aria-label="Close" />}>
                <X {...iconProps} />
              </BaseDialog.Close>
            </div>
            {/* the 4px of padding is the room for a focus ring (2px wide, 2px out) at the edge of the body; the margin takes it back */}
            <div className="-m-1 min-h-0 overflow-y-auto p-1">{children}</div>
            {footer ? <div className="flex flex-wrap items-center justify-end gap-2">{footer}</div> : null}
          </BaseDialog.Popup>
        </BaseDialog.Viewport>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}

/** A button that closes the dialog it sits in. Use it for Cancel in a footer. */
export function DialogClose({ children, variant = "secondary" }: { children: ReactNode; variant?: "secondary" | "ghost" }) {
  return (
    <BaseDialog.Close data-kit="DialogClose" render={<Button variant={variant} />}>
      {children}
    </BaseDialog.Close>
  );
}
