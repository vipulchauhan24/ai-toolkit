# Recipe: link

**Purpose.** Feedback: a text link shows it is interactive. Colour only; no movement. Frequency tier: tens a day.

**Parts.** An `<a>` or Next.js `<Link>`. For press feedback on a standalone link, see the press recipe.

**Code.**

```tsx
<Link
  href="/work"
  className="underline decoration-transparent underline-offset-4
             transition-[color,text-decoration-color] ease-hover duration-(--motion-duration-color)
             hover:text-(--color-primary) hover:decoration-current
             focus-visible:outline-2 focus-visible:outline-offset-2"
>
  Work
</Link>
```

- Colour and `text-decoration-color` are allowed properties (Q4). `ease-hover` is the CSS `ease` keyword and `--motion-duration-color` is 150ms.
- Hover colour needs no pointer gate: nothing moves (Q3 covers transforms).
- The focus outline has no transition: it must show on the first frame (Q2, see the focus recipe).
- An underline that draws in from the left needs a transform or a layout property. This recipe does not do it; if the user asks, build it with `scaleX` on a pseudo-element and say it is a movement effect that needs a reduced branch.

**Reduced motion.** Colour changes stay as they are. Nothing to add.

**Levels.** Same at every level.

**Verify.** `check_motion.py` clean. By eye: tab to the link: the outline appears at once.

**Browser status** (2026-11-25, Chrome, checked by script, not by eye). Not seen.
