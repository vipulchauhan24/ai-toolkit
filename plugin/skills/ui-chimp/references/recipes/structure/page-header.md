# Page header

`components/structure/PageHeader.tsx`. Written for React 19 and Tailwind CSS 4.3. No client code of its own: it works in a server component.
Numbers: T2.1 A §4.3 (title 18 to 48px, mode 24, at 600 to 700; a noun; one primary action).

## When to use it

The title of a screen and what can be done to it. One per screen. Use `plain` for an overview or a list, `identity` for a thing with a name and an ID, `work` for something that moves through states.

## Variants

| `variant` | Adds | Use |
| --------- | ---- | --- |
| `plain` | Title, one grey line, actions | Overview, a list, settings |
| `identity` | The mark before the title, key facts, an ID in monospace cut to eight characters with a copy button | A customer, a project, a person |
| `work` | A status beside the title, key facts, a freshness stamp | An invoice, a ticket, a deploy |

## Anatomy

An optional eyebrow (Breadcrumbs), the title (24px, 600), a description (14px grey, about the data), details as label and value pairs, and the actions at the right. `freshness` says when the data is from: "Updated 4:09 PM".

## Actions

`primary` is the screen's one primary action and is always visible. `secondary` buttons show from tablet width up. `more` is the same actions as menu entries, shown in a kebab on a phone, where `secondary` is hidden.

## States

| State | What happens |
| ----- | ------------ |
| Wide | The title block at the left, the actions at the right |
| Narrow | The actions wrap under the title block; a long title is cut, never wrapped |
| Phone | Only the primary and the kebab show |

## Rules

*   The title is a noun: "Overview", the object's name. It never greets, and it has no emoji.
*   A screen has one h1. Pass `level={2}` when the page already has one, as in a preview.
*   One primary action per screen. Twelve of 23 real screens have no filled primary: do not invent one.
*   The description is about the data, never about the interface.
*   Put the date range on the page or on each card, never both.
