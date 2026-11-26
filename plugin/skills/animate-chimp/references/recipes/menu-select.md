# Recipe: menu and select

**Purpose.** Spatial consistency, like the popover. A menu opens many times a day, so keep it short; items do not stagger (S6, S7).

**Parts (Base UI, v1.9).** `Menu.Root`, `Trigger`, `Portal`, `Positioner`, `Popup`, `Item`; `Select.Root`, `Trigger`, `Portal`, `Positioner`, `Popup`, `Item`, `ItemIndicator`. Popup and Positioner carry `data-open`, `data-closed`, `data-starting-style` and `data-ending-style`. `--transform-origin` is on the Positioner. A Select item indicator has starting and ending style too.

**Code.** The same classes as the popover recipe:

```tsx
<Menu.Popup
  className="origin-(--transform-origin)
             transition-[transform,scale,opacity] ease-out-strong duration-(--motion-duration-popup)
             data-starting-style:scale-(--motion-scale-popup-from) data-starting-style:opacity-0
             data-ending-style:scale-(--motion-scale-popup-from) data-ending-style:opacity-0"
>
```

- Item hover and highlight are colour only: `data-highlighted:bg-(--color-surface-alt)` with no transition, so keyboard arrow movement feels immediate (S8: arrow keys in menus follow the pointer; a highlight needs no delay).
- Select: the docs describe a popup that can align over the selected item. When it does, the origin is not the trigger edge. By default the popup aligns over the trigger (`alignItemWithTrigger`), and Base UI marks that mode with `data-side="none"`, where it should appear with no motion: add `data-[side=none]:data-starting-style:scale-100 data-[side=none]:data-starting-style:opacity-100 data-[side=none]:data-starting-style:transition-none`. The docs page is `node_modules/@base-ui/react/docs/react/components/select.md`.
- Do not stagger the items.

**Reduced motion.** Scale tokens become 1; the fade stays.

**Levels.** Same at every level.

**Verify.** `check_motion.py` clean. By eye: open with the pointer and with Enter or arrow keys; the motion is the same. Escape closes; focus returns to the trigger (procedure F).

**Browser status** (2026-11-25, Chrome, checked by script, not by eye). Not seen.
