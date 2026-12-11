# Stat card

`components/data/StatCard.tsx`. Written for React 19 and Tailwind CSS 4.3. No client code of its own.
Numbers: `app-rules.md` section 4.

## When to use it

One figure that answers part of the screen's question: revenue this month, invoices overdue. Several figures in a
row go in a FiguresGrid (`frame="none"`) rather than a row of separate tiles. When only a few numbers matter, a stat
card can stand alone (`frame="card"`).

## Anatomy

*   The label above the figure: 14px grey sentence case.
*   The figure: 24px semibold, tabular figures; 30px with `lead` (the screen's one answer figure). A `unit` after it,
    smaller and grey.
*   The change (`change`): its signed value and its window in words, 12px. **Colour says good or bad, not up or
    down**: set `better` to the direction that is good. Zero, "neither", and no comparison (`value: null`, a dash)
    are grey. From zero: "+4 (new)", grey.
*   `trend`: a grey Sparkline beside the figure. One card on a screen at most.
*   Nothing else: no icon in a coloured circle, no tinted tile.

## States

| State | What happens |
| ----- | ------------ |
| Loading | The label stays; the figure is a skeleton at its size; no change line |
| As a tab | `onSelect`: the card is a button; the selected one takes a 2px rule along its top and an ink label |
| No comparison | A grey dash and the window's words ("no earlier data") |

## Keyboard and touch

Plain cards are not tab stops. As tabs each card is a button with `aria-pressed`; the focus ring is drawn inside it.

## Rules

*   One `lead` per screen, and no other figure is larger.
*   Always give the window: "+12.4%" alone means nothing.
*   A figure shown here is not repeated in a chart legend or a panel below.
*   Bold weight for money only when the style asks for it; the kit's default is semibold everywhere.
