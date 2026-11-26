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
- By default a closed panel is not in the server HTML at all. When all content must be readable without JavaScript (Q7), set `keepMounted` on the Panel, give it a class, and show the hidden panels when scripts are off:

```tsx
<Accordion.Panel keepMounted className="disclosure-panel h-(--accordion-panel-height) /* plus the classes above */">

// once, in the layout or page
<noscript>
  <style>{'@layer theme{.disclosure-panel[hidden]{display:block!important;height:auto!important}}'}</style>
</noscript>
```

  The `@layer theme` wrapper is required. Tailwind's preflight hides `[hidden]` with `!important` inside `@layer base`, and a layered `!important` beats an unlayered one; for `!important` the earlier layer wins, and `theme` comes before `base`.

  Check it: view source shows the panel text, and with JavaScript off every panel is visibly open. Source alone is not enough: the style can be present and still lose.
- `hiddenUntilFound` overrides `keepMounted`.

**Reduced motion.** As above; the chevron turns at once (`motion-reduce:transition-none`).

**Levels.** Same at every level.

**Verify.** `check_motion.py` clean (the panel variable lets the height transition pass `M002`). By eye: open and close twice quickly; the panel reverses from where it is (procedure I). Nothing under the panel jumps at the end.

**Browser status** (2026-11-25, Chrome, checked by script, not by eye). Seen for Accordion: opens, closes, survives a double trigger, and its panels read with JavaScript off. Collapsible has not been tried.
