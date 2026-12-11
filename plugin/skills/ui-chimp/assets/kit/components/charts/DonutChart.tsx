"use client";

import { useCallback, useMemo } from "react";
import { cx } from "../lib/cx";
import { Chart } from "./Chart";
import { baseOption, formatFull, tipLine, tooltip, type ChartTokens } from "./echarts-theme";

// Written for React 19, Tailwind CSS 4.3 and Apache ECharts 6.1.

export type DonutPart = {
  /** The part's name: "Card". */
  name: string;
  value: number;
};

export type DonutChartProps = {
  /** What the whole is, for a screen reader and the table's caption: "Payments by method, this month". */
  label: string;
  /** Three to five parts of one whole, largest first. A sixth and later are summed into "Other". */
  parts: DonutPart[];
  /** The total in the centre: its figure and one word under it. The sum of the parts by default. */
  total?: { value: string; label: string };
  /** A value in full, in the table and the tooltip. */
  format?: (value: number) => string;
  /** Show each part's share of the whole in the table. On by default. */
  shares?: boolean;
  loading?: boolean;
  /** Layout only. */
  className?: string;
};

const percent = new Intl.NumberFormat(undefined, { style: "percent", maximumFractionDigits: 0 });

/** What share each part has: a thin ring with the total in the centre and a small table beside it. Never labelled on the slices. */
export function DonutChart({ label, parts, total, format = formatFull, shares = true, loading, className }: DonutChartProps) {
  const shown = useMemo(() => {
    if (parts.length <= 5) return parts;
    const rest = parts.slice(4).reduce((sum, p) => sum + p.value, 0);
    return [...parts.slice(0, 4), { name: "Other", value: rest }];
  }, [parts]);
  const sum = shown.reduce((s, p) => s + p.value, 0);

  const build = useCallback(
    (t: ChartTokens) => {
      const hue = (i: number) => (i < 4 ? t.series[i] : t.muted) as string;
      return {
        ...baseOption(t),
        tooltip: {
          ...tooltip(t, "item"),
          formatter: (raw: unknown) => {
            const p = raw as { dataIndex: number };
            const part = shown[p.dataIndex];
            return part ? tipLine(t, format(part.value), part.name, hue(p.dataIndex)) : "";
          },
        },
        series: [
          {
            type: "pie" as const,
            radius: ["90%", "100%"],
            center: ["50%", "50%"],
            padAngle: sum > 0 ? 2 : 0,
            startAngle: 90,
            avoidLabelOverlap: false,
            label: { show: false },
            labelLine: { show: false },
            emphasis: { scale: false, label: { show: false } },
            data: sum > 0 ? shown.map((p, i) => ({ name: p.name, value: p.value, itemStyle: { color: hue(i) } })) : [{ name: "None", value: 1, itemStyle: { color: t.grid } }],
            silent: sum === 0,
          },
        ],
      };
    },
    [shown, sum, format],
  );

  const centre = total ?? { value: format(sum), label: "Total" };
  return (
    <div data-kit="DonutChart" aria-busy={loading || undefined} className={cx("flex flex-wrap items-center gap-x-8 gap-y-4", className)}>
      <div className="relative size-32 flex-none">
        <Chart label={label} build={build} height={128} loading={loading} />
        {!loading ? (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-lead font-semibold tabular-nums text-text">{centre.value}</span>
            <span className="text-meta text-text-muted">{centre.label}</span>
          </div>
        ) : null}
      </div>
      <table className="min-w-0 flex-1 border-collapse text-body">
        <caption className="sr-only">{label}</caption>
        <tbody>
          {shown.map((p, i) => (
            <tr key={p.name} className="h-8">
              <th scope="row" className="pr-4 text-left font-normal text-text-muted">
                <span className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={cx("size-2 flex-none rounded-full", ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-muted"][i])}
                  />
                  <span className="truncate">{p.name}</span>
                </span>
              </th>
              <td className="pr-4 text-right font-medium tabular-nums text-text">{loading ? "" : format(p.value)}</td>
              {shares ? <td className="text-right tabular-nums text-text-muted">{loading || sum === 0 ? "" : percent.format(p.value / sum)}</td> : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
