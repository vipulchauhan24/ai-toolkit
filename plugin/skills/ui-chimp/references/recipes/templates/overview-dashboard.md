# Overview dashboard

`templates/overview-dashboard/`: `OverviewDashboard.tsx`, `contract.ts`, `sample.ts`. Written for React 19 and Tailwind
CSS 4.3. A client component; the canvas of one screen, placed inside the AppShell.
Patterns: `kpi-strip-chart-rail`, `kpi-tabs-chart` (`kinds.json`). Numbers: `app-rules.md` sections 1, 4, 5 and 10.

## When to use it

The first screen of a product: how things stand now, what changed, and what needs doing. One question, answered by
the lead figure.

## Anatomy

1.  The title row: the title, one grey line about the data, a freshness stamp, the period (a Segmented control), and
    the one primary action.
2.  The figures in one FiguresGrid, the lead figure first, each with its change and window.
3.  A row at two thirds and one third: the trend (a LineChart against the earlier period, with the event that matters
    marked) beside what needs doing (ListRows capped at four, with "View all" and the total).
4.  Recent activity (ActivityFeed, five events).

`copy` holds the screen's words (title, figure labels, section titles, empty sentences); `state` holds what loads.

## Setting it up

```bash
node <kit>/scripts/add.mjs overview-dashboard --to components/screens/<screen> --project .
```

Then render `<OverviewDashboard copy={...} state={...} primary={...} />` in the AppShell's canvas. Start the copy
from `overviewCopy` and the data contract from `contract.ts` and `sample.ts`, then replace both with the product's own.

## States

| State | What shows |
| ----- | ---------- |
| Filled | Everything above |
| Empty | Zeros printed as zeros, a dash with no unit for a value that cannot exist yet, the zero line with one sentence drawn small, the side card saying nothing is due and showing the reference facts, the activity sentence |
| Loading | Every title and label at once; figures, chart and rows as skeletons at their real size |
| Error | The title row stays; one InlineAlert, announced, with the last good time and "Try again" |

## Keyboard and touch

The period, the primary action, the chart (arrow keys read each point), the rows' links and "View all", in reading
order. Below 1100px the row of two stacks, the trend first.

## Rules

*   Keep one lead figure and one chart in the accent; the comparison stays grey.
*   Four figures at most in the grid; the rest belong on their own screens.
*   Name the trend's event in the data (`events`) when a spike has a cause.
*   An empty side card fills with facts a person checks there (`attention.reference`), never one line over a blank
    band.
