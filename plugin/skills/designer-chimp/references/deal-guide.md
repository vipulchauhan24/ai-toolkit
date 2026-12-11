# Deal guide

How to read what `deal.mjs` deals, how to choose its inputs, and how to choose the face. Written for the designer skill; the numbers come
from the kit's data (`assets/kit/`).

## What a look is

A look is a set of parts that are chosen together and that the kit's components wear without any change to the components:

| Part | What it decides | Where it lands |
| ---- | --------------- | -------------- |
| Style | The idea: how much colour, how flat, how it marks a selection | The colour budget, the signature, the shell |
| Palette | A grey and an accent, in light and dark, all passing the kit's contrast | The colour roles in `styles/kit/tokens.css` |
| Fonts | A sans and a mono, as Fontsource packages | `--font-sans` and `--font-mono`; the packages to install |
| Radius | Sharp, soft or round corners for panels, controls, fields and chips | `--radius-*` |
| Density | Comfortable or compact: control height, row height, gaps | The tokens start in that density |
| Shell | The frame: open plane, framed sheet, ruled, icon rail or no sidebar | Which `AppShell` variant ui-chimp uses |
| Patterns | A screen pattern for each screen named (a table with a filter bar, a builder canvas) | What ui-chimp lays out |

The deal never gives a violet, a navy or a glow because of a rule. It avoids the parts used in recent deals on this machine, so two
products differ. The history holds only part ids, never a brief or a name.

## Choosing the kind

`node scripts/deal.mjs --list kinds` prints the 13 kinds. Choose the one whose people and daily work match the product, not the one
whose name sounds like its market:

| Kind | For |
| ---- | --- |
| finance, wallet | money homes, budgeting, accounting; consumer wallets and personal finance on the go |
| commerce | seller and shop back offices: orders, payouts, products |
| analytics | B2B analytics, marketing and growth reporting |
| devtools | developer platforms: deploys, sessions, API keys, usage; tools for people who write code or configuration |
| builder | flow, form, page and automation builders |
| creator | newsletters, creator studios, audience insights |
| smb-admin | small-business and SaaS admin with plans and onboarding |
| workspace | team hubs and personal homes |
| community | community, events and media back offices |
| support | support inboxes, queues, helpdesks |
| markets | trading, research and monitoring read in long sessions |
| report | generated or exported reports with no app around them |

The kind decides which styles are offered (a kind offers two or three) and which screens the deal plans for when none are named.

## Choosing the screens

`--screens` takes names from this list: `overview`, `analytics`, `list`, `detail`, `settings`, `wallet`, `builder`, `inbox`, `home`,
`report`. Pass the Kind column of `.agent/screen-map.md`, leaving out kinds not in this list. Without a map, map each screen to the nearest one: a table of drafts is `list`, an editor with files and a canvas is
`builder`, one record's page is `detail`, a page of switches and keys is `settings`. Name at most five. With none, the kind's own
screens are used.

## Reading an option

```text
Option 2: framed-sheet (light), shell framed-sheet, density comfortable
  palette signal-blue (accent #1f30e0, neutral greys), fonts Albert Sans with IBM Plex Mono, radius sharp
  colour budget: under 3%; the brand shrinks to the logo and a 2px tab underline, the data carries the chroma
  face: The frame tinted from the product's colour ...
  list: pattern table-filter-bar
```

*   The first line is the style, whether it starts light or dark, the shell and the density. A dark option can still be seen in light:
    the demo has a switch, and the tokens hold both themes.
*   The colour budget is a promise to the screens: how much of a screen may be strong colour.
*   The face line is one way to give the product an identity of its own (below).
*   Re-dealing is cheap: a new seed gives a new set. Only `--theme light|dark|either` steers a deal; there is no flag for "warmer" or
    "rounder", so say that and deal again.

## Choosing the face

Quiet screens that follow every rule can still read as a template. So each look takes a face from the brief, chosen now and shown on
the first screen. Each style offers three ways, in `assets/kit/tokens/styles.json` under the style's `identity`; the deal prints one.
Use the dealt one unless the brief points at another:

*   a ground tinted from the product's world (a stone for a shop, a sage for a garden, a blue-grey for a ledger), low in chroma, with
    white cards;
*   the product's own hue on the screen's main data element, with the chrome staying ink;
*   a figure face with character: every number in the mono typeface, so figures stack like a ledger's columns.

Write the choice and its reason in one sentence. The face is a promise to ui-chimp: it must show on the first screenshot.

Also fixed at this stage, because ui-chimp needs them: the product's mark and name sit at the top of the shell; one element that only
this product has (a deploy as the hero of a deploy overview); its own words in labels and empty states.

## When the person asks for something the deal cannot do

*   "More colour", "less colour": deal again; the styles differ in colour budget (under 1%, under 3%, 5 to 8%).
*   "Rounder", "sharper": deal again; the radius is part of the option.
*   "Use our brand blue": the deal cannot take a hex. Say so, choose the option whose accent is nearest, and note the brand hue in the
    record's face line so the data element can use it at 3:1 or more. A brand colour is a change to the kit's palettes, not to a project.
*   "Both light and dark": every look has both.
