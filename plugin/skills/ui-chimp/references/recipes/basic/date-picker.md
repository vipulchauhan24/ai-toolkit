# Date field, date picker and range

`components/basic/DatePicker.tsx`. On react-day-picker 9, date-fns 4 and Base UI `Popover` and `Field`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §7.4 (dates in ISO form where rows are compared), §8.1 (fields). The calendar is drawn by react-day-picker with none of its own styles; every part is styled with the kit's roles.

## When to use it

`DatePicker` for one date, `DateRangePicker` for a start and an end. `typedOnly` makes `DatePicker` a plain date field with no calendar, for a date people know by heart.

## Anatomy

A label above. A field with a typed input (`YYYY-MM-DD`) and a calendar button. The calendar opens in a popover under the field: a month, a previous and a next button, a weekday row, and days. A range has two typed inputs, with a dash between, and one calendar for both.

## States

| State | What happens |
| ----- | ------------ |
| Typed | The date is checked when the input loses focus or Enter is pressed. A bad date says "Enter a date as YYYY-MM-DD, such as 2026-12-28." |
| Chosen | The day is filled with `primary`; in a range the days between take the accent tint |
| Today | Semibold and underlined |
| Outside the range | Faint and not choosable (`min` and `max`) |
| Error (`error`) | The border takes the error colour; the message replaces the help |

## Keyboard

Type a date, or press the calendar button. In the calendar the arrow keys move by day and week, Page Up and Page Down by month, Enter chooses, Escape closes and returns to the field.

## Rules

*   The end of a range cannot come before its start; the field says so.
*   `description` says what the date means ("Invoices are due on this date.").
*   Dates are ISO in the field and in words for recency elsewhere ("Today", "6 days").
*   On a touch screen the days are 44px, and the calendar fits a 320px screen.
*   `className` adds layout only.
