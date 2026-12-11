# Accordion

`components/basic/Accordion.tsx`. On Base UI `Accordion`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §7.3 (rules, not boxes).

## When to use it

A list of sections that each open and close: help, an FAQ, advanced settings. One section that opens alone is a `Collapsible`.

## Anatomy

Rows on 1px rules, not cards. Each row is a full-width trigger (14px, 500) with a chevron that turns when the section is open, and a panel of muted text that opens by height in 200ms. By default opening one closes the others; `multiple` lets several stay open.

## States

| State | What happens |
| ----- | ------------ |
| Open | The chevron points up; the panel shows |
| Focus | A 2px ring inside the row on keyboard focus |
| Disabled | Faint title |

## Keyboard and touch

Tab reaches each trigger; Enter and Space open and close; Arrow keys move between triggers. Each trigger is at least 44px high on a touch screen.

## Rules

*   Titles are the question or the topic, in the person's words.
*   Do not hide something a person must read inside a closed section.
