"use client";

import { DonutChart } from "@kit/components/charts/DonutChart";
import { methods, money, sixMethods } from "./chart-data";
import { Case, Section } from "./ui";

export default function DonutChartMatrix() {
  return (
    <>
      <Section title="Ring" note="Three to five parts of one whole: a thin ring with 2px seams, the total in the centre, a small table beside it. Never labelled on the slices.">
        <div className="grid grid-cols-1 gap-8 desktop:grid-cols-2">
          <Case label="four parts">
            <DonutChart label="Payments by method, this month" parts={methods} format={money} total={{ value: "€103k", label: "Collected" }} />
          </Case>
          <Case label="six parts fold into Other">
            <DonutChart label="Payments by method, this month" parts={sixMethods} format={money} total={{ value: "€105k", label: "Collected" }} />
          </Case>
          <Case label="nothing yet">
            <DonutChart label="Payments by method, this month" parts={methods.map((m) => ({ ...m, value: 0 }))} format={money} total={{ value: "€0", label: "Collected" }} />
          </Case>
          <Case label="loading, no shares">
            <DonutChart label="Payments by method, this month" parts={methods} format={money} shares={false} loading />
          </Case>
        </div>
      </Section>
    </>
  );
}
