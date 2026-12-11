# Toast

`components/basic/Toast.tsx`. On Base UI `Toast`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §11 (errors inside the block that failed; a retry).

## Setting it up

Put `ToastProvider` once near the root, around the app. Anywhere under it, `const toast = useToast()` gives `toast.success`, `toast.error`, `toast.info` and `toast.close`:

```tsx
toast.error({ title: "Could not save the draft", description: "Check your connection and try again.", action: { label: "Retry", onClick: save } });
```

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
| More than three | Only the newest three show; older ones are hidden at once, not stacked up |

## Rules

*   The title says what happened in a few words: "Draft saved".
*   A delete offers Undo instead of asking first.
*   Never put the only copy of something a person needs in a toast; it goes away.
