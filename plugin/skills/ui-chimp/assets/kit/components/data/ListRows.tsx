import type { ReactNode } from "react";
import { Skeleton } from "../basic/Skeleton";
import { TextLink } from "../basic/TextLink";
import { cx } from "../lib/cx";
import { ring } from "../lib/styles";

// Written for React 19 and Tailwind CSS 4.3. No client code: it works in a server component.

export type ListRow = {
  /** A stable key. */
  id: string;
  /** The row's name, in ink: the object it stands for. */
  title: ReactNode;
  /** A second line, one size smaller and grey: who, when, how much. It makes the row two lines tall. */
  meta?: ReactNode;
  /** A 16px icon, an Avatar or an IdentityTile, in a fixed slot so every title starts on one edge. */
  leading?: ReactNode;
  /** A figure at the right, in tabular figures: an amount, a count. */
  value?: ReactNode;
  /** One status pill, before the value. */
  status?: ReactNode;
  /** One action at the far right: a ghost Button or a Menu of "More actions". */
  action?: ReactNode;
  /** Makes the title a link to the object. */
  href?: string;
  /** The selected row of a list that drives a detail pane. */
  current?: boolean;
};

export type ListRowsProps = {
  /** What the list holds, for a screen reader: "Recent invoices". */
  label: string;
  rows: ListRow[];
  /** At most this many rows show; then "View all" with the total. An overview shows 2 to 5. */
  max?: number;
  /** Where "View all" goes, and how many there are in all. */
  viewAll?: { href: string; total: number; noun: string };
  /** 1px rules between rows. On by default; off when the rows sit in a card with enough air. */
  dividers?: boolean;
  /** Skeleton rows at their real height. */
  loading?: boolean;
  /** The shape of the loading rows: 2 for rows with a second line. Taken from the rows when there are some. */
  lines?: 1 | 2;
  /** One sentence, or an EmptyState, when there are no rows. */
  empty?: ReactNode;
  /** Layout only. */
  className?: string;
};

const count = new Intl.NumberFormat();

/** A short list of objects: an icon or avatar, a name, a second line, a status, a figure and one action. */
export function ListRows({ label, rows, max, viewAll, dividers = true, loading = false, lines, empty, className }: ListRowsProps) {
  const shown = max === undefined ? rows : rows.slice(0, max);
  const twoLine = rows.length ? rows.some((r) => r.meta) : lines === 2;
  const hasLeading = rows.some((r) => r.leading);
  return (
    <div data-kit="ListRows" className={cx("flex min-w-0 flex-col", className)}>
      {loading ? (
        <ul aria-label={label} aria-busy="true" className="m-0 flex list-none flex-col p-0">
          {Array.from({ length: Math.min(max ?? 4, 6) }, (_, i) => (
            <li key={i} className={cx("flex items-center gap-3", twoLine ? "min-h-16" : "min-h-(--row-h)", dividers && "border-b border-border-subtle last:border-b-0")}>
              {hasLeading ? <Skeleton shape="circle" width="auto" /> : null}
              <span className="flex flex-1 flex-col gap-2">
                <Skeleton width="half" />
                {twoLine ? <Skeleton width="third" /> : null}
              </span>
            </li>
          ))}
        </ul>
      ) : shown.length === 0 ? (
        <div className="py-6 text-body text-text-muted">{empty ?? "Nothing here yet."}</div>
      ) : (
        <ul aria-label={label} className="m-0 flex list-none flex-col p-0">
          {shown.map((row) => (
            <li
              key={row.id}
              aria-current={row.current || undefined}
              className={cx(
                "relative flex flex-wrap items-center gap-x-3 gap-y-1 rounded-control px-2",
                twoLine ? "min-h-16 py-2" : "min-h-(--row-h) py-1",
                dividers && "rounded-none border-b border-border-subtle last:border-b-0",
                row.current ? "bg-surface-active" : row.href && "hover:bg-surface-raised",
              )}
            >
              {hasLeading ? <span className="flex size-8 flex-none items-center justify-center text-text-muted">{row.leading}</span> : null}
              {row.href ? (
                <a
                  href={row.href}
                  className={cx("flex min-w-32 flex-1 flex-col justify-center rounded-chip no-underline after:absolute after:inset-0 after:content-[''] pointer-coarse:min-h-11", ring)}
                >
                  <span className="truncate font-medium text-text">{row.title}</span>
                  {row.meta ? <span className="truncate text-meta text-text-muted">{row.meta}</span> : null}
                </a>
              ) : (
                <span className="flex min-w-32 flex-1 flex-col">
                  <span className="truncate font-medium text-text">{row.title}</span>
                  {row.meta ? <span className="truncate text-meta text-text-muted">{row.meta}</span> : null}
                </span>
              )}
              {row.status || row.value !== undefined ? (
                // a status and a figure stack at the right of a two-line row, so a narrow row keeps its name
                <span className={cx("flex flex-none items-end gap-x-3 gap-y-1", twoLine ? "flex-col" : "flex-row items-center")}>
                  {row.status ? <span className="flex items-center">{row.status}</span> : null}
                  {row.value !== undefined ? <span className="text-right tabular-nums text-text">{row.value}</span> : null}
                </span>
              ) : null}
              {row.action ? <span className="relative z-1 flex flex-none items-center">{row.action}</span> : null}
            </li>
          ))}
        </ul>
      )}
      {viewAll && !loading && rows.length > 0 ? (
        <div className="flex items-center justify-between gap-3 pt-3">
          <span className="text-meta text-text-muted tabular-nums">
            {Math.min(shown.length, viewAll.total)} of {count.format(viewAll.total)} {viewAll.noun}
            {viewAll.total === 1 ? "" : "s"}
          </span>
          <TextLink variant="standalone" href={viewAll.href}>
            View all
          </TextLink>
        </div>
      ) : null}
    </div>
  );
}
