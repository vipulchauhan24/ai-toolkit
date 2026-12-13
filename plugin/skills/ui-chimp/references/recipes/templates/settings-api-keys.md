# Settings: API keys

`templates/settings-api-keys/`: `SettingsApiKeys.tsx`, `contract.ts`, `sample.ts`. Written for React 19 and Tailwind CSS 4.3. A client
component in the settings frame (`settings.md`), placed inside the AppShell's canvas.
Numbers: `app-rules.md` section 7.

## When to use it

The keys that exist (never their secrets), creating one (its secret shown once), revoking one.

## Anatomy

The title row with "Create key": a dialog asks for a name, then shows the secret in a code block with a warning that it shows once. The keys as a table: name, the key's start and end in monospace, created, last used, Revoke. The base URL to copy and a link to the API reference.

`copy` holds the words (titles, labels, questions; a question may hold gaps such as `{name}`, filled from the data);
`state` holds what loads. `areas` lists the settings menu.

## Setting it up

```bash
node <kit>/scripts/add.mjs settings-api-keys --to components/screens/<screen> --project .
```

It brings the settings frame to `components/screens/settings/`. Render `<SettingsApiKeys copy={...} state={...} areas={...} />`.

## States

| State | What shows |
| ----- | ---------- |
| Filled | Everything above |
| Empty | No keys: an inline line in the table's place. |
| Loading | The menu, the title and every section title at once; the panels as skeletons |
| Error | The menu and the title; an announced InlineAlert with "Try again" in place of the sections |

## Keyboard and touch

The settings menu, then the area's controls in reading order; dialogs keep the focus inside and give it back.

## Rules

*   Keep the view's one save model (the frame's rules).
*   Replace the sample words with the product's own, and the data fields with its own.
