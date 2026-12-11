# Workspace switcher

`components/structure/WorkspaceSwitcher.tsx`. On `Menu`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §3.1 (the workspace or account switcher at the top of the sidebar, 7 of 23 screens).

## When to use it

The head of the sidebar when a person belongs to more than one workspace, team or account. With one workspace, put the product's mark and name there instead.

## Anatomy

An IdentityTile (initials on a dealt tone), the name cut to one line, and a chevron pair. It opens a menu with one choice per workspace and, if people can create one, "Create workspace" under a separator. The rail form shows the tile alone.

## States

| State | What happens |
| ----- | ------------ |
| Closed | Hover raises a tint behind it; the focus ring is 2px outside |
| Open | A menu of radio items; the current workspace is checked |
| Long name | Cut with an ellipsis, never wrapped |

## Keyboard and touch

Enter or Arrow Down opens the menu; the arrow keys move; a letter jumps; Escape closes and returns the focus. The trigger is at least 44px high on a touch screen.

## Rules

*   The accessible name says which workspace is current: "Workspace: Acme. Switch workspace".
*   Switching changes the whole screen; do not use it for filtering.
*   Do not show it when there is nothing to switch to.
