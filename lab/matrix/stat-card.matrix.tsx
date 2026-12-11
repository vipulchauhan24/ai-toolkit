"use client";

import { useState } from "react";
import { FiguresGrid } from "@kit/components/data/FiguresGrid";
import { StatCard } from "@kit/components/data/StatCard";
import { Case, Section } from "./ui";

const kpis = [
  { id: "revenue", label: "Revenue", value: "€48,210", change: { value: 12.4, window: "vs prior 30 days" } },
  { id: "overdue", label: "Overdue", value: "€6,940", change: { value: 8.1, window: "vs prior 30 days", better: "down" as const } },
  { id: "paid", label: "Invoices paid", value: "412", change: { value: 0, window: "vs prior 30 days" } },
];

export default function StatCardMatrix() {
  const [tab, setTab] = useState("revenue");
  return (
    <>
      <Section title="Stat card" note="The label above, the figure, a change with its window. Colour says good or bad, not up or down; zero and no comparison are grey.">
        <div className="grid grid-cols-1 gap-4 tablet:grid-cols-2 desktop:grid-cols-4">
          <Case label="lead, rising is good">
            <StatCard label="Revenue this month" value="€48,210" lead change={{ value: 12.4, window: "vs prior 30 days" }} />
          </Case>
          <Case label="rising is bad">
            <StatCard label="Overdue" value="€6,940" change={{ value: 8.1, window: "vs prior 30 days", better: "down" }} />
          </Case>
          <Case label="unit, from zero">
            <StatCard label="Disputes" value="4" unit="open" change={{ value: 4, window: "this month", fromZero: true, format: (n) => String(n) }} />
          </Case>
          <Case label="nothing to compare">
            <StatCard label="Average days to pay" value="18.2" unit="days" change={{ value: null, window: "no earlier data" }} />
          </Case>
          <Case label="with a trend">
            <StatCard label="Active customers" value="231" trend={[188, 192, 190, 201, 205, 210, 214, 219, 224, 231]} change={{ value: 3.2, window: "vs last week" }} />
          </Case>
          <Case label="loading">
            <StatCard label="Revenue this month" value="€48,210" loading change={{ value: 12.4, window: "vs prior 30 days" }} />
          </Case>
        </div>
      </Section>
      <Section title="As tabs" note="Each figure picks what the chart below shows. The selected one takes a 2px rule; the others keep ink values.">
        <FiguresGrid label="Revenue, overdue and invoices paid">
          {kpis.map((k) => (
            <StatCard key={k.id} frame="none" label={k.label} value={k.value} change={k.change} selected={tab === k.id} onSelect={() => setTab(k.id)} />
          ))}
        </FiguresGrid>
      </Section>
    </>
  );
}
