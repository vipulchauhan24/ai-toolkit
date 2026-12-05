"use client";

import { Button } from "@kit/components/basic/Button";
import { Inbox, iconProps, X } from "@kit/components/lib/icons";
import { Inspector, InspectorSection } from "@kit/components/structure/Inspector";
import { PaneHeader } from "@kit/components/structure/PaneHeader";
import { type PaneRegion, Panes } from "@kit/components/structure/Panes";
import { Frame } from "./frame";
import { Section } from "./ui";

const rows = ["INV-4821 Northwind Studio", "INV-4820 Harbour Row", "INV-4819 Ledgerline", "INV-4818 Northwind Studio", "INV-4817 Harbour Row", "INV-4816 Ledgerline"];

function List({ current }: { current: number }) {
  return (
    <div className="flex min-h-0 w-full flex-col">
      <PaneHeader title="Invoices" icon={<Inbox {...iconProps} />} />
      <ul className="min-h-0 flex-1 overflow-y-auto p-2">
        {rows.map((r, i) => (
          <li key={r}>
            <a href="#row" aria-current={i === current ? "true" : undefined} className="flex h-(--row-h) items-center rounded-control px-3 text-body text-text hover:bg-surface-raised aria-[current=true]:bg-surface-active pointer-coarse:min-h-11 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus">
              <span className="truncate">{r}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Detail({ title }: { title: string }) {
  return (
    <div className="flex min-h-0 w-full flex-col">
      <PaneHeader
        title={title}
        actions={
          <Button iconOnly variant="ghost" size="sm" aria-label="Close">
            <X {...iconProps} />
          </Button>
        }
      />
      <div className="p-4 text-body text-text-muted">The detail takes the rest of the width and scrolls on its own.</div>
    </div>
  );
}

function Details() {
  return (
    <Inspector title="Details" onClose={() => {}} footer={<Button variant="primary">Send reminder</Button>}>
      <InspectorSection title="Customer">
        <p className="text-body text-text">Northwind Studio</p>
      </InspectorSection>
    </Inspector>
  );
}

const sample = (layout: "two" | "three" | "focus", active: PaneRegion, resizable = false) => (
  <Frame>
    <Panes layout={layout} active={active} resizable={resizable} labels={{ list: "Invoices", detail: "Invoice", aside: "Invoice details" }} list={<List current={0} />} detail={<Detail title="INV-4821" />} aside={<Details />} />
  </Frame>
);

export default function PanesMatrix() {
  return (
    <>
      <Section title="Two panes, resizable" note="A list and a detail from 1100px. Drag the edge of the list, or focus it and use the arrow keys (240 to 480px). Below 1100px only the list shows; the app moves to the detail and back.">
        {sample("two", "list", true)}
      </Section>
      <Section title="Two panes, detail showing" note="The region shown below 1100px is the detail. Its header carries the way back.">
        {sample("two", "detail")}
      </Section>
      <Section title="Three panes" note="The aside joins from 1440px. Between 1100 and 1440px it replaces the detail when it is the active region.">
        {sample("three", "detail")}
      </Section>
      <Section title="Focus" note="The detail alone, at every width.">
        {sample("focus", "detail")}
      </Section>
    </>
  );
}
