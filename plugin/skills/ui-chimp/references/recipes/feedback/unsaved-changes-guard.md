# Unsaved changes guard

`components/feedback/UnsavedChangesGuard.tsx`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3. A client
component.

## When to use it

A form or an editor whose changes are lost if a person leaves before saving. Render it once in that screen with
`dirty`. A form that saves each change as it is made needs no guard.

## Anatomy

*   A link inside the app, followed while `dirty`: a dialog, "Leave without saving?", what would be lost
    (`description`), "Keep editing" (focused first) and "Discard changes".
*   Closing or reloading the tab while `dirty`: the browser's own prompt.
*   "Discard changes" leaves by `onLeave(href)` (pass your router's push) or a full page load.

## States

| State | What happens |
| ----- | ------------ |
| Clean | Nothing: links and the tab behave as usual |
| Dirty, a link followed | The dialog; the link waits |
| Dirty, the tab closed | The browser's prompt |
| Kept editing | The dialog closes; nothing else changes |

## Keyboard and touch

The dialog takes the focus on "Keep editing", so Enter never discards. Escape keeps editing.

## Rules

*   Name what would be lost: "Your memo on INV-4821 will be lost."
*   The back button of a single-page app is not covered: save drafts as people type where losing them would hurt.
*   Links that open a new tab, download a file or stay on the page are let through.
