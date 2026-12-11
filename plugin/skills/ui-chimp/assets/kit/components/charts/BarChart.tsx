"use client";

import { useCallback, useMemo } from "react";
import { Chart } from "./Chart";
import { baseOption, categoryAxis, formatFull, formatShort, gridBox, legend, tipHead, tipLine, tooltip, valueAxis, wholeNumbers, type ChartTokens } from "./echarts-theme";

// Written for React 19, Tailwind CSS 4.3 and Apache ECharts 6.1.

export type BarSeries = {
  /** Its name in the tooltip and the legend: "Paid". */
  name: string;
  /** One value per category; null for a period with no data, which leaves the bar missing rather than a made-up zero. */
  values: (number | null)[];
};

export type BarChartProps = {
  /** What the chart shows, for a screen reader: "Invoices sent per week". */
  label: string;
  /** The periods or the things compared, in order: "Week 1", "Week 2", or plan names for a ranking. */
  categories: string[];
  /** One series, or two to five stacked into one bar per category. */
  series: BarSeries[];
  /** A ranking: bars run left to right, longest first, the names at the left. Sort the data before passing it. */
  horizontal?: boolean;
  /** One series only: the category drawn in the accent (the current period); the rest go grey. */
  highlight?: number;
  /** What a value counts, after the number in the tooltip and the reading: "invoices". */
  unit?: string;
  /** A value in full, for the tooltip and the reading. */
  format?: (value: number) => string;
  /** A value made short, for the axis. */
  formatAxis?: (value: number) => string;
  /** "accent" for the screen's main chart, "ink" (grey) for a secondary one. A stack always uses the chart hues. */
  tone?: "accent" | "ink";
  /** The plot's height: 112 to 264, 195 by default. A ranking grows by 32px a row when no height is given. */
  height?: number;
  loading?: boolean;
  /** One sentence for an empty history: "No invoices were sent in this period." */
  empty?: string;
  /** Layout only. */
  className?: string;
};

/** How much per period (columns), who ranks (horizontal bars) or what a total is made of (a stack of up to five). */
export function BarChart({
  label,
  categories,
  series,
  horizontal = false,
  highlight,
  unit = "",
  format = formatFull,
  formatAxis = formatShort,
  tone = "accent",
  height,
  loading,
  empty,
  className,
}: BarChartProps) {
  const shown = useMemo(() => series.slice(0, 5), [series]);
  const stacked = shown.length > 1;
  const words = useCallback((v: number | null | undefined) => (v === null || v === undefined ? "no data" : `${format(v)}${unit ? ` ${unit}` : ""}`), [format, unit]);

  const build = useCallback(
    (t: ChartTokens) => {
      const hue = (i: number) => (i < 4 ? t.series[i] : t.muted) as string;
      const one = tone === "accent" ? t.series[0] : t.muted;
      const bars = shown.map((s, si) => ({
        type: "bar" as const,
        name: s.name,
        stack: stacked ? "total" : undefined,
        barMaxWidth: horizontal ? 20 : 32,
        barCategoryGap: "32%",
        data: s.values.map((v, i) => ({
          value: v,
          itemStyle: stacked
            ? { color: hue(si), borderColor: t.surface, borderWidth: 1 }
            : { color: highlight === undefined || highlight === i ? one : t.muted },
        })),
        emphasis: { focus: "none" as const, disabled: true },
        z: 3,
      }));
      const axisLabels = { categories: categoryAxis(t, categories, true), values: valueAxis(t, formatAxis, true, wholeNumbers(shown.flatMap((s) => s.values))) };
      const nameAxis = horizontal
        ? {
            ...axisLabels.categories,
            inverse: true,
            axisLine: { show: false },
            axisLabel: { ...axisLabels.categories.axisLabel, interval: 0, color: t.text, width: 140, overflow: "truncate" as const },
          }
        : axisLabels.categories;
      const valueSide = horizontal ? { ...axisLabels.values, splitNumber: 3 } : axisLabels.values;
      return {
        ...baseOption(t),
        grid: gridBox(stacked),
        legend: { ...legend(t, stacked), data: stacked ? shown.map((s) => s.name) : [] },
        tooltip: {
          ...tooltip(t, "axis"),
          axisPointer: { type: "shadow" as const, shadowStyle: { color: t.grid, opacity: 0.45 }, z: 0 },
          formatter: (raw: unknown) => {
            const list = (Array.isArray(raw) ? raw : [raw]) as { dataIndex: number }[];
            const i = list[0]?.dataIndex ?? 0;
            const rows = shown.map((s, si) => tipLine(t, s.values[i] === null || s.values[i] === undefined ? "No data" : format(s.values[i] as number), stacked ? s.name : unit, stacked ? hue(si) : undefined));
            return tipHead(t, categories[i] ?? "") + rows.join("");
          },
        },
        xAxis: horizontal ? valueSide : nameAxis,
        yAxis: horizontal ? nameAxis : valueSide,
        series: bars,
      };
    },
    [shown, stacked, horizontal, highlight, categories, format, formatAxis, unit, tone],
  );

  const reading = useMemo(
    () => ({
      count: categories.length,
      describe: (i: number) => `${categories[i]}: ${shown.map((s) => (stacked ? `${s.name} ${words(s.values[i])}` : words(s.values[i]))).join(", ")}`,
    }),
    [categories, shown, stacked, words],
  );

  const nothing = shown.every((s) => s.values.every((v) => v === null || v === 0));
  const tall = height ?? (horizontal ? Math.min(264, Math.max(112, categories.length * 32 + 24)) : undefined);
  return (
    <div data-kit="BarChart" className={className}>
      <Chart label={label} build={build} height={tall} reading={reading} loading={loading} empty={nothing ? empty : undefined} />
    </div>
  );
}
