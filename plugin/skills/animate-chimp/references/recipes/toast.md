# Recipe: toast

**Purpose.** State indication: a short message ("Email copied") arrives and leaves. Occasional tier, and the one component allowed 400ms with `ease`.

**Parts (Base UI, v1.9).** `Toast.Provider`, `Viewport`, `Root`, `Content`, `Title`, `Description`, `Close`; see the Toast page for the exact parts and where the Portal goes. Root attributes: `data-starting-style`, `data-ending-style`, `data-expanded`, `data-limited`, `data-swiping`, `data-swipe-direction` (up, down, left, right). Root variables: `--toast-index`, `--toast-offset-y`, `--toast-height`, `--toast-swipe-movement-x`, `--toast-swipe-movement-y`; the viewport has `--toast-frontmost-height`. Props: `timeout` (5000ms default), `limit` (3), `swipeDirection`. `onRemove` fires after the close animation.

**Code: one toast, bottom of the screen.** The slide is a percent, so it has its own reduced branch (Q1):

```tsx
<Toast.Root
  className="transition-[translate,opacity] ease-hover duration-(--motion-duration-toast)
             data-starting-style:translate-y-full data-starting-style:opacity-0
             data-ending-style:opacity-0
             data-swiping:transition-none
             motion-reduce:data-starting-style:translate-y-0"
>
```

- While the user swipes (`data-swiping`), movement is 1:1 and has no transition (`data-swiping:transition-none`).
- Swipe offset and stacking: read `node_modules/@base-ui/react/docs/react/components/toast.md`. Its demo composes one `transform` from `--toast-swipe-movement-x/y`, `--toast-index` and `--toast-offset-y`, with its own 0.5s curve. Keep that composition if the user wants swipe or a stack, replace its durations and curve with the tokens, transition `transform`, and add the reduced-motion branch. Do not mix it with the `translate-y-full` classes above: pick one form.
- A toast that confirms a copy also needs the swap recipe on the button label.
- Announce it: Base UI's toast is a live region. Do not rely on the motion to tell users.

**Reduced motion.** The slide is replaced by a fade (branch above).

**Levels.** Calm: `--motion-duration-toast` is 300ms.

**Verify.** `check_motion.py` clean. By eye: copy twice quickly (procedure I); the first toast leaves or updates, nothing overlaps wrongly. Swipe it away on a touch device mode.

**Browser status** (2026-11-25, Chrome, checked by script, not by eye). Partly seen. 400ms timing and a double trigger behaved, with the clipboard call stubbed. Swipe and stacking have not been tried.
