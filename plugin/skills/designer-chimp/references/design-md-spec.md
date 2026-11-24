# DESIGN.md format rules

Load this in Step 4 and Step 5. It has the Google format (google-labs-code/design.md, `docs/spec.md`, version alpha, checked against the raw file on 2026-11-17), the writing rules from The Design Project guide, and the choices this skill makes where the format is silent. `scripts/check_design.py` enforces everything marked (check). If the spec has moved on, re-read it: the script does not follow it.

## 1. File shape

- One file named `DESIGN.md`, placed beside the product source. Plain text: YAML tokens plus markdown prose. The tokens are the normative values; the prose says why and when.
- Tokens go in YAML front matter, opened and closed by a line that is exactly `---`. Fenced `yaml` blocks inside sections are also allowed and merge into one tree. This skill writes front matter only.
- A top-level key may appear once in the whole file. Defining `colors` twice is an error. (check)
- Quote every color and every reference in YAML. Unquoted `#1D4ED8` is read as a comment and unquoted `{colors.primary}` as a map. (check)

## 2. Token schema

| Key | Holds | Rules |
|---|---|---|
| `version` | string | Optional. Current value is `alpha`. |
| `name` | string | Required here. The product name. |
| `description` | string | Optional. One sentence. |
| `omitted` | list | Sections and token groups left out on purpose: a name, or `section` plus `reason`. Silences the missing-section and missing-group warnings. `spacing` also covers Layout and `rounded` also covers Shapes. |
| `colors` | name to CSS color | `primary` is required. Hex `#RRGGBB` is the default. |
| `typography` | name to object. Most systems have 9 to 15 levels. | `fontFamily`, `fontSize` (dimension), `fontWeight` (number), `lineHeight` (dimension or unitless number), `letterSpacing` (dimension), `fontFeature`, `fontVariation`. |
| `rounded` | level to dimension | `none`, `sm`, `md`, `lg`, `xl`, `full`. |
| `spacing` | level to dimension or number | Any descriptive keys are accepted. |
| `components` | name to properties | `backgroundColor`, `textColor`, `typography`, `rounded`, `padding`, `size`, `height`, `width`. Any other property warns. |

Colors: hex (`#RGB`, `#RGBA`, `#RRGGBB`, `#RRGGBBAA`), named colors, `rgb()`, `rgba()`, `hsl()`, `hsla()`, `hwb()`, `oklch()`, `oklab()`, `lch()`, `lab()` and `color-mix()` are valid. Contrast is computed for hex, `rgb()`, `hsl()`, `white` and `black`; use hex so every pair is checked. Dimensions use `px`, `em` or `rem` only. Variants are sibling keys with a shared prefix: `button-primary`, `button-primary-hover`, `button-primary-active`.

A reference is `"{group.token}"`, the whole value and nothing else. Outside `components` it must point to a single value. Inside `components` it may point to a typography object. Every reference must resolve. (check)

## 3. Body sections

All `##` headings (a `#` title is optional and is not a section), in this order when present: Overview, Colors, Typography, Layout, Elevation & Depth, Shapes, Components, Do's and Don'ts. Accepted aliases: Brand & Style, Layout & Spacing, Elevation. Unknown headings are kept. A duplicate heading is an error. A missing standard section is a warning unless `omitted` lists it. (check)

| Section | Holds |
|---|---|
| Overview | Brand personality, audience, intended feel. It guides choices when no rule exists. Prose only. |
| Colors | Each color token, its role and where it is used. |
| Typography | Each level, where it applies, and the family fallback. |
| Layout | Grid, spacing scale, margins, gaps, content width, breakpoints. |
| Elevation & Depth | How hierarchy is shown: shadows, or borders and tone. |
| Shapes | Corner and border language. |
| Components | One rule block per component: dimensions, padding, states, allowed variants, what it must not do. Common types: buttons, chips, lists, tooltips, checkboxes, radio buttons, input fields. Cover the ones the product has, in prose where there are no tokens. The spec says this section is still evolving. |
| Do's and Don'ts | Guardrails and pitfalls. |

This skill adds three sections after the eight: **Sources**, **Open decisions**, **Changelog**. The guide asks for them: where the rules come from, what is unresolved, and what changed. Open decisions is required (check).

## 4. Choices this skill makes where the format is silent

- **Borders, margins, gaps and button padding.** The schema has no border or margin property and `padding` is one dimension. So: `padding` references a horizontal spacing token (`button-x`, `input-x`, `card-padding`) and `height` carries the vertical size. Vertical padding is `(height - line box) / 2`; say so in the Components prose. Stroke width, gaps and page margins are `spacing` tokens: `border-width`, `gap`, `section-gap`, `page-margin`, `container-max`. Border color is `colors.border`; control edges are `colors.neutral`.
- **Color roles.** `expand` writes these twelve plus two derived states, and the prose must explain each:

| Token | Role | Contrast rule |
|---|---|---|
| `primary`, `on-primary` | Main action fill and its label | `on-primary` 4.5:1 on `primary`; `primary` 3:1 on `surface` unless the button has a border |
| `primary-hover`, `primary-active` | Pressed states | Derived; 4.5:1 with `on-primary` |
| `secondary` | Links and supporting ink | 4.5:1 on `surface` and `surface-alt` |
| `tertiary` | Accent for badges and highlights | 4.5:1 on both surfaces |
| `neutral` | Input borders and icons | 3:1 on both surfaces |
| `surface` | Page background | |
| `surface-alt` | Raised layer: cards, inputs' parent, rows, code, fills | |
| `on-surface`, `on-surface-muted` | Body and secondary text | 7:1 and 4.5:1 on both surfaces |
| `border` | Decorative dividers | None; never the only cue |
| `error`, `success` | Status text | 4.5:1 on both surfaces; always with an icon and a word |

- **Mapping is free.** The spec lets any consistent naming map palettes to tokens (its own example makes `primary` the ink and `neutral` the page). The roles below are this skill's convention. Prose may name a color descriptively ("Harbour Blue") as long as it also names the token.
- **Typography names** follow the spec's recommendations: `headline-display`, `headline-lg`, `headline-md`, `body-lg`, `body-md`, `body-sm`, `label-lg`, `label-md`, `label-sm`, plus `code-md` where there is a mono family.
- **Color pairs.** Any color named `on-X` must have 4.5:1 against `X`, and every component with both colors is contrast checked: 4.5:1, or 3:1 for text of 24px or more (18.66px bold). (check)

- **Motion.** The format has no motion group. `DESIGN.md` holds one prose line, at the end of Elevation & Depth: the motion level (calm, expressive or showpiece) and where the values live (the project's motion tokens, written by animate-chimp). No durations, easings or distances are written here.

## 5. Writing rules from the guide

- Write rules an agent can inspect and a reviewer can disagree with. Name a token, a path, a number or a component.

| Vague | Usable |
|---|---|
| Use purple | Use `primary` for the one main action in a decision group |
| Keep spacing consistent | Use `gap` between siblings and `section-gap` between sections; nothing else |
| Use our buttons | Build buttons from `button-primary` and `button-secondary`; no third style |
| Make it accessible | Keep the 3px focus ring, the visible label and the keyboard order; errors in text beside the field |

- Keep the entry document thin. Principles, tokens, roles and a component index belong here. Full component contracts belong beside the component; link them, do not copy props.
- Index entries are real paths. A planned component is labelled planned. Current rules and abandoned alternatives are kept apart.
- Extract before you write: where a codebase or design file exists, read the real tokens and components first. Mark disagreements for decision instead of codifying them.
- Unknowns stay visible in Open decisions. Generated output is a proposal until the team approves it.
- Make it discoverable. A file named `DESIGN.md` is not loaded by every tool. Point to it from the agent's own instruction file (CLAUDE.md, AGENTS.md or the tool's equivalent) and verify it was read.
- Test it: in a fresh session, ask the agent to name the files it read, then build one small task (a settings form, or a new row in an existing one, with an error state) and compare token use, spacing, hierarchy, validation and focus; inspect the diff for new token values or duplicate controls.
- Diagnose a miss: was the rule absent, ambiguous, contradictory or ignored? More text fixes the first three, each with a different edit. An ignored rule needs a better entry point or a stronger review check.
- Keep native token formats. If the project has `tokens.json`, CSS variables or a theme file, `DESIGN.md` mirrors them and names the file as the source of truth; it does not replace it.
- Update the file when the team approves a change, in the same review as the implementation, not whenever an agent produces something different. Treat generated screens as proposals until reviewed.

## 6. What `check_design.py` checks

Errors: front matter not closed or not opened by a line that is exactly `---`; YAML that cannot be read; duplicate top-level key; missing `name` or `colors.primary`; invalid color or dimension; unresolved, cyclic or malformed reference; reference to a group outside components; low contrast on a color pair or component; duplicate heading; standard sections out of order; no Open decisions section; placeholders, TODO, TBD, lorem.

Warnings: unknown top-level key, typography field or component property; version not `alpha`; text under 12px or body under 14px; missing standard section, token group (unless omitted), Sources or Changelog; a standard section name at the wrong heading level; a path in Sources that does not exist (mark planned ones `planned`); no mention of keyboard focus or of using tokens; extra sections placed before the eight; a short Overview; fewer than six Do's and Don'ts rules; a component with tokens but no prose; a color or typography token never used and never named; a hex color in the prose that is not a token; vague sentences with nothing to inspect; touch targets under `--min-target`.
