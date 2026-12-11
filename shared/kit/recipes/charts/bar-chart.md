# Bar and stacked bar chart

`components/charts/BarChart.tsx`, drawn in the `Chart` frame. Written for React 19, Tailwind CSS 4.3 and Apache
ECharts 6.1. A client component.
Numbers: `app-rules.md` section 5.

## When to use it

*   How much per period: columns (the default).
*   Who ranks: `horizontal`, longest bar first, the names at the left. Sort the data before passing it.
*   What a total is made of, per period: two to five `series`, stacked.

A value moving over time is a LineChart. A share of one whole, three to five parts, is a DonutChart.

## Anatomy

*   Square bars from a zero baseline, at most 32px wide (20px when horizontal), one hue.
*   `highlight` (one series): the current period in the accent, the rest grey.
*   Stacked: the four chart hues in order, then grey; 2px seams in the surface colour; a legend above of 8px dots
    and grey 12px names.
*   Axes as the line chart: 3 to 5 gridlines, the baseline as the heavier line, flat labels, counts in whole steps.
*   Columns are 195px tall by default; a ranking grows by 32px a row, from 112 to 264.

## States

| State | What happens |
| ----- | ------------ |
| Loading | The frame keeps its height with a flat grey block |
| Empty | Every value zero or null: the axis and baseline are drawn and `empty` sits in the frame |
| Missing period | A null leaves the bar out; it is never drawn as zero |
| Hover | A faint band behind the category and a tooltip with each series' value |
| Theme | Redrawn with the new roles at once |

## Keyboard and touch

One tab stop; the arrow keys step through the categories, Home and End jump to the ends, Escape hides the tooltip.
Each category is read out with every series' value.

## Rules

*   At most five series in a stack; a sixth is not drawn. Merge small ones into "Other" before passing them.
*   One chart on a screen takes the accent; others are `tone="ink"` or use `highlight` for the one bar that matters.
*   A ranking shows at most eight rows; link to the full list for the rest.
*   Name the unit and pass `format` for money.
*   Never colour bars by category for decoration: a hue per bar is a rainbow chart and fails the screen check.
