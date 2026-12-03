# Text input

`components/basic/TextInput.tsx`, on Base UI `Field`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §8.1 (fields).

## When to use it

One line of text: a name, an email, an amount, a search. More than one line is a `TextArea`; a choice from a list is a
`Select`.

## Anatomy

A label above the field (14px, 500, an 8px gap). The box holds an optional prefix, the input and an optional suffix, so
one border and one focus ring surround them. Under it, one line of help, or the error in its place.

| Part | Rule |
| ---- | ---- |
| `label` | Required. Always visible. A placeholder never stands in for it. Mark the optional fields (`optional`), not the required ones |
| `description` | One line of help: the format, the limit |
| `error` | Says what happened and what to do: "The name must be lower case, with hyphens between words. Try my-skill." |
| `prefix`, `suffix` | A currency sign, a unit, an icon. Inside the box |

## Sizes

| Size | Height | For |
| ---- | ------ | --- |
| `lg` | 40px (36 compact), the default | Form fields |
| `md` | 34px (30 compact) | Toolbars and filters |
| `sm` | 28px (26 compact) | Dense rows |

One size per row of controls.

## States

| State | What happens |
| ----- | ------------ |
| Focus | A 2px ring in the `focus` role around the whole box |
| Error (`error`) | The border takes the error colour and the message replaces the help; the field is `aria-invalid` and the message is linked to it |
| Disabled | A grey fill with faint text at 4.5:1: it stays legible |
| Read only | Muted text on the normal fill; the value can be selected and copied |

## Keyboard and touch

Tab reaches the input. On a touch screen the box is 48px, so the input inside it is at least 44px.

## Rules

*   The border is one step stronger than a panel's (the `border-control` role).
*   `className` adds layout only: width, margin, grid placement.
*   Do not use `placeholder` for instructions; it disappears when the person types. Use `description`.
