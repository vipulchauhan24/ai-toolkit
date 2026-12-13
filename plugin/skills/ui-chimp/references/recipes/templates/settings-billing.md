# Settings: Billing

`templates/settings-billing/`: `SettingsBilling.tsx`, `contract.ts`, `sample.ts`. Written for React 19 and Tailwind CSS 4.3. A client
component in the settings frame (`settings.md`), placed inside the AppShell's canvas.
Numbers: `app-rules.md` section 7.

## When to use it

Usage against the plan's limits (the question of this view), the plans, the payment method and past invoices.

## Anatomy

Usage first, as UsageMeters in a FiguresGrid. The plans as PlanCards, the current one marked and the recommended one's action the screen's one primary. The payment method as facts with Update. Past invoices as a table of links to the PDFs.

`copy` holds the words (titles, labels, questions; a question may hold gaps such as `{name}`, filled from the data);
`state` holds what loads. `areas` lists the settings menu.

## Setting it up

```bash
node <kit>/scripts/add.mjs settings-billing --to components/screens/<screen> --project .
```

It brings the settings frame to `components/screens/settings/`. Render `<SettingsBilling copy={...} state={...} areas={...} />`.

## States

| State | What shows |
| ----- | ---------- |
| Filled | Everything above |
| Empty | A free plan: usage near its small limits, no payment method (an inline line with Add), no invoices. |
| Loading | The menu, the title and every section title at once; the panels as skeletons |
| Error | The menu and the title; an announced InlineAlert with "Try again" in place of the sections |

## Keyboard and touch

The settings menu, then the area's controls in reading order; dialogs keep the focus inside and give it back.

## Rules

*   Keep the view's one save model (the frame's rules).
*   Replace the sample words with the product's own, and the data fields with its own.
