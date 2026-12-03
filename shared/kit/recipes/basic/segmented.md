# Segmented control

`components/basic/Segmented.tsx`. On Base UI `ToggleGroup`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §4.4 (a segmented control is as wide as its options, and full width only below about 480px).

## When to use it

Two to five views or modes of the same content, one always chosen: Rich text or Source, Day or Week, 7, 30 or 90 days. Different content under each is `Tabs`.

## Anatomy

A raised neutral track with the options inside; the chosen one sits on the surface with a hairline lift. Options are 34px high (28 for `sm`). It is as wide as its options on a screen 641px and wider, and fills the width on a phone.

## States

| State | What happens |
| ----- | ------------ |
| Chosen | On the surface, full-strength text |
| Hover | The text strengthens |
| Focus | A 2px ring on keyboard focus |
| Disabled | Faint text; stays legible |

## Keyboard and touch

Tab reaches the group; Arrow keys move between options and Space or Enter chooses. Each option is at least 44px high on a touch screen.

## Rules

*   One stays chosen: pressing the chosen option does nothing.
*   `label` names the choice for screen readers.
*   Not for navigation between pages.
