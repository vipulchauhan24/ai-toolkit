# Combobox

`components/basic/Combobox.tsx`. On Base UI `Combobox`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §8.1 (fields).

## When to use it

A list long enough to search, such as people, customers or tags. Under about ten fixed choices use a `Select`.

## Anatomy

A label above. A field with a text input that filters the list as you type, a clear button and a chevron button. In `multiple` mode the chosen values are removable chips inside the field, before the input.

## States

| State | What happens |
| ----- | ------------ |
| Typing | The list narrows to what matches |
| No match | One line says so (`emptyText`) |
| Chosen | A check at the right of the row; in `multiple` each choice is a chip you can remove |
| Error (`error`) | The border takes the error colour; the message replaces the help |
| Disabled | A grey fill with faint text at 4.5:1 |

On a touch screen the field is 48px, each list row and chip remove button 44px.

## Keyboard

Type to filter. Arrow Down opens the list and moves; Enter chooses; Escape closes. A chip's remove button is reachable with Tab.

## Rules

*   The input is named by `label`; the chevron button is named "Show <label> options".
*   Values are strings; the component maps them to and from the options.
*   `className` adds layout only.
