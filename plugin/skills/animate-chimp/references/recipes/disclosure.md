# Recipe: disclosure (accordion and collapsible)

**Purpose.** Preventing a jarring change: a panel opens and closes, and the content below moves with it. Occasional tier.

**Parts (Base UI, v1.9).** `Accordion.Root`, `Item`, `Header`, `Trigger`, `Panel`. Panel attributes: `data-open`, `data-starting-style`, `data-ending-style`. Panel variables: `--accordion-panel-height` and `--accordion-panel-width`. Trigger: `data-panel-open`. Collapsible uses `--collapsible-panel-height` and also has `data-closed`.

This is the one place height animates (Q4), and only from the panel variable.

**Code.**

```tsx
<Accordion.Panel
  className="h-(--accordion-panel-height) overflow-hidden
             transition-[height,opacity] ease-out-strong duration-(--motion-duration-popup)
             data-starting-style:h-0 data-starting-style:opacity-0
             data-ending-style:h-0 data-ending-style:opacity-0
             motion-reduce:transition-opacity
             motion-reduce:data-starting-style:h-(--accordion-panel-height)
             motion-reduce:data-ending-style:h-(--accordion-panel-height)"
>
  <div className="pb-4">{children}</div>
</Accordion.Panel>
```

The trigger icon turns with the panel:

```tsx
<Accordion.Trigger className="group flex w-full items-center justify-between">
  Title
  <ChevronIcon className="transition-transform ease-out-strong duration-(--motion-duration-popup)
                          group-data-panel-open:rotate-180 motion-reduce:transition-none" />
</Accordion.Trigger>
```

- Keep padding on an inner element, not on the panel: padding on the animated element makes the height jump.
- Under reduced motion the height holds and only the opacity fades: the panel keeps its height while it fades out, then Base UI unmounts it.
- `hiddenUntilFound` overrides `keepMounted` on Accordion and Collapsible panels; leave both at their defaults.

**Reduced motion.** As above; the chevron turns at once (`motion-reduce:transition-none`).

**Levels.** Same at every level.

**Verify.** `check_motion.py` clean (the panel variable lets the height transition pass `M002`). By eye: open and close twice quickly; the panel reverses from where it is (procedure I). Nothing under the panel jumps at the end.
