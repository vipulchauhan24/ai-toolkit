# Dialog

`components/basic/Dialog.tsx`. On Base UI `Dialog`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §13 (shadows are for what floats: a menu, a popover, a dialog).

## When to use it

One task that needs the person's whole attention: a short form, a choice with consequences. A question before something that cannot be undone is a `ConfirmDialog`; details beside the work are a `Sheet`.

## Sizes

| Size | Width | For |
| ---- | ----- | --- |
| `sm` | 384px | A single question or a short note |
| `md` | 512px, the default | A form of a few fields |
| `lg` | 672px | A form with groups |

## Anatomy

A panel with 24px padding on the dialog layer, over a dimmed scrim (50% of the `scrim` role): a title (16px, 600), an optional description, a close button, your content, and a footer of buttons aligned right with the primary one last. On a phone it fits the screen with a 16px margin and scrolls inside.

## States

| State | What happens |
| ----- | ------------ |
| Opening | Fades and scales from 0.96 in 250ms; reduced motion keeps the fade |
| Open | The page behind is inert; the focus stays inside the dialog |
| Closing | Escape, the close button, a click on the scrim, or `DialogClose`; the focus returns to the trigger |

## Rules

*   The title names the task: "Invite a member".
*   Buttons are a verb and an object. Cancel is `DialogClose`.
*   Open it from a trigger, or from state with `open` and `onOpenChange`.
*   No dialog inside a dialog.
