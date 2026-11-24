# Kit research pass: sources and candidates

Research done on 2026-11-17 by fetching each page. Nothing here is an entry yet. A row marked "not fetched" has not been read, so its licence and facts are unconfirmed. Page text was read through a summarising fetch tool, so quote a page directly before relying on a number.

## Policy decisions from this pass

1. **MDN code is treated as technique only.** MDN says code samples are CC0 (added after 2010-08-20) or MIT (before), but also that since December 2020 "there is no way to determine which code-sample license applies to a given sample". MDN prose is CC-BY-SA 2.5 or later, which is share-alike. So entries cite MDN with `took: technique` and the code is written fresh (`licence: own`). No MDN text is copied.
2. **GSAP is excluded.** It is free for commercial use, but it is not open source: Webflow keeps ownership, and the licence covers use, not redistribution. It cannot be vendored into an MIT kit.
3. **Motion+ items are excluded.** The Motion library is MIT, but its "magnetic pull" component is listed under Motion UI, which is the paid tier. The first twelve entries need no library at all: CSS and a few lines of vanilla JS cover them.
4. **Research writing is citation-only.** NN/g and WCAG pages inform budgets and limits and are paraphrased. No code is taken from them.

## Source register

| Source | Licence found | Confirmed how | Use |
|---|---|---|---|
| MDN | Prose CC-BY-SA 2.5+. Code CC0 or MIT, per sample, not determinable | MDN attribution page | Technique only |
| web.dev | Text CC BY 4.0, code Apache-2.0 | Notice on web.dev/examples, via search result | Technique, or code with credit |
| developer.chrome.com | **Not confirmed.** An archived GitHub mirror lists Apache-2.0 | Search result only | Technique only until confirmed |
| scroll-driven-animations.style | Apache-2.0 for the whole site | Site homepage. No repository is linked; source is by view-source | Technique, or code with credit |
| Codrops `MagneticButtons` repo | MIT | README licence line. The Codrops licensing page returned 403, so site-wide terms are unconfirmed | Code only from repos that carry their own MIT file |
| Motion library | MIT | Repository page | Not needed for the first twelve |
| Carbon (IBM) | Apache-2.0 | Repository page. The motion docs page states no licence | Duration and easing values |
| CodePen | Public pens MIT by default, private pens unlicensed | CodePen licensing docs, via search | Check each pen is public and its author has not stated otherwise |
| GSAP | Webflow standard licence, not open source | gsap.com/standard-license | Excluded |
| NN/g, W3C WCAG | Copyright, not open | Not checked | Cite and paraphrase only |
| Material Design 3 | Not read: the page needs JavaScript and returned only a title | Fetch | Skipped. Carbon covers the same ground |

## Facts gathered

- **Durations (NN/g):** about 100 ms for small feedback, 200 to 300 ms for modals and similar, up to 400 ms for large movement, avoid 500 ms and over. Entering takes slightly longer than leaving. Ease-out to enter, ease-in to leave, avoid linear. Frequent animation should be shorter.
- **Carbon duration tokens:** 70, 110, 150, 240, 400 and 700 ms (`fast-01` to `slow-02`). Productive standard curve `cubic-bezier(0.2, 0, 0.38, 0.9)`, entrance `cubic-bezier(0, 0, 0.38, 0.9)`, exit `cubic-bezier(0.2, 0, 1, 0.9)`. Expressive curves are also listed.
- **Scroll-driven animations (Chrome docs):** `animation-timeline: scroll()` and `view()`, `animation-range` (for example `entry 25% cover 50%`), duration must be `auto`, `animation-timeline` must come after the `animation` shorthand, animate `transform` not `width`. The page lists support as Chrome 115, Edge 115, Firefox 159 and Safari 26.
- **View transitions (MDN):** `document.startViewTransition(callback)`, the `::view-transition-*` pseudo-elements, `view-transition-name`. The page gives no support table and no reduced-motion advice, so both must come from another source.
- **`@property` (MDN):** Baseline "Newly available" since July 2024.
- **`:focus-visible` (MDN):** Baseline widely available since March 2022. Focus indicators need at least 3:1 contrast (WCAG 1.4.11).
- **`prefers-reduced-motion` (MDN):** Baseline widely available since January 2020. Replace motion with a gentler effect such as a fade. Removing all animation is not required.
- **WCAG 2.3.3 (AAA):** interaction-triggered motion, including parallax, must be able to be disabled unless essential.
- **Skeletons (NN/g):** skip under 1 second, suitable up to about 10 seconds, use a progress bar beyond that. Shimmer can be distracting or an accessibility problem. Do not show an empty page frame as a skeleton.

## The first twelve: candidates

`Intensity` is my proposal for the lowest dial setting that may use the effect.

| Id | Kind | Intensity | Needs JS | Primary source | Status |
|---|---|---|---|---|---|
| press-scale | press | calm | no | MDN `:active` (not fetched); NN/g 100 ms; Carbon `fast-01` | Fetch MDN page |
| hover-lift | hover | calm | no | MDN `@media (hover)` (not fetched); Carbon `moderate-01` | Fetch MDN page |
| link-underline | hover | calm | no | MDN `background-size` or `text-decoration` (not fetched) | Fetch MDN page |
| focus-ring | focus | calm | no | MDN `:focus-visible`; WCAG 1.4.11 | Sources ready |
| reveal-on-scroll | reveal | expressive | no | Chrome docs `view()`; scroll-driven-animations.style "Image Reveal Effects" | Sources ready. Confirm the Chrome docs licence |
| stagger-children | reveal | expressive | no | MDN `animation-delay` (not fetched); Motion stagger docs for the `from` semantics (idea only) | Fetch MDN page |
| scroll-progress | scroll-linked | expressive | no | Chrome docs `scroll()`; scroll-driven-animations.style "Reading Progress Indicator" | Sources ready |
| parallax-image | parallax | showpiece | no | scroll-driven-animations.style (demo to pick, not yet opened); WCAG 2.3.3 | Open the demo list. Needs a reduced-motion rule |
| view-transition | transition | expressive | yes, one line | MDN View Transition API | Need a support source (web.dev or Can I Use) and a reduced-motion source |
| count-up | text | expressive | decide | MDN `@property`; community write-ups only | Weak: no primary source for the number display. CSS-only prints no thousands separators, JS can use `Intl.NumberFormat`. Decide, or swap the entry |
| skeleton-shimmer | loading | calm | no | NN/g skeleton screens; MDN gradients (not fetched) | Fetch MDN page |
| magnetic-button | hover | showpiece | yes | Codrops `MagneticButtons` (MIT) | Read the repo code: whether it uses a library is unknown |

## Open items before writing entries

1. **`shipped-by` is unverified for every candidate.** The fetch tool reads page text and cannot see hover or scroll behaviour. Each product needs an observation in a real browser. Options: you check, or I drive a browser with Playwright.
2. **Confirm the developer.chrome.com licence**, or use a web.dev page that covers the same ground.
3. **A tokens file.** Every entry reads `--duration-*` and `--ease-*`. The kit needs one place that defines them, with Carbon's values as the starting set. This is a decision for you.
4. **Fetch the missing MDN pages** (`:active`, `@media (hover)`, `background-size`, `animation-delay`, gradients).
5. **Fix count-up and parallax-image** as described in the table.
