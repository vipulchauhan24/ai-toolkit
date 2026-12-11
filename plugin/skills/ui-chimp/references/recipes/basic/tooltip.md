# Tooltip

`components/basic/Tooltip.tsx`. On Base UI `Tooltip`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §6.4 (tooltips are bare text or a plain box without an arrow).

## When to use it

A short hint for a control whose name is not obvious: an icon button, a truncated label. It adds, never replaces: the control already has its name.

## Anatomy

A plain box with no arrow: 12px text, a hairline border and a floating shadow, on the topmost layer. `shortcut` shows the keys after the words.

## States

| State | What happens |
| ----- | ------------ |
| Hover, focus | Shows after a short delay, in 125ms; reduced motion removes the scale |
| Leave, blur, Escape | Hides |

## Rules

*   A touch screen has no hover: nothing a person needs lives only in a tooltip. Put it in the control's name or in text beside it.
*   One short line, no links, no buttons. Anything interactive is a `Popover`.
*   The control inside must be focusable, so a keyboard person sees the tooltip too.
