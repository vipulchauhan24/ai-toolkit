# Usage meter

`components/data/UsageMeter.tsx`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3. A client component.
Numbers: `app-rules.md` sections 5 (progress bars) and 7 (settings with usage).

## When to use it

How much of a plan's limit is used: seats, storage, API calls. On a billing page, in a figures grid, or beside the
action that uses it up. For progress towards a goal, use Progress; for a share of a whole, a DonutChart.

## Anatomy

*   The label at the left in grey; the reading at the right: the amount used in ink and "of" the limit in grey.
*   An 8px bar, fully rounded, filled at the true ratio, never past its end.
*   `frame`: `card` (a tile), `none` (a FiguresGrid cell), `plain` (inside a settings panel, which has its own padding).
*   A line under it: when it resets (`resets`), or what happens near and at the limit, and an `action`.

## States

| State | What happens |
| ----- | ------------ |
| Under | The accent fill; the reset date under the bar if given |
| Near (`warnAt`, 80% by default) | The warning fill and "Near your limit" with an icon |
| At or over | The error fill and "Limit reached" with an icon; the bar stops at its end |
| Unlimited (`limit={null}`) | No bar: the figure and "used, no limit on this plan" |

## Keyboard and touch

Not a tab stop; the action is. A screen reader hears the label and "17.4 GB of 20 GB".

## Rules

*   The state is said in words and an icon, never by colour alone.
*   Near and at the limit, offer the way out (`action`): "Upgrade plan", "Add seats".
*   Pass `format` with the unit: (n) => `${n} GB`.
