# List rows

`components/data/ListRows.tsx`. Written for React 19 and Tailwind CSS 4.3. No client code: it works in a server
component.
Numbers: `app-rules.md` section 6.

## When to use it

A short list of objects on an overview or in a panel: recent invoices, open requests, files to download. Two to five
rows with "View all" on an overview. A full list that people sort and select is a DataTable.

## Anatomy

*   A fixed 32px leading slot (a 16px icon, an Avatar or an IdentityTile), so every name starts on one edge.
*   The name in ink at 500, cut to one line; an optional second line (`meta`) one size smaller and grey.
*   At the right, one status pill and a figure in tabular figures. In a two-line row they stack; in a one-line row
    they sit side by side.
*   One action at the far right (`action`): a different job from opening the row (see the rules).
*   1px rules between rows (`dividers`, on by default).
*   With `max` and `viewAll`: "4 of 1,284 invoices" and a "View all" link under the list.
*   With `href` the whole row is the link's target; the action stays its own control, and is not a second way to open the row.

## States

| State | What happens |
| ----- | ------------ |
| Loading | Skeleton rows at the real height, with a circle where the leading slot is |
| Empty | `empty`: one sentence, or an EmptyState |
| Current | `current`: the active fill, for a list that drives a detail pane |
| Hover | A row with a link lifts one surface step |
| Narrow | The name keeps at least 128px; what does not fit wraps under it |

## Keyboard and touch

The link and the action are tab stops, in that order. On a touch screen the link is at least 44px tall.

## Rules

*   When a row links (`href`), the whole row is the way to open it. Leave `action` empty, or give it a different job: a status
    button ("Mark read"), a download, a menu of "More actions". Never a link or button that repeats where the row goes
    ("View", "Open", "View invoice"): it is a second way to do the same thing, and a word to read on every row.
*   One status mark per row; never colour the whole row.
*   State the total with `viewAll`, so a capped list does not pass for the whole.
*   Circles for people and companies (Avatar), squares for things (IdentityTile, a file icon).
*   No dividers when the rows sit in a card with enough air between them.
