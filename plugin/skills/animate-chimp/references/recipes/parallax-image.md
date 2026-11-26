# Recipe: parallax image

**Purpose.** Delight: a hero image moves a little slower than the page. Rare tier, showpiece only (calm and expressive do not allow parallax). It uses one of showpiece's three scroll-linked effects.

**Parts.** A wrapper with `overflow: hidden` and an image slightly taller than it. CSS `animation-timeline: view()`.

**Code.**

```css
.parallax-frame { position: relative; overflow: hidden; }

/* The layer is 120% of the frame; put the image (next/image with fill) inside it. */
.parallax-layer {
  position: absolute;
  inset: -10% 0;
}

@supports (animation-timeline: view()) {
  .parallax-layer {
    animation: parallax-shift linear both;
    animation-timeline: view();
  }
}

@keyframes parallax-shift {
  from { transform: translateY(-8%); }
  to   { transform: translateY(8%); }
}

@media (prefers-reduced-motion: reduce) {
  .parallax-layer { animation: none; transform: none; }
}
```

- The layer's 120% height (`inset: -10% 0`) and the plus or minus 8% travel are a judgement, not a sourced value: the frame must never show an edge. Check at the top and the bottom of the scroll.
- Never move text with parallax.
- Do not add `will-change`; it is a last resort (Q4).

**Reduced motion.** The image stays still.

**Levels.** Showpiece only. At other levels, do not add it; say why, offer a still image, and build it only if the user approves in the reply (no script code covers parallax).

**Verify.** `check_motion.py --level showpiece` shows no `M012` over the budget. By eye: scroll the whole page; no edge shows and nothing overlaps text. Without scroll-driven animation the image is simply still.

**Browser status** (2026-11-25, Chrome, checked by script, not by eye). Not seen.
