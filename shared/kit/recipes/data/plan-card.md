# Plan card

`components/data/PlanCard.tsx`. Written for React 19 and Tailwind CSS 4.3. No client code: it works in a server
component.
Numbers: `app-rules.md` section 7.

## When to use it

The plans on a billing screen: the current one and the ones a workspace can move to, two to four in a row. Usage
against the current plan's limits is UsageMeter; past invoices are a DataTable.

## Anatomy

*   The name (16px, 600) with "Current plan" or "Recommended" beside it; who it is for, in one grey line.
*   The price in 24px semibold and its period in grey: "€49 per seat a month".
*   Three to six features with a grey tick.
*   The one action at the foot, full width; a grey footnote under it ("Renews on 1 January", "Billed yearly").
*   The current plan's border is one step darker.

## States

| State | What happens |
| ----- | ------------ |
| Current | "Current plan"; no change action, or "Manage billing" |
| Recommended | An accent badge; its action is the screen's one primary button |
| Other | A secondary action: "Switch to Starter", "Contact sales" |

## Keyboard and touch

The action is the only tab stop. Each card is a region named after its plan.

## Rules

*   One recommended plan at most, and never the current one.
*   List what differs from the plan below first; "Everything in Team" saves repeating it.
*   Prices with their period and tax treatment as the product bills them; never "from" without saying from what.
