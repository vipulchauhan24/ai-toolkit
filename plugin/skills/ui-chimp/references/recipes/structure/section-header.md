# Section header

`components/structure/SectionHeader.tsx`. Written for React 19 and Tailwind CSS 4.3. No client code of its own: it works in a server component.
Numbers: ours. A 16px heading, the count in grey, one action.

## When to use it

The title of one block of a screen: Recent payments, Members, Invoices. It sits above a list, a table or a card group.

## Anatomy

A heading (16px, 600), an optional count beside it in 14px grey with tabular figures, and one action at the right: a ghost Button or a standalone Link such as "View all". The row is at least 34px high.

## States

| State | What happens |
| ----- | ------------ |
| Narrow | The title is cut with an ellipsis; the action never wraps |
| Level 3 | Use `level={3}` for a section inside another section |

## Rules

*   One action at most. Two actions belong in a menu.
*   The count is a real number from the rows in view, not a label.
*   An overview list shows two to five rows and a "View all" link with the total.
