// Written for Apache ECharts 6.1. Builds what every kit chart shares from the dealt tokens: colours, fonts, sizes, the
// axes, the tooltip and the motion. The values are read from the page's CSS variables when a chart draws, and again
// when the theme changes, so charts follow the palette, the fonts and dark mode like every other component. No colour
// is written here: each one comes from a role.

/** The tokens a chart draws with, as ECharts needs them: colours as hex, sizes in pixels. */
export type ChartTokens = {
  /** The four chart hues of the deal, the first being the accent's. One chart uses one of them. */
  series: [string, string, string, string];
  /** Grey data ink: a comparison, a secondary chart, the other bars. */
  muted: string;
  /** Gridlines. */
  grid: string;
  /** The one heavier line: the baseline and the hover line. */
  baseline: string;
  text: string;
  textMuted: string;
  surface: string;
  border: string;
  success: string;
  error: string;
  font: string;
  mono: string;
  /** Axis labels and tooltips (12) and body text (14). */
  size: { meta: number; body: number };
  /** False when the person asked for reduced motion. */
  motion: boolean;
};

let probe: CanvasRenderingContext2D | null | undefined;

/** Any CSS colour as #rrggbb, through a 1px canvas, so a token written in any colour syntax reaches ECharts as hex. */
function toHex(value: string): string | null {
  if (/^#[0-9a-f]{6}$/i.test(value)) return value.toLowerCase();
  if (probe === undefined) {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    probe = canvas.getContext("2d", { willReadFrequently: true });
  }
  if (!probe || !value) return null;
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = "transparent";
  probe.fillStyle = value;
  probe.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = probe.getImageData(0, 0, 1, 1).data;
  if (!a) return null;
  return "#" + [r, g, b].map((n) => (n ?? 0).toString(16).padStart(2, "0")).join("");
}

function remToPx(value: string, root: number, fallback: number): number {
  const n = parseFloat(value);
  if (!Number.isFinite(n)) return fallback;
  return value.trim().endsWith("px") ? n : n * root;
}

/** The chart tokens in force where `el` sits: the deal's roles, its fonts and the type scale. */
export function readChartTokens(el: Element): ChartTokens {
  const style = getComputedStyle(el);
  const root = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const role = (name: string, fallback: string) => toHex(style.getPropertyValue(`--color-${name}`).trim()) ?? toHex(style.getPropertyValue(`--color-${fallback}`).trim()) ?? "";
  return {
    series: [role("chart-1", "accent"), role("chart-2", "text-muted"), role("chart-3", "text-muted"), role("chart-4", "text-muted")],
    muted: role("chart-muted", "text-faint"),
    grid: role("grid", "border-subtle"),
    baseline: role("border-control", "border"),
    text: role("text", "text"),
    textMuted: role("text-muted", "text"),
    surface: role("surface", "page"),
    border: role("border", "border-control"),
    success: role("success", "text"),
    error: role("error", "text"),
    font: style.getPropertyValue("--font-sans").trim() || "sans-serif",
    mono: style.getPropertyValue("--font-mono").trim() || "monospace",
    size: { meta: remToPx(style.getPropertyValue("--text-meta"), root, 12), body: remToPx(style.getPropertyValue("--text-body"), root, 14) },
    motion: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  };
}

/** Text placed in a tooltip's HTML, made safe. */
export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => `&${{ "&": "amp", "<": "lt", ">": "gt", '"': "quot", "'": "#39" }[c]};`);
}

const whole = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });
const short = new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 });

/** A value in full, for a tooltip and the spoken reading: 12,480. */
export const formatFull = (n: number) => whole.format(n);
/** A value made short, for an axis tick: 12.5K. */
export const formatShort = (n: number) => short.format(n);

/** What every chart starts from: its font, short motion, and no ECharts default colour. */
export function baseOption(t: ChartTokens) {
  return {
    animation: t.motion,
    animationDuration: 300,
    animationDurationUpdate: 200,
    animationEasing: "cubicOut" as const,
    color: t.series,
    textStyle: { fontFamily: t.font, fontSize: t.size.meta, color: t.textMuted },
  };
}

/** A plain box without an arrow, kept inside the chart, in the surface and border roles. */
export function tooltip(t: ChartTokens, trigger: "axis" | "item") {
  return {
    trigger,
    confine: true,
    transitionDuration: t.motion ? 0.1 : 0,
    backgroundColor: t.surface,
    borderColor: t.border,
    borderWidth: 1,
    padding: [6, 10],
    textStyle: { color: t.text, fontSize: t.size.meta, fontFamily: t.font },
    extraCssText: "box-shadow:none;border-radius:var(--radius-control);",
    axisPointer: { type: "line" as const, lineStyle: { color: t.baseline, width: 1, type: "solid" as const }, z: 0 },
  };
}

/** One tooltip line: the value in ink with tabular figures, then its words in grey. */
export function tipLine(t: ChartTokens, value: string, words: string, swatch?: string): string {
  const dot = swatch ? `<span style="display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px;background:${swatch}"></span>` : "";
  return `<div style="display:flex;align-items:center;gap:4px;line-height:20px">${dot}<span style="color:${t.text};font-weight:500;font-variant-numeric:tabular-nums">${escapeHtml(value)}</span><span style="color:${t.textMuted}">${escapeHtml(words)}</span></div>`;
}

/** The heading line of a tooltip: the period or the category, in grey. */
export function tipHead(t: ChartTokens, text: string): string {
  return `<div style="color:${t.textMuted};line-height:20px">${escapeHtml(text)}</div>`;
}

/** True when every value is a whole number: a count, whose axis must not step by 0.3. */
export function wholeNumbers(values: (number | null | undefined)[]): boolean {
  return values.every((v) => v === null || v === undefined || Number.isInteger(v));
}

/** The value axis: 3 to 5 solid 1px gridlines, no axis line, no ticks, grey labels on round steps. A count steps by 1 or more. */
export function valueAxis(t: ChartTokens, format: (n: number) => string, zero: boolean, counts = false) {
  return {
    type: "value" as const,
    scale: !zero,
    minInterval: counts ? 1 : undefined,
    splitNumber: 4,
    axisLine: { show: false },
    axisTick: { show: false },
    splitLine: { show: true, lineStyle: { color: t.grid, width: 1, type: "solid" as const } },
    axisLabel: { color: t.textMuted, fontSize: t.size.meta, fontFamily: t.font, formatter: (n: number) => format(n), margin: 8 },
  };
}

/** The category axis: the baseline as the one heavier line, no ticks, 4 to 8 flat labels on one step, never rotated. */
export function categoryAxis(t: ChartTokens, labels: string[], bars: boolean) {
  const step = Math.max(1, Math.ceil(labels.length / 7));
  return {
    type: "category" as const,
    data: labels,
    boundaryGap: bars,
    axisLine: { show: true, lineStyle: { color: t.baseline, width: 1 } },
    axisTick: { show: false },
    splitLine: { show: false },
    axisLabel: { color: t.textMuted, fontSize: t.size.meta, fontFamily: t.font, interval: step - 1, hideOverlap: true, rotate: 0, margin: 8 },
  };
}

/** The drawing area: labels inside it, room above for a legend. */
export function gridBox(legend: boolean) {
  return { left: 0, right: 12, top: legend ? 36 : 10, bottom: 0, outerBoundsMode: "same" as const, outerBoundsContain: "axisLabel" as const };
}

/** A legend above the chart, only when there are two series or more: 8px dots and grey 12px names. */
export function legend(t: ChartTokens, show: boolean) {
  return {
    show,
    top: 0,
    left: 0,
    icon: "circle",
    itemWidth: 8,
    itemHeight: 8,
    itemGap: 16,
    selectedMode: false,
    textStyle: { color: t.textMuted, fontSize: t.size.meta, fontFamily: t.font },
  };
}
