# Command palette

`components/structure/CommandPalette.tsx`. On Base UI `Dialog` and `Combobox` (inline). Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: ours. A dialog 544px wide, a 48px input, a list up to 320px high.

## When to use it

One window to search and to act, from the keyboard: go to a screen, run an action, find an object. Open it from the top bar's search, and from anywhere with Ctrl+K or Cmd+K.

## Anatomy

A dialog with a search input and a list in groups ("Actions", "Go to"). While nothing is typed a "Recent" group comes first. Each item has an optional 16px icon, a label and, on a keyboard device, its shortcut. "No results" shows when nothing matches.

## States

| State | What happens |
| ----- | ------------ |
| Closed | Nothing is rendered; `hotkey` listens for Ctrl+K or Cmd+K |
| Open | The input has the focus; the first item is highlighted |
| Typing | Items filter as you type; groups with no match disappear |
| Chosen | `onSelect` runs, the palette closes and the query clears |

## Keyboard and touch

Type to filter; Arrow Down and Arrow Up move the highlight; Enter runs it; Escape closes and returns the focus to where it was. Items are 44px high on a touch screen; shortcut hints are hidden there.

## Rules

*   One palette per product. The top bar's search opens it; do not build a second search window.
*   Item labels are what a person would type: "Create invoice", not "New".
*   Every action in the palette is also reachable by a visible control.
*   Keep groups to a handful; a long result list is a search page.
