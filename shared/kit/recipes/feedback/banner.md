# Blocking banner

`components/feedback/Banner.tsx`. Written for React 19 and Tailwind CSS 4.3. No client code: it works in a server
component.

## When to use it

The whole product is limited right now: offline, a read-only workspace, a trial that ended, maintenance. It sits
above the app shell, full width. For one page's news, NoticeStrip; for one block's failure, InlineAlert.

## Anatomy

A strip at least 40px tall, centred: an icon, the message, and the way out. Each `kind` has a default message;
`children` replaces it. Tints: offline grey, read only info, trial ended and maintenance warning.

## States

| Kind | Default message | Way out |
| ---- | --------------- | ------- |
| `offline` | Changes are saved on this device and sent when you reconnect | None: it goes when the connection returns |
| `read-only` | You can view everything but not change it | Ask an admin, if the product allows |
| `trial-ended` | Your data is kept for 30 days; choose a plan to keep working | "Choose a plan" |
| `maintenance` | Saving is paused until it ends | None |

## Keyboard and touch

The action is the only tab stop. Offline is announced as an alert; the rest as a status.

## Rules

*   Not dismissible: it goes when its cause goes.
*   One banner at a time; the most limiting wins.
*   Replace the default words with the product's own facts (how long data is kept, when maintenance ends).
