# Settings: Integrations

`templates/settings-integrations/`: `SettingsIntegrations.tsx`, `contract.ts`, `sample.ts`. Written for React 19 and Tailwind CSS 4.3. A client
component in the settings frame (`settings.md`), placed inside the AppShell's canvas.
Numbers: `app-rules.md` section 7.

## When to use it

The products this one is connected to, and the ones it can connect to.

## Anatomy

Connected first (with any that need attention), then Available, each an IntegrationRow with the product's real mark from icons.mjs. Disconnecting asks first, naming the product.

`copy` holds the words (titles, labels, questions; a question may hold gaps such as `{name}`, filled from the data);
`state` holds what loads. `areas` lists the settings menu.

## Setting it up

```bash
node <kit>/scripts/add.mjs settings-integrations --to components/screens/<screen> --project .
```

It brings the settings frame to `components/screens/settings/`. Render `<SettingsIntegrations copy={...} state={...} areas={...} />`.

## States

| State | What shows |
| ----- | ---------- |
| Filled | Everything above |
| Empty | Nothing connected: one sentence in the Connected panel; everything in Available. |
| Loading | The menu, the title and every section title at once; the panels as skeletons |
| Error | The menu and the title; an announced InlineAlert with "Try again" in place of the sections |

## Keyboard and touch

The settings menu, then the area's controls in reading order; dialogs keep the focus inside and give it back.

## Rules

*   Keep the view's one save model (the frame's rules).
*   Replace the sample words with the product's own, and the data fields with its own.
