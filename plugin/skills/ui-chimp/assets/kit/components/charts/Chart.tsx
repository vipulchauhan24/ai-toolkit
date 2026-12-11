"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import type { EChartsCoreOption, EChartsType } from "echarts/core";
import { cx } from "../lib/cx";
import { ring } from "../lib/styles";
import { readChartTokens, type ChartTokens } from "./echarts-theme";

// Written for React 19, Tailwind CSS 4.3 and Apache ECharts 6.1. The frame every kit chart draws in. Use LineChart,
// BarChart, DonutChart or Sparkline; reach for Chart itself only to draw a chart type the kit does not have.

export type ChartReading = {
  /** How many points the arrow keys step through. */
  count: number;
  /** The words read out for one point: "4 March: 1,204 invoices". */
  describe: (index: number) => string;
  /** The series whose points are read; 0 by default. */
  series?: number;
};

export type ChartProps = {
  /** What the chart shows, for a screen reader: "Invoices paid per day, last 30 days". */
  label: string;
  /** The ECharts option, built from the dealt tokens. It is built again when the theme changes. Keep it stable (useMemo). */
  build: (tokens: ChartTokens) => EChartsCoreOption;
  /** The plot's height in pixels: 112 to 264, 195 by default. */
  height?: number;
  /** Lets the keyboard read the chart point by point: arrow keys, Home and End, Escape. */
  reading?: ChartReading;
  /** The frame stays at its height with a flat grey block; nothing is drawn. */
  loading?: boolean;
  /** One sentence shown in the frame when there is nothing to plot. The chart still draws its zero line. */
  empty?: string;
  /** Layout only. */
  className?: string;
};

/**
 * Loads ECharts after the page has drawn, draws in SVG with the dealt tokens, follows the theme and the container's
 * width, and lets a keyboard read each point. The frame keeps its height from the first paint, so nothing shifts.
 */
export function Chart({ label, build, height = 195, reading, loading = false, empty, className }: ChartProps) {
  const host = useRef<HTMLDivElement>(null);
  const chart = useRef<EChartsType | null>(null);
  const latest = useRef(build);
  latest.current = build;
  const [ready, setReady] = useState(false);
  const [at, setAt] = useState<number | null>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let gone = false;
    const draw = () => {
      if (chart.current) chart.current.setOption(latest.current(readChartTokens(el)), { notMerge: true });
    };
    const resize = new ResizeObserver(() => chart.current?.resize());
    const theme = new MutationObserver(draw);
    (async () => {
      const { init } = await import("./echarts-setup");
      await document.fonts?.ready;
      if (gone) return;
      chart.current = init(el, null, { renderer: "svg" });
      resize.observe(el);
      theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class", "style"] });
      setReady(true);
    })();
    return () => {
      gone = true;
      resize.disconnect();
      theme.disconnect();
      chart.current?.dispose();
      chart.current = null;
    };
  }, []);

  useEffect(() => {
    if (ready && host.current && chart.current) chart.current.setOption(build(readChartTokens(host.current)), { notMerge: true });
  }, [ready, build]);

  function show(index: number | null) {
    setAt(index);
    const c = chart.current;
    if (!c || !reading) return;
    if (index === null) c.dispatchAction({ type: "hideTip" });
    else c.dispatchAction({ type: "showTip", seriesIndex: reading.series ?? 0, dataIndex: index });
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!reading || reading.count === 0) return;
    const last = reading.count - 1;
    const step: Record<string, number | null> = {
      ArrowRight: Math.min(last, (at ?? -1) + 1),
      ArrowDown: Math.min(last, (at ?? -1) + 1),
      ArrowLeft: Math.max(0, (at ?? reading.count) - 1),
      ArrowUp: Math.max(0, (at ?? reading.count) - 1),
      Home: 0,
      End: last,
      Escape: null,
    };
    if (!(event.key in step)) return;
    event.preventDefault();
    show(step[event.key] ?? null);
  }

  const readable = Boolean(reading && reading.count > 0 && !loading);
  return (
    <figure data-kit="Chart" aria-busy={loading || undefined} className={cx("relative m-0 w-full min-w-0", className)}>
      <div
        ref={host}
        role={readable ? "group" : "img"}
        aria-roledescription="chart"
        aria-label={readable ? `${label}. Use the arrow keys to read each point.` : label}
        tabIndex={readable ? 0 : undefined}
        onKeyDown={readable ? onKeyDown : undefined}
        onBlur={readable ? () => show(null) : undefined}
        style={{ "--chart-h": `${height}px` } as CSSProperties}
        className={cx("h-(--chart-h) w-full rounded-control", readable && ring, loading && "invisible")}
      />
      {loading ? <span aria-hidden="true" className="absolute inset-0 rounded-panel bg-surface-active" /> : null}
      {empty && !loading ? (
        <p className="pointer-events-none absolute inset-x-0 top-1/2 m-0 -translate-y-1/2 px-4 text-center text-body text-text-muted">{empty}</p>
      ) : null}
      <p aria-live="polite" className="sr-only">
        {reading && at !== null ? reading.describe(at) : ""}
      </p>
    </figure>
  );
}
