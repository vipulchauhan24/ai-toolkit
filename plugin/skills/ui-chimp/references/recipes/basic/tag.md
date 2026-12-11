# Tag

`components/basic/Tag.tsx`. On Base UI `Button`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §7.6 (a tag is a 3 to 5px radius chip).

## When to use it

A chosen value you can take away: an active filter, a recipient, a label. A fixed label with nothing to remove is a `Badge`.

## Anatomy

A 24px chip with a hairline border and a raised fill, 12px text and, when `onRemove` is set, a remove button named "Remove <text>". Never squeezed. On a touch screen the chip is 44px high so the remove button is a real target.

## States

| State | What happens |
| ----- | ------------ |
| Hover | The remove button takes a surface step |
| Focus | A 2px ring on the remove button on keyboard focus |

## Rules

*   Put tags in a `Cluster`, which wraps.
*   When the tag's content is not plain text, pass `removeLabel`.
