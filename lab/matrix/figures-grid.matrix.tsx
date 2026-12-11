"use client";

import { FiguresGrid } from "@kit/components/data/FiguresGrid";
import { StatCard } from "@kit/components/data/StatCard";
import { UsageMeter } from "@kit/components/data/UsageMeter";
import { Case, Section } from "./ui";

const period = "vs prior 30 days";

export default function FiguresGridMatrix() {
  return (
    <>
      <Section title="Figures grid" note="One container split by 1px rules; the columns match the count. On a phone two to a row, an odd last cell across the row.">
        <div className="flex flex-col gap-8">
          <Case label="four figures">
            <FiguresGrid label="This month">
              <StatCard frame="none" label="Revenue" value="€48,210" lead change={{ value: 12.4, window: period }} />
              <StatCard frame="none" label="Outstanding" value="€12,880" change={{ value: -4.2, window: period, better: "down" }} />
              <StatCard frame="none" label="Overdue" value="€6,940" change={{ value: 8.1, window: period, better: "down" }} />
              <StatCard frame="none" label="Invoices sent" value="412" change={{ value: 0, window: period }} />
            </FiguresGrid>
          </Case>
          <Case label="three figures">
            <FiguresGrid label="Customers">
              <StatCard frame="none" label="Active" value="231" />
              <StatCard frame="none" label="New this month" value="18" />
              <StatCard frame="none" label="Churned" value="2" />
            </FiguresGrid>
          </Case>
          <Case label="usage against limits">
            <FiguresGrid label="Plan usage">
              <UsageMeter frame="none" label="Invoices this month" used={412} limit={1000} resets="Resets on 1 January" />
              <UsageMeter frame="none" label="Team seats" used={8} limit={10} />
              <UsageMeter frame="none" label="Storage" used={20} limit={20} format={(n) => `${n} GB`} />
            </FiguresGrid>
          </Case>
        </div>
      </Section>
    </>
  );
}
