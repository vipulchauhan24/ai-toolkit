# Tree view

`components/data/TreeView.tsx`. Written for React 19 and Tailwind CSS 4.3. A client component.
Numbers: `app-rules.md` section 6 (a tree with no dividers).

## When to use it

Files and folders, or any hierarchy a person opens and picks from: a project's files beside an editor, nested
categories. A flat list is ListRows; a menu of destinations is the Sidebar.

## Anatomy

*   Rows at the small control height (28px, 44px on a touch screen), 12px of indent a level, no dividers.
*   A chevron for folders (turned when open), then an icon: an open or closed folder, or a file icon by extension
    (code, data, image, text). `icon` replaces it with a real file-type mark from `icons.mjs`.
*   The name, cut with an ellipsis; `meta` at the right (a change letter, a count).
*   The selected file on the active fill, in ink and 500.

## States

| State | What happens |
| ----- | ------------ |
| Open folder | Its children show under it; the chevron turns |
| Selected | `selected`: the active fill; `aria-selected` |
| Focused | The ring inside the row |
| Hover | One surface step lighter |

## Keyboard and touch

One tab stop for the whole tree, on the selected or last focused row. Up and Down move; Right opens a folder, then
goes into it; Left closes it, then goes to its parent; Home and End jump; Enter or Space chooses a file or opens a
folder. Each row says its level, its place and its set size to a screen reader.

## Rules

*   Pass stable IDs (the path), so the open folders and the selection survive a refresh of the data.
*   Open the selected file's folders with `defaultExpanded`.
*   Folders first, then files, each sorted by name, unless the product's order means something.
