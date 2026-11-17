# Flavor guide: which design this product needs

Load this in Steps 1 to 3. It answers: what kind of product is this, how do the five dials read, which preset fits, and how to adapt it. A DESIGN.md that fits one kind of product (a clinic portal) is wrong for another (a streetwear shop), so decide before any token is written.

## 1. The ten product types

Each type has 10 presets in `assets/presets/<type>.json`. Run `python3 scripts/design_tokens.py list` for the current list.

| Type | Covers | Tells it apart |
|---|---|---|
| `saas-dashboard` | SaaS apps, admin consoles, internal tools, analytics, CRM, ERP | Signed-in screens, tables, forms, many states; used daily by the same people |
| `marketing-site` | Landing pages, product launch and company sites, waitlists, pricing pages | One goal (sign up, buy, contact); mostly read once; conversion over density |
| `portfolio` | Portfolios, personal and studio sites, creative showcases | The person's work is the content; the interface must stay out of its way |
| `ecommerce` | Shops, marketplaces, catalogs, storefronts | Product grid, product page, cart, checkout; price and stock matter |
| `content-docs` | Blogs, documentation, wikis, magazines, newsletters, handbooks | Reading is the task; long text, headings, code, navigation |
| `mobile-app` | Consumer or utility apps for iOS and Android | Thumb reach, tab bar, touch targets, system text size |
| `developer-tool` | CLIs, dev platforms, infrastructure, API consoles, IDE-like tools | Dense, keyboard-first, mono data, dark by default |
| `regulated-trust` | Banking, insurance, health, legal, tax, government | Mistakes cost money or health; plain words, big type, strong contrast, calm tone |
| `community-media` | Social, forums, chat, streaming, music, gaming, events | Media and identity first; feeds, avatars, play states |
| `local-business` | Restaurants, cafés, salons, gyms, hotels, trades, studios | Answer where, when, how to book on the first screen; photos of the real place |

## 2. Choose the type

1. Run `python3 scripts/design_tokens.py match --file <spec or brief>` (or `--text "..."`). It ranks types by signal words. Treat the result as a hint, not a verdict.
2. Decide by the surface the agent will build first and the user will look at most. A spec for a "booking SaaS for salons" is `saas-dashboard` if the product is the staff app, and `local-business` if it is a salon's public site.
3. Stakes override surface. If the product moves money, holds health or legal records, or is a public service, use `regulated-trust` for tone, even when it is an app. Then apply the touch rules of `mobile-app` (44px targets, 16px+ text) by passing `--min-target 44` to the check.
4. Docs for a developer product: reading pages are `content-docs`; the product console is `developer-tool`. One file serves one surface; pick the one the brief centres on and note the other in Open decisions.
5. Two surfaces, one brand (a SaaS plus its marketing site): use the main product's type for the file. Take the other surface's preset with `show` and add one paragraph of rules to Layout and Components for it, labelled as the second surface. If two teams own them, say two files fit better.
6. Nothing fits (game UI, kiosk, TV, watch): take the nearest type, say so in Open decisions, and keep the platform rules from the spec.

## 3. The five dials

Score each from 1 to 5. Every preset carries its own scores, so `match --dials` can rank by closeness.

| Dial | 1 | 5 | Read it from |
|---|---|---|---|
| Density | Airy, one idea per screen | Packed, many items per screen | How often it is used, number of items shown, expertise. Daily power users go up; first-time visitors go down |
| Formality | Playful, casual | Serious, institutional | Stakes, audience age, regulation, brand adjectives ("friendly", "premium", "trusted") |
| Warmth | Cool, technical, neutral | Warm, human, tactile | Product relationship (tool or companion), materials, food, care, craft |
| Boldness | Quiet, recessive | Loud, high contrast | Brand adjectives ("bold", "disruptive" vs "calm"), competition, emotional goal |
| Roundness | Sharp, square | Soft, pill-shaped | Audience (children, wellness go up; finance, legal go down), brand adjectives |

Cues that move a dial:

- Audience over 55, health or public service: Formality up, Boldness down, base size up. Pick presets with `base` 17 or more.
- Children, games, social: Roundness, Boldness, Warmth up; Formality down; targets bigger.
- Keyboard or terminal users: Density up, Warmth and Roundness down.
- "Premium", "luxury": Density down, Formality up, Boldness down, Roundness down.
- "Handmade", "craft", "organic": Warmth up, Boldness down, serif display fonts.
- The spec states a competitor or reference the user likes: score the dials from that site, not from your taste.

## 4. Pick a preset

1. `python3 scripts/design_tokens.py match --file <input> --type <type> --dials D,F,W,B,R --top 5`. The ranking uses keywords from the brief plus dial closeness.
2. Read the top three with `show <id>`. Compare `why`, `mood`, `best_for` and the dials. Pick the one a designer would choose for this product, not just the top score.
3. Write the reason in one line for Sources: the type, the dial scores and the one or two facts that decided it.
4. If nothing within a distance of 6 on the dials fits, take the closest and plan to override more (section 5).

## 5. Adapt, never copy blind

The preset gives a coherent structure: color roles, scale, density, shape, component sizes. The project gives the facts. Override with `--set path=value` on `expand`:

- **Brand color:** `--set colors.primary=#RRGGBB`. `expand` picks `on-primary` (white or near-black, whichever reads better), derives hover and pressed, and stops with an error if a pair fails contrast. If the brand color is light, the label becomes dark; that is correct. If the brand color fails 3:1 on the surface, set `primary_needs_border=true` and describe the border in Components, or change `colors.surface`.
- **Second brand color:** use it as `tertiary` if it reads 4.5:1 on both surfaces; otherwise keep it as a fill used only behind `on-surface` text and mention it in Colors prose.
- **Brand fonts:** `--set font.display="Name" --set font.body="Name"`. Keep sizes, weights and tracking unless the font has different proportions; if it does, tune `font.display_px`.
- **Accessibility:** older or low-vision audiences: `--set font.base=18 --set space.button_h=52 --set space.input_h=52`. Touch-first: all of `button_h`, `input_h`, `nav_h` at 44 or more.
- **Density:** shift `space.unit`, `space.gap` and `space.card_pad` together, never one alone.
- **Dark and light:** the format has no theme group. Document the theme the preset ships, and put the other in Open decisions with a pointer to design-system-builder for a full two-theme system.

## 6. Modes

- **Create:** new product, no design assets. Preset plus project facts.
- **Brand:** the user supplies colors, fonts or a logo. Preset for structure; overrides for identity. Quote the user's values exactly.
- **Extract:** a codebase or design file exists. Read its real tokens (the Extract section of the section guide, loaded in Step 5) and write those; the native token file stays the source of truth. If the product has no agreed visual rules, do not describe the inconsistency as a system: say so and propose a baseline. Use a preset only for gaps, and list each gap in Open decisions as a proposal. When the code and a brand guide disagree, do not choose: list both.

## 7. Questions worth asking (one batch, with defaults)

Ask only what the input does not answer, at most six, most useful first:

1. Who uses it and how often? (default: the spec's primary user; daily if it is a tool)
2. Does the product have a brand color, a logo, fonts or a style guide? (default: none, use a preset)
3. Three adjectives for how it should feel, or a site or app the user likes? (default: derived from the spec)
4. Light, dark or both? (default: the preset's own)
5. Any accessibility needs beyond WCAG AA? (default: AA)
6. Which platform and browsers or devices come first? (default: from the spec)

Never ask about things a preset decides (radius, padding, shadow). Offer them as the proposal instead.
