# Timeline and steps

`components/data/Steps.tsx`. Written for React 19 and Tailwind CSS 4.3. No client code: it works in a server
component.

## When to use it

*   `orientation="vertical"`: progress through a flow with something to read or do at each step: an onboarding
    checklist, a pipeline run, the history of an approval.
*   `orientation="horizontal"`: where a person is in a create flow, across its top.

## Anatomy

*   A 24px mark per step: a tick on the primary fill (done), the number with a soft ring (current), the number in grey
    (upcoming), a cross on the error fill (failed).
*   Vertical: a 1px line joins the marks, filled up to the last done step; the title in ink (grey when upcoming), a
    line of description, `meta` at the right (a time or a duration), and the step's one `action`.
*   Horizontal: the marks and titles in a row, joined by short lines; it wraps on a phone.

## States

| State | What happens |
| ----- | ------------ |
| Done | A tick; read as "Done" |
| Current | The ring; `aria-current="step"`; its action shows |
| Upcoming | Grey; read as "Not started" |
| Failed | A cross on the error fill, the title in the error colour, what happened in the description, a retry action |

## Keyboard and touch

Only the actions are tab stops. Each step's state is spoken after its title.

## Rules

*   Three to seven steps; more means the flow should be split.
*   Titles as short verbs or nouns: "Connect a bank account", "Review and send".
*   A failed step says what happened and offers the way out on the step itself.
