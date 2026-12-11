"use client";

import { LineChart } from "@kit/components/charts/LineChart";
import { emptyDays, money, moneyShort, paidBefore, paidPerDay, revenue, shortHistory, withGaps } from "./chart-data";
import { Case, Section } from "./ui";

export default function LineChartMatrix() {
  return (
    <>
      <Section title="One series" note="A 2px straight line, no markers, 3 to 5 solid gridlines, the zero line as the one heavier line. Tab to a chart and use the arrow keys to read each point.">
        <div className="grid grid-cols-1 gap-8 desktop:grid-cols-2">
          <Case label="default, accent">
            <LineChart label="Invoices paid per day, last 30 days" points={paidPerDay} name="Paid" unit="invoices" />
          </Case>
          <Case label="ink, for a secondary chart">
            <LineChart label="Invoices paid per day, last 30 days" points={paidPerDay} name="Paid" unit="invoices" tone="ink" />
          </Case>
          <Case label="fill, a 14% tint">
            <LineChart label="Invoices paid per day, last 30 days" points={paidPerDay} name="Paid" unit="invoices" fill />
          </Case>
          <Case label="against an earlier period">
            <LineChart label="Invoices paid per day, against the 30 days before" points={paidPerDay} name="Last 30 days" unit="invoices" compare={{ name: "30 days before", values: paidBefore }} />
          </Case>
        </div>
      </Section>
      <Section title="Annotated" note="The event that explains a spike gets a 1px marker and a label; a target is a 1px dashed line; a forecast is dashed after today with its end labelled.">
        <div className="grid grid-cols-1 gap-8 desktop:grid-cols-2">
          <Case label="event and target">
            <LineChart
              label="Invoices paid per day, with the bulk import and the daily target"
              points={paidPerDay}
              name="Paid"
              unit="invoices"
              events={[{ at: 23, label: "Bulk import" }]}
              target={{ value: 600, label: "Target 600" }}
            />
          </Case>
          <Case label="forecast, money, not from zero">
            <LineChart label="Monthly recurring revenue, with a forecast" points={revenue} name="Revenue" format={money} formatAxis={moneyShort} forecastFrom={6} zero={false} />
          </Case>
        </div>
      </Section>
      <Section title="Honest histories" note="A gap for missing days, a flat zero line with one sentence, a short history drawn small. Loading keeps the frame's height.">
        <div className="grid grid-cols-1 gap-8 desktop:grid-cols-2">
          <Case label="gaps">
            <LineChart label="Invoices paid per day, three days missing" points={withGaps} name="Paid" unit="invoices" />
          </Case>
          <Case label="empty">
            <LineChart label="Invoices paid per day, last 30 days" points={emptyDays} name="Paid" unit="invoices" empty="No invoices were paid in the last 30 days." />
          </Case>
          <Case label="short history, 140px">
            <LineChart label="Invoices paid per day since the account opened" points={shortHistory} name="Paid" unit="invoices" height={140} />
          </Case>
          <Case label="loading">
            <LineChart label="Invoices paid per day, last 30 days" points={paidPerDay} loading />
          </Case>
        </div>
      </Section>
    </>
  );
}
