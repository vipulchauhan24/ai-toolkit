# Data table

`components/data/DataTable.tsx`. Written for @tanstack/react-table 9.3, @base-ui/react 1.9, React 19 and Tailwind
CSS 4.3. A client component. TanStack Table keeps the order, the selection, the pages and the hidden columns; the
screen passes rows and columns in the kit's own shape and never imports TanStack.
Numbers: `app-rules.md` section 6.

## When to use it

A full list screen of records that people sort, select and page through: invoices, customers, members. For a short
list on an overview (2 to 5 rows, "View all"), use ListRows. For the facts of one record, DescriptionList.

## Anatomy

*   **Above the table**: the total ("1,284 invoices") at the left; `actions` and the Columns menu at the right.
*   **Header**: 40px, 12px grey regular sentence case, no fill band, one rule under it (the strongest line in the
    table). A sort arrow on the active column only. Numeric headers are right-aligned and flush with their values.
*   **Rows**: `--row-h` (48px, 38px compact), 1px rules one step lighter than the frame, no zebra. Hover lifts the row
    one surface step; a selected or current row takes the selection fill.
*   **Columns** by `kind`:

| Kind | Looks | Notes |
| ---- | ----- | ----- |
| `identity` | Ink, 500, at least 192px | The name of the object; give it `href` to make it the link. Never hideable |
| `text` | Grey, one line, cut with an ellipsis | |
| `number` | Grey, right-aligned, tabular figures | `key: true` puts the table's one key number in ink |
| `date` | Grey, tabular, never wraps | ISO dates where rows are compared |
| `id` | Monospace 12px, cut at about 8 characters | |
| `status` | One StatusPill, never squeezed | |
| `action` | Right-aligned, header read by screen readers only | One ghost Button or a "More actions" Menu |

*   **A missing value** is a grey dash, read as "None"; a real zero is printed.
*   **Selection** (`selectable`): a checkbox column; the header box selects the page and shows a dash when some are
    selected. With `bulkActions`, the BulkActionBar rises at the foot of the table's frame.
*   **Paging** (`pageSize`): "1–50 of 1,284" at the left, Previous and Next at the right.

## States

| State | What happens |
| ----- | ------------ |
| Loading | The header stays; skeleton rows at the real row height, one per row of the page (five without paging) |
| Empty | The header stays; `empty` (an EmptyState or one sentence) in the frame |
| Error | The header stays; `error` (an InlineAlert with a retry) in the frame; no paging |
| Selected | The selection fill; the bulk bar counts the rows |
| Current | A list that drives a detail pane marks the open row with `current` |
| Header in view | With `height` (pixels) or `height="fill"` the table scrolls in its frame and the header sticks |

## Keyboard and touch

Every sortable header is a button: Enter or Space sorts, again reverses; `aria-sort` says the order. Checkboxes and
the paging buttons are in tab order. The Columns menu opens with Enter and moves with the arrow keys. On a touch
screen every header, checkbox and identity link has a 44px target. A wide table scrolls sideways inside its frame.

## Rules

*   Pass a stable `rowId`, never the index: selection and paging depend on it.
*   Keep `rows` and `columns` stable (module scope or `useMemo`); a new array every render re-sorts the table.
*   Only the identity and the key number take ink. One status mark per row.
*   Format money in `cell` with fixed decimals and a thousands separator: "€4,016.00".
*   Checkboxes only where bulk actions exist. A destructive bulk action asks for confirmation first.
*   An overview never pages: cap the rows with ListRows and link to this table.
*   Paging here is in the browser: pass all rows. For a server that pages, pass one page and `total`; the count shows
    the total and the screen draws its own paging.
