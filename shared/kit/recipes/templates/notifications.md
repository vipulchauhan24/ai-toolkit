# Notifications

`templates/notifications/`: `Notifications.tsx`, `contract.ts`, `sample.ts`. Written for React 19 and Tailwind CSS 4.3. A client component in the AppShell's canvas.
Numbers: `app-rules.md` sections 1, 7 and 10.

## When to use it

The inbox of what happened that a person should know or act on: mentions, payments, late invoices. The bell in the top bar links here. A history of one record is its ActivityFeed.

## Anatomy

The title with "Mark all as read" while anything is unread; filters (All, Unread with its count, Mentions); a card per day, each item with its avatar or icon, the sentence, the detail under it, the time at the right, a "New" mark and "Mark as read" while unread.

`copy` holds the words, shown at once; `state` holds what loads.

## Setting it up

```bash
node <kit>/scripts/add.mjs notifications --to components/screens/<screen> --project .
```

## States

| State | What shows |
| ----- | ---------- |
| Filled | Two unread among five |
| Empty | Nothing yet: one inline line on what will show here |
| Loading | Skeleton rows |
| Error | An announced InlineAlert with "Try again" |

## Keyboard and touch

"Mark all as read", the filters, then each item's link and its "Mark as read".

## Rules

*   Unread is a word and a weight, never colour alone.
*   Group by day, newest first.
*   Opening an item marks it read; say so in the product's own logic.
