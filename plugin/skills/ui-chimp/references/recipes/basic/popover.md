# Popover

`components/basic/Popover.tsx`. On Base UI `Popover`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §8.1 (a panel's padding 16px).

## When to use it

A small task anchored to a control that does not need the whole screen: a filter, a share link, a date. A task that needs the person's full attention is a `Dialog`; details beside the work are a `Sheet`.

## Anatomy

A panel 320px wide with 16px padding, a title (16px, 600), an optional description and your content, on the popover layer with a floating shadow. It opens on the side and alignment you choose and flips when there is no room.

## States

| State | What happens |
| ----- | ------------ |
| Open | Grows from its trigger and fades in 200ms |
| Closed | Escape, a click outside, or the trigger again; the focus returns to the trigger |

## Rules

*   The title is required: it names the panel for screen readers.
*   Keep it to one task and its buttons. More than that is a dialog.
*   The trigger must be focusable (a `Button`).
