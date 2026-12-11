# Layout primitives

`components/structure/Layout.tsx`: `Container`, `Stack`, `Cluster`, `Grid`. Written for React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §4.1 (width and gutters), §4.2 (one left edge, one right edge), §9.4 (spacing).

## When to use them

They are the only parts that set the width of a block and the space between components. A kit component never sets its
own outer margin; a screen composes these four. Each takes `as` to render another element (`as="section"`).

## States

None. The parts hold no state and run no client code, so they work in a server component.

## Container

Centres a column and gives it the canvas gutter (24px, 16px compact).

| `size` | Width | For |
| ------ | ----- | --- |
| `form` | 624px | One column of fields |
| `reading` | 864px | A settings or detail view |
| `page` | 1208px, the default | A data page |
| `full` | The canvas | An app shell's main area |

## Stack

A vertical run. `gap`: `sm` 8px, `md` 16px (fields in a form), `panel` the density gap (16, or 12 compact), `section` the
density section gap (32, or 24 compact).

## Cluster

A horizontal run that wraps. `gap` as for `Stack`; `justify`: `start`, `between`, `end`; `align`: `center`, `start`,
`end`, `baseline`. Use it for a row of buttons, a title row, a set of filters.

## Grid

One gap in both directions (the density gap). The column count follows the number of items, never the screen: four
KPIs get four columns, not three with an orphan.

| `columns` | Phone | Tablet (641px) | Desktop (1100px) |
| --------- | ----- | -------------- | ---------------- |
| 1 | 1 | 1 | 1 |
| 2 | 1 | 2 | 2 |
| 3 | 1 | 3 | 3 |
| 4 | 2 | 2 | 4 |
| 6 | 2 | 3 | 6 |

## Rules

*   One gap value, horizontally and vertically.
*   Cards that share a row share a bottom edge: balance by content, or stack them.
*   `className` adds layout only (a `col-span-2`, a margin).
