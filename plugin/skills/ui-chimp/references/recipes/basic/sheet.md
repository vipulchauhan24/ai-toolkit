# Side sheet

`components/basic/Sheet.tsx`. On Base UI `Drawer`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §3.4 (a right rail), §12 (a sheet on a phone).

## When to use it

Details or a short task beside the work: the record behind a table row, filters, a long form. The person keeps their place in the page.

## Anatomy

A panel on the dialog layer over the scrim: on a screen 641px and wider it slides in from the right edge, up to 448px wide; on a phone it slides up from the bottom and leaves 48px of the page showing above it. A title, an optional description, a close button, your content (scrolling inside) and a footer of buttons pinned under it. `side` forces an edge.

## States

| State | What happens |
| ----- | ------------ |
| Opening | Slides in 500ms on the drawer curve |
| Open | The page behind is inert; the focus stays inside |
| Closing | Escape, the close button, a click on the scrim, or a swipe toward the edge |

## Rules

*   The title names what it holds: "Invoice INV-4821".
*   The primary action is in the footer, not at the top.
*   A sheet is not a navigation: do not stack a second sheet on it.
