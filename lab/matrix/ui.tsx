import type { ReactNode } from "react";
import { Button } from "@kit/components/basic/Button";
import { Dialog } from "@kit/components/basic/Dialog";
import { Sheet } from "@kit/components/basic/Sheet";

/** The cases "in-dialog" and "in-sheet" of a popup page: which one is asked for, or null. */
export function overKind(open?: string): "dialog" | "sheet" | null {
  return open === "in-dialog" ? "dialog" : open === "in-sheet" ? "sheet" : null;
}

/** A dialog or a side sheet that is open, with a popup open inside it. The popup must show over the dialog and its scrim. */
export function Over({ kind, children }: { kind: "dialog" | "sheet"; children: ReactNode }) {
  return kind === "dialog" ? (
    <Dialog title="Invite a member" description="A list, a menu or a calendar opened here shows over this dialog." defaultOpen>
      {children}
    </Dialog>
  ) : (
    <Sheet trigger={<Button>Open the sheet</Button>} title="Member details" description="A list, a menu or a calendar opened here shows over this sheet." defaultOpen>
      {children}
    </Sheet>
  );
}

/** A titled block of a matrix page: what is shown, then the cases in a wrapping row. */
export function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3" aria-label={title}>
      <div className="flex flex-col gap-1">
        <h2 className="text-lead font-semibold">{title}</h2>
        {note ? <p className="text-meta text-text-muted">{note}</p> : null}
      </div>
      {children}
    </section>
  );
}

/** One labelled case. The label is the case's name, so a finding can say which case it is. */
export function Case({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <span className="text-meta text-text-muted">{label}</span>
      {children}
    </div>
  );
}

export function Row({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-3">{children}</div>;
}
