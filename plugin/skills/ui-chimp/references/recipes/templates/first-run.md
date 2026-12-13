# First run

`templates/first-run/`: `FirstRun.tsx`, `contract.ts`, `sample.ts`. Written for React 19 and Tailwind CSS 4.3. A client component in the AppShell's canvas.
Numbers: `app-rules.md` sections 1, 7 and 10.

## When to use it

The home screen before there is any data. The rules for a first run: keep the frame and the title, put the first action where the data will appear, show setup progress at its true ratio. Once there is data, the overview dashboard replaces it.

## Anatomy

The title stays a noun ("Overview"), never a greeting; at two thirds, an illustrated EmptyState with the first action as the screen's one primary and a quieter second way in; beside it, setup: progress at its true ratio and the steps, with a link to the onboarding checklist; under them, the blocks still to come keep their frames with one sentence each.

`copy` holds the words, shown at once; `state` holds what loads.

## Setting it up

```bash
node <kit>/scripts/add.mjs first-run --to components/screens/<screen> --project .
```

## States

| State | What shows |
| ----- | ---------- |
| Filled | Setup half done |
| Empty | Nothing set up yet |
| Loading | The title and the empty state's words at once; the setup as skeletons |
| Error | The title; an announced InlineAlert with "Try again" |

## Keyboard and touch

The first action, the second way in, the setup link, in reading order.

## Rules

*   No welcome banner, no emoji, no greeting as the title.
*   One primary: the action that makes the first real data.
*   The frames of what is to come stay, so the screen does not jump when data arrives.
