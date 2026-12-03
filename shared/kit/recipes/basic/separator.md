# Separator

`components/basic/Separator.tsx`. On Base UI `Separator`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §7.3 (row rules 1px, 3 to 7% darker than the surface).

## When to use it

A 1px rule between rows, sections or inline items. Prefer space; use a rule only when the grouping would be unclear without one.

## Anatomy

`tone="subtle"` (the row rule) or `default` (the line between sections); `orientation` horizontal or vertical. A vertical rule stretches to the height of its row.

## Rules

*   A rule is a hairline, never a heavy line.
*   A decorative rule is hidden from screen readers; a meaningful one is announced as a separator.
*   `className` adds layout only (a margin, a height).
