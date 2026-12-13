# Editor workspace

`templates/editor-workspace/`: `EditorWorkspace.tsx`, `contract.ts`, `sample.ts`. Written for React 19 and Tailwind
CSS 4.3. A client component; it fills the AppShell's canvas.
Pattern: `builder-canvas` (`kinds.json`). Numbers: `app-rules.md` sections 2, 7 and 10.

## When to use it

Making or changing one thing among many: an email template, a document, a form, a workflow. A list to pick from, the
thing open, and its settings, all in view.

## Anatomy

1.  A work header across the top: the open document's name, its status (Live, Draft, or "Unsaved changes" while
    edited) and "Save changes", which is off until something changed.
2.  Three Panes, full height: the list to pick from (a TreeView), the document (fields and "Insert field" from its
    placeholders), and an Inspector with its settings and history.
3.  An UnsavedChangesGuard: leaving with changes asks first.

On a phone one pane shows at a time (`active`).

## Setting it up

```bash
node <kit>/scripts/add.mjs editor-workspace --to components/screens/<screen> --project .
```

Then render `<EditorWorkspace copy={...} state={...} onOpen={(id) => ...} onSave={(doc) => ...} onCreate={...} />`
in the AppShell's canvas. Replace the document's fields and settings in `contract.ts` with the product's own.

## States

| State | What shows |
| ----- | ---------- |
| Filled | Everything above |
| Editing | The status reads "Unsaved changes"; Save turns on; the guard is armed |
| First run | Nothing made yet: the title and an illustrated EmptyState with "New template" |
| Loading | Pane titles at once; the list, fields and settings as skeletons |
| Error | The title and an announced InlineAlert with "Try again" |

## Keyboard and touch

The tree (arrow keys), the fields, "Insert field", the settings, then Save in the header. A phone shows one pane.

## Rules

*   The panes run edge to edge while the header keeps the page gutter: the screen check warns about two left edges
    here, and that is the workspace's look.
*   One save model: Save in the header for the whole document. Do not also save each field as it changes.
*   Keep the list pane to what a person picks from; settings belong in the Inspector.
