# Filter bar and saved views

`components/structure/FilterBar.tsx`. On `Menu` and `Tag`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §4.4 (scope on the left, date first and then filters; controls 28 to 40px, median 34; utilities on the right).

## When to use it

What a list or table is narrowed by: saved views, one search, filters you add and remove. Put it between the page header and the list.

## Anatomy

| Part | What it is |
| ---- | ---------- |
| Views | A button with the current view's name that opens a radio menu of saved views |
| `search` | The one search of the screen: a TextInput. Its label stays visible, above the box. The row lines up on the foot of the boxes, so the views button, the search box and Add filter share one baseline of box edges, whatever sits above them |
| Add filter | A ghost button that opens a menu of fields; each field opens a submenu of values. A value already applied is disabled |
| Chips | One Tag per applied filter, "Status: Overdue", each removable, and "Clear all" |

## States

| State | What happens |
| ----- | ------------ |
| Nothing applied | No chips and no "Clear all" |
| Applied | Chips in a row that wraps from tablet width; on a phone the chips scroll sideways inside their own row |
| Many chips | The row keeps wrapping; it never pushes the list off the screen |

## Keyboard and touch

Every control is a button or a menu, in tab order: views, search, add filter, each chip's remove button, clear all. All are 44px on a touch screen.

## Rules

*   Give the `search` field no `description` and no `error`. Text under its box would move the foot of the row, and the views button and Add filter would no longer sit level with the box.
*   Filtering changes the list at once; there is no Apply button.
*   State the result count above the list ("1-50 of 1,284"), not in the bar.
*   A saved view is a named set of filters; changing a filter does not silently change the saved view.
*   A date range is page-level or on each card, never both.
