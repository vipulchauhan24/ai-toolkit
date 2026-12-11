# Line and area chart

`components/charts/LineChart.tsx`, drawn in the `Chart` frame (`components/charts/Chart.tsx`). Written for React 19,
Tailwind CSS 4.3 and Apache ECharts 6.1. A client component.
Numbers: `app-rules.md` section 5.

## When to use it

A value moving over time: revenue per day, sign-ups per week. One line answers one question. Use columns
(BarChart) for how much per period, a figure for a number that matters only now, and no chart at all when only a
few numbers matter.

## Anatomy

*   One series: a 2px straight line in the accent (`tone="accent"`) or grey (`tone="ink"`), no point markers, a
    hover dot only.
*   3 to 5 solid 1px gridlines; no y-axis line; the baseline is the one heavier line. Grey 12px ticks on round steps
    (12.5K); a count steps by whole numbers. 4 to 8 flat x labels on one step, never rotated.
*   The plot is 195px tall by default (112 to 264). It fills its container's width.
*   Tooltip: a plain box without an arrow, the period in grey and the value in ink.
*   Optional, each used only when it carries meaning:
    *   `fill`: a flat 14% tint under the line. Leave it off on most time charts.
    *   `compare`: the same measure for an earlier period, in grey under the line, with a legend of two dots.
    *   `events`: a 1px marker and a 12px label at the point a step or spike happened, naming its cause.
    *   `target`: a 1px dashed line with its label.
    *   `forecastFrom`: the line dashed from that point, its end labelled "Forecast".

## States

| State | What happens |
| ----- | ------------ |
| Loading | `loading`: the frame keeps its height with a flat grey block; ECharts is not drawn |
| Empty | Every value zero or null: the zero line is drawn and `empty` (one sentence) sits in the frame |
| Gaps | A null value leaves a gap; it is never drawn as zero |
| Short history | Drawn as it is, smaller (`height={140}`); the range is not padded |
| Error | The screen's error state, not the chart's: an InlineAlert in the section in place of the chart |
| Theme | Light, dark and a new deal redraw the chart with the new roles at once |

## Keyboard and touch

The chart is one tab stop. The arrow keys step through the points, Home and End jump to the ends, Escape hides the
tooltip. Each point is read out ("4 Nov: 470 invoices") and shown in the tooltip. Touch shows the tooltip on tap.

## Rules

*   One series per chart, three charts at most on a screen. Another metric is a control (a Segmented), not a
    second line.
*   One chart on a screen takes the accent: the screen's main data. Every other chart is `tone="ink"`.
*   Name the unit (`unit="invoices"`) and pass `format` for money; never leave a raw number in a tooltip.
*   Write `label` as a sentence a screen reader can say: what is counted and over which period.
*   Keep `zero` on for counts and amounts; turn it off only for a measure that never nears zero, such as a price.
*   Annotate the event that matters instead of adding a second chart to explain it.
*   Build the points with `useMemo` or keep them outside the component: a new array every render redraws the chart.
