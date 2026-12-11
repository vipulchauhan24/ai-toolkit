# Number field

`components/basic/NumberField.tsx`. On Base UI `NumberField`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §8.1 (fields).

## When to use it

An exact number that people adjust by small steps: seats, a quantity, a day count. For a free amount with no steps, a `TextInput` with `inputMode="decimal"` is enough.

## Anatomy

A label above. One box holding a minus button, the number (centred, tabular figures) and a plus button; a rule separates the buttons from the number. `format` takes `Intl.NumberFormat` options: a currency, a percent, a unit. Help or the error sit under the box.

## Sizes

`lg` 40px (the default, for forms), `md` 34px, `sm` 28px; 48px on a touch screen.

## States

| State | What happens |
| ----- | ------------ |
| At min or max | The button that would go past is disabled |
| Error (`error`) | The border takes the error colour |
| Disabled | A grey fill with faint text at 4.5:1 |

## Keyboard

Type a number, or press Arrow Up and Arrow Down to step. The value stays between `min` and `max`. The buttons are named "Increase <label>" and "Decrease <label>".

## Rules

*   Set `min` and `max` when there are limits, and say them in `description`.
*   Mark the optional fields (`optional`).
*   `className` adds layout only.
