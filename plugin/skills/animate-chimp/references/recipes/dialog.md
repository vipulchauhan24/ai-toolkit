# Recipe: dialog

**Purpose.** State indication and spatial consistency: a panel and its backdrop appear and leave. Used for dialogs and the mobile menu. Occasional tier.

**Parts (Base UI, v1.9).** `Dialog.Root`, `Trigger`, `Portal`, `Backdrop`, `Viewport`, `Popup`. Backdrop, Viewport and Popup carry `data-open`, `data-closed`, `data-starting-style`, `data-ending-style`. There is no `--transform-origin` on a dialog: it stays centred.

**Code: centred dialog.**

```tsx
<Dialog.Backdrop
  className="transition-opacity ease-out-strong duration-(--motion-duration-modal)
             data-starting-style:opacity-0 data-ending-style:opacity-0"
/>
<Dialog.Popup
  className="transition-[transform,scale,opacity] ease-out-strong duration-(--motion-duration-modal)
             data-starting-style:scale-(--motion-scale-modal-from) data-starting-style:opacity-0
             data-ending-style:scale-(--motion-scale-modal-from) data-ending-style:opacity-0"
/>
```

**Code: side panel (mobile menu).** A slide in percent is movement the tokens do not cover, so it needs its own reduced branch (Q1):

```tsx
<Dialog.Popup
  className="fixed inset-y-0 right-0 w-80
             transition-transform ease-drawer duration-(--motion-duration-sheet)
             data-starting-style:translate-x-full data-ending-style:translate-x-full
             motion-reduce:transition-opacity motion-reduce:data-starting-style:translate-x-0
             motion-reduce:data-ending-style:translate-x-0
             motion-reduce:data-starting-style:opacity-0 motion-reduce:data-ending-style:opacity-0"
/>
```

Under reduced motion the panel fades instead of sliding. Pair it with the backdrop classes above.

For a shorter exit (S4), shorten the panel only: `data-ending-style:duration-[calc(var(--motion-duration-sheet)*0.75)]`. Leave the backdrop at its own duration, or it clears while the panel is still on screen.

- Base UI traps focus in the dialog, closes on Escape, and returns focus to the trigger. Do not set `display: none` before the exit ends (Q14).
- Do not animate the page behind the dialog.

**Reduced motion.** Centred dialog: the scale token becomes 1, the fade stays. Side panel: the branch above.

**Levels.** Calm: `--motion-duration-sheet` and `--motion-duration-modal` are at most 300ms. Others as above.

**Verify.** `check_motion.py` clean. By eye: open and close the menu twice quickly (procedure I); with the keyboard, focus enters the panel and returns to the button (procedure F); with reduced motion on, the panel fades and does not slide.

**Browser status** (2026-11-25, Chrome, checked by script, not by eye). Seen for a side panel: 500ms in, 375ms out, backdrop 250ms out, focus moves in and returns, reverses mid-exit. A centred dialog has not been tried.
