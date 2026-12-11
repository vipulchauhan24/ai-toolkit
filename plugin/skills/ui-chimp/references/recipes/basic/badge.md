# Badge and status pill

`components/basic/Badge.tsx`. Written for React 19 and Tailwind CSS 4.3. No client code: both work in a server component.
Numbers: T2.1 A §7.6 (status pills 15 to 28px tall, median 20; a pale tint with dark text of the same hue).

## When to use it

`Badge` for a small label beside a value or in a row: New, Beta, a count. `StatusPill` for the state of a row or an object: Paid, Overdue, Draft.

## Anatomy

A 20px pill with 12px text at weight 500, in the radius of a chip, never squeezed (`flex-none`, no wrap). Tones: `neutral`, `accent`, `success`, `warning`, `error`, `info`, each a pale tint with its dark ink. A `StatusPill` always carries an icon and a word, so colour is never the only signal.

## Rules

*   One status mark per row.
*   Inside rows and beside a value only; never above a heading.
*   A saturated fill with white text is only for the one call to action, and is not a badge.
*   `className` adds layout only.
