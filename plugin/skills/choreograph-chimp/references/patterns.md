# Choreography patterns

Four patterns. Each is plain CSS and Tailwind built from the motion tokens. Read the shared CSS first, then the one pattern you need. Write the timeline table (see the end of this file) before any code.

## Shared CSS

Add once to `app/globals.css`, after the token block, under the marker. If an older `/* motion keyframes vN */` block is there, replace it.

```css
/* motion keyframes v1 */
@theme static {
  --animate-rise-in: rise-in var(--motion-duration-reveal) var(--ease-out-strong) both;
  --animate-fade-in: fade-in var(--motion-duration-popup) var(--ease-out-strong) both;

  @keyframes rise-in {
    from { opacity: 0; translate: 0 var(--motion-travel-hero); }
    to   { opacity: 1; translate: 0 0; }
  }
  @keyframes fade-in {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
}

.stagger-item {
  animation-delay: calc(
    min(var(--i, 0), calc(var(--motion-stagger-max) - 1)) * var(--motion-stagger-step)
  );
}
```

- `rise-in` moves and fades; `fade-in` only fades. Travel comes from the tokens, so both collapse under reduced motion: movement goes to 0 and the fades stay.
- `animation-fill-mode: both` (the `both` in each shorthand) holds the first frame during a delay and the last frame after.
- `--i` is the item's index. Items past `--motion-stagger-max` share the last delay: the last item starts four steps after the first (200ms at the default 50ms).

## 1. Grid or list stagger

**Browser status** (2026-11-25, Chrome, by script). Partly seen: the below-the-fold wrapper ran once and did not replay on return.

**Use for.** Cards or rows that enter together on load, in the first viewport.

```tsx
{projects.map((p, i) => (
  <li key={p.slug} className="stagger-item animate-rise-in" style={{ '--i': i } as React.CSSProperties}>
    <ProjectCard {...p} />
  </li>
))}
```

- Gap `--motion-stagger-step` (50ms; the range is 30 to 80ms); items past the fifth share the fifth's delay, so the last starts four steps after the first (200ms at 50ms).
- A first-run scene may want 100 to 150ms (showpiece only). That value is not a token: state it to the user, and set `--motion-stagger-step` on the container for that scene only.
- Below the fold, when the grid must stagger as one, use this small wrapper. The server markup is visible; only a grid that starts below the viewport at mount is hidden, so a reload part-way down the page leaves what is on screen alone:

```tsx
'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';

type Phase = 'idle' | 'pending' | 'run' | 'done';

export function StaggerGrid({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLUListElement>(null);
  const decided = useRef(false);
  const [phase, setPhase] = useState<Phase>('idle');

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (phase === 'idle') {
      if (decided.current) return;
      decided.current = true;
      if (!('IntersectionObserver' in window)) return;
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      setPhase('pending');
      return;
    }
    if (phase === 'pending') {
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) { setPhase('run'); io.disconnect(); }
      }, { rootMargin: '0px 0px -10% 0px' });
      io.observe(el);
      return () => io.disconnect();
    }
    if (phase === 'run') {
      // allSettled: a stagger cancelled by the page being hidden also ends it.
      const running = el.getAnimations?.({ subtree: true }) ?? [];
      Promise.allSettled(running.map((a) => a.finished)).then(() => setPhase('done'));
    }
  }, [phase]);

  return (
    <ul ref={ref} data-stagger={phase === 'idle' ? undefined : phase} className={`group/grid ${className ?? ''}`}>
      {children}
    </ul>
  );
}
```

Each item takes `stagger-item group-data-[stagger=pending]/grid:opacity-0 group-data-[stagger=run]/grid:animate-rise-in print:opacity-100` and its `--i`. The `done` phase matches no class, so a return to the page neither hides the cards nor replays them.
- Never stagger keyboard-triggered UI or lists the user uses all day (S6, S8).
- The parent does not animate (S7).

**Reduced motion.** Delays and travel go to 0: the cards fade together.

**Levels.** Calm: `animate-fade-in`, 30ms step. Expressive: 50ms. Showpiece: up to 80ms, or a stated first-run value.

## 2. List items added and removed

**Browser status** (2026-11-25, Chrome, by script). Not seen.

**Use for.** A list the user changes: adding a link, removing a tag. The initial render does not animate.

**Add.** Only items added after the first render get the entrance. The add handler sets a flag; the flag turns on the `starting:` classes:

```tsx
<li
  className={`transition-[opacity,translate] ease-out-strong duration-(--motion-duration-popup)
    ${item.isNew ? 'starting:opacity-0 starting:translate-y-(--motion-travel-md)' : ''}`}
>
```

Without the flag, `starting:` would animate every item on page load.

**Remove.** React unmounts at once, so the item is marked first and unmounted when its transition ends. This is a small client component:

```tsx
'use client';
const [removing, setRemoving] = useState<Set<string>>(new Set());

function startRemove(id: string) {
  const next = nextItemRef(id);                 // the following or previous <li>'s focus target
  (next ?? listRef.current)?.focus();           // Q2: move focus before the exit
  setRemoving((s) => new Set(s).add(id));
  window.setTimeout(() => onRemove(id), 250);   // fallback if no transition runs
}

<li
  data-removing={removing.has(item.id) || undefined}
  onTransitionEnd={(e) =>
    e.target === e.currentTarget && e.propertyName === 'opacity' && onRemove(item.id)}
  className="transition-[opacity,translate] ease-out-strong duration-(--motion-duration-popup)
             data-removing:opacity-0 data-removing:translate-y-(--motion-travel-md)
             data-removing:duration-[calc(var(--motion-duration-popup)*0.75)]"
>
```

- `nextItemRef`, `listRef`, `item` and `onRemove` are the component's own; the list element needs `tabIndex={-1}` so the fallback focus works.
- `onRemove` must be safe to call twice (the fallback timer and the transition end may both fire); remove by id and ignore a missing id.
- Exits are simultaneous; do not reverse-stagger (S7).
- The siblings close the gap at once when the item unmounts. Animating that reflow needs a layout property (Q4) or View Transitions (showpiece); say so rather than faking it.

**Reduced motion.** The travel token is 0: the item fades. The `transitionend` still fires on the opacity.

**Levels.** Calm: fade only (drop the `translate` classes). Expressive and showpiece: as above.

## 3. View swap inside a container

**Browser status** (2026-11-25, Chrome, by script). Not seen.

**Use for.** Two views replace each other in one box: a loading state and its content, a tab body, a filter result.

```tsx
'use client';
<div className="grid">
  {views.map((v) => (
    <div
      key={v.id}
      inert={active !== v.id}
      aria-hidden={active !== v.id}
      className={`[grid-area:1/1] transition-[opacity,filter] ease-out-strong
        ${active === v.id
          ? 'duration-(--motion-duration-popup)'
          : 'pointer-events-none opacity-0 blur-(--motion-blur-swap) duration-[calc(var(--motion-duration-popup)*0.75)]'}`}
    >
      {v.content}
    </div>
  ))}
</div>
```

- Render the final view as the active one in the server HTML; hide only views the user can reach later (Q7).
- Both views sit in one grid cell, so the box is as tall as the taller view and never animates its height (Q4).
- A view enters and leaves, so the easing is `ease-out-strong`. The leaving view is shorter than the entering one (three quarters of the popup duration; S4).
- `inert` and `aria-hidden` keep the hidden view out of the tab order and the accessibility tree (Q2).
- Blur is `--motion-blur-swap`, 2px, never above 20px.

**Reduced motion.** The blur token is 0px; the fade stays.

**Levels.** Same at every level.

## 4. Steps of a flow

**Browser status** (2026-11-25, Chrome, by script). Not seen.

**Use for.** A multi-step form or onboarding where the user goes forward and back.

- Each step is a view in the cell from pattern 3. Position decides the shift, so there is no direction flag: a step before the active one waits on the left, a step after it waits on the right. Going forward the leaving step slides left as the entering one slides in from the right; going back it reverses on its own.

```tsx
<div className="grid">
  {steps.map((s, i) => (
    <div
      key={s.id}
      inert={step !== s.id}
      className={`[grid-area:1/1] transition-[opacity,translate] ease-out-strong duration-(--motion-duration-popup)
        ${step === s.id
          ? ''
          : `pointer-events-none opacity-0 duration-[calc(var(--motion-duration-popup)*0.75)]
             ${i < stepIndex ? '-translate-x-(--motion-travel-lg)' : 'translate-x-(--motion-travel-lg)'}`}`}
    >
      {s.content}
    </div>
  ))}
</div>
```

- Shift only, no full-width slides: a slide in percent needs its own reduced-motion branch (Q1); the token shift needs none.
- Move focus to the new step's heading after the swap: in a `useEffect` that runs when `step` changes, call `focus()` on a heading with `tabIndex={-1}`. The view is inert until the state commits, so do not focus earlier.

**Reduced motion.** The token shift is 0: a fade between steps.

**Levels.** Calm: fade only (drop the shift classes). Expressive and showpiece: shift and fade.

## Once per document load

**Browser status** (2026-11-25, Chrome, by script). Seen: leaving and returning did not replay the entrance.

Needed when `next.config` has `cacheComponents: true` and the page has a load entrance the reader can come back to. Next keeps the page in a hidden `<Activity>`, and the browser restarts its CSS animations when it is shown again (rules S1, procedure R). This small client wrapper switches them off after the first run. It only turns animation off, so the entrance stays plain CSS, plays with JavaScript off, and the children stay server components.

```tsx
'use client';
import { useEffect, useRef, useState, type ComponentProps } from 'react';

export function EntranceOnce({ className, ...props }: ComponentProps<'section'>) {
  const ref = useRef<HTMLElement>(null);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (entered || !el || typeof el.getAnimations !== 'function') return;
    // allSettled: an animation cancelled by the page being hidden also counts as done.
    Promise.allSettled(el.getAnimations({ subtree: true }).map((a) => a.finished)).then(() => setEntered(true));
  }, [entered]);

  return (
    <section ref={ref} data-entered={entered || undefined} className={`group/entrance ${className ?? ''}`} {...props} />
  );
}
```

- Every animated child adds `group-data-[entered]/entrance:animate-none`.
- Switching the animation off must change nothing visible: each keyframe ends on the element's own style, as the shared ones do.
- Do not put a looping or scroll-linked animation inside: its `finished` promise does not settle.
- Pattern 1's `StaggerGrid` already does this for itself.

## The timeline table

Write it in the reply, and keep it in `.agent/motion-timelines.md` when the project asks: one section per event. A new event is appended; reworking an event replaces its section and refreshes the `file:line` cells. One row per moving element, in start order. The Movement column names the token, not a number.

| Element | file:line | Role | Start (ms) | Duration (ms) | Easing | Movement | Relation to previous |
|---|---|---|---|---|---|---|---|
| Card 1 | `app/page.tsx:12` | Lead | 0 | 600 | `ease-out-strong` | fade and `--motion-travel-hero` | first |
| Card 2 | `app/page.tsx:12` | Support | 50 | 600 | `ease-out-strong` | fade and `--motion-travel-hero` | overlap |
| Card 3 | `app/page.tsx:12` | Support | 100 | 600 | `ease-out-strong` | fade and `--motion-travel-hero` | overlap |
| Page title | `app/page.tsx:8` | Static | n/a | n/a | n/a | none | n/a |

Under the table: the total length (here 700ms), the level, and the budget check from Step 4 of the skill.
