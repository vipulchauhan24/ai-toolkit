"use client";

import { useMemo, useState, type ReactNode } from "react";
import { StatusPill } from "../../components/basic/Badge";
import { Button } from "../../components/basic/Button";
import { TextInput } from "../../components/basic/TextInput";
import { DataTable, type DataColumn } from "../../components/data/DataTable";
import { EmptyState } from "../../components/feedback/EmptyState";
import { InlineAlert } from "../../components/feedback/InlineAlert";
import { iconProps, Search } from "../../components/lib/icons";
import { FilterBar, type AppliedFilter } from "../../components/structure/FilterBar";
import { Container, Stack } from "../../components/structure/Layout";
import { PageHeader } from "../../components/structure/PageHeader";
import type { ListCopy, ListRecord, ListState } from "./contract";

// Written for React 19 and Tailwind CSS 4.3. The canvas of a full list: put it inside the AppShell.
// Layout: the title with the total and the one primary action; saved views, search and filter chips on one bar;
// the table with sort, column choice, selection for bulk actions and pages of 25.

export type ListTableProps = {
  copy: ListCopy;
  state: ListState;
  /** The screen's one primary action: "New invoice". */
  primary?: ReactNode;
  /** Other actions in the title row: "Export". */
  secondary?: ReactNode;
  /** The actions for the selected rows, in the bulk bar. */
  bulkActions?: (ids: string[]) => ReactNode;
  /** Where a record's page is. */
  hrefFor?: (record: ListRecord) => string;
  onRetry?: () => void;
};

const recordHref = (r: ListRecord) => `#${r.id}`;

export function ListTable({ copy, state, primary, secondary, bulkActions, hrefFor = recordHref, onRetry }: ListTableProps) {
  const data = state.status === "ready" ? state.data : null;
  const [view, setView] = useState(data?.view ?? "all");
  const [applied, setApplied] = useState<AppliedFilter[]>([]);
  const [query, setQuery] = useState("");

  const money = useMemo(() => new Intl.NumberFormat(undefined, { style: "currency", currency: data?.currency ?? "EUR" }), [data?.currency]);
  const columns = useMemo<DataColumn<ListRecord>[]>(() => {
    const h = copy.headers;
    return [
      { id: "name", header: h.name, kind: "identity", value: (r) => r.name, href: hrefFor },
      { id: "reference", header: h.reference, kind: "id", value: (r) => r.reference },
      { id: "status", header: h.status, kind: "status", value: (r) => r.status.label, cell: (r) => <StatusPill status={r.status.tone}>{r.status.label}</StatusPill> },
      { id: "owner", header: h.owner, kind: "text", value: (r) => r.owner, hidden: true },
      { id: "date", header: h.date, kind: "date", value: (r) => r.date },
      { id: "amount", header: h.amount, kind: "number", key: true, value: (r) => r.amount, cell: (r) => money.format(r.amount) },
    ];
  }, [copy.headers, hrefFor, money]);

  const rows = useMemo(() => {
    if (!data) return [];
    const q = query.trim().toLowerCase();
    return data.records.filter((r) => {
      if (view !== "all" && r.status.value !== view) return false;
      for (const f of applied) if ((f.field === "status" ? r.status.value : r.owner) !== f.value) return false;
      return !q || r.name.toLowerCase().includes(q) || r.reference.toLowerCase().includes(q);
    });
  }, [data, view, applied, query]);

  const firstRun = data !== null && data.records.length === 0;
  const clear = () => {
    setApplied([]);
    setQuery("");
    setView("all");
  };
  const narrowed = view !== "all" || applied.length > 0 || query.trim() !== "";
  return (
    <Container size="page" className="py-8">
      <Stack gap="section">
        {/* on a first run the one action moves to where the data will appear */}
        <PageHeader title={copy.title} description={data?.description} primary={firstRun ? undefined : primary} secondary={firstRun ? undefined : secondary} />
        {firstRun ? null : (
          <FilterBar
            fields={data?.filters ?? []}
            applied={applied}
            onAdd={(field, value) => setApplied((a) => [...a.filter((x) => !(x.field === field && x.value === value)), { field, value }])}
            onRemove={(field, value) => setApplied((a) => a.filter((x) => !(x.field === field && x.value === value)))}
            onClear={clear}
            views={data?.views}
            view={view}
            onViewChange={setView}
            search={
              <TextInput
                label={copy.search.label}
                size="md"
                placeholder={copy.search.placeholder}
                prefix={<Search {...iconProps} />}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            }
          />
        )}
        {firstRun ? (
          // a first run keeps the frame and puts the first action where the rows will appear
          <div className="rounded-panel border border-border bg-surface">
            <EmptyState variant="illustrated" drawing="file" title={copy.empty.title} description={copy.empty.description} action={primary} />
          </div>
        ) : (
          <DataTable
            label={copy.title}
            noun={copy.noun}
            rows={rows}
            columns={columns}
            rowId={(r) => r.id}
            defaultSort={{ id: "date" }}
            pageSize={25}
            selectable={Boolean(bulkActions)}
            bulkActions={bulkActions}
            columnChoice
            loading={state.status === "loading"}
            error={
              state.status === "error" ? (
                <InlineAlert tone="error" live title={state.message} action={onRetry ? <Button size="sm" onClick={onRetry}>Try again</Button> : undefined}>
                  {state.lastGood ?? "Check your connection, then try again."}
                </InlineAlert>
              ) : undefined
            }
            empty={
              narrowed ? (
                <EmptyState
                  variant="inline"
                  title={copy.noMatch.title}
                  description={copy.noMatch.description}
                  action={
                    <Button size="sm" variant="ghost" onClick={clear}>
                      {copy.noMatch.clear}
                    </Button>
                  }
                />
              ) : undefined
            }
          />
        )}
      </Stack>
    </Container>
  );
}
