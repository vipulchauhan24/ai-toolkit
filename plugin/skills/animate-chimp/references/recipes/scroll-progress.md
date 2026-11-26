# Recipe: scroll progress

**Purpose.** State indication: a thin bar fills as the reader scrolls. It is a scroll-linked effect, so it uses the level's budget: none at calm, one at expressive, three at showpiece.

**Parts.** A fixed element and CSS scroll-driven animation (`animation-timeline: scroll()`). Baseline "newly available" (October 2026), so it needs a fallback.

**Code.**

```css
.reading-progress {
  position: fixed;
  inset: 0 0 auto 0;
  height: 3px;
  background: var(--color-primary);
  transform-origin: left;
  transform: scaleX(0);
}

@supports (animation-timeline: scroll()) {
  .reading-progress {
    animation: reading-progress linear both;
    animation-timeline: scroll(root);
  }
}

@keyframes reading-progress {
  to { transform: scaleX(1); }
}

@media (prefers-reduced-motion: reduce) {
  .reading-progress { display: none; }
}
```

- Without scroll-driven animation the bar stays at zero width. That is a missing decoration, not hidden content.
- `scaleX(0)` is a start state of a bar, not a popup; `M004` does not flag `scaleX`.
- Under reduced motion the bar is hidden; the scrollbar still shows position.

**Levels.** Calm: do not add it (budget 0). Expressive: allowed if no other scroll-linked effect is on the page. Showpiece: allowed.

**Where it goes.** Append the CSS to `app/globals.css` below the token block, and put `className="reading-progress"` on one element in the root layout.

**Verify.** `check_motion.py --level <level>` shows no `M012` or `M018`. By eye: scroll to the end; the bar is full. In a browser without scroll-driven animation, nothing breaks.

**Browser status** (2026-11-25, Chrome, checked by script, not by eye). Not seen.
