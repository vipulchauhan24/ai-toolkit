# Collapsible

`components/basic/Collapsible.tsx`. On Base UI `Collapsible`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §7.3.

## When to use it

One section that opens and closes on its own: "Advanced options". Several that behave together are an `Accordion`.

## Anatomy

A trigger (14px, 500) with a chevron that points down when open and right when closed, and a panel that opens by height in 200ms.

## States

| State | What happens |
| ----- | ------------ |
| Open, closed | The chevron turns; the panel animates |
| Focus | A 2px ring on keyboard focus |

## Keyboard and touch

Tab reaches the trigger; Enter and Space toggle it. It is at least 44px high on a touch screen.

## Rules

*   Closed by default for extras; `defaultOpen` when the content is the point of the screen.
*   `className` adds layout only.
