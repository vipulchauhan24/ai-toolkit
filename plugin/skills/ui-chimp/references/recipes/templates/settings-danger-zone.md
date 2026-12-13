# Settings: Danger zone

`templates/settings-danger-zone/`: `SettingsDangerZone.tsx`, `contract.ts`, `sample.ts`. Written for React 19 and Tailwind CSS 4.3. A client
component in the settings frame (`settings.md`), placed inside the AppShell's canvas.
Numbers: `app-rules.md` section 7.

## When to use it

Exporting everything, handing the workspace to someone else, deleting it.

## Anatomy

Export (a secondary button and the last export date); transfer ownership (choose a member, then an outlined negative button that asks, naming both); delete (a negative section, last, with an outlined negative button that asks, naming the workspace).

`copy` holds the words (titles, labels, questions; a question may hold gaps such as `{name}`, filled from the data);
`state` holds what loads. `areas` lists the settings menu.

## Setting it up

```bash
node <kit>/scripts/add.mjs settings-danger-zone --to components/screens/<screen> --project .
```

It brings the settings frame to `components/screens/settings/`. Render `<SettingsDangerZone copy={...} state={...} areas={...} />`.

## States

| State | What shows |
| ----- | ---------- |
| Filled | Everything above |
| Empty | A workspace of one: transfer says a member must be invited first; nothing exported yet. |
| Loading | The menu, the title and every section title at once; the panels as skeletons |
| Error | The menu and the title; an announced InlineAlert with "Try again" in place of the sections |

## Keyboard and touch

The settings menu, then the area's controls in reading order; dialogs keep the focus inside and give it back.

## Rules

*   Keep the view's one save model (the frame's rules).
*   Replace the sample words with the product's own, and the data fields with its own.
