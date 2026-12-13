# Create flow

`templates/create-flow/`: `CreateFlow.tsx`, `contract.ts`, `sample.ts`. Written for React 19 and Tailwind CSS 4.3. A client component in the AppShell's canvas.
Numbers: `app-rules.md` sections 1, 7 and 10.

## When to use it

Making one thing in a few steps (here an invoice: customer, items, review): too much for one dialog, too little for an editor.

## Anatomy

The title with "Save draft"; the steps across the top; one step's form at two thirds with Back and Continue at its foot (Continue is off until the step is complete; the last step's action is the primary, "Send invoice"); beside it, what is being made: the customer, the lines, and the totals pinned to the card's foot (`data-foot`). Item lines stack on a tablet and line up from desktop width. Leaving with changes asks first.

`copy` holds the words, shown at once; `state` holds what loads.

## Setting it up

```bash
node <kit>/scripts/add.mjs create-flow --to components/screens/<screen> --project .
```

## States

| State | What shows |
| ----- | ---------- |
| Filled | A draft left on the items step, two lines |
| Empty | A new draft on the first step |
| Loading | The title and steps at once; the form and the summary as skeletons, the totals' place pinned |
| Error | The title; an announced InlineAlert: the flow cannot start without its choices |

## Keyboard and touch

The steps are not links: Back and Continue move between them, so a step is never skipped. Each line's remove button is named with its number.

## Rules

*   Three to five steps; more means two flows.
*   Show what is being made beside the form, updated as it changes.
*   One primary per step: Continue, or the final action on the last.
