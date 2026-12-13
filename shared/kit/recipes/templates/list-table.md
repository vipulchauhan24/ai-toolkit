# List and table

`templates/list-table/`: `ListTable.tsx`, `contract.ts`, `sample.ts`. Written for React 19, Tailwind CSS 4.3 and
@tanstack/react-table 9.3. A client component; the canvas of one screen, placed inside the AppShell.
Patterns: `table-filter-bar`, `count-cards-filter` (`kinds.json`). Numbers: `app-rules.md` sections 3, 6 and 10.

## When to use it

The full list of one kind of record: invoices, customers, projects. People narrow it, sort it, select rows to act on
them, and open one.

## Anatomy

1.  The title row: the title, one grey line with the total that matters, other actions, the one primary action.
2.  The FilterBar: saved views, one search, filter chips.
3.  The DataTable: the total above, a Columns menu, sort by any header, selection with the bulk bar, pages of 25. The
    record's name is the link to its page.

`copy` holds the words (title, noun, headers, search label, empty states); `state` holds the records and the views
and filters they can be narrowed by.

## Setting it up

```bash
node <kit>/scripts/add.mjs list-table --to components/screens/<screen> --project .
```

Then render `<ListTable copy={...} state={...} primary={...} bulkActions={(ids) => ...} hrefFor={(r) => ...} />`.
Rename the record's fields in `contract.ts` to the product's own; keep one identity, one status and one key number.

## States

| State | What shows |
| ----- | ---------- |
| Filled | Everything above |
| First run | No records at all: the title only, and an illustrated EmptyState in a card where the rows will be, holding the primary action |
| No match | Filters or the search leave nothing: an inline line in the table with "Clear filters" |
| Loading | The title, the bar, the header row; skeleton rows at their real height |
| Error | The table's frame with an announced InlineAlert and "Try again" |

## Keyboard and touch

The views, the search, the filters, the Columns menu, each sortable header, the checkboxes, the name links and the
paging buttons, in reading order. On a phone the table scrolls sideways inside its frame.

## Rules

*   Pass the screen's own bulk actions; without `bulkActions` there are no checkboxes.
*   Paging here is in the browser. For a server that pages, pass one page and draw your own paging.
*   The first run moves the primary action into the empty state; never show it twice.
