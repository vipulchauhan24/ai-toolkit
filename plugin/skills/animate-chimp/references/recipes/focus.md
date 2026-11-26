# Recipe: focus

**Purpose.** Q2: the focus ring is visible at once and is never animated, delayed or removed. Most of the work is not adding motion.

**Parts.** Every focusable control: buttons, links, inputs, Base UI triggers, tabs, menu items.

**Code.**

```tsx
className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
```

Rules for the ring:

- No `transition-*` on `outline`, `box-shadow` or `ring`. A ring that fades in is late for the keyboard user. Tailwind's `transition-colors` includes `outline-color`: on a focusable control that sets an outline colour, list `transition-[color,background-color]` instead.
- No `outline-none` without a replacement. Never `focus:outline-none` alone.
- Pick `focus-visible`, not `focus`, so a mouse click does not show it.
- Contrast: the ring colour is 3:1 against the surface (WCAG 1.4.11, Non-text Contrast).

When an element that holds focus is about to leave (a menu closing, a toast, a dialog): do not hide it with `display: none`, `visibility` or `hidden` before its `data-ending-style` transition ends (Q14), and let Base UI move focus back to the trigger.

**Reduced motion.** No change. There is no motion.

**Levels.** Same at every level.

**Verify.** Procedure F in `rules.md`: tab through the page with the keyboard only. The ring appears on the first frame, focus enters and leaves each popup, nothing invisible takes focus.

**Browser status** (2026-11-25, Chrome, checked by script, not by eye). Partly seen. A keyboard focus ring appeared on a stretched card link; whether rings show on the first frame was not watched.
