# Empty state

`components/feedback/EmptyState.tsx`, with the drawings in `components/lib/drawings.tsx`. Written for React 19 and
Tailwind CSS 4.3. No client code: it works in a server component.
Numbers: `app-rules.md` section 10.

## When to use it

Where data will be but is not yet: a list with no rows, a card with nothing in it, a filter with no hits, a whole
product on its first run. Never in an empty chart: a chart draws its zero line and one sentence instead.

## Anatomy

| Variant | Looks | Where |
| ------- | ----- | ----- |
| `illustrated` | A 120px line drawing, a 16px title, one sentence, the action and a quieter second way | A whole empty screen or its main block; a first run |
| `icon` (default) | A 40px tile with a 16px icon, the title, the sentence, the action | An empty card or panel |
| `inline` | One dashed line inside the section, the title and sentence in one line, an action at the right | An empty list or table, a filter with no hits; the section keeps its frame and header |

The 12 drawings (`drawing`): box, people, file, folder, key, chart, search, inbox, plug, calendar, bell, lock. They
are drawn in the faint text role with one soft accent shape and one accent detail, so they take the deal's colours and
dark mode.

## States

An empty state is itself a state. Its neighbours: the loading state is skeletons in the final layout; the error
state is an InlineAlert in the block that failed.

## Keyboard and touch

Only the actions are tab stops. The drawing is hidden from screen readers.

## Rules

*   Title as a fact: "No invoices yet", "No members match". Never "Oops", a joke or an emoji.
*   One sentence on what to do or why, in the product's words.
*   One action, the one that fills the space; on a first run it is the screen's primary.
*   An empty section keeps its frame and header: use `inline` inside it rather than removing the block.
*   Pick the drawing that names the object (file for invoices, people for members, key for API keys).
