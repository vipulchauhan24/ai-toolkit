# Checkbox and group

`components/basic/Checkbox.tsx`. On Base UI `Checkbox` and `CheckboxGroup`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §8.1 (checkboxes 18px, 2px stroke, 3px radius), adapted to a 20px box.

## When to use it

A yes or no that is saved with a form, or several answers to one question (a group with a legend). A setting that applies the moment it is flipped is a `Switch`.

## Anatomy

A 20px box (the chip radius) with a label to its right and an optional line of description under the label. The whole row is the target. Ticked fills with the `primary` role and shows a check; `indeterminate` shows a dash. `CheckboxGroup` adds a legend and stacks its checkboxes 12px apart.

## States

| State | What happens |
| ----- | ------------ |
| Ticked | `primary` fill, check in `primary-text` |
| Indeterminate | The same fill with a dash: some of what it stands for is chosen |
| Focus | A 2px ring on keyboard focus |
| Disabled | A grey box; ticked shows a faint check; the label stays legible |

## Keyboard and touch

Tab reaches it; Space toggles. On a touch screen the row is at least 44px high.

## Rules

*   A checkbox is always labelled. Put the label in `label`, not in a placeholder or a sibling.
*   Use a group's `legend` to say what the checkboxes answer.
*   Bulk selection in a table uses the indeterminate state on the header checkbox.
