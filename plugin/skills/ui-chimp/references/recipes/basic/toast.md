# Toast

`components/basic/Toast.tsx`. On Base UI `Toast`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §11 (errors inside the block that failed; a retry).

## Setting it up

Put `ToastProvider` once near the root, around the app. Anywhere under it, `const toast = useToast()` gives `toast.success`, `toast.error`, `toast.info`, `toast.update` and `toast.close`. The first three return the toast's id:

```tsx
toast.error({ title: "Could not save the draft", description: "Check your connection and try again.", action: { label: "Retry", onClick: save } });
```

A task that takes time (a zip, a download of everything, a bulk delete) is one toast that changes, not two. Start it with `timeout: 0`, keep the id, and update it when the task ends:

```tsx
const id = toast.info({ title: "Preparing your download", description: "You can keep working.", timeout: 0 });
// done
toast.update(id, { kind: "success", title: "Download ready", action: { label: "Download", onClick: save }, timeout: 0 });
// failed
toast.update(id, { kind: "error", title: "The download could not be prepared", action: { label: "Retry", onClick: start }, timeout: 0 });
```

`update` changes only what you pass, in place: the toast keeps its place and its element. `kind` changes its look and what it announces; `action: null` takes the button away. A new `kind` starts its own clock (5 seconds, 10 for an error) unless you pass `timeout`, so pass `timeout: 0` when the toast now holds a button. Keep the dismiss button.

## When to use it

A short report of something that just happened and needs no decision: saved, copied, deleted (with Undo). An error that belongs to one block of the screen goes in that block, next to what it is about, not in a toast.

## Anatomy

A panel in the lower right corner, 384px wide (the full width on a phone), on the toast layer: a status icon, a title (14px, 500), an optional line, an optional action button and a dismiss button. Three show at once.

## States

| State | What happens |
| ----- | ------------ |
| Success, info | Goes after 5 seconds |
| Error | Stays 10 seconds and offers Retry |
| Hover, focus | The timer pauses |
| Announced | Screen readers hear a new toast without the focus moving |
| More than three | Only the newest three show; older ones are hidden at once, not stacked up. A toast that does not time out (`timeout: 0`: a task still running, a result that waits for a click) stays in view, so it is never hidden behind newer ones |

## Rules

*   The title says what happened in a few words: "Draft saved".
*   A delete offers Undo instead of asking first.
*   Never put the only copy of something a person needs in a toast that goes away. A toast that holds the only way to a result (a prepared download) has `timeout: 0` and stays until it is closed, and the screen says that the result is waiting.
