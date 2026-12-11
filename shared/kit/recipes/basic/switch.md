# Switch

`components/basic/Switch.tsx`. On Base UI `Switch`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §8.1 (toggles 28x16 to 33x20; the on colour is a semantic green or near-black, not the brand accent), §8.2 (a switch row).

## When to use it

A setting that turns on or off and takes effect the moment it is flipped. A choice that is saved with a Save button is a `Checkbox`.

## Anatomy

A settings row: the label (14px, 500) and an optional grey 14px description on the left, the switch on the right. The switch is a 36x20 track with a 16px thumb. On is the `success` colour, off is the faint text colour.

## States

| State | What happens |
| ----- | ------------ |
| On, off | The thumb slides 200ms; reduced motion keeps the change, not the slide |
| Focus | A 2px ring on keyboard focus |
| Disabled | A grey track; the label stays legible. Say why in the description |

## Keyboard and touch

Tab reaches it; Space toggles. On a touch screen the row is at least 44px high.

## Rules

*   The label says what is turned on: "Email me about overdue invoices", not "Notifications".
*   No status word beside it ("On"); the position and colour say it, and the description can say what each state does.
*   `className` adds layout only.
