# Onboarding checklist

`templates/onboarding/`: `Onboarding.tsx`, `contract.ts`, `sample.ts`. Written for React 19 and Tailwind CSS 4.3. A client component in the AppShell's canvas.
Numbers: `app-rules.md` sections 1, 7 and 10.

## When to use it

The steps to set the product up, how far along a person is, and the one thing to do next. The home screen's first run (`first-run.md`) links here.

## Anatomy

The title and one line on how long it takes; a quiet notice offering help; one card with the progress at its true ratio (both ends labelled: "2 of 4 done" and the percentage) and the steps, the current step's action the screen's one primary. When every step is done, the card says so and offers the next real task.

`copy` holds the words, shown at once; `state` holds what loads.

## Setting it up

```bash
node <kit>/scripts/add.mjs onboarding --to components/screens/<screen> --project .
```

## States

| State | What shows |
| ----- | ---------- |
| Filled | Some steps done |
| Empty | Nothing done: the first step current |
| Loading | The title and help at once; the progress and steps as skeletons |
| Error | The title; an announced InlineAlert with "Try again" |

## Keyboard and touch

The help link, then each step's action in order.

## Rules

*   Four to six steps; each says what it does for the person, not only what to click.
*   Never fake progress: the bar is done over total.
*   Done steps stay listed, with when they were done.
