# Account menu

`components/structure/AccountMenu.tsx`. On `Menu`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §3.1 (a user row at the bottom of the sidebar, 8 of 23).

## When to use it

The signed-in person: who they are, their own pages, the theme and sign out. The avatar alone goes at the right of the top bar; the row form, with the name and email, goes at the foot of the sidebar.

## Anatomy

| Part | What it is |
| ---- | ---------- |
| Heading | The name and the email, not a link |
| `items` | Profile, account settings, help: the person's own pages |
| Theme | System, Light and Dark as a radio group, remembered in this browser (`useTheme`). Turn it off with `theme={false}` |
| Sign out | Last, after a separator |

## Forms

`avatar` is a 32px round button. `row` adds the name and email in a full-width row and opens upward. `rail` is the avatar alone for an icon rail.

## States

| State | What happens |
| ----- | ------------ |
| Closed | Hover raises a tint; the focus ring is 2px outside |
| Open | A menu: the theme choice shows the current one checked |
| Long name | Cut with an ellipsis, never wrapped |

## Keyboard and touch

Enter or Arrow Down opens it; the arrow keys move; Escape closes. The trigger is at least 44px on a touch screen.

## Rules

*   The accessible name is "Account: <name>".
*   Sign out is always the last item and is not red.
*   Do not put workspace switching here: that is the WorkspaceSwitcher.
