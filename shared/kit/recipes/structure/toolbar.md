# Toolbar

`components/structure/Toolbar.tsx`. On Base UI `Toolbar`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: ours. Buttons are 34px, 44px on a touch screen.

## When to use it

A row of icon actions for the thing being edited: formatting, view controls, canvas tools. Not for a page's actions (those are buttons in the page header).

## Anatomy

A bordered strip of groups. Each group has a name for screen readers ("Text style"); groups are divided by a short vertical rule. Each button is an icon with an accessible name and a tooltip that can show the shortcut. `pressed` makes a button a toggle.

## States

| State | What happens |
| ----- | ------------ |
| Hover | A tint behind the icon |
| Pressed | A stronger tint and full-strength icon; `aria-pressed` is true |
| Disabled | Faint icon, no pointer; the arrow keys still stop on it |
| Focus | A 2px ring inside the button |
| Overflow | The strip scrolls sideways inside its own box |

## Keyboard and touch

One tab stop: Tab enters the toolbar once and Arrow Left and Arrow Right move along it; Home and End jump to the ends. Buttons are 44px on a touch screen.

## Rules

*   Every icon has a name. The tooltip repeats it and adds the shortcut.
*   Group by purpose and keep a group to five buttons.
*   A toggle shows its state with `pressed`, not with a changed icon.
