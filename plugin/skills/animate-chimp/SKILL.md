---
name: animate-chimp
description: >-
  Adds or fixes the motion of one element or one component in a React, Next.js
  (App Router), Base UI and Tailwind CSS v4 project, and writes the code: button
  press, links, focus, card hover, popovers, tooltips, menus, selects, dialogs,
  accordions, tab indicators, toasts, label swaps, scroll progress, parallax
  images, count-up numbers and route transitions. It installs the project's
  motion tokens, decides whether the element should move at all, picks the
  cheapest tool in the stack, and proves the result with a check script. Use
  when the user says "animate this button", "add a hover effect", "make this
  dropdown open smoothly", "make the modal animate", "add a transition to the
  accordion", "install the motion tokens" or "this animation feels off". Not for
  several elements moving together (use choreograph-chimp), not for reviewing
  motion (use review-animations-chimp).
license: MIT
compatibility: Targets Next.js 16.4, React 19.3, Tailwind CSS 4.3 and @base-ui/react 1.9 (pinned 2026-11-24). Needs Python 3.8 or newer (standard library only) to run the check script; without it the skill stops and asks the user to set it up. No network needed.
metadata:
  author: vipulchauhan24
  version: "0.0.5"
  category: motion
allowed-tools: Bash(python3:*) Bash(python:*) Bash(py:*) Read Write Edit Glob Grep Skill
---

# Animate Chimp

Gives one element or one component motion that looks designed rather than generated: the right amount, values taken from tokens, accessible, and smooth. The skill's job is judgement first (should this move at all?) and code second.

No animation library. Motion comes from CSS transitions and keyframes, Tailwind utilities, Base UI's animation data attributes, `@starting-style`, scroll-driven animation, the View Transition API and the Web Animations API.

## When to use

- The user wants one element or component to move: a press, a hover, a popup opening, a panel expanding, a toast arriving, a label changing.
- The user wants the motion tokens installed or updated in `app/globals.css`.
- An animation exists and feels wrong (too slow, stretches, starts from nothing), and it is one element.

## When not to use

- Several elements move on the same event (a hero entrance, a staggered grid, sections revealing on scroll, a list adding items) -> use choreograph-chimp.
- Reviewing or auditing motion that already exists -> use review-animations-chimp.
- Choosing colours, type or the motion level for the project -> use designer-chimp.
- A project with another framework or an animation library the user wants kept. Stop and say so (Step 1).

## Inputs

| Input | Required | Notes |
|---|---|---|
| Target | Yes | The element or component, as a path, a name or pasted code. If missing, ask once. |
| Feel | No | A word such as "calm" or "snappy", or a reference. Maps to the motion level, not to raw values. |
| Level | No | `calm`, `expressive` or `showpiece`. Default: read from `.agent/DESIGN.md`; with none, expressive, and the reply says so. |

## Critical rules

- **Read the rules first.** Load [rules.md](references/rules.md) and [tokens.md](references/tokens.md) before writing code. A Q rule miss is a bug.
- **Never invent a value.** Easing, duration, scale, travel and blur come from the tokens. A value the tokens lack is a question for the user, not a guess.
- **Never remove or replace another animation library.** If the target uses one, stop and report it. A new library needs the user's approval: name the need, the library and the cost, and wait.
- **Change only the target.** Do not restyle neighbouring components or reformat files.
- **Keep components on the server.** `'use client'` goes on the smallest file that needs it.
- **No hover transform without the gate**, no `transition-all`, no `ease-in`, no scale from 0.

## Instructions

### Step 1: Check the tools and the project

**Tools first.** Before reading or writing anything, run `python3 --version` (Windows: `py -3 --version`). If Python 3.8 or newer is not there, stop: name what is missing, ask the user to set it up, and wait. Do not install it, do not check by hand, and change no file. The same applies to any other tool the task needs (for example `git`, `node` or `npm`). Give the minimum version where there is one. If the setup-chimp skill is available, point the user to it for install steps.

Read `package.json`. Confirm `next`, `react` and `tailwindcss` (version 4). `@base-ui/react` is needed only for the Base UI recipes (popover, tooltip, menu, select, dialog, disclosure, tabs, toast): without it, continue with the others and stop for those.

- If a different animation library is present (`framer-motion`, `motion`, `gsap`, `react-spring` and similar) and the target uses it, or the project is not React and Next.js, stop. Say what you found and ask whether to continue with CSS and Base UI only. Never remove anything. `tw-animate-css` alone is fine if none of its classes (`animate-in`, `fade-in-*`, `slide-in-from-*`) are on the target.
- If Tailwind is version 3, stop and say the skill needs version 4.
- Note the versions; the skill was written for the ones in the `compatibility` field.

### Step 2: Read the level

Look in `.agent/DESIGN.md` (or a `DESIGN.md` in the project root) for the line "Motion level:" in Elevation & Depth. That wins. With none, use expressive and say so. A level the user names in the request applies only to the target, unless they confirm it is a project-wide change; do not rewrite the token block for a one-element request. The level sets the budgets in [levels.md](references/levels.md).

### Step 3: Gate: should it move?

Answer in this order, and keep the answers for the reply:

1. **Frequency.** How often is it seen? Get it from the spec or `.agent/DESIGN.md`, or ask once. 100 or more times a day (shortcuts, command palette): no motion. Tens a day: near-imperceptible only. Occasional: standard. Rare: room for delight, within the level.
2. **Purpose.** Name one: feedback, spatial consistency, state indication, preventing a jarring change, explanation (marketing and onboarding only) or delight (rare tier only). No purpose, no motion.
3. **Level.** Is the effect allowed (parallax, route transition, scroll-linked, hover scale)? If not, do not build it. Say so, offer the allowed alternative, and ask. Build the over-budget version only after the user approves in the reply, and state that approval in the reply. Only the scripted budgets (`M005`, `M012`, `M016`, `M019`) can be waived in the check, with `--waive <code>`; the others (parallax, hover scale, text effects) are approved in the reply alone.

If the gate says no and the user asked explicitly, build the shortest correct form and say why it is short. If the request was open ("make it feel alive") and the gate says no, finish with no motion and explain.

### Step 4: Install or update the tokens

If Step 3 ended in no motion, skip this step. Otherwise find the CSS entry file (`app/globals.css`, `src/app/globals.css` or `styles/globals.css`; note the path, you use it in Step 7) and look for the marker `/* motion tokens v1 */` (expressive), or `/* motion tokens v1 calm */` or `/* motion tokens v1 showpiece */`. If there is no CSS entry file, ask where the Tailwind import lives.

- Present, current version and the project's level: change nothing.
- Missing: read [tokens.css](assets/tokens.css) and insert it after `@import "tailwindcss";`. Do not touch any other rule in the file.
- Older version, or the marker names a different level than the project's level from Step 2 (`.agent/DESIGN.md`, or the default): replace the block with the current one. A level the user named only for this target is a choice for the reply; do not rewrite the block for it, and pass the project's level to the check.
- Level other than expressive: apply the override table in [levels.md](references/levels.md): change the listed values, delete the two rows marked remove, and write the level into the first line.

The recipes use the project's colour variables (`--color-primary`, `--color-border` and similar). Search the CSS entry file for them. If one a recipe needs is missing, ask which to use; do not invent one.

If the user only asked for the tokens, skip Step 3, install them here, run Step 7 on the CSS entry file, then Step 8.

### Step 5: Pick the recipe and the tool

Find the matching recipe in the table under Bundled resources and read it. Use the cheapest tool in the stack that works, in this order:

1. Tailwind transition classes.
2. Base UI data attributes (`data-starting-style`, `data-ending-style`, `data-open`).
3. `starting:` or `@starting-style`.
4. CSS keyframes or scroll-driven animation.
5. The Web Animations API in a small client component.
6. View Transitions (showpiece only, and only if confirmed available).

No recipe fits: build from the rules and the nearest recipe, and say which one you adapted.

Base UI ships its docs inside the package, at `node_modules/@base-ui/react/docs/react/`. Read the component's page when a recipe says so or an attribute is unclear.

### Step 6: Write the code

Take every property, easing, duration, scale, travel and blur from the tokens. Follow the recipe's code. In a `transition-[...]` list, name each property by its Tailwind v4 name: `translate-*` and `scale-*` set the `translate` and `scale` properties, not `transform`. Then add:

- The reduced-motion path (the tokens collapse by themselves for scale, travel, blur and stagger; slides in percent, springs, scroll-driven animation and view transitions need their own branch).
- The hover gate on any hover transform.
- A visible focus ring that is not animated.

Edit the target only. Add motion, not design: do not add a hover colour, state or style the element does not already have; if a recipe needs one, ask first. A request that names the effect ("give these links a hover colour") is already that approval. Put `'use client'` on the smallest file that needs state, a handler or a browser API. A recipe that is plain CSS (scroll progress, parallax, count-up, route transition) goes at the end of the CSS entry file, below the token block, scoped by its class.

### Step 7: Check

Run the script on every file you changed, and on the CSS entry file from Step 4. List each file once. Before a scroll-linked recipe, search the project for `animation-timeline` and include those files, so the scroll budget counts effects that already exist:

`<skill dir>` is the folder that holds this `SKILL.md`. Run the command from the project, and give the script's full path:

```bash
python3 "<skill dir>/scripts/check_motion.py" <changed files> <css entry file> --level <level> --globals <css entry file>
```

On Windows use `py -3`. Fix every `ERROR` in code you wrote. A finding in code you did not write (the user's own CSS, a `tw-animate-css` import) is reported in the reply, not fixed: do not change files outside the target. Look at every `WARN`; keep a warning only when the code is right as written, and say so in the reply. Run it again until it prints `OK` and every warning is reviewed. If the same `ERROR` survives two reruns, stop and report it: do not loop, and do not waive it yourself. 

If the user approves something over budget, rerun with `--waive <code>` and state the waiver in the reply.

### Step 8: Reply

Say, in this order and briefly:

1. The level used, and whether it came from `.agent/DESIGN.md`, the user or the default.
2. The gate: frequency tier, purpose, and the result.
3. The recipe used and the files changed.
4. The tokens used.
5. That typecheck and lint were not run by this skill. What to check by eye: the procedures from the recipe, from [rules.md](references/rules.md) (F, I, J, L, and R for a load entrance with `cacheComponents`). Say plainly what you could not verify without a browser. If the recipe's **Browser status** is not "Seen" for the form you used, say that this code has not been proven in a browser.

## Output

Edited components and, when needed, an updated `app/globals.css`. No new files unless a recipe needs a small client component. The reply follows Step 8.

## Examples

### Example 1: buttons on the portfolio

**User says:** "add a press effect to all the buttons"

**Actions:**
1. Step 1: Next.js 16, React 19, Tailwind 4, Base UI present; no other animation library.
2. Step 2: `.agent/DESIGN.md` says "Motion level: expressive".
3. Step 3: tens a day, purpose feedback: pass, shortest form.
4. Step 4: tokens block missing; insert `tokens.css` after the Tailwind import.
5. Steps 5 to 6: press recipe: `transition-transform ease-out-strong duration-(--motion-duration-press) active:scale-(--motion-scale-press)` on the shared `Button` component.
6. Step 7: `check_motion.py` prints `OK`.

**Result:** one component edited, one block added to `app/globals.css`, and a reply that says to hold a button down and release it to check the return.

### Example 2: a command palette that was animated

**User says:** "make the command palette open smoothly"

**Actions:**
1. Step 3: the palette is a keyboard shortcut used many times a day: frequency tier "100 or more".
2. The gate says no motion. The user asked explicitly, so build the shortest form: a 125ms opacity fade (`--motion-duration-tooltip`), no scale, no slide. Step 4 installs the token block first, since the fade uses a token.
3. Reply: "Added a 125ms fade only. A palette opened from the keyboard many times a day should feel instant, so I kept it as short as it can be."

**Result:** a minimal fade, and the reason it is not more.

### Example 3: an accordion that stretches its text

**User says:** "the experience accordion looks janky when it opens"

**Actions:**
1. Read the recipe for disclosures. The panel animates `height` with a fixed value and padding on the panel itself.
2. Switch to `h-(--accordion-panel-height)`, `data-starting-style:h-0`, move the padding to an inner div, add the reduced-motion class.
3. Step 7: `check_motion.py` prints `OK`; the height transition passes because the panel variable is used.

**Result:** the panel opens without a jump, and the reply asks the user to open and close it twice quickly.

## Bundled resources

Read only the recipe you need.

| File | Load when |
|---|---|
| [references/rules.md](references/rules.md) | The motion rules: before any other step |
| [references/levels.md](references/levels.md) | The limits for calm, expressive and showpiece |
| [references/tokens.md](references/tokens.md) | What each token is for |
| [assets/tokens.css](assets/tokens.css) | The token block, to install or compare |
| [scripts/check_motion.py](scripts/check_motion.py) | The check step |
| [references/NOTICE.md](references/NOTICE.md) | Only if asked where the rules come from |
| [references/recipes/press.md](references/recipes/press.md) | Buttons, icon buttons and pressable cards |
| [references/recipes/link.md](references/recipes/link.md) | Text links and hover colour |
| [references/recipes/focus.md](references/recipes/focus.md) | Any focusable control, or a focus ring that is wrong |
| [references/recipes/card-hover.md](references/recipes/card-hover.md) | Cards that lift, zoom an image or press |
| [references/recipes/popover-tooltip.md](references/recipes/popover-tooltip.md) | Base UI Popover or Tooltip |
| [references/recipes/menu-select.md](references/recipes/menu-select.md) | Base UI Menu or Select |
| [references/recipes/dialog.md](references/recipes/dialog.md) | Base UI Dialog, including a side panel |
| [references/recipes/disclosure.md](references/recipes/disclosure.md) | Base UI Accordion or Collapsible |
| [references/recipes/tabs-indicator.md](references/recipes/tabs-indicator.md) | Base UI Tabs and the moving marker |
| [references/recipes/toast.md](references/recipes/toast.md) | Base UI Toast |
| [references/recipes/swap.md](references/recipes/swap.md) | A label or icon that changes in place |
| [references/recipes/scroll-progress.md](references/recipes/scroll-progress.md) | A reading progress bar |
| [references/recipes/parallax-image.md](references/recipes/parallax-image.md) | A hero image that moves with scroll (showpiece only) |
| [references/recipes/count-up.md](references/recipes/count-up.md) | A stat that counts up |
| [references/recipes/route-transition.md](references/recipes/route-transition.md) | A shared image between routes (showpiece only) |

## Troubleshooting

**Error:** `check_motion.py` prints `M007` on a file that only fades.
**Cause:** the file also moves something: a `translate-*`, `scale-*`, a transform keyframe or `element.animate`.
**Solution:** add a `motion-reduce:` branch, or build the movement from the `--motion-*` tokens, which collapse under reduced motion.

**Error:** `M011` says the token block is missing or for another level.
**Cause:** `app/globals.css` has no marker, an old version, or a level that differs from `--level`.
**Solution:** redo Steps 2 and 4, or pass the project's `--level`.

**Error:** `python3` is not found.
**Cause:** Python is not installed or is called `py` (Windows).
**Solution:** try `py -3`. With none, stop and ask the user to set up Python 3.8 or newer (setup-chimp, if available, has the steps).

**Error:** the popup grows from its centre, or from nothing.
**Cause:** `origin-(--transform-origin)` is missing from the Popup, or the scale starts at 0.
**Solution:** follow the popover recipe: origin from the Positioner's variable, scale from `--motion-scale-popup-from`.

**Error:** Tailwind does not generate `duration-(--motion-duration-popup)`.
**Cause:** the token block was not added to the CSS file Tailwind builds, or `@theme static` was changed to `@theme`.
**Solution:** put the block in the file that holds `@import "tailwindcss";` and keep `static`.
