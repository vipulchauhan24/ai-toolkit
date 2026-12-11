"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import { useEffect, useState } from "react";
import { Button } from "../basic/Button";
import { cx } from "../lib/cx";
import { dialogBackdrop, dialogPanel, dialogViewport } from "../lib/styles";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type UnsavedChangesGuardProps = {
  /** True while there are changes that are not saved. The guard does nothing while it is false. */
  dirty: boolean;
  /** What would be lost, in words: "Your changes to INV-4821 will be lost." */
  description?: string;
  /** How to leave inside the app, given the link's address: your router's push. A full page load by default. */
  onLeave?: (href: string) => void;
  /** "Discard changes" by default. */
  leaveLabel?: string;
  /** "Keep editing" by default. */
  stayLabel?: string;
  /** Opens the dialog at first render. For showing it; people meet it by leaving. */
  defaultOpen?: boolean;
};

/** True for a click that would take this tab to another page of this site, the kind the guard stops. */
function leavesPage(event: MouseEvent): string | null {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  const link = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
  if (!link || link.target === "_blank" || link.hasAttribute("download")) return null;
  const to = new URL(link.href, location.href);
  if (to.origin !== location.origin) return null; // another site: the browser's own leave prompt covers it
  if (to.pathname === location.pathname && to.search === location.search) return null; // a link within the page
  return to.pathname + to.search + to.hash;
}

/**
 * Asks before a person leaves a form with changes that are not saved: on a link inside the app, a dialog with
 * "Keep editing" and "Discard changes"; on closing or reloading the tab, the browser's own prompt. Render it once in
 * the form's screen. The back button of a single-page app is not covered: save drafts as people type where losing
 * them would hurt.
 */
export function UnsavedChangesGuard({ dirty, description = "Your changes have not been saved and will be lost.", onLeave, leaveLabel = "Discard changes", stayLabel = "Keep editing", defaultOpen = false }: UnsavedChangesGuardProps) {
  const [pending, setPending] = useState<string | null>(defaultOpen ? "/" : null);

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    // capture, so the click is stopped before a router's link handler sees it
    const onClick = (event: MouseEvent) => {
      const href = leavesPage(event);
      if (!href) return;
      event.preventDefault();
      event.stopPropagation();
      setPending(href);
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [dirty]);

  function leave() {
    const href = pending;
    setPending(null);
    if (!href) return;
    if (onLeave) onLeave(href);
    else location.assign(href);
  }

  return (
    <AlertDialog.Root open={pending !== null} onOpenChange={(open) => !open && setPending(null)}>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className={dialogBackdrop} />
        <AlertDialog.Viewport className={dialogViewport}>
          <AlertDialog.Popup data-kit="UnsavedChangesGuard" className={cx(dialogPanel, "max-w-sm")}>
            <div className="flex flex-col gap-2">
              <AlertDialog.Title className="text-lead font-semibold text-text">Leave without saving?</AlertDialog.Title>
              <AlertDialog.Description className="text-body text-text-muted">{description}</AlertDialog.Description>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <AlertDialog.Close render={<Button variant="secondary" autoFocus />}>{stayLabel}</AlertDialog.Close>
              <Button variant="destructive" onClick={leave}>
                {leaveLabel}
              </Button>
            </div>
          </AlertDialog.Popup>
        </AlertDialog.Viewport>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
