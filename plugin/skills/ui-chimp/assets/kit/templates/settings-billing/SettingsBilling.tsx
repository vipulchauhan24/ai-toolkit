"use client";

import { useMemo } from "react";
import { StatusPill } from "../../components/basic/Badge";
import { Button } from "../../components/basic/Button";
import { Skeleton } from "../../components/basic/Skeleton";
import { DataTable, type DataColumn } from "../../components/data/DataTable";
import { DescriptionList } from "../../components/data/DescriptionList";
import { FiguresGrid } from "../../components/data/FiguresGrid";
import { PlanCard } from "../../components/data/PlanCard";
import { UsageMeter } from "../../components/data/UsageMeter";
import { EmptyState } from "../../components/feedback/EmptyState";
import { InlineAlert } from "../../components/feedback/InlineAlert";
import { SettingsLayout, SettingsSection, type SettingsArea } from "../settings/SettingsLayout";
import { fill } from "../screen-state";
import type { BillingCopy, BillingData, BillingState } from "./contract";

// Written for React 19 and Tailwind CSS 4.3. Billing in the settings frame: usage first (it is this view's question),
// then the plans, the payment method and past invoices. Put it inside the AppShell's canvas.

export type SettingsBillingProps = {
  copy: BillingCopy;
  state: BillingState;
  areas: SettingsArea[];
  onChoosePlan?: (planId: string) => void;
  onUpdatePayment?: () => void;
  onRetry?: () => void;
};

type Invoice = BillingData["invoices"][number];

export function SettingsBilling({ copy, state, areas, onChoosePlan, onUpdatePayment, onRetry }: SettingsBillingProps) {
  const data = state.status === "ready" ? state.data : null;
  const loading = state.status === "loading";
  const money = useMemo(() => new Intl.NumberFormat(undefined, { style: "currency", currency: data?.currency ?? "EUR" }), [data?.currency]);
  const columns = useMemo<DataColumn<Invoice>[]>(
    () => [
      { id: "number", header: copy.invoices.headers.number, kind: "identity", value: (r) => r.number, href: (r) => r.href },
      { id: "date", header: copy.invoices.headers.date, kind: "date", value: (r) => r.date },
      { id: "status", header: copy.invoices.headers.status, kind: "status", value: (r) => r.status.label, cell: (r) => <StatusPill status={r.status.tone}>{r.status.label}</StatusPill> },
      { id: "amount", header: copy.invoices.headers.amount, kind: "number", key: true, value: (r) => r.amount, cell: (r) => money.format(r.amount) },
    ],
    [copy.invoices.headers, money],
  );
  const current = data?.plans.findIndex((p) => p.current) ?? -1;

  return (
    <SettingsLayout title={copy.title} description={data?.renews} areas={areas} current="billing">
      {state.status === "error" ? (
        <InlineAlert tone="error" live title={state.message} action={onRetry ? <Button size="sm" onClick={onRetry}>Try again</Button> : undefined}>
          {state.lastGood ?? "Check your connection, then try again."}
        </InlineAlert>
      ) : (
        <>
          <SettingsSection title={copy.usage.title} description={copy.usage.description} wide>
            {data ? (
              <FiguresGrid label={copy.usage.title}>
                {data.usage.map((u) => (
                  <UsageMeter key={u.id} frame="none" label={u.label} used={u.used} limit={u.limit} resets={u.resets} format={u.unit ? (n) => `${n} ${u.unit}` : undefined} />
                ))}
              </FiguresGrid>
            ) : (
              <Skeleton shape="block" />
            )}
          </SettingsSection>

          <SettingsSection title={copy.plans.title} description={copy.plans.description} wide>
            <div className="grid min-w-0 grid-cols-1 gap-(--gap) desktop:grid-cols-3">
              {(data?.plans ?? []).map((plan, i) => (
                <PlanCard
                  key={plan.id}
                  name={plan.name}
                  price={plan.price}
                  period={plan.period}
                  description={plan.description}
                  features={plan.features}
                  current={plan.current}
                  recommended={plan.recommended}
                  footnote={plan.current ? data?.renews : undefined}
                  action={
                    plan.current ? undefined : (
                      <Button variant={plan.recommended ? "primary" : "secondary"} onClick={() => onChoosePlan?.(plan.id)}>
                        {plan.sales ? copy.plans.contact : fill(i > current ? copy.plans.upgrade : copy.plans.switch, { plan: plan.name })}
                      </Button>
                    )
                  }
                />
              ))}
              {loading ? [0, 1, 2].map((i) => <Skeleton key={i} shape="block" />) : null}
            </div>
          </SettingsSection>

          <SettingsSection
            title={copy.payment.title}
            description={copy.payment.description}
            footer={data?.payment ? <Button onClick={onUpdatePayment}>{copy.payment.update}</Button> : undefined}
          >
            {loading ? (
              <Skeleton shape="block" />
            ) : data?.payment ? (
              <DescriptionList
                items={[
                  { label: copy.payment.card, value: `${data.payment.brand} ending ${data.payment.last4}` },
                  { label: copy.payment.expires, value: data.payment.expires },
                  { label: copy.payment.email, value: data.payment.email },
                ]}
              />
            ) : (
              <EmptyState variant="inline" title={copy.payment.none} action={<Button size="sm" onClick={onUpdatePayment}>{copy.payment.add}</Button>} />
            )}
          </SettingsSection>

          <SettingsSection title={copy.invoices.title} description={copy.invoices.description}>
            {data && data.invoices.length === 0 ? (
              <EmptyState variant="inline" title={copy.invoices.none} />
            ) : (
              <DataTable label={copy.invoices.title} noun="invoice" rows={data?.invoices ?? []} columns={columns} rowId={(r) => r.id} showCount={false} loading={loading} />
            )}
          </SettingsSection>
        </>
      )}
    </SettingsLayout>
  );
}
