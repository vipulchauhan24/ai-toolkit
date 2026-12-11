# Inspector panel

`components/structure/Inspector.tsx`. Written for React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §3.4 (a fixed 384px column, 24px gap, starting level with the first card).

## When to use it

The details of the selected object beside the work: a recent item, an invoice, a file. A stable secondary stream, not the main thing. For a long form or a task, use a Sheet or a page.

## Anatomy

A complementary landmark named by its title: a PaneHeader (title, icon actions, a close button), a body that scrolls, and an optional foot pinned under it for the primary action on the selected object. `InspectorSection` is one titled block (an h3 in grey).

## States

| State | What happens |
| ----- | ------------ |
| In Panes | A 384px column from 1440px |
| Narrower | It is the aside region: it shows alone when it is `active`, or goes in a Sheet |
| Overflow | The body scrolls; the head and the foot stay |

## Keyboard and touch

The body is a focusable scroll region named "<title>, details". The close button is at least 44px on a touch screen.

## Rules

*   It shows one object. When nothing is selected, show an empty state, not a blank column.
*   Facts are label and value pairs; use the same format as the page's tables.
*   At most one filled button in the foot.
