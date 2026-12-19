# Quality bar

What a good app screen measures like, and how far to trust the numbers. The ranges are in `quality-bar.json`;
`scripts/measure.mjs` takes the measures from a screen, and `check_ui.mjs` reads the ranges and the checks below. The
rules behind them are in `app-rules.md`.

## Where the numbers come from

taste-skill 2.1.5's study of 23 real product screens (17 products, 17 light and 6 dark, at 1440 to 1512px, chosen by
one person; the screenshots were never published) and the thresholds of its app checks. No other product has been
measured. The credit is in `NOTICE.md`.

## What the study found

Eight findings, in the study's order. Each is a number you can check against a screen:

| # | Finding | The number |
| - | ------- | ---------- |
| 1 | Colour goes on data, not chrome | Median about 3% coloured pixels; 17 of 23 at 5% or less; 12 have no filled primary button |
| 2 | KPIs are type, not tiles | 0 of 23 put an icon in a coloured circle on a KPI; 0 draw a sparkline on one |
| 3 | Surfaces are flat | 17 of 23 give cards no shadow |
| 4 | There is no hero header | 9 of 23 have no heading over 16px; the median heading is 24px |
| 5 | Charts carry almost no chrome | No legend for one series; 3 to 7 gridlines or none |
| 6 | Navigation recedes | A neutral grey pill or a text-colour change marks the active item; a left bar once in 23 |
| 7 | Tables are rules and alignment | 0 of 23 zebra; 0 of 11 header bands; numbers right-aligned |
| 8 | Data states are honest | Zeros print as zeros, missing values as a grey dash |

## What the testing taught (taste-skill's own blind rounds)

Clean, quiet and correct screens lost to richer ones. The judges' five reasons, each now a rule in `app-rules.md`:
the first screen was thin; the product was missing; restraint hid meaning; there was nothing to do; rows ended ragged.
After four rounds: "a well-applied kit, not a product with its own identity", so a dealt look takes a face from the
brief before building. The kit's rule: **quiet is the starting point, not the goal.**

## How the numbers are used

*   **Measuring.** `measure.mjs` takes 45 measures from a screen, in light, in dark and at a phone width, and sets
    each beside its range. A measure outside its band is a warning, never a failure. The ranges describe good
    products; they do not define them.
*   **A warning is a prompt to look.** Look at the screenshot before changing anything. If the screen is right and
    the range is wrong for it (a product that holds itself to 44px touch targets will warn on control height),
    say so in the screen report and leave it.
*   **Basis of each range.** `study`: measured in the 23 screens or a median over them. `house`: a rule taste-skill
    added after its own testing, with no study number. `ours`: a threshold of this project where the source names the
    idea but gives no number. Each range names its source.
*   **A screen inside every range can still look plain.** The measures read structure (sizes, gaps, shadows,
    contrast), not composition or feel. The screenshot read against `critique.md` decides the rest. The agent's own
    comparison guides fixes and never counts as passing: models tend to approve their own work.

## The ranges

`quality-bar.json` holds only what a script reads: for each range its id, the measure, the band, the median, where it
applies, the basis and a short source tag. This table adds what the file leaves out, so the file stays small when it
is copied into skills: the study's own spread and the reason for each band. The basis is `study` (measured in the 23
screens or a median over them), `house` (a rule taste-skill added after its testing, with no study number) or `ours`
(a threshold of this project where the source names the idea but gives no number). Source tags are explained in
`NOTICE.md`.

| Id | Measure | Band | Median | Study spread | Applies to | Basis | Source | Note |
| -- | ------- | ---- | ------ | ------------ | ---------- | ----- | ------ | ---- |
| `type-h1-size` | `type.h1Size` | 18 to 32 px | 24 | 14 to 48 | all | study | T2.1 A §4.3, §9.1 | 14 of 23 screens set an h1 in the canvas (median and mode 24). 9 have nothing over 16px and name the page in a breadcrumb. The band is the chapter's rule for app titles; the inspector warns above 34px. |
| `type-size-count` | `type.sizeCount` | 4 to 9 sizes | 6 | 4 to 9 | all | study | T2.1 A §9.1 | The cleanest scales in the study are 12/14/18/24, 12/14/16/30 and 12/14/16/24. The inspector warns above 10. |
| `type-figure-max` | `type.figureMax` | 16 to 40 px | 26 | 16 to 40 | all | study | T2.1 A §5 | KPI values; mode 24. Nothing at 48px in any of the 23 screens. |
| `type-body-size` | `type.bodySize` | 13 to 16 px | 14 | 13 to 16 | all | study | T2.1 A §9.1 | Body, navigation and cells. Dark screens set body at 13px on three. |
| `type-tiny-text` | `type.tinyCount` | 0 to 0 blocks | - | - | all | house | T2.1 A §9.1, §13 | House floor of 11px for any text. The inspector fails more than 2 blocks. |
| `type-font-families` | `type.fontFamilyCount` | 1 to 2 families | 1 | - | all | study | T2.1 A §9.1 | All 23 screens use a neo-grotesk, 14 of them that one alone. A second face has one job (mono for IDs or figures, a serif for one greeting). Never three. |
| `type-tabular` | `type.tabularShare` | 0.5 to 1 share | - | - | all | house | T2.1 rules.mjs tabular | Share of figures set in tabular numerals. The inspector warns below 0.5 when a screen has 6 or more figures; the rule is every number in a table, KPI or anything that updates. |
| `colour-share` | `colour.colouredShare` | 0 to 0.05 share | 0.03 | 0 to 0.15 | all | study | T2.1 A, opening finding 1 | Share of screenshot pixels that are strongly coloured. Median about 3%; 17 of 23 screens at 5% or less. Tinted styles reach 10 to 15% as pale tints. The inspector warns above 12%. |
| `colour-chart-hues` | `colour.chartHueCount` | 0 to 4 hues | 1 | - | all | study | T2.1 A §6.4 | Different hues in chart marks. The inspector warns above 4 and fails above 6. |
| `colour-min-text-contrast` | `colour.minTextContrast` | at least 4.5 ratio | - | - | all | house | T2.1 A §9.2, §9.3 | Every tier of text, placeholders included, reaches 4.5:1 on the surface it sits on. The study's tertiary greys are 2.5 to 3:1 and are under this floor. |
| `colour-border-contrast-light` | `colour.borderContrastMedian` | 1.05 to 1.45 ratio | 1.2 | - | light | study | T2.1 A §9.2, §13 | Median contrast of a panel's border against its ground. Card edges sit at about 1.2:1. At 1.45 or more the border reads heavy. |
| `colour-border-contrast-dark` | `colour.borderContrastMedian` | 1.1 to 1.9 ratio | 1.5 | - | dark | study | T2.1 A §13; T2.1 probe.mjs app() | #1a1a1a on #000 and #2e2e2e on #111. The probe counts a border as heavy at 1.9 or more on a dark ground. |
| `space-card-gap` | `space.cardGap` | 6 to 24 px | 16 | 6 to 24 | all | study | T2.1 A §9.4 | Median gap between sibling panels. |
| `space-card-padding` | `space.cardPadding` | 12 to 34 px | 20 | 12 to 34 | all | study | T2.1 A §9.4 |  |
| `space-gutter-count` | `space.gutterCount` | 1 to 1 values | - | - | all | study | T2.1 A §4.1 | One gap value, horizontally and vertically. Mixed gutters are flagged on 8 of the 23 screens. |
| `space-on-scale` | `space.onScaleShare` | 0.8 to 1 share | - | - | all | ours | T2.1 A §9.4; threshold ours | Share of paddings and gaps that are multiples of 4px. The study names the base; the threshold is ours. |
| `density-control-height` | `density.controlHeight` | 27 to 40 px | 34 | 27 to 40 | all | study | T2.1 A §8.3, §9.4 | Median height of buttons and inputs. 32 is the commonest value. |
| `density-row-height` | `density.rowHeight` | 36 to 53 px | 45 | 36 to 53 | all | study | T2.1 A §7.1 | Single-line table or list rows. Two-line rows with media run 56 to 92 (median 72). |
| `depth-heavy-shadows` | `depth.heavyShadows` | 0 to 0 panels | - | - | all | study | T2.1 A §9.4; T2.1 rules.mjs heavy-shadow | 17 of 23 give their cards no shadow. A resting card may carry a blur under 8% black; real shadows are for what floats. |
| `depth-heavy-borders` | `depth.heavyBorders` | 0 to 2 panels | - | - | all | study | T2.1 rules.mjs heavy-borders | The inspector warns at 3 or more dark panel borders. |
| `depth-max-nesting` | `depth.maxNesting` | 0 to 2 levels | - | - | all | ours | plan §5 | Boxes at most two deep: a panel inside a panel is the limit. |
| `alignment-ragged-rows` | `alignment.raggedRows` | 0 to 0 pairs | - | - | all | house | T2.1 A §4.2 | Cards that share a row share a bottom edge. Marked down every time in testing. |
| `alignment-voids` | `alignment.voids` | 0 to 0 cards | - | - | all | house | T2.1 A §4.2 | A blank band over 40px inside a card, or over 64px before a new section heading. |
| `chrome-sidebar-width` | `chrome.sidebarWidth` | 210 to 292 px | 230 | 210 to 292 | shell:open-plane,framed-sheet,ruled-t-frame | study | T2.1 A §3.2 | Labelled sidebars. Most sit at 224 to 240. |
| `chrome-rail-width` | `chrome.sidebarWidth` | 50 to 60 px | 55 | 50 to 60 | shell:icon-rail | study | T2.1 A §3.1 |  |
| `chrome-topbar-height` | `chrome.topbarHeight` | 44 to 64 px | 48 | 44 to 64 | all | study | T2.1 A §3.3 | Two groups: 44 to 51 on light chrome (median about 48), and 64 usually with a 1px rule. 14 of 23 screens have a top bar; the default is none. |
| `chrome-sidebar-phone` | `chrome.sidebarPhoneShare` | 0 to 0.3 share | - | - | phone | house | T2.1 A §12; T2.1 rules.mjs sidebar-phone | On a phone the navigation folds. The inspector fails a sidebar over 30% of the width. |
| `shape-radius-count` | `shape.radiusCount` | 1 to 3 radii | - | - | all | study | T2.1 A §9.4 | Corner radii used by two or more panels. Radius is bimodal: tight 4 to 8px (9 screens) or soft 16 to 24px (10). Nested radii step down. |
| `layout-first-screen` | `layout.firstScreenShare` | 0.5 to 1 share | - | - | desktop | house | T2.1 A §2.2; T2.1 rules.mjs below-fold | Share of panels that start on the first screen. Every block the brief names shows its header and first rows at 1440x900. The inspector warns below half when a screen has 4 or more panels. |

## The app checks

The thresholds of taste-skill 2.1.5's 23 app checks (`judgeApp` in `rules.mjs`). `check_ui.mjs` applies them;
`measure.mjs` does not. A check that fails blocks the finish; a check that warns does not.

| Check | Level | When it fires |
| ----- | ----- | ------------- |
| `sidebar-phone` | FAIL | chrome.sidebarPhoneShare > 0.3 at a width under 600 |
| `unused-canvas` | WARN | width >= 1100 and alignment.canvasRight > max(120, 10% of width) and canvasRight > canvasLeft + 80 |
| `heavy-shadow` | FAIL | depth.heavyShadows >= 1 |
| `glass` | FAIL | any panel with a backdrop filter |
| `heavy-borders` | WARN | depth.heavyBorders >= 3 |
| `radius-mix` | WARN | shape.radiusCount > 3 |
| `icon-chips` | WARN, FAIL when the chips use 2 or more hues | icons.chips >= 3 |
| `icon-tiles` | WARN | icons.tiles >= 4 |
| `numeric-align` | WARN | numbers.cells >= 6 and leftAligned / cells >= 0.5 |
| `tabular` | WARN | numbers.figures >= 6 and type.tabularShare < 0.5 |
| `rainbow-chart` | WARN above 4 hues, FAIL above 6 | colour.chartHueCount |
| `colour-sprawl` | WARN | colour.colouredShare > 0.12 |
| `placeholder-data` | FAIL | any placeholder text: John Doe, Jane Doe, Acme, Lorem ipsum, example.com, User Name, Firstname Lastname, 123 Main St, foo, foobar |
| `tiny-text` | FAIL above 2 blocks under 11px; WARN when over 45% of the text is under 13px (source text is not counted, see below) | type.tinyCount, type.under13Share |
| `ragged-row` | WARN | alignment.raggedRows >= 1 |
| `below-fold` | WARN | width >= 1100 and panels >= 4 and layout.firstScreenShare < 0.5 |
| `panel-void` | WARN | width >= 1100 and alignment.voids >= 1. A pane of `Panes`, and the shell's own content area (a scroll region that fills the window to its foot), are regions, not cards |
| `no-data-hue` | WARN | charts >= 1 and chart hues = 0 and colour.colouredShare < 0.002 on a desktop width |
| `app-title-size` | WARN | type.h1Size > 34 (28 on a phone) |
| `kpi-size` | WARN | type.figureMax >= 48 |
| `size-count` | WARN | type.sizeCount > 10 |
| `no-title` | FAIL | the screen has no h1 |
| `mono` | WARN | monospace is over 15% of the text (source text is not counted, see below) |

Rules of this kit's own, in the same table form. They need no study number: each is a rule of the app chapter, or a
budget with a threshold that is ours.

| Check | Level | When it fires |
| ----- | ----- | ------------- |
| `solid-actions` | WARN | more than one solid button outside a dialog: a screen has one main action |
| `nesting` | WARN | `depth.maxNesting` > 2: boxes at most two deep |
| `heading-scale` | WARN | the first h2 is as large as the h1, or the first h3 is larger than the h2 |
| `edges` | WARN | the title and the rows of blocks start at left edges that differ by more than 2px, or end at right edges that differ by more than 2px (a block under 60% of the widest row need not reach the right edge) |
| `states` | WARN | with `--states`: a state looks the same as the filled screen; the loading state shows no skeleton, spinner or busy mark; the error state shows no alert |
| `script-size` | WARN from 250 KB, FAIL from 500 KB | gzipped script loaded on the first screen |
| `layout-shift` | WARN from 0.1, FAIL from 0.25 | the sum of layout shifts while the page loads |
| `long-task` | WARN from 200ms, FAIL from 600ms | the longest task on the main thread while the page loads |
| `popup-covered` | FAIL | an open menu, list or popover (`role="listbox"`, `"menu"`, or a `role="dialog"` that is positioned beside its trigger, `data-side`) has another element on top of it at one of five points inside it, other than a menu, list, popover or tooltip: a submenu is drawn over its menu, a popup under a dialog is not allowed |
| `focus-clipped` | FAIL | in the keyboard pass, the ring of a focused control (drawn outside it) reaches past a box that clips (`overflow` other than `visible`) that the control touches; the page and the body are not asked |
| `row-alignment` | WARN | controls (buttons, inputs, selects, text areas) in one flex row whose heights are within 8px of each other have middles more than 2px apart; or a tick box, radio or switch has its middle more than 1px off the middle of the first line of its label |

Three things keep a right screen from being warned about:

*   **Source text.** Text inside `pre`, `CodeBlock`, `LogViewer` or `DiffView`, or in an element marked `data-source`,
    is code, a log or a file shown as it is. It is set small and in the mono face on purpose, so `mono` and the share
    of small text in `tiny-text` leave it out. A screen whose own interface is small or mono is still warned about.
*   **Columns and free regions** (`tab-order`, in `check_ui.mjs`). Moving to the next column is not a jump back up the
    page. A landmark (`aside`, `nav`, `header`, `main`, a labelled `section` or region) is a column. A pane that is
    none of those, such as one pane of a three-pane editor, carries `data-column`. A canvas, map or board whose stops have
    no top-to-bottom order carries `data-tab-order="free"`, and the stops inside it are left out.
*   **Waivers.** A screen in `.agent/screens.json` may list `"waive": [{"check": "script-size", "reason": "..."}]`. A
    waiver hides a `WARN` of that check on that screen, needs a reason, and never hides a `FAIL`. The report lists each
    waived warning with its reason (`WAIVED ...`). Use one when the screen is right for its kind and no change to it would
    be better, and name it in the screen report.

`check_ui.mjs --screen` applies every row of both tables at each width, and the speed rows once, on the first load. Run it on
a production build: a development server sends scripts that are far too large.

## Density classes

Density is three settings moved together: row pitch, padding and type size. The studied screens hold 6 to about 120
data points, median about 25.

| Class | Data points | For | Numbers |
| ----- | ----------- | --- | ------- |
| Sparse | 6 to 25 | homes, settings, a single object | card padding 20 to 24, rows 56 to 92, body 14 to 16 |
| Medium | 25 to 50 | analytics overviews, finance homes, list screens | rows 44 to 56, card padding 16 to 24 |
| Dense | about 120, one screen | research and monitoring, read in long sessions | body 13, list rows 28, table rows 42, gutter 100, 64 between bands, card padding 32 |

## Limits

*   The study has no phone screens, no loading or error states, one settings page, no inbox and no dense operations
    table. The phone numbers in the ranges are house rules, and so are the loading and error rules.
*   One person chose the 23 screens. The ranges are a strong starting point, not a population.
*   The same ranges apply to every kind of screen. The study gives one set.
*   The measures cannot see whether a layout is beautiful or whether a chart answers the question.
