# Bulk action bar

`components/structure/BulkActionBar.tsx`. Written for React 19 and Tailwind CSS 4.3. No client code of its own: it works in a server component.
Numbers: T2.1 A §7.8 (checkboxes only where bulk actions exist).

## When to use it

Under a list or table while rows are selected: how many, what can be done to all of them, and a way to let go. A list with no bulk actions has no checkboxes and no bar.

## Anatomy

A bar that sticks 16px above the bottom of the list's scroll area: "3 invoices selected", the actions as Buttons (the destructive one last), and "Clear selection". It is not fixed to the window, so it never covers the page.

## States

| State | What happens |
| ----- | ------------ |
| Nothing selected | The bar is gone |
| Selected | It rises into place in 200ms; the count is announced politely to screen readers |
| Narrow | The actions wrap under the count; the bar never exceeds the width |

## Keyboard and touch

The actions and "Clear selection" are in tab order after the list. Buttons are 44px on a touch screen.

## Rules

*   Name the noun in the singular: `noun="invoice"` gives "1 invoice" and "3 invoices".
*   Give the list room at its foot (padding) so the last row can scroll clear of the bar.
*   A destructive action asks for confirmation (ConfirmDialog) before it runs.
*   At most three actions; the rest go in a menu.
