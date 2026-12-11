# Integration row

`components/data/IntegrationRow.tsx`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3. A client
component. Real marks come from `scripts/icons.mjs`.

## When to use it

One product this one works with, on the integrations settings screen: its mark, what connecting it does, its state,
and the one action that state needs.

## Anatomy

*   A 40px tile with the product's real mark at 24px (`mark`, an SVG fetched by `icons.mjs`), or an IdentityTile with
    its initials when there is none.
*   The name in ink; a "Connected" or "Needs attention" pill beside it.
*   What connecting it does, in grey, one line; `detail` under it: who it is connected as, or what went wrong.
*   The action at the right: Connect (available), a spinner on Connect (connecting), Reconnect (error), Configure
    (connected), and "Disconnect" in a "More actions" menu.

## Setting it up

```bash
node <kit>/scripts/icons.mjs find slack
node <kit>/scripts/icons.mjs fetch slack quickbooks google-drive --out public/icons
```

Then `mark="/icons/slack.svg"`. The fetch writes `public/icons/credits.json` with each mark's licence.

## States

| State | What happens |
| ----- | ------------ |
| Available | Connect |
| Connecting | Connect shows a spinner and ignores clicks |
| Connected | A success pill; Configure; Disconnect in the menu |
| Error | An error pill; `detail` in the error colour says what happened; Reconnect |

## Keyboard and touch

The action and the menu are the tab stops; the menu is named "More actions for Slack". 44px targets on a touch
screen.

## Rules

*   Show a brand's mark only for a product the app really connects to.
*   Say what connecting does in this product's words, not the other product's tagline.
*   Confirm Disconnect with ConfirmDialog, naming what stops working.
