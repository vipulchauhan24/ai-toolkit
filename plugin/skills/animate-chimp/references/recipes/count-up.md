# Recipe: count-up

**Purpose.** Delight, rare tier: a number counts up when the page loads. Only for a stat that is real and shown once. Never for numbers the user reads or acts on (S1: function first).

**Parts.** A CSS registered property and a counter. No JavaScript, so the page still works with scripts off.

**Code.**

```css
@property --n {
  syntax: '<integer>';
  initial-value: 0;
  inherits: false;
}

.count-up {
  --n: var(--value);
  counter-reset: n var(--n);
  animation: count-up var(--motion-duration-reveal) var(--ease-out-strong) both;
}
.count-up::after { content: counter(n); }

@keyframes count-up {
  from { --n: 0; }
  to   { --n: var(--value); }
}

@media (prefers-reduced-motion: reduce) {
  .count-up { animation: none; }
}
```

```tsx
<span className="count-up tabular-nums" style={{ '--value': 120 } as React.CSSProperties} role="img" aria-label="120 projects" />
```

- The number is drawn by CSS, so the label carries the text for screen readers and search; keep the real value in `aria-label`.
- CSS counters cannot add thousands separators. Use it for numbers under 1000, or skip the effect.
- The base rule sets `--n` to the real value, so print, a blocked animation or reduced motion all show the right number; only the animation starts from 0. Where `@property` is missing, the property flips at the midpoint and still ends on the final value.
- This is a time-based animation, not scroll-linked, so it does not count against the scroll budget.

**Reduced motion.** The number shows its final value.

**Levels.** Calm: do not add unless the user approves in the reply. Expressive and showpiece: allowed. Use it above the fold: it runs on load, so a number below the fold finishes before anyone sees it.

**Verify.** `check_motion.py` clean. By eye: the end value is exactly the real value. Reload with JavaScript off: it still counts. Turn on reduced motion: the final value shows at once.
