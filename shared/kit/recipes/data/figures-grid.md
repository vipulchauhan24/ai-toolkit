# Figures grid

`components/data/FiguresGrid.tsx`. Written for React 19 and Tailwind CSS 4.3. No client code: it works in a server
component.
Numbers: `app-rules.md` section 4 ("no tile of its own").

## When to use it

A row of one to six figures at the top of an overview, or the usage of a plan against its limits. It is the default
home of KPIs: one container divided by 1px rules, not a tile per figure.

## Anatomy

*   One frame with the panel radius and border; cells divided by 1px rules in the border colour.
*   The columns match the count: two on a phone and a tablet, the full count on a desktop (six fall to three, then
    six on a wide screen).
*   An odd last cell spans the row on the two-column grid, so no blank cell is left.
*   Cells are StatCards with `frame="none"`, or UsageMeters with `frame="none"`.

## States

The states are the cells' own: loading figures, near and at a limit.

## Keyboard and touch

The grid itself is not a tab stop; it is a labelled region (`label`). StatCards used as tabs are buttons.

## Rules

*   One to six cells; never a grid that does not fit its count (four figures in three columns).
*   Do not mix figures and usage meters in one grid.
*   Give `label` a short name for what the figures are about: "This month".
