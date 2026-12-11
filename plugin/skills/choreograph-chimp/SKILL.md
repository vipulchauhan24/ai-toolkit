---
name: choreograph-chimp
description: >-
  Plans and writes the motion for several elements that move on the same event
  in a React, Next.js (App Router), Base UI and Tailwind CSS v4 project: a grid
  or list stagger, list items added
  and removed, a view swapping inside a container, and the steps of a flow. It
  gives each element a role, chooses how each pair relates, writes a timeline
  table and checks it against the motion level before any code, then implements
  it in CSS and proves it with a check script. Use when the user says "stagger
  these cards", "make the list animate when items are added", "choreograph the page load" or "make the
  page load feel designed". Not for one element's own easing, duration or origin
  (use animate-chimp), not for reviewing motion (use review-animations-chimp).
license: MIT
compatibility: Targets Next.js 16.4, React 19.3, Tailwind CSS 4.3 and @base-ui/react 1.9 (pinned 2026-11-24). Needs Python 3.8 or newer (standard library only) to run the check script; without it the skill stops and asks the user to set it up. No network needed.
metadata:
  author: vipulchauhan24
  version: "0.0.6"
  category: motion
allowed-tools: Bash(python3:*) Bash(python:*) Bash(py:*) Read Write Edit Glob Grep Skill
---

# Choreograph Chimp

Coordinates motion across a group: which element leads, which follows, who stays still, and in what order and timing.

## When to use

- A grid or list of cards should enter together.
- Items are added to or removed from a list, or two views swap inside one container.
- A multi-step flow moves forward and back.

## When not to use

- One element's easing, duration, origin or press -> use animate-chimp.
- Reviewing or auditing motion that exists -> use review-animations-chimp.
- Picking the project's motion level -> use designer-chimp.
- A project with an animation library the user wants kept: stop and say so (Step 1).

## Inputs

| Input | Required | Notes |
|---|---|---|
| Event | Yes | What triggers the motion: page load, scroll, an item added, a step change. |
| Elements | Yes | The files or components involved. If missing, ask once. |
| Level | No | `calm`, `expressive` or `showpiece`. Default: from `.agent/DESIGN.md`; with none, expressive, and the reply says so. |

## Critical rules

- **Read the rules first.** Load [rules.md](references/rules.md), [levels.md](references/levels.md) and [tokens.md](references/tokens.md). Q7 and S7 matter most here.
- **Timeline before code.** The table in Step 4 is written, and checked against the level, before any file changes.
- **The first viewport's main heading is never at opacity 0** (Q7). Other above-the-fold text may start hidden only when a CSS animation on the same element brings it in.
- **One entrance per container.** Never animate a parent and stagger its children together.
- **A return is not a first visit.** With `cacheComponents: true` in `next.config`, a load entrance replays when the reader comes back to the page. Use the once-per-document wrapper in [references/patterns.md](references/patterns.md#once-per-document-load); a client wrapper that only switches animation off is allowed by Q11.
- **Never stagger keyboard-triggered or high-frequency UI**: menus, tabs, lists the user works in all day.
- **Never invent a value.** Gaps, delays, travel and durations come from the tokens.
- **Never remove or replace another animation library.** A new one needs the user's approval.

## Instructions

### Step 1: Check the tools, the project, the level and the tokens

**Tools first.** Before reading or writing anything, run `python3 --version` (Windows: `py -3 --version`). If Python 3.8 or newer is not there, stop: name what is missing, ask the user to set it up, and wait. Do not install it, do not check by hand, and change no file. The same applies to any other tool the task needs (for example `git`, `node` or `npm`). Give the minimum version where there is one. If the setup-chimp skill is available, point the user to it for install steps.

Read `package.json`: Next.js, React, Tailwind 4 and `@base-ui/react`. Read `next.config` for `cacheComponents`.

- Another framework, or Tailwind 3: stop and report it.
- An animation library (`framer-motion`, `motion`, `gsap`, `react-spring`) in use on the elements to be animated: stop, report it, and ask whether to continue with CSS only. Never remove it. `tw-animate-css` alone is fine if none of its classes (`animate-in`, `fade-in-*`, `slide-in-from-*`) are on those elements.

Read the level from `.agent/DESIGN.md`, or a root `DESIGN.md` ("Motion level:" in Elevation & Depth). With none, use expressive and say so.

Check the CSS entry file for the marker `/* motion tokens v1 */` (expressive) or `/* motion tokens v1 calm */`, `/* motion tokens v1 showpiece */`. If it is missing, older, or names a different level than the one you read, install it yourself unless the user objected: read [tokens.css](assets/tokens.css), apply the override table in [levels.md](references/levels.md) for the level, and insert it after `@import "tailwindcss";`. Say that you did.

### Step 2: List every element that moves

Read the files and list each element that will move on the event, with `file:line`. Include elements that must stay still, so the plan names them.

### Step 3: Give each element a role and each pair a relation

Roles: **lead** (moves first and furthest), **support** (follows with smaller motion), **decoration** (fades in place, or does not move), **static** (does not animate).

Relations for each pair: **together**, **overlap** (a stagger), **sequence** (one finishes first; only when overlap would look wrong), or **carry** (animate the parent so the children follow; then the children do not animate).

Apply the gate from [rules.md](references/rules.md) (S1, S2) to the whole group. If the group is seen all day, or has no purpose, say so and stop with no motion.

### Step 4: Write the timeline and check it

Read the pattern for the case in [references/patterns.md](references/patterns.md) (grid stagger, list add and remove, view swap, steps). Write the timeline table from the end of that file in your working notes, then check it against the level:

- [ ] Every duration is at most the level's longest duration; an exit is no longer than its entrance, and shorter where the pattern shortens it.
- [ ] List and grid items: the gap is within the level's stagger range.
- [ ] Every Movement cell is a token and at most the level's item travel. At calm, entrances are fade only; the grid stagger keeps the 30ms step; list add and remove drop the translate.
- [ ] No spring, parallax, text effect, view transition or hover scale beyond what the level allows.
- [ ] One entrance per container; exits go together.
- [ ] The main heading is never at opacity 0; other first-viewport text starts hidden only with a CSS animation on the same element; every effect ends visible when its animation is off (Q7, Q15).
- [ ] Scroll-linked effects are within the level's budget (none at calm, one at expressive, three at showpiece).
- [ ] Reduced motion is planned: fades kept, movement and delays dropped.

If a line fails, change the plan before writing code. Over budget needs the user's say-so.

### Step 5: Write the code

Implement in CSS, in this order of preference:

1. Time-based entrances: the shared keyframes and `animate-*` classes from the patterns file, with a per-item `--i` for stagger.
2. An `IntersectionObserver` client wrapper only where CSS cannot do it. Keep it small, and keep the content visible by default: script adds the hidden state, and a `<noscript>` rule or the reduced-motion branch leaves it shown.

Add the shared CSS from the patterns file to `app/globals.css` once, under the marker `/* motion keyframes v1 */` (replace an older one). Keep components on the server; put `'use client'` only on a small wrapper that needs state, a handler or a browser API. Edit the listed elements only.

### Step 6: Check

`<skill dir>` is the folder that holds this `SKILL.md`. Run the command from the project, and give the script's full path:

```bash
python3 "<skill dir>/scripts/check_motion.py" <changed files> app/globals.css --level <level> --globals app/globals.css
```

On Windows use `py -3`. Fix every `ERROR`, read every `WARN`, and run again until it prints `OK`. 

### Step 7: Reply

Say, briefly:

1. The level, and whether it came from `.agent/DESIGN.md` or the default.
2. The timeline table, with the total length and the budget check.
3. What does not move, and why.
4. What to check by eye: procedures J (view source and JavaScript off), I (trigger twice), L and, with `cacheComponents`, R (leave and come back) from [rules.md](references/rules.md), plus reduced motion on. Say plainly what you could not verify without a browser. If a pattern's **Browser status** is not "Seen", say that this code has not been proven in a browser.

## Output

Edited components, an updated `app/globals.css` (the shared keyframes, once), and the reply. When the project asks, the timeline table is also saved as `.agent/motion-timelines.md`: add `.agent/` to `.gitignore` if the line is missing.

## Examples

### Example 1: cards on an overview

**User says:** "stagger the summary cards on the overview"

**Actions:**
1. Step 2: three cards and the page title.
2. Step 3: the first card leads, the others follow, the title is static. Relation: overlap.
3. Step 4: timeline 0, 50, 100 ms; at calm they fade only, with a 30ms step.
4. Step 5: `stagger-item animate-fade-in` with `--i` on each card.
5. Step 6: `check_motion.py` prints `OK`.

**Result:** server-rendered cards with no JavaScript, and a reply that says what to check by eye.

### Example 2: a screen seen all day

**User says:** "animate the rows of the payments table when the page loads"

**Actions:**
1. Step 3: the gate (S1): the table is used all day, so an entrance costs more than it gives.
2. Reply says so, and offers motion for rows that are added or removed instead (pattern 2).

**Result:** no motion added, with the reason.

### Example 3: a list a user edits

**User says:** "make the tags animate when I add and remove them"

**Actions:**
1. Pattern 2: `starting:` classes for adding; a small client component marks an item removing and unmounts on `transitionend`.
2. Reply notes that siblings close the gap at once, and why.

**Result:** items fade and shift in and out; the reflow is not animated, and the reply says so.

## Bundled resources

| File | Load when |
|---|---|
| [references/rules.md](references/rules.md) | The motion rules: before any other step |
| [references/levels.md](references/levels.md) | The limits for calm, expressive and showpiece |
| [references/tokens.md](references/tokens.md) | What each token is for |
| [assets/tokens.css](assets/tokens.css) | The token block, to install or compare |
| [scripts/check_motion.py](scripts/check_motion.py) | The check step |
| [references/NOTICE.md](references/NOTICE.md) | Only if asked where the rules come from |
| [references/patterns.md](references/patterns.md) | Always at Step 4: the shared CSS, the four patterns, and the timeline table |

## Troubleshooting

**Error:** `check_motion.py` prints `M013` on a heading.
**Cause:** the heading has `opacity-0` or `invisible` and no CSS animation, or `motion-reduce:animate-none` turns the animation off.
**Solution:** do not hide a heading before it enters, or give the reduced branch a visible state.

**Error:** the staggered cards all appear at once.
**Cause:** `--i` is missing on the items, or `.stagger-item` is not in `app/globals.css`.
**Solution:** add the shared CSS from the patterns file and set `style={{ '--i': i }}` on each item.
