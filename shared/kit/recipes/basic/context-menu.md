# Context menu

`components/basic/ContextMenu.tsx`. On Base UI `ContextMenu`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: as `Menu`.

## When to use it

The menu of the thing under the pointer: a row, a file in a tree, a card. It takes the same entries as `Menu`.

## Anatomy

Wrap the area in `ContextMenu`. Right click, a long press on a touch screen, or the menu key opens the menu at the pointer.

## Rules

*   A shortcut, never the only way. Every action in it is also on a visible control, because many people never right-click and a touch screen has no right button.
*   Keep it short: the four or five things done most.
*   `className` adds layout only.
