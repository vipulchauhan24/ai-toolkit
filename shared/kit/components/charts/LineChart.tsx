"use client";

import { useCallback, useMemo } from "react";
import { Chart } from "./Chart";
import { baseOption, categoryAxis, formatFull, formatShort, gridBox, legend, tipHead, tipLine, tooltip, valueAxis, wholeNumbers, type ChartTokens } from "./echarts-theme";

// Written for React 19, Tailwind CSS 4.3 and Apache ECharts 6.1.

export type LinePoint = {
  /** The period, as it is shown on the axis and read out: "4 Mar". */
  x: string;
  /** The value; null for a period with no data, which leaves a gap rather than a made-up zero. */
  y: number | null;
};

export type LineChartProps = {
  /** What the chart shows, for a screen reader: "Revenue per day, last 30 days". */
  label: string;
  /** The one series that matters, oldest first. */
  points: LinePoint[];
  /** Its name in the tooltip and the legend: "This month". */
  name?: string;
  /** What a value counts, after the number in the tooltip and the reading: "invoices". */
  unit?: string;
  /** A value in full, for the tooltip and the reading. A thousands separator by default. */
  format?: (value: number) => string;
  /** A value made short, for the axis. 12.5K by default. */
  formatAxis?: (value: number) => string;
  /** The same measure for an earlier period, under the line in grey: one value per point. */
  compare?: { name: string; values: (number | null)[] };
  /** A flat tint of about 14% under the line. Off on most time charts. */
  fill?: boolean;
  /** The index of the first forecast point: the line is dashed from there and its end is labelled. */
  forecastFrom?: number;
  /** The events that explain a step or a spike: a 1px marker and a 12px label at that point. */
  events?: { at: number; label: string }[];
  /** A target or a limit: a 1px dashed line with its label. */
  target?: { value: number; label: string };
  /** Start the axis at zero. On by default; turn it off only for a measure that never nears zero, such as a price. */
  zero?: boolean;
  /** "accent" for the screen's main chart, "ink" (grey) for a secondary one. One chart on a screen takes the accent. */
  tone?: "accent" | "ink";
  /** The plot's height: 112 to 264, 195 by default. */
  height?: number;
  loading?: boolean;
  /** One sentence for an empty history: "No invoices were paid in this period." */
  empty?: string;
  /** Layout only. */
  className?: string;
};

const NO_EVENTS: { at: number; label: string }[] = [];

/** A value over time: one 2px straight line, no markers, 3 to 5 gridlines, the zero line as the baseline. */
export function LineChart({
  label,
  points,
  name = "Value",
  unit = "",
  format = formatFull,
  formatAxis = formatShort,
  compare,
  fill = false,
  forecastFrom,
  events = NO_EVENTS,
  target,
  zero = true,
  tone = "accent",
  height,
  loading,
  empty,
  className,
}: LineChartProps) {
  const labels = useMemo(() => points.map((p) => p.x), [points]);
  const values = useMemo(() => points.map((p) => p.y), [points]);
  const words = useCallback((v: number | null | undefined) => (v === null || v === undefined ? "no data" : `${format(v)}${unit ? ` ${unit}` : ""}`), [format, unit]);

  const build = useCallback(
    (t: ChartTokens) => {
      const colour = tone === "accent" ? t.series[0] : t.muted;
      const split = forecastFrom !== undefined && forecastFrom > 0 && forecastFrom < values.length ? forecastFrom : null;
      const line = (width: number, dashed: boolean, c: string) => ({ width, color: c, type: dashed ? ("dashed" as const) : ("solid" as const), cap: "round" as const, join: "round" as const });
      const marks = [
        ...events.filter((e) => e.at >= 0 && e.at < labels.length).map((e) => ({
          xAxis: e.at,
          label: { formatter: e.label, position: "end" as const, distance: 4, color: t.textMuted, fontSize: t.size.meta, fontFamily: t.font },
          lineStyle: { color: t.baseline, width: 1, type: "solid" as const },
        })),
        ...(target
          ? [{ yAxis: target.value, label: { formatter: target.label, position: "insideEndTop" as const, color: t.textMuted, fontSize: t.size.meta, fontFamily: t.font }, lineStyle: { color: t.baseline, width: 1, type: "dashed" as const } }]
          : []),
      ];
      const main = {
        type: "line" as const,
        name,
        data: split === null ? values : values.map((v, i) => (i <= split ? v : null)),
        showSymbol: false,
        symbol: "circle",
        symbolSize: 7,
        smooth: false,
        connectNulls: false,
        lineStyle: line(2, false, colour),
        itemStyle: { color: colour, borderColor: t.surface, borderWidth: 2 },
        areaStyle: fill ? { color: colour, opacity: 0.14 } : undefined,
        emphasis: { focus: "none" as const, scale: false, lineStyle: { width: 2 } },
        z: 3,
        markLine: marks.length ? { silent: true, symbol: "none", animation: false, data: marks } : undefined,
      };
      const forecast =
        split === null
          ? []
          : [
              {
                type: "line" as const,
                name: `${name} (forecast)`,
                data: values.map((v, i) => (i >= split ? v : null)),
                // Drawn without its own animation: an end label that animates in from a leading gap lands at NaN.
                animation: false,
                endLabel: { show: true, formatter: "Forecast", offset: [-56, -14], color: t.textMuted, fontSize: t.size.meta, fontFamily: t.font },
                showSymbol: false,
                symbol: "circle",
                symbolSize: 7,
                lineStyle: line(2, true, colour),
                itemStyle: { color: colour, borderColor: t.surface, borderWidth: 2 },
                emphasis: { focus: "none" as const, scale: false },
                z: 3,
              },
            ];
      const earlier = compare
        ? [
            {
              type: "line" as const,
              name: compare.name,
              data: compare.values,
              showSymbol: false,
              symbol: "circle",
              symbolSize: 6,
              lineStyle: line(1.5, false, t.muted),
              itemStyle: { color: t.muted, borderColor: t.surface, borderWidth: 2 },
              emphasis: { focus: "none" as const, scale: false },
              z: 2,
            },
          ]
        : [];
      return {
        ...baseOption(t),
        grid: { ...gridBox(Boolean(compare)), top: (compare ? 36 : 10) + (events.length || split !== null ? 18 : 0) },
        legend: { ...legend(t, Boolean(compare)), data: compare ? [name, compare.name] : [] },
        tooltip: {
          ...tooltip(t, "axis"),
          formatter: (raw: unknown) => {
            const list = (Array.isArray(raw) ? raw : [raw]) as { dataIndex: number; seriesName: string; value: number | null; color: string }[];
            const i = list[0]?.dataIndex ?? 0;
            const rows = [tipLine(t, values[i] === null || values[i] === undefined ? "No data" : format(values[i] as number), split !== null && i > split ? `${unit} forecast`.trim() : unit, compare ? colour : undefined)];
            if (compare) rows.push(tipLine(t, compare.values[i] === null || compare.values[i] === undefined ? "No data" : format(compare.values[i] as number), compare.name, t.muted));
            return tipHead(t, labels[i] ?? "") + rows.join("");
          },
        },
        xAxis: categoryAxis(t, labels, false),
        yAxis: valueAxis(t, formatAxis, zero, wholeNumbers([...values, ...(compare?.values ?? [])])),
        series: [...earlier, main, ...forecast],
      };
    },
    [labels, values, name, unit, format, formatAxis, compare, fill, forecastFrom, events, target, zero, tone],
  );

  const reading = useMemo(
    () => ({
      count: points.length,
      series: compare ? 1 : 0,
      describe: (i: number) => `${labels[i]}: ${words(values[i])}${compare ? `; ${compare.name}: ${words(compare.values[i])}` : ""}`,
    }),
    [points.length, labels, values, words, compare],
  );

  const nothing = values.every((v) => v === null || v === 0);
  return (
    <div data-kit="LineChart" className={className}>
      <Chart label={label} build={build} height={height} reading={reading} loading={loading} empty={nothing ? empty : undefined} />
    </div>
  );
}
