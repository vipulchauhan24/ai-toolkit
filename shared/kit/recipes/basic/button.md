# Button

`components/basic/Button.tsx`, on Base UI `Button`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §8.3 (buttons), §9.4.

## When to use it

Any action: save, run, download, delete. A control that goes to another page is a link (`TextLink`), not a button.
One filled `primary` per screen: two filled buttons make no hierarchy.

## Variants and sizes

| Variant | Look | Use |
| ------- | ---- | --- |
| `primary` | Filled with the `primary` role | The one main action of the screen |
| `secondary` | Surface fill, a control border | Every other action; the default |
| `ghost` | No fill, no border | A quiet action in a toolbar or a row |
| `danger` | Outlined, text in the error colour | A destructive action on the page |
| `destructive` | Filled with the `error` role | The confirm button of a confirm dialog that names what will be lost. Nowhere else |

| Size | Height | For |
| ---- | ------ | --- |
| `sm` | 28px (26 compact) | Dense rows, table toolbars |
| `md` | 34px (30 compact), the default | Page and toolbar actions |
| `lg` | 40px (36 compact) | Form submit buttons, empty states |

An icon-only button (`iconOnly`) is a square of its size and needs an `aria-label`. Put one 16px icon before or after
the label for a text button.

## States

| State | What happens |
| ----- | ------------ |
| Hover | `primary` goes to `primary-hover`, the others take a surface step. Hover applies only where a pointer can hover |
| Press | Scales to 0.97 (the motion token), gentler under reduced motion |
| Focus | A 2px ring in the `focus` role, 2px outside the button, on keyboard focus only |
| Loading (`loading`) | A spinner before the label, `aria-busy`, clicks ignored. The button keeps its look and its focus, so the person does not lose their place |
| Disabled | Grey fill, faint text at 4.5:1: it stays legible. Say why in help text beside it |

## Keyboard

Tab reaches it. Enter and Space press it. A disabled button is skipped; a loading button is not.

## Touch

On a touch screen every button is at least 44px in both directions (`pointer-coarse:min-h-11 min-w-11`).

## Rules

*   `className` adds layout only: margin, grid placement, width. Never colour, type or padding.
*   The label is a verb and an object: "Save changes", "Download zip". Not "Submit", not "OK".
*   A label never wraps; put the buttons in a `Cluster`, which wraps.
