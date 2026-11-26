# Recipe: card hover

**Purpose.** Spatial consistency and feedback: a project card lifts, its image eases in, and it presses on tap. Frequency tier: seen often, so it is small. Expressive and showpiece only; calm uses colour and shadow.

**Parts.** An `<article>` or a link-wrapped card with an image.

**Code.**

```tsx
<article
  className="group transition-transform ease-out-strong duration-(--motion-duration-popup)
             [@media(hover:hover)_and_(pointer:fine)]:hover:translate-y-[calc(var(--motion-travel-sm)*-1)]
             active:scale-(--motion-scale-press)"
>
  <div className="overflow-hidden rounded-lg">
    <Image
      className="transition-transform ease-out-strong duration-(--motion-duration-modal)
                 [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-(--motion-scale-hover)"
      /* ... */
    />
  </div>
</article>
```

- The lift uses `--motion-travel-sm` (6px); the zoom uses `--motion-scale-hover` (up to 1.05).
- Both effects sit behind the hover gate (Q3). The press is not gated; touch has it.
- `overflow-hidden` on the wrapper keeps the zoom inside the card.
- The `translate-y-[calc(…)]` form has a `--motion-` variable inside the brackets, so `M006` accepts it.

**A card made clickable by its title link** (a stretched link). The press and lift stay on the `<article>`; `:active` on the link also matches its ancestors.

```tsx
<article className="relative ... transition-[translate,scale] active:scale-(--motion-scale-press)">
  <h3>
    <Link href="/work/one" className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2">
      Title
    </Link>
  </h3>
</article>
```

The focus ring sits on the `::after`, so it scales with the press. The overlay also stops the card's text being selected; say so. iOS Safari may not show `:active` without a touch listener on the page: ask the user to check a press on a real device.

**Timing.** Lift and press share one transition on `--motion-duration-popup` (rules S5).

**Reduced motion.** The tokens go to 0 and 1: the lift, zoom and press vanish. Add a colour or outline change on hover so the state is still shown: `hover:outline-1 hover:outline-(--color-border)`: a colour change needs no pointer gate because nothing moves.

**Levels.** Calm: delete the zoom and the lift; keep the press and an outline or `box-shadow` change. Expressive: as above. Showpiece: as above.

**Verify.** `check_motion.py` clean. By eye: in a touch emulator, tap a card: no hover state sticks.

**Browser status** (2026-11-25, Chrome, checked by script, not by eye). Not seen. Hover, lift, zoom and the stretched-link form have not been watched.
