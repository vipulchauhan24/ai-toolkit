# Motion tokens

Version 1. `tokens.css` holds the values; this file says what each is for and where it comes from. A token with no source here does not go in `tokens.css`. Source keys are explained at the end and in `SOURCES.md`.

`tokens.css` is the expressive level. `levels.md` lists the overrides for calm and showpiece.

## Easing

| Token | Value | Use | Source |
|---|---|---|---|
| `--ease-out-strong` | `cubic-bezier(0.23, 1, 0.32, 1)` | Anything entering or leaving. The default. | E-animate |
| `--ease-in-out-strong` | `cubic-bezier(0.77, 0, 0.175, 1)` | Something already on screen that moves or morphs: tab indicator, a reposition. | E-animate |
| `--ease-drawer` | `cubic-bezier(0.32, 0.72, 0, 1)` | Sheets and drawers. | E-animate |
| `--ease-hover` | `ease` | Hover and colour changes. | E-animate |
| `--ease-spring` | `linear(...)`, 30 points | Springy settles on gestures and release. Made by `scripts/spring_curve.py --duration 0.5 --bounce 0.2 --points 30`. Pair with `--motion-duration-spring`. | E-animate (spring values), derived |
| (none) | `linear` | Constant motion only: a spinner, a hold-to-confirm fill. Use Tailwind's `ease-linear`. | E-animate |

Never use `ease-in` on UI. Emil's reason: it starts slow, so the interface feels late to respond.

## Duration

Durations are plain variables. In Tailwind: `duration-(--motion-duration-popup)`.

| Token | Value | Use | Source |
|---|---|---|---|
| `--motion-duration-color` | 150ms | Hover and colour changes. | TW default duration (no source gives a colour value) |
| `--motion-duration-press` | 160ms | Button press and release. | E-find, E-animate-R |
| `--motion-duration-tooltip` | 125ms | Tooltips. Warm tooltips open at 0ms through Base UI's `data-instant`. | E-animate-R, BUI |
| `--motion-duration-popup` | 200ms | Popover, menu, select, dropdown, accordion and collapsible panels. | E-animate-R |
| `--motion-duration-modal` | 250ms | Dialog panel and its backdrop. | E-animate-R |
| `--motion-duration-tab` | 250ms | Tabs indicator. | E-animate-R |
| `--motion-duration-toast` | 400ms | Toast in and out (the one documented case above 300ms with `ease`). | E-animate-R, E-std |
| `--motion-duration-sheet` | 500ms | Bottom sheets and side drawers with `--ease-drawer`. | E-animate-R |
| `--motion-duration-reveal` | 600ms | Hero entrance and scroll reveals. Expressive and showpiece only. | E-choreo-R, E-animate-R |
| `--motion-duration-spring` | 506ms | Settle time of `--ease-spring`. Regenerate it when the spring changes. | derived (`spring_curve.py`) |

Exits run shorter than entrances. NN/g's example is 300ms in and 200 to 250ms out. The tokens above are entrance values; an exit uses about three quarters of them, and Base UI waits for either.

## Scale

| Token | Value | Use | Source |
|---|---|---|---|
| `--motion-scale-press` | 0.97 | `:active` on buttons and pressable cards. Range 0.95 to 0.98. | E-find, E-std |
| `--motion-scale-popup-from` | 0.95 | Starting scale of popovers, menus and selects, with opacity 0. | E-animate-R |
| `--motion-scale-tooltip-from` | 0.97 | Starting scale of tooltips. | E-animate-R |
| `--motion-scale-modal-from` | 0.96 | Starting scale of dialogs, which stay centred. | E-animate-R |
| `--motion-scale-hover` | 1.05 | Ceiling for a hover scale, behind the hover gate. Calm uses none. | E-std (example value) |

Nothing starts from scale 0. Emil: start at 0.9 to 0.97 with opacity 0.

## Swap

| Token | Value | Use | Source |
|---|---|---|---|
| `--motion-blur-swap` | 2px | Blur that bridges a crossfade between two states. Never above 20px. | E-animate-R, E-std |
| `--motion-opacity-swap` | 0.7 | Opacity of the blurred state. | E-animate-R |

## Travel

| Token | Value | Use | Source |
|---|---|---|---|
| `--motion-travel-sm` | 6px | Support elements in a choreography. | E-choreo-R |
| `--motion-travel-md` | 8px | List and grid item entrances. | E-animate-R |
| `--motion-travel-hero` | 10px | Hero text entrance. | E-choreo-R |
| `--motion-travel-lg` | 12px | Lead element in a choreography. | E-choreo-R |

## Stagger

| Token | Value | Use | Source |
|---|---|---|---|
| `--motion-stagger-step` | 50ms | Gap between items in a group. The range is 30 to 80ms. | E-animate-R, E-choreo |
| `--motion-stagger-max` | 5 | Items beyond the fifth share the fifth's delay, so the total stays near 300ms. | E-choreo-R |
| `--motion-delay-hero-support` | 120ms | Delay of the supporting paragraph in a hero. | E-choreo-R |
| `--motion-delay-hero-action` | 200ms | Delay of the buttons in a hero. | E-choreo-R |

Equal gaps read as mechanical and shrinking gaps as organic (Emil, choreograph). The hero delays shrink: 120ms, then 80ms.

## Reduced motion

Under `prefers-reduced-motion: reduce`, `tokens.css` sets every scale to 1, every travel to 0px, blur to 0px, swap opacity to 1 and every stagger and hero delay to 0ms. Durations stay. So an animation built from these tokens keeps its fade and loses its movement: gentler, not none. Source: E-animate, E-choreo, WCAG 2.3.3 (C39).

## Not tokens

- Exit durations: a rule (`rules.md`, S4), not a value.
- Spring bounce: 0.1 to 0.3 (E-animate); the level sets the cap.
- Level budgets: `levels.md`.

## Source keys

| Key | Source (details in `SOURCES.md`) |
|---|---|
| E-animate | Emil Kowalski, `skills/animate/SKILL.md` |
| E-animate-R | Emil Kowalski, `skills/animate/RECIPES.md` |
| E-choreo | Emil Kowalski, `skills/choreograph/SKILL.md` |
| E-choreo-R | Emil Kowalski, `skills/choreograph/RECIPES.md` |
| E-find | Emil Kowalski, `skills/find-animation-opportunities/SKILL.md` |
| E-std | Emil Kowalski, `skills/review-animations/STANDARDS.md` |
| TW | Tailwind CSS v4.3 docs |
| BUI | Base UI v1.9 docs |
| NNg | NN/g, "Executing UX Animations" |
| WCAG | W3C WCAG 2.2 Understanding documents |
| MDN | MDN Web Docs |
| web.dev | web.dev, "Stick to compositor-only properties" |
| AUDIT | Emil Kowalski, `skills/improve-animations/AUDIT.md` |
| Animate UI | Animate UI's skill: ideas only, nothing copied (see `NOTICE.md`) |
| Base UI handbook | base-ui.com, Animation handbook |
| Next.js | nextjs.org documentation |
| levels.md | this plugin's `levels.md` |
