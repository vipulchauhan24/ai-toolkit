import type { ReactNode } from "react";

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
