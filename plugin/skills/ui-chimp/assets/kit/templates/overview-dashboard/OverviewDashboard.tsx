"use client";

import type { ReactNode } from "react";
import { StatusPill } from "../../components/basic/Badge";
import { Button } from "../../components/basic/Button";
import { Segmented } from "../../components/basic/Segmented";
import { LineChart } from "../../components/charts/LineChart";
import { ActivityFeed } from "../../components/data/ActivityFeed";
import { DescriptionList } from "../../components/data/DescriptionList";
import { FiguresGrid } from "../../components/data/FiguresGrid";
import { ListRows } from "../../components/data/ListRows";
import { StatCard } from "../../components/data/StatCard";
import { InlineAlert } from "../../components/feedback/InlineAlert";
import { Container, Stack } from "../../components/structure/Layout";
import { PageHeader } from "../../components/structure/PageHeader";
import { SectionHeader } from "../../components/structure/SectionHeader";
import type { OverviewCopy, OverviewState } from "./contract";

// Written for React 19 and Tailwind CSS 4.3. The canvas of an overview: put it inside the AppShell.
// Layout: the title row with the period and the one primary action; the figures in one divided row, the answer
// figure first; the trend at two thirds beside what needs doing; then what happened. The words show at once; only
// the values wait while loading.

export type OverviewDashboardProps = {
  copy: OverviewCopy;
  state: OverviewState;
  /** The screen's one primary action: "New invoice". */
  primary?: ReactNode;
  onPeriodChange?: (period: string) => void;
  onRetry?: () => void;
};

const panel = "flex min-w-0 flex-col gap-3 rounded-panel border border-border bg-surface p-(--card-pad)";

export function OverviewDashboard({ copy, state, primary, onPeriodChange, onRetry }: OverviewDashboardProps) {
  const loading = state.status === "loading";
  const data = state.status === "ready" ? state.data : null;
  const values = new Map((data?.figures ?? []).map((f) => [f.id, f]));
  const plotted = Boolean(data?.trend.points.some((p) => p.y));
  const period = data?.periods.find((p) => p.value === data.period)?.label;
  return (
    <Container size="page" className="py-8">
      <Stack gap="section">
        <PageHeader
          title={copy.title}
          description={data?.description}
          freshness={data?.updated}
          primary={primary}
          secondary={data ? <Segmented size="sm" label="Period" options={data.periods} value={data.period} onValueChange={onPeriodChange} /> : null}
        />

        {state.status === "error" ? (
          <InlineAlert tone="error" live title={state.message} action={onRetry ? <Button size="sm" onClick={onRetry}>Try again</Button> : undefined}>
            {state.lastGood ?? "Check your connection, then try again."}
          </InlineAlert>
        ) : (
          <>
            <FiguresGrid label={copy.title}>
              {copy.figures.map((f) => {
                const v = values.get(f.id);
                const missing = !v || v.value === "–";
                return <StatCard key={f.id} frame="none" label={f.label} value={v?.value ?? ""} unit={missing ? undefined : f.unit} change={v?.change} lead={f.lead} loading={loading} />;
              })}
            </FiguresGrid>

            <div className="grid min-w-0 grid-cols-1 gap-(--gap) desktop:grid-cols-3">
              <section aria-label={copy.trend.title} className={`${panel} desktop:col-span-2`}>
                <SectionHeader title={copy.trend.title} />
                <LineChart
                  label={period ? `${copy.trend.title}, ${period}` : copy.trend.title}
                  points={data?.trend.points ?? []}
                  name="This period"
                  unit={copy.trend.unit}
                  compare={data?.trend.compare}
                  events={data?.trend.events}
                  loading={loading}
                  empty={copy.trend.empty}
                  // an empty history is drawn small, not at the height of a real one
                  height={plotted || loading ? 264 : 195}
                />
              </section>
              <section aria-label={copy.attention.title} className={panel}>
                <SectionHeader title={copy.attention.title} count={data && data.attention.total > 0 ? data.attention.total : undefined} />
                {data && data.attention.items.length === 0 ? (
                  // an empty side card says so and fills with facts a person checks there, never one line over a blank band
                  <div className="flex flex-col gap-4">
                    <p className="m-0 text-body text-text-muted">{copy.attention.empty}</p>
                    {data.attention.reference && copy.attention.referenceTitle ? (
                      <div className="flex flex-col gap-1">
                        <SectionHeader level={3} title={copy.attention.referenceTitle} />
                        <DescriptionList items={data.attention.reference} />
                      </div>
                    ) : null}
                  </div>
                ) : (
                  <ListRows
                    label={copy.attention.title}
                    loading={loading}
                    lines={2}
                    max={4}
                    viewAll={data ? { href: data.attention.href, total: data.attention.total, noun: copy.attention.noun } : undefined}
                    rows={(data?.attention.items ?? []).map((item) => ({
                      id: item.id,
                      title: item.title,
                      meta: item.meta,
                      href: item.href,
                      value: item.value,
                      status: item.status ? <StatusPill status={item.status.tone}>{item.status.label}</StatusPill> : undefined,
                    }))}
                  />
                )}
              </section>
            </div>

            <section aria-label={copy.activity.title} className={panel}>
              <SectionHeader title={copy.activity.title} />
              <ActivityFeed label={copy.activity.title} items={data?.activity ?? []} loading={loading} empty={copy.activity.empty} max={5} />
            </section>
          </>
        )}
      </Stack>
    </Container>
  );
}
