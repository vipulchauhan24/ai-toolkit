# Recipe: tabs indicator

**Purpose.** Spatial consistency: the active marker moves from one tab to the next. Tens-a-day tier: keep it short.

**Parts (Base UI, v1.9).** `Tabs.Root`, `List`, `Tab`, `Indicator`, `Panel`. The Indicator sets `--active-tab-left`, `--active-tab-right`, `--active-tab-top`, `--active-tab-bottom`, `--active-tab-width` and `--active-tab-height`, and exposes `data-activation-direction`. A Tab has `data-active`. A Panel has starting and ending style and `data-hidden`; check that a hidden panel does not cut its exit (Q14).

Base UI's demo (`node_modules/@base-ui/react/docs/react/components/tabs.md`) animates `translate` and `width`. `width` is a layout property (Q4), so use one of these instead.

Put `relative` on `Tabs.List` in both forms, so the absolute indicator has a frame.

**Code: equal-width tabs.** Slide with `translate`:

```tsx
<Tabs.Indicator
  className="absolute left-0 bottom-0 h-0.5 w-(--active-tab-width)
             translate-x-(--active-tab-left)
             transition-[translate] ease-in-out-strong duration-(--motion-duration-tab)
             motion-reduce:transition-none"
/>
```

**Code: unequal-width tabs.** Clip a full-width bar to the active tab:

```tsx
<Tabs.Indicator
  className="absolute inset-x-0 bottom-0 h-0.5 bg-(--color-primary)
             [clip-path:inset(0_var(--active-tab-right)_0_var(--active-tab-left))]
             transition-[clip-path] ease-in-out-strong duration-(--motion-duration-tab)
             motion-reduce:transition-none"
/>
```

The docs define `--active-tab-right` as the distance from the right side of the parent, which is what `inset()` needs. Still check at 10% speed.

Panels: fade between them with `data-starting-style:opacity-0 data-ending-style:opacity-0` and `transition-opacity ease-out-strong duration-(--motion-duration-popup)`. Do not slide panels.

**Reduced motion.** The indicator jumps (`motion-reduce:transition-none`); the panel fade stays.

**Levels.** Same at every level.

**Verify.** `check_motion.py` clean. By eye: change tabs with the keyboard arrows and the pointer; the motion is the same (S8). Click three tabs quickly: the bar follows without a restart.

**Browser status** (2026-11-25, Chrome, checked by script, not by eye). Not seen.
