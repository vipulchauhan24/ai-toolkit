# Skeleton and spinner

`components/basic/Skeleton.tsx`. Written for React 19 and Tailwind CSS 4.3. No client code: both work in a server component.
Numbers: T2.1 A §11 (loading is the final layout with each value as a flat grey bar at its real size; no shimmer).

## When to use it

`Skeleton` while data loads and you know its shape. `Spinner` for a wait with no shape: a save, a check that is running.

## Anatomy

A skeleton is a flat bar in the active-surface tone, never animated. Shapes are the real size of what they stand for: `line` 16px, `figure` 32px, `row` the density row height, `block` 96px, `circle` 32px; `width` is `full`, `three-quarters`, `half`, `third` or `auto`. A spinner is 16, 20 or 32px, with a spoken label ("Loading").

## Rules

*   Labels and headers show at once; only the values wait.
*   Nothing shifts when the data lands: the skeleton has the size of the value.
*   Put `aria-busy` on the region that is loading.
*   A refresh of data already on screen keeps the old values and updates the freshness stamp; it does not show a skeleton.
