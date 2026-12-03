# Copy button

`components/basic/CopyButton.tsx`. On the kit's `Button`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §7.4 (IDs in mono, truncated, with a copy icon).

## When to use it

Beside a value people copy: an ID, an install command, a key, a link.

## Anatomy

A small icon-only ghost `Button` named for what it copies ("Copy install command"). On press it puts `value` on the clipboard, the icon becomes a check, the name becomes "Copied", and a hidden live region announces it. It returns after two seconds.

## States

| State | What happens |
| ----- | ------------ |
| Copied | A check and the name "Copied" for two seconds; screen readers hear "Copied" |
| Refused | If the browser refuses the clipboard nothing changes, and it never claims a copy that did not happen |

## Rules

*   Name it after what it copies, not just "Copy".
*   Pair it with the value in text; the value stays selectable.
*   `className` adds layout only.
