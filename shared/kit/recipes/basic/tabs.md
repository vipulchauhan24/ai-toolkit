# Tabs

`components/basic/Tabs.tsx`. On Base UI `Tabs`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §4.4 (underline tabs sit on a full-width 1px rule; the indicator is 1 to 4px, median 2).

## When to use it

Several views of one thing, one shown at a time: an invoice's status lists, an object's Overview and Activity. A change of mode in the same content is a `Segmented`.

## Variants

| Variant | Look | Use |
| ------- | ---- | --- |
| `underline` | Tabs 40px high on a full-width 1px rule, with a 2px indicator that slides | Page level |
| `pill` | Tabs 28px high on a raised pill track, the chosen one on the surface | Inside a panel or a toolbar |

## Anatomy

A set of tabs named by `label`, then the chosen tab's panel. `count` puts a number beside the label: compute it from the rows in the current view and recompute it on every switch. A disabled tab stays legible.

## States

| State | What happens |
| ----- | ------------ |
| Chosen | Full-strength text and the indicator; the indicator slides in 250ms |
| Hover | The text strengthens |
| Focus | A 2px ring inside the tab on keyboard focus |
| Overflow | Tabs scroll sideways inside their own row; the page never does |

## Keyboard and touch

Tab enters the tab list once. Arrow Left and Arrow Right move between tabs; Home and End jump to the ends; Tab then goes to the panel. Each tab is at least 44px high on a touch screen.

## Rules

*   Tab labels are nouns: "Overview", "Activity".
*   Do not nest tabs.
*   The first tab is the default unless `defaultValue` says otherwise.
