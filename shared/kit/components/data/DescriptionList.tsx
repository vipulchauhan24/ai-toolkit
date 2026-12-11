import type { ReactNode } from "react";
import { CopyButton } from "../basic/CopyButton";
import { cx } from "../lib/cx";

// Written for React 19 and Tailwind CSS 4.3. The copy buttons are client components; the list itself is not.

export type Description = {
  /** The label, in grey: "Customer ID". */
  label: string;
  /** The value, in ink. Null or empty draws a grey dash. */
  value: ReactNode;
  /** The text a copy button puts on the clipboard: an ID, a key, an address. */
  copy?: string;
  /** Monospace, for IDs and keys. */
  mono?: boolean;
};

export type DescriptionListProps = {
  items: Description[];
  /** "rows": label left, value right, a rule between (a detail panel, the Inspector). "grid": label above value in two to four columns (a record header). */
  layout?: "rows" | "grid";
  /** Grid only: columns at desktop width. */
  columns?: 2 | 3 | 4;
  /** Layout only. */
  className?: string;
};

const gridCols = { 2: "tablet:grid-cols-2", 3: "tablet:grid-cols-2 desktop:grid-cols-3", 4: "tablet:grid-cols-2 desktop:grid-cols-4" } as const;

function Value({ item }: { item: Description }) {
  const missing = item.value === null || item.value === undefined || item.value === "";
  return (
    <span className="flex min-w-0 items-center gap-1">
      <span className={cx("min-w-0 truncate", missing ? "text-text-faint" : "text-text", item.mono && "font-mono text-meta")}>{missing ? <span aria-label="None">–</span> : item.value}</span>
      {item.copy && !missing ? <CopyButton value={item.copy} label={`Copy ${item.label.toLowerCase()}`} /> : null}
    </span>
  );
}

/** Label and value pairs: the facts of one object. Values copy where a person would paste them elsewhere. */
export function DescriptionList({ items, layout = "rows", columns = 3, className }: DescriptionListProps) {
  if (layout === "grid") {
    return (
      <dl data-kit="DescriptionList" className={cx("m-0 grid grid-cols-1 gap-x-6 gap-y-4", gridCols[columns], className)}>
        {items.map((item) => (
          <div key={item.label} className="flex min-w-0 flex-col gap-1">
            <dt className="text-meta text-text-muted">{item.label}</dt>
            <dd className="m-0 flex min-h-(--control-h-sm) items-center text-body">
              <Value item={item} />
            </dd>
          </div>
        ))}
      </dl>
    );
  }
  return (
    <dl data-kit="DescriptionList" className={cx("m-0 flex flex-col", className)}>
      {items.map((item) => (
        <div key={item.label} className="flex min-h-(--control-h-md) items-center justify-between gap-4 border-b border-border-subtle py-1 last:border-b-0">
          <dt className="flex-none text-body text-text-muted">{item.label}</dt>
          <dd className="m-0 flex min-w-0 justify-end text-right text-body">
            <Value item={item} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
