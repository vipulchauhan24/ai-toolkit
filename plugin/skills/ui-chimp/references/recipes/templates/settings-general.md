# Settings: General

`templates/settings-general/`: `SettingsGeneral.tsx`, `contract.ts`, `sample.ts`. Written for React 19 and Tailwind CSS 4.3. A client
component in the settings frame (`settings.md`), placed inside the AppShell's canvas.
Numbers: `app-rules.md` section 7.

## When to use it

The workspace's name and address, the person's profile and preferences: three panels, each with its own save.

## Anatomy

Three sections (Workspace, Profile, Preferences), each a panel of fields with a Save button that turns into a "Saved" stamp. The address field has its prefix; the date format is a segmented control.

`copy` holds the words (titles, labels, questions; a question may hold gaps such as `{name}`, filled from the data);
`state` holds what loads. `areas` lists the settings menu.

## Setting it up

```bash
node <kit>/scripts/add.mjs settings-general --to components/screens/<screen> --project .
```

It brings the settings frame to `components/screens/settings/`. Render `<SettingsGeneral copy={...} state={...} areas={...} />`.

## States

| State | What shows |
| ----- | ---------- |
| Filled | Everything above |
| Empty | A new workspace: empty name and address fields and no time zone chosen. |
| Loading | The menu, the title and every section title at once; the panels as skeletons |
| Error | The menu and the title; an announced InlineAlert with "Try again" in place of the sections |

## Keyboard and touch

The settings menu, then the area's controls in reading order; dialogs keep the focus inside and give it back.

## Rules

*   Keep the view's one save model (the frame's rules).
*   Replace the sample words with the product's own, and the data fields with its own.
