"use client";

import { useCallback } from "react";
import { cx } from "../lib/cx";
import { Chart } from "./Chart";
import { formatFull, type ChartTokens } from "./echarts-theme";

// Written for React 19, Tailwind CSS 4.3 and Apache ECharts 6.1.

export type SparklineProps = {
  /** What the line shows, for a screen reader: "Revenue, last 12 weeks". The first and last values are added to it. */
  label: string;
  /** The values, oldest first; null leaves a gap. */
  values: (number | null)[];
  /** A value in full, for the words a screen reader hears. */
  format?: (value: number) => string;
  /** Grey by default. "accent" only on the one figure whose trend is the point of the screen. */
  tone?: "ink" | "accent";
  /** Layout only: a width class, such as w-24. It fills its container by default. */
  className?: string;
};

/** The shape of a trend in a small space, beside a figure: a 1.5px line, no axes, no tooltip, 32px tall. */
export function Sparkline({ label, values, format = formatFull, tone = "ink", className }: SparklineProps) {
  const build = useCallback(
    (t: ChartTokens) => ({
      animation: false,
      grid: { left: 2, right: 2, top: 3, bottom: 3 },
      xAxis: { type: "category" as const, show: false, boundaryGap: false, data: values.map((_, i) => i) },
      yAxis: { type: "value" as const, show: false, scale: true },
      series: [
        {
          type: "line" as const,
          data: values,
          showSymbol: false,
          silent: true,
          smooth: false,
          lineStyle: { width: 1.5, color: tone === "accent" ? t.series[0] : t.muted, cap: "round" as const, join: "round" as const },
        },
      ],
    }),
    [values, tone],
  );
  const known = values.filter((v): v is number => v !== null);
  const words = known.length >= 2 ? `${label}: from ${format(known[0] as number)} to ${format(known[known.length - 1] as number)}` : label;
  return (
    <div data-kit="Sparkline" className={cx("min-w-16", className)}>
      <Chart label={words} build={build} height={32} />
    </div>
  );
}
