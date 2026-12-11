"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "../../components/basic/Button";
import { NumberField } from "../../components/basic/NumberField";
import { Select } from "../../components/basic/Select";
import { Skeleton } from "../../components/basic/Skeleton";
import { TextInput } from "../../components/basic/TextInput";
import { DescriptionList } from "../../components/data/DescriptionList";
import { Steps } from "../../components/data/Steps";
import { InlineAlert } from "../../components/feedback/InlineAlert";
import { UnsavedChangesGuard } from "../../components/feedback/UnsavedChangesGuard";
import { iconProps, Plus, X } from "../../components/lib/icons";
import { Container } from "../../components/structure/Layout";
import { PageHeader } from "../../components/structure/PageHeader";
import { SectionHeader } from "../../components/structure/SectionHeader";
import type { CreateCopy, CreateData, CreateLine, CreateState, CreateStep } from "./contract";

// Written for React 19 and Tailwind CSS 4.3. A create flow in the AppShell's canvas: the steps across the top, one
// step's form at two thirds, what is being made summed up beside it, Back and Continue at the form's foot. Leaving with
// changes asks first.

export type CreateFlowProps = {
  copy: CreateCopy;
  state: CreateState;
  onSaveDraft?: (draft: CreateData["draft"]) => void;
  onSend?: (draft: CreateData["draft"]) => void;
  onRetry?: () => void;
};

const ORDER: CreateStep[] = ["customer", "items", "review"];
const panel = "flex min-w-0 flex-col gap-4 rounded-panel border border-border bg-surface p-(--card-pad)";

export function CreateFlow({ copy, state, onSaveDraft, onSend, onRetry }: CreateFlowProps) {
  const data = state.status === "ready" ? state.data : null;
  const [step, setStep] = useState<CreateStep>(data?.step ?? "customer");
  const [draft, setDraft] = useState(data?.draft ?? null);
  useEffect(() => {
    setDraft(data?.draft ?? null);
    setStep(data?.step ?? "customer");
  }, [data]);
  const dirty = draft !== null && data !== null && JSON.stringify(draft) !== JSON.stringify(data.draft);
  const money = useMemo(() => new Intl.NumberFormat(undefined, { style: "currency", currency: data?.currency ?? "EUR" }), [data?.currency]);
  const subtotal = (draft?.lines ?? []).reduce((sum, l) => sum + l.quantity * l.price, 0);
  const tax = subtotal * (data?.taxRate ?? 0);
  const customer = data?.customers.find((c) => c.value === draft?.customer)?.label;
  const at = ORDER.indexOf(step);
  const canGo = step === "customer" ? Boolean(draft?.customer) : step === "items" ? (draft?.lines.length ?? 0) > 0 : true;
  const setLine = (id: string, patch: Partial<CreateLine>) => setDraft((d) => (d ? { ...d, lines: d.lines.map((l) => (l.id === id ? { ...l, ...patch } : l)) } : d));

  const form = () => {
    if (!draft || !data) return <div className="flex flex-col gap-4">{[0, 1, 2].map((i) => <Skeleton key={i} shape="row" />)}</div>;
    if (step === "customer") {
      return (
        <>
          <Select label={copy.customer.label} placeholder={copy.customer.placeholder} options={data.customers} value={draft.customer} onValueChange={(v) => setDraft({ ...draft, customer: v })} />
          <Select label={copy.customer.due} options={copy.customer.dueOptions} value={draft.due} onValueChange={(v) => v && setDraft({ ...draft, due: v })} />
        </>
      );
    }
    if (step === "items") {
      return (
        <>
          {draft.lines.length === 0 ? <p className="m-0 text-body text-text-muted">{copy.items.none}</p> : null}
          {draft.lines.map((line, i) => (
            <fieldset key={line.id} className="m-0 grid min-w-0 grid-cols-1 items-end gap-3 border-0 border-b border-border-subtle p-0 pb-4 desktop:grid-cols-[minmax(0,1fr)_9rem_11rem_auto]">
              <legend className="sr-only">{`${copy.items.description} ${i + 1}`}</legend>
              <TextInput label={copy.items.description} size="md" value={line.description} onChange={(e) => setLine(line.id, { description: e.target.value })} />
              <NumberField label={copy.items.quantity} size="md" min={1} value={line.quantity} onValueChange={(v) => setLine(line.id, { quantity: v ?? 1 })} />
              <NumberField label={copy.items.price} size="md" min={0} step={0.01} value={line.price} onValueChange={(v) => setLine(line.id, { price: v ?? 0 })} />
              <Button size="md" variant="ghost" iconOnly aria-label={`${copy.items.remove} ${i + 1}`} onClick={() => setDraft({ ...draft, lines: draft.lines.filter((l) => l.id !== line.id) })}>
                <X {...iconProps} />
              </Button>
            </fieldset>
          ))}
          <Button className="self-start" onClick={() => setDraft({ ...draft, lines: [...draft.lines, { id: `l${Date.now()}`, description: "", quantity: 1, price: 0 }] })}>
            <Plus {...iconProps} />
            {copy.items.add}
          </Button>
        </>
      );
    }
    return (
      <DescriptionList
        items={[
          { label: copy.review.customer, value: customer ?? null },
          { label: copy.review.due, value: copy.customer.dueOptions.find((o) => o.value === draft.due)?.label ?? null },
          ...draft.lines.map((l) => ({ label: l.description || "–", value: `${l.quantity} × ${money.format(l.price)}` })),
        ]}
      />
    );
  };

  return (
    <Container size="page" className="py-8">
      <div className="flex flex-col gap-(--section-gap)">
        <PageHeader title={copy.title} secondary={draft ? <Button variant="ghost" onClick={() => onSaveDraft?.(draft)}>{copy.saveDraft}</Button> : undefined} />
        {state.status === "error" ? (
          <InlineAlert tone="error" live title={state.message} action={onRetry ? <Button size="sm" onClick={onRetry}>Try again</Button> : undefined}>
            {state.lastGood ?? "Check your connection, then try again."}
          </InlineAlert>
        ) : (
          <>
            <Steps label={copy.title} orientation="horizontal" steps={ORDER.map((s, i) => ({ id: s, title: copy.steps[s], status: i < at ? "done" : i === at ? "current" : "upcoming" }))} />
            <div className="grid min-w-0 grid-cols-1 gap-(--gap) desktop:grid-cols-3">
              <section aria-label={copy.steps[step]} className={`${panel} desktop:col-span-2`}>
                <SectionHeader title={copy.steps[step]} />
                {form()}
                <div className="flex flex-wrap justify-between gap-3 border-t border-border-subtle pt-4">
                  <Button onClick={() => setStep(ORDER[Math.max(0, at - 1)]!)} disabled={at === 0 || !data}>
                    {copy.back}
                  </Button>
                  {step === "review" ? (
                    <Button variant="primary" onClick={() => draft && onSend?.(draft)}>
                      {copy.send}
                    </Button>
                  ) : (
                    <Button variant="primary" onClick={() => setStep(ORDER[at + 1]!)} disabled={!canGo}>
                      {copy.next}
                    </Button>
                  )}
                </div>
              </section>
              <section aria-label={copy.summary.title} className={panel}>
                <SectionHeader title={copy.summary.title} />
                {data ? (
                  <>
                    <p className="m-0 text-body font-medium text-text">{customer ?? <span className="font-normal text-text-muted">{copy.summary.noCustomer}</span>}</p>
                    {draft && draft.lines.length ? (
                      <DescriptionList items={draft.lines.map((l) => ({ label: l.description || "–", value: money.format(l.quantity * l.price) }))} />
                    ) : null}
                    {/* the total is the one thing pinned to the foot of the stretched summary */}
                    <div data-foot className="mt-auto">
                    <DescriptionList
                      items={[
                        { label: copy.summary.subtotal, value: money.format(subtotal) },
                        { label: copy.summary.tax, value: money.format(tax) },
                        { label: copy.summary.total, value: <span className="font-semibold">{money.format(subtotal + tax)}</span> },
                      ]}
                    />
                    </div>
                  </>
                ) : (
                  <>
                    <Skeleton width="half" />
                    <div data-foot className="mt-auto flex flex-col gap-3">{[0, 1, 2].map((i) => <Skeleton key={i} />)}</div>
                  </>
                )}
              </section>
            </div>
          </>
        )}
      </div>
      <UnsavedChangesGuard dirty={dirty} />
    </Container>
  );
}
