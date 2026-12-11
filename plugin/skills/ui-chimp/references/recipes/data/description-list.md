# Description list

`components/data/DescriptionList.tsx`. Written for React 19 and Tailwind CSS 4.3. The copy buttons are client
components; the list itself is not.
Numbers: `app-rules.md` section 6 (key-value rows).

## When to use it

The facts of one object: a customer's IDs and terms in an inspector, the header of a record detail. Not for a list
of objects (ListRows) or figures that matter on their own (StatCard).

## Anatomy

*   `layout="rows"`: the label at the left in grey, the value at the right in ink, a 1px rule between rows, each row
    at least the control height. For panels and inspectors.
*   `layout="grid"`: the label above the value, in two to four columns (`columns`), one column on a phone. For the
    header of a record.
*   `copy`: a copy button after the value, named "Copy customer id".
*   `mono`: monospace for IDs and keys.

## States

| State | What happens |
| ----- | ------------ |
| Missing value | A grey dash, read as "None"; no copy button |
| Copied | The copy button says so for two seconds and announces it |
| Long value | Cut to one line |

## Keyboard and touch

Only the copy buttons are tab stops; each has a 44px target on a touch screen.

## Rules

*   Labels in sentence case, nouns: "Billing email", not "Email address of billing contact".
*   Offer `copy` on what a person pastes elsewhere: IDs, keys, emails, addresses.
*   Six to ten rows in a panel; group longer sets under SectionHeaders.
