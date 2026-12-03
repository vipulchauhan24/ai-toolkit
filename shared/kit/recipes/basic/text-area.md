# Text area

`components/basic/TextArea.tsx`, on Base UI `Field`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §8.1 (fields).

## When to use it

More than one line of text: a description, notes, steps. One line is a `TextInput`.

## Anatomy

The same as `TextInput`: a label above, the field, one line of help or the error in its place. Mark the optional fields
(`optional`), not the required ones.

## Size

It starts three lines tall (80px) and grows with its text up to sixteen lines (256px), then scrolls. The person can drag
the lower edge to make it taller. It always fills its column; set the column width with a layout part.

## States

| State | What happens |
| ----- | ------------ |
| Focus | A 2px ring in the `focus` role, 2px outside the field |
| Error (`error`) | The border takes the error colour and the message replaces the help; the field is `aria-invalid` |
| Disabled | A grey fill with faint text at 4.5:1: it stays legible |
| Read only | Muted text; the value can be selected and copied |

## Rules

*   Always a visible label. A placeholder is for an example, never an instruction.
*   `className` adds layout only.
*   It grows through the CSS `field-sizing` property. A browser without it shows three lines, still resizable and
    scrollable.
