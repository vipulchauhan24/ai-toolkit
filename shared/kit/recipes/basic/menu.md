# Menu

`components/basic/Menu.tsx`. On Base UI `Menu`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §7.8 (row actions: one kebab at the far right).

## When to use it

A list of actions on a control: "Actions", or an icon button named "More actions". The actions of a row that has one are a kebab menu at its far right.

## Entries

| `type` | What it is |
| ------ | ------------ |
| `item` (default) | A label, an optional shortcut, an optional icon; `tone: "danger"` makes it red; `href` makes it a link |
| `checkbox` | A row you can tick |
| `radio-group` | One of several, with an optional group label |
| `group` | Entries under a 12px muted label |
| `submenu` | A row that opens another menu |
| `separator` | A 1px rule |

## Anatomy

A floating panel at least 192px wide with 4px padding, rows 34px high (44px on a touch screen). The danger item goes last, after a separator.

## Keyboard

Enter, Space or Arrow Down opens it. Arrow keys move, a letter jumps to a matching row, Enter chooses, Arrow Right opens a submenu and Arrow Left closes it, Escape closes and returns to the trigger.

## Rules

*   Labels are a verb and an object where they need one: "Download zip".
*   A destructive item asks first (`ConfirmDialog`) when it cannot be undone.
*   Disabled items stay legible; say why elsewhere.
