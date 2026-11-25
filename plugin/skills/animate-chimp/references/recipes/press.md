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

**Reduced motion.** Nothing to add: the token becomes 1 under `prefers-reduced-motion: reduce`, so the press scale vanishes and the colour change stays.

**Levels.** Calm and expressive: as above. Showpiece: same; do not increase the press scale.

**Verify.** `check_motion.py` prints no `M007` (the token reference counts as the reduced path). By eye: press and hold, release: the control returns on its own timing and never stays small (procedure I).
