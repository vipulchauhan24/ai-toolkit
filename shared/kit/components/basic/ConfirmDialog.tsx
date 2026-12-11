"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import type { ReactElement, ReactNode } from "react";
import { dialogBackdrop, dialogPanel, dialogViewport } from "../lib/styles";
import { cx } from "../lib/cx";
import { Button } from "./Button";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type ConfirmDialogProps = {
  /** The control that opens it. Leave it out to open the question from state with `open`: after a menu item, say. */
  trigger?: ReactElement;
  /** The question, with its object: "Delete the draft new-skill?". */
  title: string;
  /** Names what will be lost, in words: "Its 3 files and 12 saved revisions are removed from this browser. This cannot be undone." */
  description: ReactNode;
  /** The verb and the object: "Delete draft". Never "OK" or "Yes". */
  confirmLabel: string;
  cancelLabel?: string;
  /** `destructive` for something that cannot be undone; `primary` for a choice that can be. */
  tone?: "destructive" | "primary";
  onConfirm?: () => void;
  /** Shows a spinner on the confirm button while the work runs. */
  loading?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Opens at first render. For showing the dialog; people open it themselves. */
  defaultOpen?: boolean;
};

/**
 * A question that must be answered before something that cannot be taken back. It does not close on a click outside
 * or on Escape by accident: it asks. Cancel takes the focus first, so Enter never destroys anything.
 */
export function ConfirmDialog({ trigger, title, description, confirmLabel, cancelLabel = "Cancel", tone = "destructive", onConfirm, loading, open, onOpenChange, defaultOpen }: ConfirmDialogProps) {
  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange ? (next) => onOpenChange(next) : undefined} defaultOpen={defaultOpen}>
      {trigger ? <AlertDialog.Trigger render={trigger} /> : null}
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className={dialogBackdrop} />
        <AlertDialog.Viewport className={dialogViewport}>
          <AlertDialog.Popup data-kit="ConfirmDialog" className={cx(dialogPanel, "max-w-sm")}>
            <div className="flex flex-col gap-2">
              <AlertDialog.Title className="text-lead font-semibold text-text">{title}</AlertDialog.Title>
              <AlertDialog.Description className="text-body text-text-muted">{description}</AlertDialog.Description>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <AlertDialog.Close render={<Button variant="secondary" autoFocus />}>{cancelLabel}</AlertDialog.Close>
              <AlertDialog.Close render={<Button variant={tone} loading={loading} onClick={onConfirm} />}>{confirmLabel}</AlertDialog.Close>
            </div>
          </AlertDialog.Popup>
        </AlertDialog.Viewport>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
