# Top bar

`components/structure/TopBar.tsx`. Written for React 19 and Tailwind CSS 4.3. No client code of its own: it works in a server component.
Numbers: T2.1 A §3.1 (14 of 23 screens have one; 44 to 51px, median 48, or 64px with a 1px rule).

## When to use it

A bar across the top of the canvas that holds something real: where the person is, one search, and who they are. The default is no top bar; add one when it carries one of those. It folds away below 1100px (AppShell).

## Parts

| Part | What it is |
| ---- | ---------- |
| `TopBar` | The bar: `start`, `search` and `end` slots. 48px, or 64px with `tall` |
| `TopBarSearch` | A search field that is a button: it opens the command palette. A shortcut hint shows on a keyboard device and is hidden on a touch screen |
| `NotificationsButton` | The bell. The unread count is in its accessible name and drawn as a small mark; zero shows no mark |

## Anatomy

The start slot takes the page or object name, or Breadcrumbs. The search is centred, up to 544px wide. The end slot takes notifications, one action and the AccountMenu.

## States

| State | What happens |
| ----- | ------------ |
| Search hover | The border strengthens |
| Unread | A count mark on the bell, up to 99+ |
| Narrow | The search is the first thing to shrink; the ends never wrap |

## Rules

*   A mostly blank bar reads as unfinished: if it has nothing real, leave it out.
*   One search per product, and it opens the command palette.
*   On the chrome ground the bar has no rule; the ruled shell gives it 64px and a 1px rule.
*   Put one action at most in the end slot, and it is the screen's primary.
