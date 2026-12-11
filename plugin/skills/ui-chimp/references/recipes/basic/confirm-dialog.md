# Confirm dialog

`components/basic/ConfirmDialog.tsx`. On Base UI `AlertDialog`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §8.2 (destructive actions go last, with the consequence in words and a confirmation that names the object).

## When to use it

A question that must be answered before something that cannot be taken back: delete a draft, remove a member, leave with unsaved work.

## Anatomy

A 384px dialog: a title that asks the question with its object ("Delete the draft new-skill?"), a description that **names what will be lost**, and two buttons: Cancel and the confirm button. The confirm button is `destructive` (filled in the error colour) for something that cannot be undone, or `primary` for a choice that can.

## States

| State | What happens |
| ----- | ------------ |
| Open | Cancel has the focus, so Enter never destroys anything |
| Closing | Cancel, Escape, or the confirm button. A click on the scrim does not close it by accident |
| Working | `loading` shows a spinner on the confirm button |

## Opening it from state

Leave out `trigger` and pass `open` and `onOpenChange` when the question follows something else: a menu item ("Revoke
key"), a row action in a table. Keep the object it names in state beside `open`, so the title can say which one.

## Rules

*   The confirm label is a verb and an object: "Delete draft". Never "OK" or "Yes".
*   The description says what is lost: "Its 3 files and 12 saved revisions are removed from this browser. This cannot be undone."
*   If it can be undone, do not ask: act, and offer Undo in a toast.
