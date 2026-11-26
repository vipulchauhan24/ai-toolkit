# Recipe: route transition

**Purpose.** Spatial consistency: a project card's image carries over to the project page. Rare tier. **Showpiece only**, and only after the stability of `<ViewTransition>` is confirmed (see below).

**Parts.** React's `<ViewTransition>` component and Next.js navigation (App Router). Per Next.js's view transitions guide, they work with no configuration; React 19.3 includes `<ViewTransition>` and `addTransitionType`. The docs read did not state whether the component is stable or experimental at the pinned versions, and React's examples pin canary builds.

**Before writing any code.** Check the installed package: confirm `import { ViewTransition } from 'react'` resolves at the project's React version, and that a route change animates in a browser. If it does not, or there is no browser to try it in, stop: say in the reply that route transitions are not verified or not available, and add nothing.

**Code.**

```tsx
import { ViewTransition } from 'react';

// card (list page)
<ViewTransition name={`project-${slug}`} share="project-image">
  <Image src={cover} alt="" />
</ViewTransition>

// project page header: the same name
<ViewTransition name={`project-${slug}`} share="project-image">
  <Image src={cover} alt="" />
</ViewTransition>
```

```css
::view-transition-group(.project-image) {
  animation-duration: var(--motion-duration-modal);
  animation-timing-function: var(--ease-in-out-strong);
}

@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(.project-image) { animation: none; }
  ::view-transition-old(.project-image),
  ::view-transition-new(.project-image) {
    animation-duration: var(--motion-duration-color);
  }
}
```

- It animates only when the navigation is a transition: `<Link>`, `router.push()` and `router.replace()` count; browser back and forward skip it.
- A shared name must be unique on the page.
- Reduced motion: the group does not travel (`animation: none`); the old and new images keep a short cross-fade.
- Give the page a plain fallback: if the transition is skipped, the navigation still works.

**Levels.** Showpiece only (`M016` errors elsewhere). Calm and expressive: do not add; say why, and build it only if the user approves and the check is run with `--waive M016`.

**Verify.** `check_motion.py --level showpiece` clean. By eye at 10% speed: the image travels from the card to the header with no flash; back and forward work.

**Browser status** (2026-11-25, Chrome, checked by script, not by eye). Not seen.
