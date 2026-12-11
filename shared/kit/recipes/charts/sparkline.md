# Sparkline

`components/charts/Sparkline.tsx`, drawn in the `Chart` frame. Written for React 19, Tailwind CSS 4.3 and Apache
ECharts 6.1. A client component.
Numbers: `app-rules.md` sections 4 and 5.

## When to use it

The shape of a trend in a small space, beside the figure it belongs to: a stat card, a table row. It shows
direction, not values. When the values matter, draw a LineChart.

## Anatomy

A 1.5px straight line, 32px tall, filling its container's width (give it a width class such as `w-24`). No axes, no
gridlines, no tooltip, no markers. Grey by default; `tone="accent"` only on the one figure whose trend is the point
of the screen.

## States

| State | What happens |
| ----- | ------------ |
| Gap | A null leaves a gap |
| Fewer than two values | Nothing worth drawing: leave the sparkline out |
| Theme | Redrawn with the new roles at once |

## Keyboard and touch

Not a tab stop. A screen reader hears the label with the first and last values: "Active customers, last 12 weeks:
from 12 to 31".

## Rules

*   Sparklines on every KPI card read as a generated dashboard. Use one where the trend changes the reading of the
    figure, and leave the rest bare.
*   Never the only place a value lives: the figure beside it carries the number.
*   Same period for every sparkline on a screen.
