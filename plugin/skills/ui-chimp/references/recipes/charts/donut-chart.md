# Donut chart

`components/charts/DonutChart.tsx`, drawn in the `Chart` frame. Written for React 19, Tailwind CSS 4.3 and Apache
ECharts 6.1. A client component.
Numbers: `app-rules.md` section 5 (rings).

## When to use it

What share each of three to five parts has of one whole: payments by method, seats by role. For two parts, write
the share as a figure. For a share of a limit, use a Meter or a ProgressRing. For parts over time, a stacked
BarChart.

## Anatomy

*   A 128px ring with a 5px stroke and 2px seams, starting at twelve o'clock, largest part first.
*   The total in the centre: a 16px figure and one word under it (`total`), or the sum of the parts.
*   A small table beside the ring, under it on a narrow screen: a dot in the part's hue, its name, its value and its
    share. The slices themselves carry no labels.
*   Hues: the four chart hues in order, then grey for "Other".

## States

| State | What happens |
| ----- | ------------ |
| Loading | The ring is a grey block; the table keeps the names with no values |
| Empty | Every part zero: a full grey ring, the zero total, the names with zero values |
| More than five parts | The fifth and later are summed into "Other" |
| Hover | The part's value in a tooltip |

## Keyboard and touch

The ring is an image with its label; the table beside it carries every value, so a keyboard and a screen reader read
the table. No tab stop of its own.

## Rules

*   Three to five parts. Never use a ring for parts already listed beside it elsewhere on the screen.
*   Sort the parts largest first before passing them.
*   One ring on a screen.
*   `label` names the whole and its period: "Payments by method, this month".
