# Settings frame

`templates/settings/SettingsLayout.tsx`: `SettingsLayout`, `SettingsSection`, `SaveState`. Written for React 19 and
Tailwind CSS 4.3. A client component. The frame of every settings template; it comes with any of them from `add.mjs`.
Pattern: `settings-two-column` (`kinds.json`). Numbers: `app-rules.md` section 7.

## When to use it

Every settings view: one area per view (general, members, billing, API keys, integrations, notifications, danger
zone), with the area's name as the h1. Build a new settings area on it rather than on a plain page.

## Anatomy

*   `SettingsLayout`: the settings menu at the left (a row that scrolls sideways on a phone; the current area marked),
    and the area: its title, one grey line, its one primary action, then its sections.
*   `SettingsSection`: a label column (a 16px title, a grey description) beside a panel on the surface fill, split from
    the next by a 1px rule with 32px above and below. `wide` gives the panel the whole width (a list, plans, a usage
    grid). `danger` puts the title in the error colour; it goes last.
*   `SaveState`: a panel's Save button, off until something changed, then a quiet "Saved" stamp.

## States

The frame shows at once; each section's panel shows its own loading, empty and error.

## Keyboard and touch

The menu's links, then the area's controls in reading order. The area is a region named after its title.

## Rules

*   One save model per view: every panel with its own Save (general, profile), or every control saving itself with a
    "Saved" stamp (notifications). Never both in one view.
*   When a panel runs much taller than its label, put help or a summary of the current values in the description.
*   Destructive actions go last, in their own section, as outlined buttons in the negative colour, and ask first.
