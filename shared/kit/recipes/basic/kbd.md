# Keyboard key

`components/basic/Kbd.tsx`. Written for React 19 and Tailwind CSS 4.3. No client code: it works in a server component.
Numbers: T2.1 A §13 (monospace for IDs, keys and code).

## When to use it

A keyboard shortcut, beside the action it triggers: in a tooltip, a menu item, a command palette row, a sentence ("Press Ctrl S to save").

## Anatomy

Each key is a 20px raised box with a hairline border and 12px mono text; the keys are 4px apart. Pass them in order: `["Ctrl", "K"]`. When a symbol reads badly aloud, pass `label` ("Command K") and it is spoken instead.

## Rules

*   Show the shortcut for the platform the person is on where you know it.
*   Never rely on a shortcut as the only way to do something.
*   `className` adds layout only.
