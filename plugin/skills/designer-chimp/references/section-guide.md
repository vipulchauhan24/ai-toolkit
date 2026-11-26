# Section guide: what to write in each part of DESIGN.md

Load this in Step 5. The front matter comes from `design_tokens.py expand` (or from the project's own files in Extract mode). This guide covers the prose. Every sentence should hold something an agent can check against a token, a number or a path.

## 1. Skeleton

```text
---
(front matter from expand)
---

# <Product> design

## Overview
## Colors
## Typography
## Layout
## Elevation & Depth
## Shapes
## Components
## Do's and Don'ts
## Sources
## Open decisions
## Changelog
```

One `#` title, then the eleven `##` sections in this order. Do not rename them. Keep the file between 120 and 260 lines in total: long enough to decide, short enough to stay current.

## 2. Per section

**Overview** (40 to 90 words). Product in one sentence, who uses it and how often, the three feeling words from the brief, and the one trade-off the design makes ("density over decoration"). It must help when no rule applies. No token names here.

**Colors**. One bullet per color token, written `**Name (token, #hex):** role`. A descriptive name is fine ("Harbour Blue") as long as the token follows. In this order: `primary`, `on-primary`, `primary-hover`, `primary-active`, `secondary`, `tertiary`, `neutral`, `surface`, `surface-alt`, `on-surface`, `on-surface-muted`, `border`, `error`, `success`. Each bullet gives the hex, the role and one place it is used or never used. Add a line on status: color is always paired with an icon and a word. Add the budget: primary appears on at most one action per view. Name the focus ring color and width, and the rule that errors never rely on color alone.

**Typography**. The family or families and the fallback stack (system-ui, then the generic family), and the rule that no other family is added. One line per level: `headline-display` and `headline-lg` for page and section titles, `headline-md` for card titles, `body-lg` for lead text, `body-md` for text, `body-sm` for captions, `label-*` for controls and form labels, `code-md` for identifiers. Give the size, weight and line height already in the tokens. Add the measure (characters per line) for reading types, and the casing and tracking rules for buttons from the preset's `button` line.

**Layout**. The spacing scale and what each step is for (`xs` to `xxl`), the named gaps (`gap` between siblings, `section-gap` between sections, `page-margin` at the edge, `container-max` for content width), the grid, and the breakpoints the spec names. Use the type's `guidance.layout` from `show` as the base, then adapt it to this product's screens. If the product uses a fixed grid, add column, gutter and margin tokens to spacing.

**Elevation & Depth**. Say how hierarchy is shown, using the preset's `elevation` line as the starting point, adapted to the product: borders (color and `border-width`), shadows (exact offsets, blur, spread and color), tonal layers, or none. Say what is allowed to float (menus, dialogs, sticky bars) and what is never raised. End with one motion line: `Motion level: calm, expressive or showpiece. Values live in the project's motion tokens (animate-chimp), not here.` Write no durations, easings or distances in this file, and no rule that forbids or requires a particular motion (a hover lift, a scale, a reveal) unless the source asks for it: the level line covers motion.

**Shapes**. The radius for controls, cards, chips and the full pill, by token (`rounded.md` for buttons and so on), the border width and which color draws it (`border` for dividers, `neutral` for control edges), and any signature shape (arches, skew, hard offsets).

**Components**. One bullet block per base component that has tokens. Each states: the token name, height, horizontal padding, vertical padding as a derived number, radius, label style (case, weight, tracking), states (hover, active, disabled, focus, error) with the token or rule for each, and one thing it must not do. Cover button, input, card and every extra component the type lists, plus any of checkbox, radio, tooltip, list and chip the product has (prose only where there are no tokens). Name the allowed variants of each, so no new style is invented, and where the component is implemented (a real path, or `planned`). Add the destructive-action rule: which style, which color (`error`), and a confirmation that states the consequence. For the preset's `button` line, copy its facts and adapt. Describe what the tokens cannot hold: border widths, shadow strings, icon size, gap between icon and label.

**Do's and Don'ts**. At least three of each, six to twelve rules total, each a short bullet that starts with "Do" or "Don't", as in the spec's example. Always include these three: use tokens and never raw values; keep visible keyboard focus; never show errors by color alone. Start from the type's `guidance.do` and `guidance.dont` (from `show`), keep those that apply, and add project-specific ones from the spec (a regulated flow, an offline mode, a data-heavy table). Add the type's `guidance.a11y` line as one rule.

**Sources**. Where the rules come from, as real paths or names, in backticks so the check can test them: the spec file, the brief, the codebase files read, the brand guide. Name the token source file, the supported themes (for example light only), and the reference screen used (its purpose, the decisions made there, and its error state). If native token files exist, say which is the source of truth. Then one line for the starting point: `Starting point: designer-chimp preset <id> (<type>), dials D/F/W/B/R, chosen because <one or two facts>. Adapted: <what was overridden and why>.` In Extract mode, list the token files and component folders by path. Planned items say planned.

**Open decisions**. One bullet per unresolved item, with an owner or a default: missing brand assets, dark theme, conflicts between code and a brand guide, a font licence, a second surface, a value the user did not confirm. If the spec or user gave nothing to decide, write `None.` Never turn a guess into a rule here; say it is a proposal.

**Changelog**. One line: `- YYYY-MM-DD: Created from <source> (designer-chimp).` Get the date from `date +%F`. Later changes add a line that names the implementation change that prompted them.

## 3. From vague to usable

| Instead of | Write |
|---|---|
| "Modern, clean look" | "Flat panels with a 1px `border`, 6px corners, no shadows except dialogs" |
| "Friendly colors" | "`primary` is a 5.2:1 orange; backgrounds stay warm off-white (`surface`)" |
| "Comfortable spacing" | "Cards use `card-padding` (20px); siblings are `gap` (14px) apart" |
| "Large buttons" | "`button-primary` is 40px high with 18px side padding; hero buttons use `button-lg` at 48px" |
| "Accessible" | "Text 4.5:1 or better; 2px focus ring in `primary`, offset 2px; status never by color alone" |
| "Subtle animation" | "Motion level: calm. Values live in the project's motion tokens (animate-chimp); reduced motion keeps fades" |

## 4. Extract mode: where to look

Read, do not guess. Look for these, in order, and record the path of every file you read:

1. Brand or design guide files: `.agent/DESIGN.md`, `DESIGN.md`, `design/`, `docs/design*`, `brand*`, `STYLEGUIDE*`, Figma token exports (`tokens.json`, `*.tokens.json`).
2. Theme and config: `@theme` blocks and `:root` custom properties in `app/globals.css` or another CSS entry file (Tailwind v4 sets its theme in CSS), `tailwind.config.*` (Tailwind v3 and older), `theme.ts`, `theme.js`, `theme/`, `tokens/`, `styles/variables.*`, MUI or Chakra theme files, `:root` custom properties in `globals.css` or `app.css`, SCSS `_variables.scss`, `colors.xml` and `themes.xml` on Android, `Assets.xcassets` and Swift `Color` extensions on iOS, Flutter `ThemeData`.
3. Components: the shared UI folder (`components/ui`, `src/components`, `packages/ui`). List what exists and how it is imported; read the button, input and card for real sizes, variants and states.
4. One representative screen that people use often, such as settings, with its error state. Record its purpose and the decisions a person makes there, and note how it deviates from the tokens.

Then: write the real values into the front matter in the token names of this format, keeping the project's own names as extra tokens where they differ. Where two sources disagree (code says `#1D4ED8`, the brand PDF says `#2447D1`), keep the code value, list both under Open decisions, and never merge them. Do not quietly turn an inconsistent implementation into a new system: separate approved rules from unresolved work. If the product has no agreed rules at all, say so and propose a baseline from the nearest preset, marked as a proposal. List component imports and their paths, not only tokens, and keep the native token file named as the source of truth. Where a role has no value (no focus color, no disabled state), do not invent one: take it from the nearest preset as a proposal and mark it so.

## 5. Before you run the check

- [ ] The front matter is the unedited output of `expand`, or built from files you read.
- [ ] Every color token is named in Colors and every component has a block in Components.
- [ ] No hex appears in the prose that is not a token.
- [ ] Each rule names a token, a number or a path.
- [ ] Sources names real files; Open decisions lists every proposal and conflict.
- [ ] No placeholders, no TODO, no brackets left.
- [ ] Paths in Sources resolve to real files; planned items say planned.
- [ ] A new teammate can find the source, apply a rule to a real screen, and see what is unresolved.
