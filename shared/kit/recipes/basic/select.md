# Select

`components/basic/Select.tsx`. On Base UI `Select`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §8.1 (fields).

## When to use it

One choice from six or more. Fewer than six, all visible, is a `RadioGroup`; a list long enough to search is a `Combobox`.

## Anatomy

A label above (14px, 500). The trigger is a field-height box showing the chosen text, or the placeholder in the faint tone, with an up-and-down chevron. The list opens below it, as wide as the trigger at least. Under it, one line of help, or the error in its place.

## Sizes

| Size | Height | For |
| ---- | ------ | --- |
| `lg` | 40px (36 compact), the default | Form fields |
| `md` | 34px (30 compact) | Toolbars and filters |
| `sm` | 28px (26 compact) | Dense rows |

On a touch screen the trigger is 48px and each list row 44px.

## States

| State | What happens |
| ----- | ------------ |
| Open | The list grows from the trigger and fades (200ms); reduced motion removes the growth |
| Chosen | A check at the right of the chosen row |
| Group | Choices under 12px muted group labels (`groups`) |
| Error (`error`) | The border takes the error colour; the message replaces the help |
| Disabled | A grey fill with faint text at 4.5:1: it stays legible |

## Keyboard

Enter, Space or Arrow Down opens the list. Arrow keys move, a letter jumps to a matching row, Enter chooses, Escape closes and returns to the trigger.

## Rules

*   `placeholder` is for "Select an option", never the label.
*   Mark the optional fields (`optional`), not the required ones.
*   `className` adds layout only.
*   `defaultOpen` exists to show the list in the lab; people open it themselves.
