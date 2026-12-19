"use client";

import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import {
  columnVisibilityFeature,
  createPaginatedRowModel,
  createSortedRowModel,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  useTable,
  type ColumnDef,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
  type ColumnVisibilityState,
  type RowData,
} from "@tanstack/react-table";
import { useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { Button } from "../basic/Button";
import { Menu } from "../basic/Menu";
import { Skeleton } from "../basic/Skeleton";
import { cx } from "../lib/cx";
import { ArrowDown, ArrowUp, Check, ChevronLeft, ChevronRight, Columns3, iconProps, Minus } from "../lib/icons";
import { ring } from "../lib/styles";
import { BulkActionBar } from "../structure/BulkActionBar";

// Written for @tanstack/react-table 9.3, @base-ui/react 1.9, React 19 and Tailwind CSS 4.3. TanStack Table keeps the
// order, the selection, the pages and the hidden columns; this file draws the table. A screen never imports TanStack.

/** What a column holds, which sets its alignment, its ink and how it truncates. */
export type ColumnKind =
  /** The name of the row's object, in ink: a third to a half of the width, never the one cut off. */
  | "identity"
  /** Words, in grey, cut to one line. */
  | "text"
  /** A count or an amount: right-aligned, tabular figures, the header flush with the values. */
  | "number"
  /** A date or a time: never wraps. */
  | "date"
  /** An ID: monospace, cut to about 8 characters. */
  | "id"
  /** One status pill: never squeezed. */
  | "status"
  /** The row's one action, at the far right. Not sortable, not hideable, its header read only by screen readers. */
  | "action";

export type DataColumn<Row> = {
  /** A stable key: "amount". */
  id: string;
  /** The header, in sentence case: "Amount due". */
  header: string;
  kind?: ColumnKind;
  /** The value the column sorts by, and draws when there is no `cell`. Null draws a grey dash; a real zero is printed. */
  value?: (row: Row) => string | number | Date | null | undefined;
  /** How the cell draws, when the value alone is not enough: a pill, an avatar and a name. */
  cell?: (row: Row) => ReactNode;
  /** Makes the cell a link to the row's object: the identity column, in ink, no underline until hover. */
  href?: (row: Row) => string;
  /** The key number of the table: drawn in ink instead of grey. One column at most. */
  key?: boolean;
  /** On by default for a column with a value; off for an action. */
  sortable?: boolean;
  /** Hidden at first; a person can show it from the Columns menu. */
  hidden?: boolean;
  /** False keeps it out of the Columns menu. The identity and action columns are never offered. */
  hideable?: boolean;
};

export type DataTableProps<Row extends RowData> = {
  /** What the table lists, for a screen reader and the caption: "Invoices". */
  label: string;
  rows: Row[];
  columns: DataColumn<Row>[];
  /** A stable ID per row, never its index: selection and paging depend on it. */
  rowId: (row: Row) => string;
  /** What a row is, in the singular: "invoice". Used in the count, the range and the bulk bar. */
  noun?: string;
  /** The total above the table: "1,284 invoices". On by default. */
  showCount?: boolean;
  /** The total when the rows are one page from a server. The count and the range say it. */
  total?: number;
  /** Rows per page. Off by default: an overview caps its rows and links out instead. */
  pageSize?: number;
  /** The sort the table opens with. */
  defaultSort?: { id: string; desc?: boolean };
  /** Adds a checkbox column. Only where bulk actions exist. */
  selectable?: boolean;
  /** The selected row IDs, when the screen keeps them. */
  selected?: string[];
  onSelectedChange?: (ids: string[]) => void;
  /** The actions for the selected rows, shown in the bulk bar: Buttons, the destructive one last. */
  bulkActions?: (ids: string[]) => ReactNode;
  /** A Columns menu above the table, to show and hide columns. */
  columnChoice?: boolean;
  /** Controls at the right of the line above the table, beside the Columns menu: an export, a refresh. */
  actions?: ReactNode;
  /** Keeps the header in view: a height in pixels, or "fill" to take the height of a flex parent. */
  height?: number | "fill";
  /** The selected row of a list that drives a detail pane. */
  current?: string;
  /** Skeleton rows at their real height, one per row of the page (five without paging). */
  loading?: boolean;
  /** Shown in the table's frame when there are no rows: an EmptyState, or one sentence. */
  empty?: ReactNode;
  /** Shown in the table's frame instead of the rows when they could not be loaded: an InlineAlert with a retry. */
  error?: ReactNode;
  /** Layout only. */
  className?: string;
};

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text, datetime: sortFn_datetime, basic: sortFn_basic },
  rowSelectionFeature,
  columnVisibilityFeature,
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
});

const count = new Intl.NumberFormat();
const plural = (n: number, noun: string) => `${count.format(n)} ${noun}${n === 1 ? "" : "s"}`;

const align: Record<ColumnKind, string> = {
  identity: "text-left",
  text: "text-left",
  number: "text-right",
  date: "text-left",
  id: "text-left",
  status: "text-left",
  action: "text-right",
};

const cellInk: Record<ColumnKind, string> = {
  identity: "max-w-96 truncate font-medium text-text",
  text: "max-w-72 truncate text-text-muted",
  number: "whitespace-nowrap tabular-nums text-text-muted",
  date: "whitespace-nowrap tabular-nums text-text-muted",
  id: "max-w-28 truncate font-mono text-meta text-text-muted",
  status: "whitespace-nowrap",
  action: "whitespace-nowrap",
};

function Tick({ label, checked, indeterminate, onChange }: { label: string; checked: boolean; indeterminate?: boolean; onChange: (on: boolean) => void }) {
  // The root is the target: 20px on a desktop, 44px on a touch screen. The box inside it is what shows.
  return (
    <BaseCheckbox.Root
      aria-label={label}
      checked={checked}
      indeterminate={indeterminate}
      onCheckedChange={(on) => onChange(on)}
      className={cx("group flex size-5 flex-none cursor-pointer items-center justify-center rounded-chip pointer-coarse:size-11", ring)}
    >
      <span className="flex size-5 items-center justify-center rounded-chip border border-border-control bg-surface text-primary-text transition-colors duration-(--motion-duration-color) ease-hover group-data-[checked]:border-primary group-data-[checked]:bg-primary group-data-[indeterminate]:border-primary group-data-[indeterminate]:bg-primary">
        <BaseCheckbox.Indicator className="flex">{indeterminate ? <Minus {...iconProps} size={14} /> : <Check {...iconProps} size={14} />}</BaseCheckbox.Indicator>
      </span>
    </BaseCheckbox.Root>
  );
}

function shown(value: unknown): ReactNode {
  if (value === null || value === undefined || value === "") return <span aria-label="None" className="text-text-faint">–</span>;
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === "number") return count.format(value);
  return String(value);
}

/**
 * A full list of records: sorted by a click on a header, columns chosen from a menu, rows selected for the bulk bar,
 * paged with the range shown. The total sits above the table; the header stays in view when the table has a height.
 */
export function DataTable<Row extends RowData>({
  label,
  rows,
  columns,
  rowId,
  noun = "row",
  showCount = true,
  total,
  pageSize,
  defaultSort,
  selectable = false,
  selected,
  onSelectedChange,
  bulkActions,
  columnChoice = false,
  actions,
  height,
  current,
  loading = false,
  empty,
  error,
  className,
}: DataTableProps<Row>) {
  const [sorting, setSorting] = useState<SortingState>(defaultSort ? [{ id: defaultSort.id, desc: Boolean(defaultSort.desc) }] : []);
  const [visibility, setVisibility] = useState<ColumnVisibilityState>(() => Object.fromEntries(columns.filter((c) => c.hidden).map((c) => [c.id, false])));
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: pageSize ?? Number.MAX_SAFE_INTEGER });
  const [ownSelection, setOwnSelection] = useState<RowSelectionState>({});
  const selection = useMemo<RowSelectionState>(() => (selected ? (Object.fromEntries(selected.map((id) => [id, true])) as RowSelectionState) : ownSelection), [selected, ownSelection]);

  const defs = useMemo<ColumnDef<typeof features, Row>[]>(
    () =>
      columns.map((c) => {
        const kind = c.kind ?? "text";
        const sortable = c.sortable ?? (kind !== "action" && c.value !== undefined);
        return {
          id: c.id,
          accessorFn: (row: Row) => {
            const v = c.value?.(row);
            return v instanceof Date ? v.getTime() : (v ?? undefined);
          },
          header: c.header,
          enableSorting: sortable,
          enableHiding: kind !== "identity" && kind !== "action" && c.hideable !== false,
          sortUndefined: "last" as const,
          sortDescFirst: kind === "number" || kind === "date",
        } as ColumnDef<typeof features, Row>;
      }),
    [columns],
  );
  const byId = useMemo(() => new Map(columns.map((c) => [c.id, c])), [columns]);

  const table = useTable({
    features,
    columns: defs,
    data: rows,
    getRowId: (row: Row) => rowId(row),
    state: { sorting, columnVisibility: visibility, pagination, rowSelection: selection },
    onSortingChange: setSorting,
    onColumnVisibilityChange: setVisibility,
    onPaginationChange: setPagination,
    onRowSelectionChange: (next) => {
      const value = typeof next === "function" ? next(selection) : next;
      if (onSelectedChange) onSelectedChange(Object.keys(value).filter((id) => value[id]));
      if (!selected) setOwnSelection(value);
    },
    enableSortingRemoval: false,
    enableSubRowSelection: false,
    autoResetPageIndex: true,
  });

  const visible = table.getVisibleLeafColumns();
  const pageRows = table.getRowModel().rows;
  const all = total ?? rows.length;
  const selectedIds = Object.keys(selection).filter((id) => selection[id]);
  const pageAll = pageRows.length > 0 && pageRows.every((r) => r.getIsSelected());
  const pageSome = !pageAll && pageRows.some((r) => r.getIsSelected());
  const paged = pageSize !== undefined && rows.length > pageSize;
  const first = pagination.pageIndex * (pageSize ?? 0) + 1;
  const last = Math.min(all, first + pageRows.length - 1);
  const span = visible.length + (selectable ? 1 : 0);
  const skeletons = Math.min(pageSize ?? 5, 8);
  // py-1: room for a focus ring over the header and under the last row, where a 44px control on a touch screen fills the row
  const frame = height === "fill" ? "min-h-0 flex-1 overflow-auto py-1" : height !== undefined ? "max-h-(--table-h) overflow-auto py-1" : "overflow-x-auto py-1";
  const hideable = table.getAllLeafColumns().filter((c) => c.getCanHide());

  return (
    <div data-kit="DataTable" className={cx("flex min-w-0 flex-col gap-3", height === "fill" && "min-h-0 flex-1", className)}>
      {showCount || columnChoice || actions ? (
        <div className="flex min-h-(--control-h-md) flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p className="m-0 text-body text-text-muted tabular-nums" aria-live="polite">
            {loading ? " " : showCount ? plural(all, noun) : null}
          </p>
          <div className="flex items-center gap-2">
            {actions}
            {columnChoice && hideable.length > 0 ? (
              <Menu
                align="end"
                trigger={
                  <Button size="sm" variant="secondary">
                    <Columns3 {...iconProps} />
                    Columns
                  </Button>
                }
                entries={hideable.map((c) => ({
                  type: "checkbox" as const,
                  label: byId.get(c.id)?.header ?? c.id,
                  checked: c.getIsVisible(),
                  onCheckedChange: (on: boolean) => c.toggleVisibility(on),
                }))}
              />
            ) : null}
          </div>
        </div>
      ) : null}

      <div
        className={cx("relative rounded-panel border border-border bg-surface", frame)}
        style={typeof height === "number" ? ({ "--table-h": `${height}px` } as CSSProperties) : undefined}
      >
        <table aria-busy={loading || undefined} className="w-full border-separate border-spacing-0 text-body">
          <caption className="sr-only">{label}</caption>
          <thead>
            <tr>
              {selectable ? (
                <th scope="col" className="sticky top-0 z-(--layer-sticky) h-10 w-12 border-b border-border-control bg-surface pl-4">
                  <Tick label={`Select all ${noun}s on this page`} checked={pageAll} indeterminate={pageSome} onChange={(on) => table.toggleAllPageRowsSelected(on)} />
                </th>
              ) : null}
              {visible.map((column) => {
                const col = byId.get(column.id);
                const kind = col?.kind ?? "text";
                const sorted = column.getIsSorted();
                const icon = sorted === "asc" ? <ArrowUp {...iconProps} size={14} /> : sorted === "desc" ? <ArrowDown {...iconProps} size={14} /> : null;
                return (
                  <th
                    key={column.id}
                    scope="col"
                    aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined}
                    className={cx(
                      "sticky top-0 z-(--layer-sticky) h-10 border-b border-border-control bg-surface px-4 text-meta font-normal whitespace-nowrap text-text-muted",
                      align[kind],
                      kind === "identity" && "min-w-48",
                    )}
                  >
                    {kind === "action" ? (
                      <span className="sr-only">{col?.header}</span>
                    ) : column.getCanSort() ? (
                      <button
                        type="button"
                        onClick={() => column.toggleSorting()}
                        className={cx(
                          "-mx-1 inline-flex cursor-pointer items-center gap-1 rounded-chip px-1 py-0.5 hover:text-text pointer-coarse:min-h-11 pointer-coarse:min-w-11 pointer-coarse:justify-center",
                          kind === "number" && "flex-row-reverse",
                          sorted && "text-text",
                          ring,
                        )}
                      >
                        {col?.header}
                        {icon}
                      </button>
                    ) : (
                      col?.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: skeletons }, (_, i) => (
                  <tr key={i} className="h-(--row-h)">
                    {Array.from({ length: span }, (_, j) => (
                      <td key={j} className="border-b border-border-subtle px-4">
                        <Skeleton width={j === (selectable ? 1 : 0) ? "three-quarters" : "half"} />
                      </td>
                    ))}
                  </tr>
                ))
              : error || pageRows.length === 0
                ? (
                    <tr>
                      <td colSpan={span} className="px-4 py-10">
                        {error ?? empty ?? <p className="m-0 text-center text-text-muted">No {noun}s yet.</p>}
                      </td>
                    </tr>
                  )
                : pageRows.map((row) => {
                    const isSelected = row.getIsSelected();
                    const isCurrent = current === row.id;
                    return (
                      <tr
                        key={row.id}
                        aria-selected={selectable ? isSelected : undefined}
                        aria-current={isCurrent || undefined}
                        className={cx(
                          "h-(--row-h) transition-colors duration-(--motion-duration-color) ease-hover",
                          isSelected || isCurrent ? "bg-selection" : "hover:bg-surface-raised",
                        )}
                      >
                        {selectable ? (
                          <td className="border-b border-border-subtle pl-4">
                            <Tick label={`Select ${noun} ${row.id}`} checked={isSelected} onChange={(on) => row.toggleSelected(on)} />
                          </td>
                        ) : null}
                        {row.getVisibleCells().map((cell) => {
                          const col = byId.get(cell.column.id);
                          const kind = col?.kind ?? "text";
                          return (
                            <td key={cell.id} className={cx("border-b border-border-subtle px-4", align[kind])}>
                              {col?.href ? (
                                <a
                                  href={col.href(row.original)}
                                  className={cx(cellInk[kind], "block rounded-chip no-underline hover:underline hover:underline-offset-2 pointer-coarse:py-3", ring)}
                                >
                                  {col.cell ? col.cell(row.original) : shown(col.value?.(row.original))}
                                </a>
                              ) : (
                                <div className={cx(cellInk[kind], col?.key && "font-medium text-text", kind === "number" && "ml-auto")}>
                                  {col?.cell ? col.cell(row.original) : shown(col?.value?.(row.original))}
                                </div>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
          </tbody>
        </table>
        {selectable && bulkActions ? (
          <BulkActionBar count={selectedIds.length} noun={noun} onClear={() => table.resetRowSelection(true)}>
            {bulkActions(selectedIds)}
          </BulkActionBar>
        ) : null}
      </div>

      {paged && !loading && !error ? (
        <nav aria-label={`Pages of ${noun}s`} className="flex flex-wrap items-center justify-between gap-3">
          <p className="m-0 text-body text-text-muted tabular-nums">
            {count.format(first)}–{count.format(last)} of {count.format(all)}
          </p>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="secondary" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
              <ChevronLeft {...iconProps} />
              Previous
            </Button>
            <Button size="sm" variant="secondary" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
              Next
              <ChevronRight {...iconProps} />
            </Button>
          </div>
        </nav>
      ) : null}
    </div>
  );
}
