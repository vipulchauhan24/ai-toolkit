# Recipe: swap

**Purpose.** Preventing a jarring change: a label or icon changes in place ("Copy email" to "Copied"). The two states cross-fade with a touch of blur so the eye reads one thing changing. Occasional tier.

**Parts.** Two spans in one grid cell. State from `useState`, so this is a client component.

**Code.**

```tsx
'use client';

export function CopyLabel({ copied }: { copied: boolean }) {
  const state = 'transition-[opacity,filter] ease-hover duration-(--motion-duration-popup)';
  return (
    <span className="inline-grid">
      <span
        className={`[grid-area:1/1] ${state} ${copied ? 'opacity-0 blur-(--motion-blur-swap)' : ''}`}
        aria-hidden={copied}
      >
        Copy email
      </span>
      <span
        role="status"
        className={`[grid-area:1/1] ${state} ${copied ? '' : 'opacity-0 blur-(--motion-blur-swap)'}`}
      >
        {copied ? 'Copied' : ''}
      </span>
    </span>
  );
}
```

- Both spans share one grid cell, so the cell is as wide as the wider label and nothing shifts. Never animate width.
- The blur is `--motion-blur-swap` (2px, never above 20px). Under reduced motion the token is 0px, so only the opacity fades.
- The status span is a live region, so a screen reader announces "Copied". The motion is not the signal.
- Reset `copied` after a delay with a timeout that is cleared on repeat clicks.

**Reduced motion.** Blur token goes to 0px; the fade stays.

**Levels.** Same at every level.

**Verify.** `check_motion.py` clean. By eye: click twice quickly: the label returns and flips again without a jump (procedure I).

**Browser status** (2026-11-25, Chrome, checked by script, not by eye). Partly seen. A label cross-fade was caught mid-way, with the clipboard call stubbed.
