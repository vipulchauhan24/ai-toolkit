# Record detail

`templates/record-detail/`: `RecordDetail.tsx`, `contract.ts`, `sample.ts`. Written for React 19 and Tailwind CSS
4.3. A client component; the canvas of one screen, placed inside the AppShell.
Patterns: `object-detail-header-grid`, `tabbed-object-detail` (`kinds.json`). Numbers: `app-rules.md` sections 3, 4,
6 and 10.

## When to use it

One record's page: a customer, a project, an account. Who or what it is, its figures, its facts, what belongs to it,
and what happened to it.

## Anatomy

1.  The identity header: breadcrumbs, an IdentityTile, the name, three or four key facts, a copyable ID, one status,
    other actions and the one primary action.
2.  The record's figures in one FiguresGrid.
3.  Its facts in a full-width panel, as a three-column DescriptionList with copy on IDs and emails.
4.  A row at two thirds and one third: what belongs to it (a DataTable, five rows, "View all" with the total) beside
    its history (ActivityFeed, four events).

## Setting it up

```bash
node <kit>/scripts/add.mjs record-detail --to components/screens/<screen> --project .
```

Then render `<RecordDetail copy={...} state={...} primary={...} secondary={...} more={[...]} hrefFor={(item) => ...} />`.

## States

| State | What shows |
| ----- | ---------- |
| Filled | Everything above |
| Empty | A new record: zeros and dashes in the figures, the facts, an inline line where the related rows will be, the activity sentence |
| Loading | Breadcrumbs, labels and section titles at once; the mark, figures, facts and rows as skeletons |
| Error | The parent page's title and breadcrumbs, and an announced InlineAlert with "Try again" |

## Keyboard and touch

The breadcrumbs, the copy button, the actions (a "More actions" menu on a phone), the related rows' links, "View all"
and the copy buttons in the facts.

## Rules

*   Three or four key facts in the header; the rest go in the facts panel.
*   One status in the header: the one that changes what a person does next.
*   The related table shows a few rows; the full list is the list screen, filtered to this record.
