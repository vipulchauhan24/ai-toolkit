"use client";

import { Sparkline } from "@kit/components/charts/Sparkline";
import { falling, trend } from "./chart-data";
import { Case, Row, Section } from "./ui";

export default function SparklineMatrix() {
  return (
    <>
      <Section title="Sparkline" note="The shape of a trend beside a figure: grey by default, no axes, no tooltip. Use it on one figure, not on every one.">
        <Row>
          <Case label="ink, 96px">
            <Sparkline label="Active customers, last 12 weeks" values={trend} className="w-24" />
          </Case>
          <Case label="accent, 160px">
            <Sparkline label="Active customers, last 12 weeks" values={trend} tone="accent" className="w-40" />
          </Case>
          <Case label="falling">
            <Sparkline label="Overdue invoices, last 12 weeks" values={falling} className="w-24" />
          </Case>
          <Case label="with a gap">
            <Sparkline label="Active customers, last 12 weeks" values={trend.map((v, i) => (i === 5 ? null : v))} className="w-24" />
          </Case>
        </Row>
      </Section>
    </>
  );
}
