# Search results

`templates/search/`: `SearchResults.tsx`, `contract.ts`, `sample.ts`. Written for React 19 and Tailwind CSS 4.3. A client component in the AppShell's canvas.
Numbers: `app-rules.md` sections 1, 7 and 10.

## When to use it

Reading a longer list of matches across kinds of record. The command palette (structure/CommandPalette) finds and jumps; link to this screen from it for "See all results".

## Anatomy

The title and how many results for what; the search; the kinds with their counts (a Segmented control); then a card per kind, five rows each under "All" with "View all", the matched words marked in the titles, the key figure at the right.

`copy` holds the words, shown at once; `state` holds what loads.

## Setting it up

```bash
node <kit>/scripts/add.mjs search --to components/screens/<screen> --project .
```

## States

| State | What shows |
| ----- | ---------- |
| Filled | Results in three kinds |
| Empty | Nothing matches: says the query back, suggests what to search by, and clears |
| Loading | Skeleton rows at their real height |
| Error | An announced InlineAlert with "Try again" |

## Keyboard and touch

The search, the kinds, then each result's link; "View all" narrows to a kind.

## Rules

*   Mark the match; never only bold the whole title.
*   Counts per kind come from the results shown.
*   An empty result says what was searched for.
