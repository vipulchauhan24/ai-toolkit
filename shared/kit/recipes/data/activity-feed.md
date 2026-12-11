# Activity feed

`components/data/ActivityFeed.tsx`. Written for React 19 and Tailwind CSS 4.3. No client code: it works in a server
component.
Numbers: `app-rules.md` section 6.

## When to use it

Who did what to which object, over time: the history of a record, the recent activity of a workspace. A list of
notifications that a person must triage is the notifications template, not this.

## Anatomy

*   Groups by `day` ("Today", "Yesterday", "Mon 8 Dec"), in the order given: pass the items newest first.
*   One line per event: a 24px avatar (or a 16px icon for what the product did), the person's name in ink, the
    action in grey, the object in ink (a link when it has a page), and the time at the right in a `<time>` element.
*   `detail`: a comment, or the before and after of a change, in a quiet box under the line.
*   With `max` and `viewAll`: "View all activity" under the list.

## States

| State | What happens |
| ----- | ------------ |
| Loading | Skeleton lines with a circle each |
| Empty | `empty`: one sentence ("No activity on this invoice yet.") |
| Narrow | The sentence wraps; the time moves under it |

## Keyboard and touch

Object links are the only tab stops.

## Rules

*   Write the action as a verb in the past tense, lower case: "paid", "commented on", "changed the due date of".
*   Name the object as people know it: the invoice number, the customer's name.
*   Times in words for recency ("2 h ago") or a clock time under a day heading; never both.
*   System events say what happened in the action ("Reminder sent for") and carry no avatar.
