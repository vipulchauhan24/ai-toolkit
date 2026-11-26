# Sources

Every rule and token in `plugin/motion/` names its source here, with the stack versions the skills target.

## Stack versions

Read from the npm registry (`dist-tags.latest`) on 2026-11-24. The three skills target these versions and say so in their `compatibility` field.

| Package | Version | Published |
|---|---|---|
| `next` | 16.4.6 | 2026-11-09 |
| `react` | 19.3.1 | 2026-10-14 |
| `react-dom` | 19.3.1 | 2026-10-14 |
| `tailwindcss` | 4.3.5 | 2026-11-06 |
| `@base-ui/react` | 1.9.0 | 2026-10-09 |

These are the registry's latest tags. `create-next-app@16.4.6` installs `react` 19.3.0 and `tailwindcss` 4.3.3, and the skills worked with those.

Confirmed in a browser on 2026-11-25: Tailwind's `transition-transform` covers `translate` and `scale`, and separate delay classes outside the utility layer win over an `animation` shorthand.

Re-pin when any of these moves a major version, or when a source changes a behavior (for example View Transitions leaving experimental in Next.js).

## Sources read

All read on 2026-11-24 through web fetches. "Verbatim" means the fetch returned page text; "summary" means a model summarised part of the page, so that part needs a second look before a rule leans on it. Nothing below is copied; values and attribute names are facts, and prose is paraphrased.

### Base UI (v1.9.0)

Licence: repo is MIT, "Copyright (c) 2019 Material-UI SAS" (github.com/mui/base-ui, LICENSE). Docs site licence not found: treat the docs as reference only and paraphrase.

Pages: base-ui.com/react/handbook/animation (verbatim), and /react/components/ popover, tooltip, menu, select, dialog, accordion, collapsible, tabs, toast. Accordion, Collapsible and Tabs were read in full; the others verbatim for about the first 40k characters, the rest summary (Menu, Select and Toast details marked below).

| Fact | Detail | Used by |
|---|---|---|
| Transitions | Style `[data-starting-style]` (entering) and `[data-ending-style]` (leaving). The handbook recommends transitions over keyframes because a transition can be cancelled midway. | animate-chimp, `rules.md` |
| Keyframes | Use `[data-open]` and `[data-closed]` with `animation`. | animate-chimp |
| Popup parts | Popover, Tooltip, Dialog popups and backdrops carry open, closed, starting-style and ending-style. Menu and Select: same (summary). Tooltip has no backdrop. `data-instant` marks a popup that opens with no animation. | recipes |
| Accordion panel | `data-open`, `data-starting-style`, `data-ending-style` (no `data-closed`). Size variables `--accordion-panel-height` and `--accordion-panel-width`. The page gives no height recipe; write it. | disclosure recipe |
| Collapsible panel | `data-open`, `data-closed`, starting and ending style. `--collapsible-panel-height` and `--collapsible-panel-width`. | disclosure recipe |
| Tabs | Indicator variables `--active-tab-left`, `-right`, `-top`, `-bottom`, `-width`, `-height`. `data-activation-direction` on root, list, tab, indicator and panel. Panel has starting and ending style and `data-hidden`. | tabs recipe |
| Toast | Root has starting and ending style, `data-expanded`, `data-limited`, `data-swiping`, `data-swipe-direction` (up, down, left, right). Variables `--toast-index`, `--toast-offset-y`, `--toast-height`, `--toast-swipe-movement-x` and `-y` on the root; `--toast-frontmost-height` on the viewport. Defaults: `limit` 3, `timeout` 5000 ms, swipe down and right (summary for part). | toast recipe |
| Origin | `--transform-origin` is documented on the Positioner of Popover, Tooltip and Menu (verbatim), Select and Toast (summary). Not on Dialog, Accordion, Collapsible or Tabs. The handbook sets `transform-origin: var(--transform-origin)` on the Popup. | `rules.md` origin rule |
| Unmount | Base UI keeps a popup mounted while its CSS animation or transition runs, then unmounts (or hides, with `keepMounted`) and calls `onOpenChangeComplete(false)`. `actionsRef` exposes `unmount` and `close`; `preventUnmountOnClose()` in `onOpenChange` hands control to you. | animate-chimp |
| Delays | Tooltip trigger `delay` 600 ms, `closeDelay` 0. Provider `timeout` 400 ms: a tooltip opening within that time of a close opens at once ("warm"). Popover trigger `openOnHover` false, `delay` 300. Menu trigger `delay` 100 (summary). | popover and tooltip recipe |
| JS | The handbook shows Motion with `AnimatePresence`. We do not use it (see `rules.md` Q12). | none |

Gaps: `data-state` is not used by Base UI. No Dialog origin variable, so a dialog is centred and not origin-aware.

### Tailwind CSS (v4.3)

Licence: MIT, "Copyright (c) Tailwind Labs, Inc." (github.com/tailwindlabs/tailwindcss, LICENSE).

Pages: tailwindcss.com/docs/ transition-property, transition-behavior, transition-duration, transition-timing-function, transition-delay, animation, theme, scale, translate, will-change (verbatim); hover-focus-and-other-states (first 40k verbatim, rest summary).

| Fact | Detail |
|---|---|
| Defaults | `transition` utilities set duration `var(--default-transition-duration)` = 150ms and timing `var(--default-transition-timing-function)` = `cubic-bezier(0.4, 0, 0.2, 1)`. `ease-in` = `cubic-bezier(0.4, 0, 1, 1)`, `ease-out` = `cubic-bezier(0, 0, 0.2, 1)`, `ease-in-out` = `cubic-bezier(0.4, 0, 0.2, 1)`. |
| Theme namespaces | `--ease-*` and `--animate-*` are theme namespaces. There is no `--duration-*` or `--delay-*` namespace in the theme table: `duration-<number>` takes milliseconds, `duration-(<custom-property>)` and `duration-[...]` take custom values. So duration tokens are plain CSS custom properties used as `duration-(--motion-duration-fast)`. |
| Custom easing and animation | `@theme { --ease-in-expo: cubic-bezier(...) }` gives `ease-in-expo`. `@theme { --animate-wiggle: wiggle 1s ease-in-out infinite; @keyframes wiggle {...} }` gives `animate-wiggle`; keyframes inside `@theme` are emitted when used. `--ease-*: initial` resets the namespace. |
| Transform utilities | `scale-<n>` sets the individual `scale` property (percent), `translate-*` sets `translate`. `will-change-transform` exists; the docs say last resort. |
| Variants | `motion-safe:` is `prefers-reduced-motion: no-preference`; `motion-reduce:` is `reduce`; `starting:` compiles to `@starting-style`; `in-*`, `group-*`, `peer-*`, `data-*` exist. `transition-discrete` sets `allow-discrete`. (summary for the variant mappings) |
| Hover | `hover:` is gated by `@media (hover: hover)` (summary). **Unverified:** that this prevents sticky hover on touch. Test it in a touch emulator, and keep the explicit gate in the recipes until it is confirmed. |
| Scroll-driven animation | No Tailwind utility or docs page found. Write it as plain CSS (`animation-timeline`) or an arbitrary value. |

### Next.js (16.4.6) and React (19.3.1)

Licences: not verified (no licence text on the pages read). Paraphrase only. react.dev root returned 404; only react.dev/reference/react/ViewTransition was read.

Pages: nextjs.org/docs/app/guides/view-transitions (updated 2026-11-18), /getting-started/server-and-client-components (2026-10-05), /api-reference/components/image, /guides/preventing-flash-before-hydration (2026-11-06), nextjs.org/docs/llms.txt; react.dev/reference/react/ViewTransition (first 40k of 70k verbatim).

| Fact | Detail |
|---|---|
| View Transitions | The Next guide says view transitions work in the App Router with no configuration, and that React 19.3 includes `<ViewTransition>` and `addTransitionType`. No `viewTransition` option in `next.config` is listed. |
| Stability | **Unconfirmed.** Neither page labels `<ViewTransition>` stable or experimental. React's examples pin 19.3 canary builds, and one pins `19.3.0`. We have `react` 19.3.1 as `latest`. Check in a browser before using it. |
| What triggers it | Only transitions (`startTransition`, `useTransition`), `<Suspense>` and `useDeferredValue`. A plain `setState` does not. `<Link>`, `router.push()` and `router.replace()` count; browser back and forward skip it. |
| API | `import { ViewTransition } from 'react'`. Props `name`, `enter`, `exit`, `update`, `share`, `default`; callbacks `onEnter`, `onExit`, `onUpdate`, `onShare`. Style with classes through `::view-transition-old(.cls)`, `::view-transition-new(.cls)`, `::view-transition-group(.cls)`. Both docs say to add a `prefers-reduced-motion` rule. Shared-element names must be unique on the page. It waits up to 500 ms for fonts and visible images. |
| Server and client | `'use client'` is needed for state, event handlers, effects, browser-only APIs and custom hooks. Keep the boundary on the smallest interactive leaf and pass server components as `children`. IntersectionObserver and `element.animate` are not named on the page; treat them as browser APIs (inference). |
| Flash before hydration | `useEffect` flashes; a synchronous inline script with `suppressHydrationWarning` avoids it. |
| Images | `priority` is deprecated in Next 16. Use `preload` for a known LCP image, or `loading="eager"`, with `fetchPriority="high"`. Set `sizes` with `fill`. |

### Browser features (MDN, web.dev)

Licence: MDN text is CC-BY-SA 2.5 or later; code samples added on or after 20 August 2010 are CC0 (MDN attribution page). We paraphrase and write our own code. web.dev content licence: not verified.

Baseline status as shown on each MDN page on 2026-11-24:

| Feature | MDN page | Status |
|---|---|---|
| `@starting-style` | /Web/CSS/@starting-style | Newly available (since Aug 2024) |
| `transition-behavior: allow-discrete` | /Web/CSS/transition-behavior | **Limited availability** |
| `interpolate-size`, `calc-size()` | /Web/CSS/interpolate-size, /calc-size | **Limited availability**, experimental |
| `animation-timeline: scroll() / view()`, `animation-range` | /Web/CSS/animation-timeline, /animation-range | Newly available (since Oct 2026) |
| `linear()` easing | /Web/CSS/Reference/Values/easing-function/linear | Widely available (since Dec 2023) |
| View Transitions, same document (`document.startViewTransition`) | /Web/API/Document/startViewTransition | Newly available (since Oct 2025) |
| `@view-transition` (cross document) | /Web/CSS/@view-transition | **Limited availability** |
| Web Animations API: `element.animate`, `finished`, `commitStyles`, `cancel` | /Web/API/Element/animate and the others | Widely available (2020) |
| `prefers-reduced-motion` | /Web/CSS/@media/prefers-reduced-motion | Widely available (Jan 2020) |
| `@media (hover: hover)`, `(pointer: fine)` | /Web/CSS/@media/hover, /pointer | Widely available (Dec 2018) |
| `will-change` | /Web/CSS/will-change | Widely available. Last resort, few elements, add it before the animation and remove it after; not inside `@keyframes`. |
| `animation-fill-mode` | /Web/CSS/animation-fill-mode | Widely available |

Compositor properties: web.dev (web.dev/articles/stick-to-compositor-only-properties-and-manage-layer-count) says only `transform` and `opacity` are compositor-only. **It does not list `filter`.** So `rules.md` Q4 does not list `filter` as compositor-friendly: it allows a small blur for swaps only, as a style choice.

### Craft rules: Emil Kowalski's skills (read, MIT)

Source: github.com/emilkowalski/skills (skills/animate, choreograph, review-animations, improve-animations, find-animation-opportunities, gestures, animation-vocabulary), read 2026-11-24. Licence: MIT, "Copyright (c) 2026 Emil Kowalski". Credit is in `NOTICE.md`. We paraphrase and write fresh text; the values below are facts we adopt, each to be checked against the file before it becomes a token.

Also read on 2026-11-24: `review-animations/STANDARDS.md`, `improve-animations/AUDIT.md`, `improve-animations/PLAN-TEMPLATE.md`, `animate/RECIPES.md` and `choreograph/RECIPES.md`. The per-element durations, scales, travel and stagger delays in `tokens.md` come from the two RECIPES files (keys E-animate-R and E-choreo-R); STANDARDS and AUDIT give the rule list and the blur limit (keys E-std and AUDIT). They define no severity scoring, so the ranking in `rules.md` is our own.

| Topic | What it says (paraphrased) | File |
|---|---|---|
| Gate by frequency | 100+ times a day (shortcuts, command palette): no animation. Tens a day: near-imperceptible only. Occasional (modals, drawers, toasts): standard. Rare or first time: the delight budget. | animate |
| Purpose words | Feedback, spatial consistency, state indication, preventing a jarring change, explanation (marketing and onboarding only), delight (rare tier only). If none applies, do not build it. | animate |
| Tool order | CSS transition, `@starting-style`, CSS animation, WAAPI, then a library for springs and gestures. | animate |
| Easing by role | Enter or exit: ease-out. Moving on screen: ease-in-out. Hover or colour: ease. Constant motion: linear. Never ease-in on UI. | animate |
| Easing values | `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`, `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`. Built-in CSS easings are too weak. | animate |
| Durations | Press feedback 100-160 ms. Tooltips and small popovers 125-200 ms. Dropdowns and selects 150-250 ms. Modals and drawers 200-500 ms. UI under 300 ms except modals, drawers, sheets, toasts. | animate |
| Press scale | `:active { transform: scale(0.97) }`, 160 ms ease-out; subtle range 0.95-0.98. Entrances start at scale 0.9-0.97 with opacity 0, never scale 0. | find-animation-opportunities, animate |
| Stagger | 30-80 ms between items, total under about 300 ms in product UI; first few items only in long lists; marketing or first run 100-150 ms steps. Shrinking gaps read as organic, equal gaps as mechanical. | choreograph |
| Roles and relations | Roles: lead, support, decoration, static. Pair relations: together, overlap, sequence, carry. One entrance per container. Exits are simultaneous. Choreography never blocks interaction. | choreograph |
| Origin | Popovers, menus and tooltips grow from the trigger (`var(--transform-origin)` in Base UI); modals stay centred; never `transform-origin: center` on an anchored popover. | animate |
| Springs | `{ duration: 0.5, bounce: 0.2 }`; bounce 0.1-0.3; none in most UI. Gestures: track 1:1, release with a spring seeded with the release velocity. | animate, gestures |
| Reduced motion | "Gentler, not zero": keep opacity and colour changes, drop movement. Choreography collapses: no delays, no movement, fades kept. Hover motion behind `@media (hover: hover) and (pointer: fine)`. | animate, choreograph, review-animations |
| Keyboard | Keyboard-triggered actions get no animation ("a disqualifier"). Never stagger keyboard-triggered or high-frequency UI. | animate, choreograph, find-animation-opportunities |
| Review | Ten standards (justified motion, frequency, responsive easing, sub-300 ms, origin and no scale 0, interruptibility, GPU-only properties, accessibility, asymmetric enter and exit, cohesion). Fix order: delete, reduce, easing, origin, interruptible, GPU, asymmetric timing, polish, accessibility and cohesion. Output: findings table, verdict Block or Approve. | review-animations |

### Reference only: Animate UI's skill

Source: github.com/imskyleen/animate-ui (skills/animate-ui/SKILL.md), read 2026-11-24 through a page summary. Licence: "MIT + Commons Clause License Condition", "Copyright (c) 2025 Elliot Sutton"; the Commons Clause forbids selling or redistributing the components. **Nothing is copied.** Only these ideas are credited in `NOTICE.md`; the reference files (feel, rules, catalog, tokens) were not opened.

- A motion level dial (subtle, more, expressive), asked only when the request gives no level or feel word; ours is calm, expressive, showpiece.
- Feel words map to fixed values so the same word gives the same result.
- Rules split into must-pass quality rules and tunable style defaults.
- Keyboard navigation animates like pointer navigation, and a control used all day gets the shortest form. This is the opposite of Emil's stance (D5).
- Check frames in the middle of the animation, slow it to 10% in DevTools, trigger twice quickly, and test reduced motion by emulation.

### Research and accessibility

| Source | Facts | Licence |
|---|---|---|
| NN/g, "Executing UX Animations: Duration and Motion Characteristics" (Laubheimer, 2020-02-09), nngroup.com/articles/animation-duration/ | 100-500 ms in general; about 100 ms for simple feedback; 200-300 ms for a substantial change such as a modal; 400 ms only for very large movement; at 500 ms it drags; entrances slightly longer than exits (about 300 in, 200-250 out); ease-out for entrances; too long is more common than too short. | Paraphrase only |
| NN/g, "Skeleton Screens 101" (Tankala, 2023-06-04, reviewed 2026-09-02), nngroup.com/articles/skeleton-screens/ | Under 1 s: no indicator. Skeleton for waits under 10 s, full-page loads only. Spinner for about 2-10 s. Progress bar over 10 s. Shimmer can distract or cause accessibility problems. | Paraphrase only |
| WCAG 2.2 SC 2.2.2 Pause, Stop, Hide (Level A) | Auto-starting moving content lasting over 5 s needs a pause, stop or hide control, unless essential. Auto-updating content needs control of frequency. | W3C document licence |
| WCAG 2.2 SC 2.3.3 Animation from Interactions (Level AAA) | Motion from interaction can be turned off unless essential; techniques C39 and SCR40 (the `prefers-reduced-motion` query). The Understanding page and its errata disagree on whether blur and opacity count as motion. | W3C document licence |
| WCAG 2.2 SC 2.3.1 Three Flashes or Below Threshold (Level A) | No more than three flashes in any one second, or below the flash thresholds. 2.3.2 (AAA) allows none. | W3C document licence |
| WCAG 2.2 SC 1.4.11 Non-text Contrast (Level AA) | 3:1 against adjacent colours for UI components, states and needed graphics. Focus indicators must meet it; hover effects need not. | W3C document licence |

W3C document licence (2023, w3.org/copyright/document-license/): copying and distributing is allowed with a link to the original and the notice; derivative works are not granted. We link and paraphrase; we do not republish the text.

All sources were read through subagent fetches. Where a fetch noted "summary", that part is not yet a verified fact.
