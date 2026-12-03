# Scroll area

`components/basic/ScrollArea.tsx`. On Base UI `ScrollArea`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §12 (a table that must stay a table scrolls inside its own frame).

## When to use it

A region that scrolls on its own: a file list, a long list in a panel, a wide table. Give it a height or a width through `className`, and it scrolls.

## Anatomy

A viewport with a thin scrollbar that appears on hover and while scrolling. `direction` is `vertical`, `horizontal` or `both`. The viewport is a named region (`label`) that the keyboard can reach, and it shows a 2px ring when focused.

## Rules

*   Name the region ("Skill files"): a scroll area with no name is unreachable for a screen reader.
*   The page never scrolls sideways; a wide table scrolls inside its own frame with its first column in view.
*   `className` adds layout only: the height or width that makes it scroll.
