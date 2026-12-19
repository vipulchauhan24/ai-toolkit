# Tree view

`components/data/TreeView.tsx`. Written for React 19 and Tailwind CSS 4.3. A client component.
Numbers: `app-rules.md` section 6 (a tree with no dividers).

## When to use it

Files and folders, or any hierarchy a person opens and picks from: a project's files beside an editor, nested
categories. A flat list is ListRows; a menu of destinations is the Sidebar.

Give it `onCreate`, `onDelete` or `onMove` and it is also an editor of the tree: a person adds files and folders, deletes
them and puts them in a new place. It never changes `nodes` itself: it says what was asked, and the screen changes the data.

## Anatomy

*   Rows at the small control height (28px, 44px on a touch screen), 12px of indent a level, no dividers.
*   A chevron for folders (turned when open), then an icon: an open or closed folder, or a file icon by extension
    (code, data, image, text). `icon` replaces it with a real file-type mark from `icons.mjs`.
*   The name, cut with an ellipsis; `meta` at the right (a change letter, a count).
*   The selected file on the active fill, in ink and 500.
*   With `onCreate`: "New file" and "New folder" ghost buttons above the tree. A press puts a name field under the folder that is
    selected (or the one that holds the selected file, or the top) and opens that folder. Enter adds, Escape or leaving the field
    cancels.
*   With `onMove`: a grip at the right of every row but a locked one. With `onDelete`: a delete button after it. Both are 28px,
    44px on a touch screen, and always shown, not only on the selected row.
*   A node with `locked` has neither: "SKILL.md". Other rows can still be dropped beside it.

## States

| State | What happens |
| ----- | ------------ |
| Open folder | Its children show under it; the chevron turns |
| Selected | `selected`: the active fill; `aria-selected` |
| Focused | The ring inside the row |
| Hover | One surface step lighter |
| Naming | A field under the folder, 28px, with the folder or file icon at its left. An error shows under it in the error role and keeps the field open |
| Dragging | The row at half strength |
| Drop target | A line above or below a row to land before or after it; the inside of a folder outlined to land in it; the whole tree tinted to land at the top level. A folder cannot go into itself or into what it holds |

## Keyboard and touch

One tab stop for the whole tree, on the selected or last focused row. The row buttons (delete) are for a pointer: they are not tab
stops, and every one has a key on the row instead. Up and Down move; Right opens a folder, then
goes into it; Left closes it, then goes to its parent; Home and End jump; Enter or Space chooses a file or opens a
folder. Each row says its level, its place and its set size to a screen reader.

With editing on, a focused row also takes: **Delete** (or Backspace) removes it and moves the focus to the next row; **Alt with Up
or Down** moves it among its siblings; **Alt with Left** takes it out of its folder, to just after that folder; **Alt with Right**
puts it into the folder directly above it, at the end. A locked row takes none of these. The row lists them in `aria-keyshortcuts`.
New files and folders are added from the two buttons, which are in tab order before the tree.

Dragging is by pointer. The browser's drag does not work by touch in every browser, so where moving matters on a phone, offer a
"Move to" menu beside the tree as well. The keys above need a keyboard.

## Rules

*   Pass stable IDs (the path), so the open folders and the selection survive a refresh of the data. In a tree that moves, an id that
    is not the path (a generated one) keeps the focus on the row after a move; with the path as id the row is a new one.
*   `validateName` says what is wrong with a name (a slash, a type of file the product does not take, a name already there). The kit
    does not know what names a product allows.
*   `onMove` gives the index a node takes in its new folder once it has left the old one. In the same folder, moving down by one is
    the old index plus one.
*   `onDelete` asks nothing: the product confirms, or deletes and offers Undo in a toast (`toast.md`). Never delete a folder that
    holds files without one of the two.
*   Open the selected file's folders with `defaultExpanded`.
*   Folders first, then files, each sorted by name, unless the product's order means something.
