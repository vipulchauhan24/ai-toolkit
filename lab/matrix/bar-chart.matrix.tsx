"use client";

import { BarChart } from "@kit/components/charts/BarChart";
import { byStatus, money, moneyShort, sentPerWeek, topCustomers, topRevenue, weeks } from "./chart-data";
import { Case, Section } from "./ui";

export default function BarChartMatrix() {
  return (
    <>
      <Section title="Columns" note="How much per period: square columns from zero, a missing bar for an empty week. One hue, or the current period in the accent and the rest grey.">
        <div className="grid grid-cols-1 gap-8 desktop:grid-cols-2">
          <Case label="one series">
            <BarChart label="Invoices sent per week" categories={weeks} series={[{ name: "Sent", values: sentPerWeek }]} unit="invoices" />
          </Case>
          <Case label="current period highlighted">
            <BarChart label="Invoices sent per week, this week highlighted" categories={weeks} series={[{ name: "Sent", values: sentPerWeek }]} unit="invoices" highlight={7} />
          </Case>
          <Case label="stacked, with a legend">
            <BarChart label="Invoices sent per week, by status" categories={weeks} series={byStatus} unit="invoices" />
          </Case>
          <Case label="ink">
            <BarChart label="Invoices sent per week" categories={weeks} series={[{ name: "Sent", values: sentPerWeek }]} unit="invoices" tone="ink" />
          </Case>
        </div>
      </Section>
      <Section title="Ranking" note="Who ranks: horizontal bars, longest first, the names at the left. The height grows by row.">
        <div className="grid grid-cols-1 gap-8 desktop:grid-cols-2">
          <Case label="horizontal">
            <BarChart label="Revenue by customer, this quarter" categories={topCustomers} series={[{ name: "Revenue", values: topRevenue }]} format={money} formatAxis={moneyShort} horizontal />
          </Case>
          <Case label="empty and loading">
            <div className="flex flex-col gap-6">
              <BarChart label="Invoices sent per week" categories={weeks} series={[{ name: "Sent", values: weeks.map(() => 0) }]} empty="No invoices were sent in these eight weeks." height={140} />
              <BarChart label="Invoices sent per week" categories={weeks} series={[{ name: "Sent", values: sentPerWeek }]} loading height={140} />
            </div>
          </Case>
        </div>
      </Section>
    </>
  );
}
