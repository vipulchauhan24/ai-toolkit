# Workspace panes

`components/structure/Panes.tsx`. Written for React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §3.4 (a fixed 384px right column, 24px gap; a pinned left column once), A §12 (several panes show one region at a time).

## When to use it

A workspace of two or three panes: a list and its detail, with an inspector. Inbox triage, a builder, a document with a tree. For one thing at a time, use a page.

## Layouts

| `layout` | Regions | Shows |
| -------- | ------- | ----- |
| `two` | List and detail | Both from 1100px |
| `three` | List, detail and aside (an Inspector) | The aside joins from 1440px |
| `focus` | The detail alone | At every width |

## Anatomy

Each region is a labelled section that scrolls on its own, with a PaneHeader at its head. The list is 320px by default; the aside is 384px.

## States

| State | What happens |
| ----- | ------------ |
| 1100px and up | List and detail side by side; the aside from 1440px |
| Below 1100px | One region shows: the one named by `active`. The app moves between them; the detail's header carries the way back |
| 1100 to 1440px, `three` | The aside replaces the detail while it is `active` |
| Resizing | `resizable` adds a drag handle on the list's right edge: 240 to 480px |

## Keyboard and touch

The handle is a focusable separator: Arrow Left and Arrow Right move it 16px, Home and End jump to the limits. A touch screen has no handle and keeps the default width.

## Rules

*   Choose the region shown below 1100px in state, and restore the list's scroll position when it returns (a hidden pane does not promise to keep it).
*   Every region has a PaneHeader at the same height.
*   A pane never scrolls the page: each scrolls inside its own box.
*   The selected row in the list takes the sidebar's active fill.
