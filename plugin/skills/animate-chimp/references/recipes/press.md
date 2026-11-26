# Recipe: press

**Purpose.** Feedback: the control confirms the touch. Used on buttons, icon buttons and pressable cards. Frequency tier: tens a day, so it stays small and fast (S1, S5).

**Parts.** Any element with a pointer press. No Base UI attribute needed; `active:` is the state.

**Code.**

```tsx
<button
  className="transition-transform ease-out-strong duration-(--motion-duration-press)
             active:scale-(--motion-scale-press)"
>
  Send
</button>
```

- `scale-(--motion-scale-press)` sets the individual `scale` property to the token, 0.97 by default.
- `transition-transform` covers `transform`, `translate`, `scale` and `rotate`, so the individual property animates.
- Add `disabled:active:scale-100` on a disabled control.
- If the control also changes colour on hover, add `transition-[scale,background-color]`, and use one `ease-out-strong` for both. Name `scale`, not `transform`: Tailwind v4's `scale-*` sets the individual `scale` property.

**A standalone text link** (a back link, a "next" link), when the user asks for press on it. A scale does nothing on an inline box, so add `inline-block`; that is part of the recipe, not a design change. Colour and press share one transition:

```tsx
<Link
  href="/#work"
  className="inline-block transition-[color,text-decoration-color,scale] ease-out-strong duration-(--motion-duration-press)
             hover:text-(--color-primary) active:scale-(--motion-scale-press)
             focus-visible:outline-2 focus-visible:outline-offset-2"
>
  All work
</Link>
```

Do not do this to a link inside running text: `inline-block` stops it wrapping with the line. Leave those colour only. If the site's other links have no press, say that this one will differ.

**Reduced motion.** Nothing to add: the token becomes 1 under `prefers-reduced-motion: reduce`, so the press scale vanishes and the colour change stays.

**Levels.** Calm and expressive: as above. Showpiece: same; do not increase the press scale.

**Verify.** `check_motion.py` prints no `M007` (the token reference counts as the reduced path). By eye: press and hold, release: the control returns on its own timing and never stays small (procedure I).

**Browser status** (2026-11-25, Chrome, checked by script, not by eye). Partly seen. The button's transition and 160ms timing were read from the built page; a press and release was not watched. The standalone link and stretched-card forms have not been tried.
