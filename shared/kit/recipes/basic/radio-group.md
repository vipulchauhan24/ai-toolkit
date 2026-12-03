# Radio group

`components/basic/RadioGroup.tsx`. On Base UI `Radio` and `RadioGroup`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §8.1 (fields), §8.2 (settings).

## When to use it

One choice out of two to five, all visible. More than about six is a `Select`.

## Variants

| Variant | Look | Use |
| ------- | ---- | --- |
| `list` | A 20px circle and a label, stacked 12px apart | Short choices |
| `cards` | Each choice a bordered card, two columns from the tablet width | Choices that need a sentence of explanation: a plan, a billing interval |

## States

| State | What happens |
| ----- | ------------ |
| Chosen | `primary` ring and dot; a card gets a `primary` border and a raised fill |
| Focus | A 2px ring on keyboard focus |
| Disabled | A grey circle or card; the label stays legible |

## Keyboard

Tab enters the group once, on the chosen choice. Arrow keys move and choose. The group has a legend, named by `legend`.

## Rules

*   One choice is chosen at first when there is a sensible default; otherwise none and the form says one is needed.
*   The whole row, or the whole card, is the target (44px on a touch screen).
*   `className` adds layout only.
