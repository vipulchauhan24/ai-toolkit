# Choreography patterns

Six patterns. Each is plain CSS and Tailwind built from the motion tokens. Read the shared CSS first, then the one pattern you need. Write the timeline table (see the end of this file) before any code.

## Shared CSS

Add once to `app/globals.css`, after the token block, under the marker. If an older `/* motion keyframes vN */` block is there, replace it. At the calm level, leave out the `.reveal` block: calm allows no scroll-linked effects.

```css
/* motion keyframes v1 */
@theme static {
  --animate-rise: rise var(--motion-duration-reveal) var(--ease-out-strong) both;
  --animate-rise-in: rise-in var(--motion-duration-reveal) var(--ease-out-strong) both;
  --animate-fade-in: fade-in var(--motion-duration-popup) var(--ease-out-strong) both;

  @keyframes rise {
    from { translate: 0 var(--motion-travel-hero); }
    to   { translate: 0 0; }
  }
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
.delay-hero-support { animation-delay: var(--motion-delay-hero-support); }
.delay-hero-action  { animation-delay: var(--motion-delay-hero-action); }

@supports (animation-timeline: view()) {
  .reveal {
    animation: rise-in linear both;
    animation-duration: auto;
    animation-timeline: view();
    animation-range: entry 0% entry 60%;
  }
}
```

- `rise` moves only; `rise-in` moves and fades; `fade-in` only fades. Travel comes from the tokens, so all three collapse under reduced motion: movement goes to 0 and the fades stay.
- `animation-fill-mode: both` (the `both` in each shorthand) holds the first frame during a delay and the last frame after.
- `--i` is the item's index. Items past `--motion-stagger-max` share the last delay: the last item starts four steps after the first (200ms at the default 50ms).
- The delay classes are separate rules, outside Tailwind's utility layer, so they win over the `animation` shorthand that sets the delay to 0. In the browser, confirm the computed `animation-delay` once.
- `.reveal` is one declaration of `animation-timeline`, so it counts as one effect for the level's budget.

## 1. Hero entrance

**Use for.** The first viewport on load: heading, supporting text, buttons, an image. One entrance for the whole container (S7).

**Roles.** Heading: lead. Supporting paragraph and buttons: support. Portrait or image: decoration (fade only). Header and nav: static.

**Rules.** The heading is never hidden at the start (Q7): it uses `rise` (movement only). Supporting items may use `rise-in`: they are visible in the server HTML and fade in once CSS runs. The delays shrink (0, then 120ms, then 200ms from the token), so the stagger range check does not apply to the hero; the tokens are the range.

```tsx
<section>
  <h1 className="animate-rise">Vipul Chauhan</h1>
  <p className="animate-rise-in delay-hero-support">Front-end engineer.</p>
  <div className="animate-rise-in delay-hero-action">
    <a href="#work">See work</a>
  </div>
  <Image className="animate-fade-in" /* ... */ />
</section>
```

- All of this is a server component: no JavaScript, no hydration wait.
- The portrait is usually the page's largest paint (the LCP image), so it fades with no delay: a delayed fade holds back the paint. Delay it only when it is clearly not the largest paint.

**Reduced motion.** The tokens zero the travel and the delays: everything fades at once.

**Levels.** Calm: the heading has no animation class (it stays still and visible); the other items use `animate-fade-in` with no delays and no `rise`. Expressive and showpiece: as above.

## 2. Section reveal on scroll

**Use for.** Sections below the first viewport that appear as the reader arrives. One scroll-linked effect in budget terms (none at calm, one at expressive, three at showpiece).

```tsx
<section className="reveal">…</section>
```

- Wrapped in `@supports (animation-timeline: view())`: without it, the content is simply visible (Q15). The shared CSS also sets `animation-duration: auto` after the shorthand.
- **The fold is the first viewport at 1920x1080, 1280x800, 768x1024 and 390x844.** A section that starts inside any of them does not get `reveal`. Only sections that start below all four do. Never put `reveal` on the first section.
- One `.reveal` rule serves every section.
- A reveal that needs `IntersectionObserver` is a small client component. The server markup is visible. A script that runs before first paint adds the hidden class only to elements below the fold, and removes it when they intersect; under reduced motion it adds nothing. Never hide content that is in view, and never leave it hidden if the script fails.

**Reduced motion.** The travel token is 0: the section fades in as it arrives.

**Levels.** Calm: do not add (budget 0). Expressive: one effect (this rule). Showpiece: up to three.

## 3. Grid or list stagger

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
- Below the fold, skip the stagger: each card uses `reveal` and enters when it arrives, which staggers naturally.
- Never stagger keyboard-triggered UI or lists the user uses all day (S6, S8).
- The parent does not animate (S7).

**Reduced motion.** Delays and travel go to 0: the cards fade together.

**Levels.** Calm: `animate-fade-in`, 30ms step. Expressive: 50ms. Showpiece: up to 80ms, or a stated first-run value.

## 4. List items added and removed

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

## 5. View swap inside a container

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

## 6. Steps of a flow

**Use for.** A multi-step form or onboarding where the user goes forward and back.

- Each step is a view in the cell from pattern 5. Position decides the shift, so there is no direction flag: a step before the active one waits on the left, a step after it waits on the right. Going forward the leaving step slides left as the entering one slides in from the right; going back it reverses on its own.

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

## The timeline table

Write it in the reply, and keep it in `motion-timelines.md` when the project asks. One row per moving element, in start order. The Movement column names the token, not a number.

| Element | file:line | Role | Start (ms) | Duration (ms) | Easing | Movement | Relation to previous |
|---|---|---|---|---|---|---|---|
| Heading | `app/page.tsx:12` | Lead | 0 | 600 | `ease-out-strong` | `--motion-travel-hero`, no fade | first |
| Supporting text | `app/page.tsx:14` | Support | 120 | 600 | `ease-out-strong` | fade and `--motion-travel-hero` | overlap |
| Buttons | `app/page.tsx:18` | Support | 200 | 600 | `ease-out-strong` | fade and `--motion-travel-hero` | overlap |
| Portrait | `app/page.tsx:22` | Decoration | 0 | 200 | `ease-out-strong` | fade only | together |
| Header | `app/layout.tsx:9` | Static | n/a | n/a | n/a | none | n/a |

Under the table: the total length (here 800ms), the level, and the budget check from Step 4 of the skill.
