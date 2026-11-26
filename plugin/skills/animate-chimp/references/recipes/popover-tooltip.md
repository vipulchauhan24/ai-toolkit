# Recipe: popover and tooltip

**Purpose.** Spatial consistency: the popup grows from the thing that opened it. Occasional tier for popovers; tooltips are quick and may open instantly when warm.

**Parts (Base UI, v1.9).**

- Popover: `Popover.Root`, `Trigger`, `Portal`, `Positioner`, `Popup`. Popup attributes: `data-open`, `data-closed`, `data-starting-style`, `data-ending-style`, `data-instant`. `--transform-origin` is set on the Positioner and inherited by the Popup.
- Tooltip: same shape, wrapped in `Tooltip.Provider`. Trigger `delay` is 600ms by default; the Provider's `timeout` (400ms) lets a tooltip that opens right after another open at once (warm).

**Code: popover.**

```tsx
<Popover.Portal>
  <Popover.Positioner sideOffset={8}>
    <Popover.Popup
      className="origin-(--transform-origin)
                 transition-[transform,scale,opacity] ease-out-strong duration-(--motion-duration-popup)
                 data-starting-style:scale-(--motion-scale-popup-from) data-starting-style:opacity-0
                 data-ending-style:scale-(--motion-scale-popup-from) data-ending-style:opacity-0"
    >
      {children}
    </Popover.Popup>
    {/* Optional: a shorter exit, three quarters of the entrance (S4):
        data-ending-style:duration-[calc(var(--motion-duration-popup)*0.75)] */}
  </Popover.Positioner>
</Popover.Portal>
```

**Code: tooltip.** Same, with the tooltip tokens, and no animation when warm:

```tsx
<Tooltip.Popup
  className="origin-(--transform-origin)
             transition-[transform,scale,opacity] ease-out-strong duration-(--motion-duration-tooltip)
             data-starting-style:scale-(--motion-scale-tooltip-from) data-starting-style:opacity-0
             data-ending-style:scale-(--motion-scale-tooltip-from) data-ending-style:opacity-0
             data-instant:duration-0"
>
```

- Base UI keeps the popup mounted until the transition on `data-ending-style` ends (Q14). Do not hide it yourself.
- `data-instant` marks a popup that opens with no animation (warm tooltip or focus open).
- Never `origin-center` on an anchored popup (`M017`).

**Reduced motion.** The scale tokens become 1, so only the opacity fade is left. Same timing.

**Levels.** Same at every level. At calm, set `--motion-scale-popup-from` and `--motion-scale-tooltip-from` to 1 in the token block if the project wants a fade only.

**Verify.** `check_motion.py` clean. By eye at 10% speed: the popup grows from its trigger edge, nothing stretches. Open a popover twice quickly: it reverses, it does not restart (procedure I). Tab to the trigger: a tooltip opens at once (`data-instant`).

**Browser status** (2026-11-25, Chrome, checked by script, not by eye). Partly seen. A tooltip opened at once on keyboard focus. Popover has not been tried.
