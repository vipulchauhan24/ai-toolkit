"use client";

import { useMemo, type ReactNode } from "react";
import { StatusPill } from "../../components/basic/Badge";
import { Button } from "../../components/basic/Button";
import { IdentityTile } from "../../components/basic/IdentityTile";
import type { MenuEntry } from "../../components/basic/Menu";
import { Skeleton } from "../../components/basic/Skeleton";
import { TextLink } from "../../components/basic/TextLink";
import { ActivityFeed } from "../../components/data/ActivityFeed";
import { DataTable, type DataColumn } from "../../components/data/DataTable";
import { DescriptionList } from "../../components/data/DescriptionList";
import { FiguresGrid } from "../../components/data/FiguresGrid";
import { StatCard } from "../../components/data/StatCard";
import { EmptyState } from "../../components/feedback/EmptyState";
import { InlineAlert } from "../../components/feedback/InlineAlert";
import { Breadcrumbs } from "../../components/structure/Breadcrumbs";
import { Container, Stack } from "../../components/structure/Layout";
import { PageHeader } from "../../components/structure/PageHeader";
import { SectionHeader } from "../../components/structure/SectionHeader";
import type { RecordDetailCopy, RecordDetailState, RelatedItem } from "./contract";

// Written for React 19 and Tailwind CSS 4.3. The canvas of one record: put it inside the AppShell.
// Layout: the identity header (mark, name, key facts, copyable ID, status, actions); the record's figures in one
// divided row; its facts as a grid; what belongs to it at two thirds beside its history.

export type RecordDetailProps = {
  copy: RecordDetailCopy;
  state: RecordDetailState;
  /** The screen's one primary action: "New invoice". */
  primary?: ReactNode;
  /** Other actions, as buttons from tablet width: "Edit". */
  secondary?: ReactNode;
  /** The same other actions as menu entries for the phone, and the rare ones: "Archive customer". */
  more?: MenuEntry[];
  hrefFor?: (item: RelatedItem) => string;
  onRetry?: () => void;
};

const itemHref = (item: RelatedItem) => `#${item.id}`;
const panel = "flex min-w-0 flex-col gap-3 rounded-panel border border-border bg-surface p-(--card-pad)";

export function RecordDetail({ copy, state, primary, secondary, more, hrefFor = itemHref, onRetry }: RecordDetailProps) {
  const loading = state.status === "loading";
  const data = state.status === "ready" ? state.data : null;
  const values = new Map((data?.figures ?? []).map((f) => [f.id, f]));
  const money = useMemo(() => new Intl.NumberFormat(undefined, { style: "currency", currency: data?.related.currency ?? "EUR" }), [data?.related.currency]);
  const columns = useMemo<DataColumn<RelatedItem>[]>(() => {
    const h = copy.related.headers;
    return [
      { id: "reference", header: h.reference, kind: "identity", value: (r) => r.reference, href: hrefFor },
      { id: "status", header: h.status, kind: "status", value: (r) => r.status.label, cell: (r) => <StatusPill status={r.status.tone}>{r.status.label}</StatusPill> },
      { id: "date", header: h.date, kind: "date", value: (r) => r.date },
      { id: "amount", header: h.amount, kind: "number", key: true, value: (r) => r.amount, cell: (r) => money.format(r.amount) },
    ];
  }, [copy.related.headers, hrefFor, money]);
  const crumbs = <Breadcrumbs items={[...copy.parents, { label: data?.name ?? " " }]} />;

  if (state.status === "error") {
    return (
      <Container size="page" className="py-8">
        <Stack gap="section">
          <PageHeader title={copy.parents[copy.parents.length - 1]?.label ?? " "} eyebrow={<Breadcrumbs items={copy.parents} />} />
          <InlineAlert tone="error" live title={state.message} action={onRetry ? <Button size="sm" onClick={onRetry}>Try again</Button> : undefined}>
            {state.lastGood ?? "Check your connection, then try again."}
          </InlineAlert>
        </Stack>
      </Container>
    );
  }

  return (
    <Container size="page" className="py-8">
      <Stack gap="section">
        <PageHeader
          variant="identity"
          title={data?.name ?? " "}
          eyebrow={crumbs}
          mark={data ? <IdentityTile name={data.name} size="lg" /> : <span aria-hidden="true" className="block size-10 rounded-control bg-surface-active" />}
          details={data?.details}
          copyId={data?.id}
          status={data?.status ? <StatusPill status={data.status.tone}>{data.status.label}</StatusPill> : undefined}
          primary={data ? primary : undefined}
          secondary={data ? secondary : undefined}
          more={data ? more : undefined}
        />

        <FiguresGrid label={copy.related.title}>
          {copy.figures.map((f) => {
            const v = values.get(f.id);
            return <StatCard key={f.id} frame="none" label={f.label} value={v?.value ?? ""} unit={!v || v.value === "–" ? undefined : f.unit} change={v?.change} loading={loading} />;
          })}
        </FiguresGrid>

        <section aria-label={copy.facts.title} className={panel}>
          <SectionHeader title={copy.facts.title} />
          {loading ? (
            <div className="grid grid-cols-1 gap-4 tablet:grid-cols-3">{[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} />)}</div>
          ) : (
            <DescriptionList layout="grid" columns={3} items={data?.facts ?? []} />
          )}
        </section>

        <div className="grid min-w-0 grid-cols-1 gap-(--gap) desktop:grid-cols-3">
          <section aria-label={copy.related.title} className={`${panel} desktop:col-span-2`}>
            <SectionHeader
              title={copy.related.title}
              count={data && data.related.total > 0 ? data.related.total : undefined}
              action={data && data.related.total > data.related.items.length ? <TextLink variant="standalone" href={data.related.href}>{copy.related.viewAll}</TextLink> : undefined}
            />
            {data && data.related.items.length === 0 ? (
              <EmptyState variant="inline" title={copy.related.empty} />
            ) : (
              <DataTable label={copy.related.title} noun={copy.related.noun} rows={data?.related.items ?? []} columns={columns} rowId={(r) => r.id} showCount={false} loading={loading} />
            )}
          </section>
          <section aria-label={copy.activity.title} className={panel}>
            <SectionHeader title={copy.activity.title} />
            <ActivityFeed label={copy.activity.title} items={data?.activity ?? []} loading={loading} empty={copy.activity.empty} max={4} />
          </section>
        </div>
      </Stack>
    </Container>
  );
}
