# Pane header

`components/structure/PaneHeader.tsx`. Written for React 19 and Tailwind CSS 4.3. No client code of its own: it works in a server component.
Numbers: ours. 48px in every pane.

## When to use it

The head of a pane in a workspace: the list, the detail, the inspector. Every pane has one, at the same height, so the rules line up.

## Anatomy

A 48px bar with a 1px rule under it: an optional 16px icon and the title at the left, up to three icon-only ghost Buttons at the right, each with an accessible name.

## States

| State | What happens |
| ----- | ------------ |
| Narrow | The title is cut with an ellipsis; the actions keep their size |
| Many actions | More than three go in a menu behind an Ellipsis button |

## Rules

*   Every pane header is 48px, whatever it holds.
*   Icon actions need a name (`aria-label`) and a tooltip.
*   The title is a heading (h2 by default), so the pane is found by its heading.
