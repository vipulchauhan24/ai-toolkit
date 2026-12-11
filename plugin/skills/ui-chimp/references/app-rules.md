# App screen rules

The rules for application screens, ported from the app chapter of taste-skill 2.1.5 (tag `T2.1`, see
`NOTICE.md`) and written again in our own words. The numbers are the study's measurements and medians over its 23
real product screens, kept as they are. "A §n" names the section of the source chapter, so a number can be traced.

How this file is used: it is the source for the kit's recipes, for `critique.md`, and for the
checks in `check_ui.mjs`. Each section says which recipes it feeds. A rule marked **house** was added by
taste-skill after its blind test rounds; the study has no number for it. Anything the study did not cover is said
so: it has no phone screens, no loading or error states, one settings page, no inbox and no dense operations table.

## 0. What separates real screens from generated ones

Eight findings of the study, in order of how much they show (also in `quality-bar.json`):

1.  Colour goes on data, not chrome. About 3% of pixels are coloured; 17 of 23 screens stay at 5% or less; 12 have
    no filled primary button.
2.  KPIs are type, not tiles. No icon in a coloured circle, no sparkline.
3.  Surfaces are flat. 17 of 23 give cards no shadow; a 1px line or one tone step separates them.
4.  No hero header. 9 screens have nothing over 16px; where a heading exists, its median is 24px.
5.  Charts carry almost no chrome. One series, no legend; 3 to 7 faint gridlines or none.
6.  Navigation recedes. The active item is a neutral grey pill or a change of text colour.
7.  Tables are rules and alignment. No zebra, no header bands, numbers right-aligned.
8.  Data states are honest. Zeros print as zeros, missing values as a grey dash, an empty section keeps its frame.

**Quiet is the starting point, not the goal** (house, from testing). In the first blind round, clean and correct
screens lost to richer ones. Five reasons came up every time, and each is a rule here:

*   The first screen was thin: every block the brief names shows its header and first rows at 1440x900 (section 2).
*   The product was missing: the shell names the product and its scope (section 3).
*   Restraint hid meaning: colour on a change says good or bad, not up or down (section 5).
*   There was nothing to do: the most frequent job is one click from the first screen (section 2).
*   Rows ended ragged, and a style's move was over-applied (section 4).

After four rounds the top complaint was "a well-applied kit, not a product with its own identity". So each style
lists two or three ways to take a face from the brief; one is chosen before building and must show on the first
screenshot: a ground tinted from the product's world, a figure face with character, the brand's hue on the main
data element. Also: the dealt typeface really loads; the product's own mark and name sit at the top of the shell;
one element only this product has (a power flow for an energy home, a sell-out strip for a bakery, a deploy as the
hero of a deploy overview); its people and objects as themselves; the words of the trade in labels and empty states.

## 1. Before building: data, one question, the jobs  (A §2)

Feeds: screen map (planner-chimp), data contract (coder-chimp), screen reports (ui-chimp).

*   **Inventory in 8 to 12 lines**: the objects and their fields with units; realistic magnitudes (a new account has
    1, 6 or 9 of something, drawn at that size); who opens the screen, how often and on what device; the jobs and
    which comes most; the product's own things (name, mark, workspace, people, recognisable objects).
*   **The data is real-looking and closes.** Believable names, dates in order, a unit on every figure. Totals are
    computed from the rows, never typed. Figures that must agree are asserted in the data file.
*   **A fact shown twice is one value** (house). Two cards that disagree by half an hour cost more trust than a
    missing card. Totals and changes come from the parts as displayed (sum the rounded amounts shown). Every
    relative figure names its baseline in the same phrase. One name for one moment.
*   **Name the screen's one question.** It decides what is biggest (the largest block, and the largest figure,
    answer it), what is read first, and what is left out. Then name the one finding in today's data and put it
    under the title, beside the action it drives.
*   **Do not rebuild a studied screen.** A same-kind product's arrangement is the trap; take the structure from the
    product's own things.
*   **Every block answers a next question**, one line each; a block with no question is deleted.
*   **Everything the brief names is on the first screen** at 1440x900. The headline block runs about 200 to 360px
    tall; long lists cap at 4 to 6 rows with "View all"; time-sensitive blocks come before long tables; a chart that
    is flat for most of its window gets two-thirds of the width.
*   **The most frequent job is one click away**, with its control where the answer shows. A screen with no control
    for its main job reads as a report.
*   **Evidence beside the answer**: one line explaining the event that matters beats a second chart.
*   Build order: the empty shell first, checked at 1440 and 390; then the data; then every state of every block and
    every control; then the check, at most three rounds.
*   **No motion floor** on app screens: motion is feedback (press, hover, focus, a menu or sheet opening, a row
    arriving). Nothing performs an entrance (house).

## 2. The shell  (A §3)

Feeds: AppShell, Sidebar, WorkspaceSwitcher, TopBar, AccountMenu, Panes, Inspector recipes. The numbers per shell are in
`kinds.json`.

Five shells, with the screens they came from: **open plane** (5), **tinted frame with a white sheet** (8),
**ruled T-frame** (4, three of them dark), **icon rail** (3), **no sidebar** (3).

*   **Sidebar width** 210 to 292, median 230, most at 224 to 240. Rows have a 32px hit area on a 34px pitch (7
    screens) or 40 to 52 on a 42 to 60 pitch. Icons 14 to 20px (median 16), outline, about 1.5px stroke. Labels
    14px at 400, in ink or a grey of #4b4d4f to #63666e.
*   **Active item**: a neutral grey pill with the label unchanged (8 screens; radius 4 to 16, median 8; inset 8 to
    14px; fill about #e9e9e9 to #ededed). On dark, brightness alone (label #bbb to #fff). A coloured left bar
    appears once in 23.
*   **Groups**: sentence-case grey labels at 12 to 13px, never uppercase, with 22 to 56px of air above. Utilities
    (settings, help) at the bottom.
*   **Top and bottom**: the workspace or account switcher at the top (7), a user row at the bottom (8).
*   **The product is named** (house): its mark and name at the top of the sidebar or rail, and the scope shown as a
    switcher or breadcrumb. A screen whose product cannot be named from its screenshot reads as a template.
*   **Counts on nav items** (house) only on a queue that needs action, with the noun clear from the label
    ("Requests 5").
*   **Labels by default.** Icon rails only for five destinations or fewer when width matters; a rail carries the
    product's mark, a tooltip and an accessible name on every icon. Nav items are other screens, never anchors into
    the current page.
*   **Top bar**: 14 of 23 have one; the default is none. 44 to 51px (median about 48) on light chrome, or 64px
    with a 1px rule. It holds something real: search, the switcher, or the page or object name.
*   **Right rail**: one use in the study, a fixed 384px column (`1fr 384px`, 24px gap) starting level with the first
    card, for a stable secondary stream (recent items, the selected object's details). A pinned left column once
    (306px, net worth stays in view).
*   **No floating button** unless it is the screen's one primary action and covers nothing at any width (house).
*   Dark screens use one ground everywhere, divided by 1px rules or nothing. No dark or saturated sidebar against a
    light canvas (0 of 17).

## 3. The canvas and the title  (A §4)

Feeds: Layout, PageHeader, SectionHeader, Tabs, Segmented, FilterBar recipes.

*   **Width**: fluid canvases pad 17 to 64px (median 29; 24 and 36 to 40 are common) with content 1120 to 1312px
    wide (median about 1204). Centred canvases run 624 to 1208px (median about 1126). Data pages land at 1100 to
    1250 either way. The top offset to the title is 20 to 88px (median about 36).
*   **One gutter**: one gap value in both directions. Mixed gutters are flagged on 8 of 23 screens.
*   **One left edge and one right edge** from the header to the last row. The grid's arithmetic closes (3x372 +
    2x17 = 1152); write the sum down.
*   **Dead space from a grid that does not fit the data** is the commonest failure (10 screens): four KPIs in a
    three-column grid, a lone card beside 810px of nothing, a card stretched over a blank band. Choose the column
    count from the item count and let a lone card span.
*   **Cards in one row share a bottom edge** (house; marked down every time). Balance by content (the same number of
    rows, blocks of similar height). A stacked column beside a tall card counts as one block. Only an action or a
    total may be pinned to a stretched card's foot (mark it `data-foot`: the screen check then allows the band above it); a legend stays under its chart. A filtered block shrinks to
    its rows or keeps a fixed number with one sentence in the empty ones.
*   **Narrow blocks do not span the canvas**: a table of five columns or fewer, or a list of six rows or fewer, runs
    to about 760px at 1440 and pairs with the next block.
*   **Title**: one h1 per screen, 18 to 48px, median and mode 24, at 600 to 700. A noun ("Overview", the object's
    name), not a greeting (3 of 23 greet; the emoji goes). An optional grey line of 14 to 16px about the data, never
    about the interface. Actions at the right only when real; a freshness stamp ("Updated 4:09 PM" with refresh)
    on 6. One primary action per screen; 12 of 23 have no filled primary; where there is one it is near-black (5)
    or the brand hue (4).
*   **Tabs and range**: the date range at page level (7) or on each card (7), never both. Underline tabs sit on a
    full-width 1px rule with a 1 to 4px indicator (median 2). A segmented control is as wide as its options and
    full width only below about 480px. Controls in title and filter rows are 28 to 40px (median 34; 32 and 36
    cluster). Scope on the left (date first, then filters), utilities and refresh on the right.

## 4. KPIs  (A §5)

Feeds: StatCard, FiguresGrid, UsageMeter recipes.

*   **No tile of its own.** 11 of 20 screens with headline numbers give a KPI no tile: bare text, or one container
    split by 1px dividers into equal columns (the default). 9 use one card per KPI (61 to 147px tall, median 108).
    7 screens have no KPI row at all and put each number in the card that explains it.
*   Count 1 to 6 per row (median 3 to 4) and the grid matches the count. Values 16 to 40px (median 26, mode 24),
    in a tile slightly larger (30) than in a strip (24); nothing at 48. Labels 12 to 16 (median 14), grey, sentence
    case, above the value. Weight: 400 on 8 screens, 600 on 6, 700 to 800 on 6; bold for money only. Units are a
    smaller grey suffix.
*   Nothing else on a KPI: no icon in a coloured circle (0 of 23), no sparkline (0 of 23), no tinted tile. An info
    icon beside the label is fine.
*   **The answer figure leads** (house): 30 to 36px and at least 1.3 times its siblings; no other figure is larger.
    One figure, one place: a figure in the strip is not repeated in a legend; a strip whose every cell names a panel
    below is dropped.
*   **KPIs as tabs** (a second job): the selected one takes a 2px rule or the active fill with an ink label; the
    others keep a grey label and an ink value. Never grey the values (they read as disabled). On a phone: a 2-up
    grid with the selected cell filled, or a row that scrolls sideways.
*   **Deltas** are optional (9 of 20 show one): 10 to 15px (median 14), never larger than the label, with the window
    in words ("vs prior 30 days"); colour only the number, or set it all in grey. **Colour says good or bad, not up
    or down** (house): every metric has a good direction; a bad change takes the negative colour, a good one the
    positive colour or grey. **A zero or undefined change is grey**; from a zero base write "+4 (new)"; with
    nothing to compare, a short grey dash.

## 5. Charts  (A §6)

Feeds: Chart wrapper, LineChart, BarChart, DonutChart, Sparkline recipes. The kit draws with Apache ECharts
behind its `Chart` wrapper; these rules decide what is drawn and how it looks.

*   **Which chart for which question**: moving over time, one line (an area only at a fill of 15% or less); how
    much per period, columns with square corners; distribution, a histogram with equal bins; who ranks, a sorted
    horizontal bar list; what share, a thin ring or a 100% stacked bar with 2px seams, five parts at most; how
    far to a target, a progress bar with both ends labelled and the fill at the true ratio; where, a map with a
    list beside it. House: planned against spent as a track with the committed part lighter and an overrun in the
    negative colour; drift from a target as one bar per part with a 1px tick at the target; flow in and out as
    columns above and below one zero line; people by day as a timeline with a mark per kind of booking; cover as a
    team-by-day matrix of slack; a day's events against last time on one shared axis.
*   A per-period chart beside its running total is used at most once per screen, and only when the total crosses a
    line that matters. A series that is flat except one event gets at most two-thirds of the width and about 140px
    of height, or a capped range with the peak labelled. A forecast is dashed after today and its end labelled.
    What the brief asks to see over time is drawn on the first screen. When only a few numbers matter, draw no chart.
*   **One series per chart** (three at most on a screen); another metric is a control, not an overlay. Plots are
    112 to 264px tall (median about 195) and 316 to 1136 wide (median about 570).
*   **Axes**: 3 to 5 horizontal gridlines, 1px, solid, about #e5e5e5 on light (#2b2b2b on #111); dashes only here.
    No y-axis line; the baseline is the one heavier line. 4 to 7 y ticks (median 5) at 11 to 16px in grey, round
    even steps, the top tick above the maximum, zero as the baseline for bars and counts. Never without a scale.
    Axis text no larger than the data. 4 to 8 flat x labels on one step, never rotated; time goes on a time scale.
*   **Marks**: lines 1 to 3px (median 2), straight segments (a smoothed curve invents values), no point markers
    except a hover dot. Fill none on 7 of 10 time charts, else a flat tint of about 14% or a fade over 150 to 200px.
    Bars square, or at most a 4px top radius. Stacked segments split by a 1 to 2px seam.
*   **Colour**: one hue per chart. The accent touches data only, and data ink is under 3% of pixels on most
    screens. The one hue goes on the screen's main data element (today's series, the booked bars, the current period),
    not on a secondary chart or a delta; an all-ink screen with no hue on any data read as a kit. One subject keeps
    one hue across the screen. Warn over 4 hues, fail over 6. Status colours are for status.
*   **Legends**: none for a single series. Otherwise five items at most, a 5 to 8px dot with a 12 to 14px grey
    label, or a small table (dot, name, value, change). Never list a series with no data. Every swatch is the mark
    it explains, scaled down. If a caption must say which bars are which, encode it in the chart.
*   **Rings** only for three to five parts of a whole not already listed beside them; never labelled on slices; thin
    strokes (3 to 5px on a 90 to 154px ring); the total in the centre or beside.
*   **Progress bars** 4 to 24px tall (median 8), fully rounded, both ends labelled; a zero has no stub.
*   **Tooltips** are bare text or a plain box without an arrow. **Annotate the event that matters**: a step or
    spike over about three times the usual change gets a 1px marker and a 12px label naming its cause; reference
    lines are 1px dashed. Labels never collide; lay them out after fonts load.
*   **Short and empty histories are drawn honestly**: a flat zero line with one spike, missing bars for empty
    periods, no padded range, no "No data" picture, and a lone dot does not get the screen's largest plot.

## 6. Tables and lists  (A §7)

Feeds: DataTable, ListRows, ActivityFeed, TreeView, MembersList recipes.

*   **Rows**: single-line 36 to 53px (median 45); two-line rows with media 56 to 92 (median 72), a pitch of the
    media height plus 24 to 32; key-value and legend rows 21 to 32. Line 2 sits about 21px below line 1, one size
    smaller and grey; two-line labels need a 40 to 44px pitch at least (house). Overview lists show 2 to 5 rows.
*   **Header**: 11 to 14px (median 12), regular weight, grey, sentence case; no fill band (0 of 11); a rule under it
    on 3 of 11, the strongest line in the table when present; 36 to 40px tall. Numeric headers right-aligned and
    flush with their values. A sort glyph on the active column only.
*   **Dividers**: no zebra (0 of 23). About half the lists have no row rules and rely on pitch or gaps. When
    present: 1px, 3 to 7% darker than the surface, with one extent per screen (bleeding 8 to 9px past the text,
    starting at the text column, or full inner width).
*   **Figures**: right-aligned, tabular or monospace. Fixed decimals per metric (money 2, percentages 1 or 2, counts
    none), thousands separators everywhere, a sign on every change, no space after the currency sign, abbreviation
    only in a capacity line. The identity column gets a third to a half of the width and is never the one cut
    off. Every right-aligned figure in a card ends on one padding line. Two measures stack in one cell rather than
    taking two columns. Dates in ISO form where rows are compared, in words for recency. IDs in monospace,
    truncated to about 8 characters with a copy icon. Truncate to one line; never break inside a word. An edited
    cell shows that it changed and names its baseline (house).
*   **Ink**: only the identity and the key number take the primary ink. A missing value is a grey dash, a real zero
    is printed. The sign lives in the text, not the colour. Link colour on the name cell only, no underline.
*   **Status pills**: 15 to 28px tall (median 20), text 11 to 14px at 500 (house floor 11); a pale tint with dark
    text of the same hue (positive #dcfae5 with #04250e, negative #ffedea with #831c1e); neutral states are
    monochrome chips with a glyph. A saturated fill with white text only for the one call to action, and only while
    rare (when over a fifth of rows carry it, use the pale pair or a 6px dot). One status mark per row. A chip is
    never squeezed (`flex: none; white-space: nowrap`).
*   **Media**: 16px logos in dense rows, 24 to 32 avatars, 48 to 50 in two-line rows; circles for people, tokens
    and companies, a 2 to 3px radius for artwork, 8px for photographs; one fixed slot so text starts on one edge.
*   **Actions and paging**: no pagination on an overview (0 of 23); cap rows and link out ("View all", a 30px
    outlined button, the total stated). Row actions: none on 9 screens, else one kebab at the far right; a row that
    needs doing gets a visible ghost button or ink text action in one fixed trailing column. Checkboxes only where
    bulk actions exist. Hover and selected: a 1px outline or a darker border; in a list that drives a detail pane the
    selected row takes the nav pill's active fill (house). One search of 30 to 36px. **A full list screen** (house)
    states the total above the table, keeps the header in view, and pages or loads more with the range shown
    ("1-50 of 1,284").
*   **Lists that carry data**: the row fill is the bar only in a one-figure ranking list (44px rows, radius 8, 2px
    gaps); inline bars in lists are thin and grey (2 to 3px) unless they are the screen's main series; a timeline
    draws its comparison on the same axis; a legend as a table (57px pitch); a key-value well (radius 8, 32px
    rows); a feed as row cards (63px, 8px gaps, radius 14); a tree with no dividers, 8px of indent per level, a
    pitch of about 30px.

## 7. Forms and settings  (A §8)

Feeds: Form, TextInput, Select, Switch and the settings templates. The study holds forms on three screens and one
settings page, so this section rests on little.

*   **Label above the field**, 14px at 500, an 8 to 10px gap. No floating labels; no placeholder standing for a label.
*   **Inputs** 38 to 40px tall in forms (radius 8 to 10); toolbar and filter controls 28 to 40 (median 32); one
    control height per context. Inputs stay white with a 1px #e5e7eb to #e8e8e8 border even on a grey panel;
    selects and filters one step darker. A leading icon at 14px, 13px in from the edge, text starting at 38.
*   **Spacing**: 24px from a description to the first label, 16 between fields, 16 to the Save button. A joined input
    and action (a link and its Copy) share a border and square their inner corners.
*   **Toggles** 28x16 to 33x20; the on colour is a semantic green or near-black, not the brand accent.
*   **Disabled** controls stay legible and say why (a disabled Save at 1.4:1 and a 30%-opacity locked panel were
    flagged).
*   **Settings layout**: each section is a row of a label column (about 450px: a 16/500 title and a 14px grey
    description) beside a panel (about 700px, #fafafa, radius 16, padding 16, no border or shadow); sections split by
    a full-width 1px rule with 32px above and below. A switch row: a 14/500 title, a status badge 8px after it, a
    grey description, the toggle at the right. A plan-gated feature: a 48px tinted strip with a 32px button above
    a readable locked panel. Narrow containers stack. Do not leave the label column empty beside a tall panel.
*   **Destructive actions** (house) go last, in a section of their own, as a text or outlined button in the negative
    colour, with the consequence in words and a confirmation that names the object.
*   **One view per area** (house): each settings area (general, members, billing, notifications) is its own view
    with its name as the h1. **One save model per view**: every control saves itself with a quiet "Saved" stamp, or
    one Save per panel at its bottom right; never both. **Show what the setting produces** (house): a small preview
    of the result beside the control. A settings view opens with a usage strip only when usage is its question.
*   **Buttons** are 27 to 40px tall (median 34, 32 commonest), radius 6 to 8 in tight styles and full pills in soft
    ones. One filled primary per screen, usually near-black; a secondary is white with a 1px border; a tertiary is
    text. Controls in one row share one height.

## 8. Type and colour  (A §9)

Feeds: tokens (`type.css`, `roles.css`, `palettes.json`) and every component recipe.

*   **One grotesk.** All 23 screens use a neo-grotesk, 14 of them that one alone. A second face has one job (a
    monospace for IDs or figures, a serif for one greeting, a brand face for the wordmark). Never three.
*   **App type is not display type**: h1 18 to 32, no figure at 48.
*   **Sizes**: page title 14 to 48 (median 24), KPI 16 to 40 (24), card title 14 to 24 (16, weight 500 to 600), body
    13 to 16 (14), labels 11 to 14 (12), axis ticks 11 to 16 (12), pills 9 to 14 in the study (house floor 11). A
    screen uses 4 to 9 sizes (median 6); the cleanest scales are 12/14/18/24, 12/14/16/30 and 12/14/16/24.
*   **Weights**: median 3 per screen; 10 of 23 never go above 600; 700 does one job per screen.
*   **Figures**: tabular everywhere a number lines up or updates, and the face must really change its digit widths.
*   **Case and spacing**: sentence case on about 19 of 23; tracking 0 (negative only on large type); line height 20px
    for 14px text, 24px for 16px.
*   **Light colour**: white cards on an off-white ground (10 screens; median #f9f9f9 to #f9fafb), grey panels on white
    (6), a framed sheet (7). The sidebar is never dark or saturated. Lines in three steps: card edges about #eaeaea
    (the working band #e5e7eb to #ededed, about 1.2:1), row rules one step lighter (#efefef to #f4f4f4), control
    borders one step darker (median #d1d5db). Text in three tiers: primary about #111, secondary about #606060,
    tertiary lighter. **Every tier that carries words reaches 4.5:1** (house); the study's tertiary greys are
    2.5 to 3:1 and fall under it; #6b6b6b is about the lightest grey that holds. Accent on data only with greyscale
    chrome (4), on actions only (2), or none (2); the primary is usually near-black. Status: a darker green for text
    such as #247b50 (5.2:1); pale pairs for pills; a notice #fffbeb with a #fde68a border and #92400e text.
*   **Dark colour**: ground #000 (3), #111 (2), #171719 (1); no navy, no slate. Surfaces: a lighter step with no border,
    or the ground's own fill with a 1px line. Structural lines 22 to 31 levels above the ground; interactive
    outlines brighter (#373737 to #4c4c4c). Text #fff, secondary about #b4b4b4, meta about #949494, two greys at most
    and far enough apart to read as two. Accent on data or one selected state; active nav by brightness. Status as a
    hue on a dark tint of itself. When the accent is green, `positive` is the accent. Colour share at or under 3%.
*   **Edges**: a 1px border separates surfaces on 12 of 17 light screens, three use a fill step, one a shadow; a border or
    a shadow, never both. Real shadows are for what floats (a menu, a popover, a tooltip, a dialog).
*   **Radius is bimodal**: tight 4 to 8px (9 screens) or soft 16 to 24px (10); 11 to 12 on 3. Controls follow the
    cards. Nested radii step down (20, 10, 8, 5, 4). More than three panel radii is a warning.
*   **Group, don't box**: a set of KPIs is one card split by dividers, or a bare strip. **Icons**: outline on 22 of 23;
    nav icons 14 to 20px (median 16) at about 1.5px stroke; inline 12 to 14; about 10px to the label; grey; never in
    a saturated circle (0 of 23).
*   **Spacing** on a 4px base: card gap 6 to 24 (median 16); card padding 12 to 34 (20); section gap 24 to 64.

## 9. Density  (A §10)

Feeds: `density.css` and every sized component.

*   **Sparse** (6 to 25 data points; homes, settings, a single object): card padding 20 to 24, rows 56 to 92, body 14
    to 16. **Medium** (25 to 50; analytics, finance homes, lists): rows 44 to 56, padding 16 to 24. **Dense** (about
    120, one screen; research and monitoring): body 13, list rows 28, table rows 42, framed with generous air (100px
    gutters, 64px between bands, 32px card padding).
*   Density is three settings moved together: row pitch, padding and type size. Do not shrink the type and keep the
    padding.
*   **Placed space reads as calm; leftover space reads as unfinished.** Emptiness from a fixed grid and repeated gaps
    looks deliberate; from a grid that does not fit the data, an empty column, or a stretched card, it looks
    accidental. Size the block to the question and to the data the account has today.

## 10. Empty, zero, loading and error states  (A §11)

Feeds: EmptyState, NoticeStrip, InlineAlert, Banner, ErrorPage, Skeleton recipes and the data contract's four sample
states.

*   **A real zero** prints in the normal style ("$0", "0%"); it may dim to grey when the caption beside it becomes the
    next step. **Missing or not applicable** is a grey dash, never at full value size ("--" at 24px reads as loading).
*   **Counts follow the view and so does the frame**: counts in tabs and tiles are computed from the rows in the
    current filter and recomputed on every switch. A filtered block shrinks to its rows or keeps a fixed number of
    rows with one sentence.
*   **An empty side card fills with reference data** (last Sunday's sell-out times under "Nothing has sold out yet
    today"), not one dashed box in 400px of white. **Red is a signal, not a texture**: one red mark per object at most.
*   **An empty section keeps its frame and header** and adds one sentence spanning the block (a 1px dashed box,
    radius 8, about 38px tall; in a row grid it spans every column), or a bordered box with an add link. An empty
    chart is drawn: the zero line, missing bars, no padded range, no picture.
*   **First run** (the whole screen empty): keep the frame and title and put the first action where the data will
    appear, with setup progress at its true percentage if there are steps.
*   **Loading** (house): the final layout with each value as a flat grey bar at its real size, labels and headers
    shown at once, no shimmer, no layout shift when data lands. A refresh keeps the old values and updates the stamp.
*   **Error** (house): inside the block that failed, never a full-screen banner. One sentence saying what failed and
    when the data was last good, and a Retry text button; the negative colour only on a small icon or the pill pair.
*   **Stale or static data**: a freshness stamp with a refresh button. A snapshot that cannot refresh says so in one
    quiet notice. A notice tint is never a ground. **Limits and usage**: a bar at the true ratio with both ends labelled.

## 11. The phone  (A §12, all house; the study has no phone screens)

Feeds: breakpoints, AppShell, Sidebar, DataTable (list mode), Sheet, FilterBar recipes. The check fails a sidebar that
takes more than 30% of a phone's width.

*   **Navigation folds**: a 48px top bar with the screen's name, a menu button that opens a full-screen sheet (nav,
    switcher, account) and at most one action; or a bottom bar of four or five destinations. A rail becomes the bottom bar.
*   Margins 16 to 20; touch targets at least 44px; data and labels 14px, sublines no smaller than 12. The title stays
    at 20 to 24; header actions move into a kebab except the one primary.
*   **Filters** collapse into one row of chips or a Filters sheet; tabs scroll sideways inside their own row, never
    the page. The first list row starts in the top 60% of the screen. At most one row of controls above a chart.
*   **KPIs**: a divided container becomes a 2-column grid or a label-and-value list, never four squeezed columns; an
    odd cell takes the full width. **Charts** go full width, 160 to 200px tall, 3 to 4 x labels, the legend above as dots
    (or behind a "Key" disclosure); y ticks keep their own lane.
*   **Tables become two-line rows below about 640px**: identity and key number on line 1, the other fields in 13px grey
    on line 2, the one action at the right. Fields move to line 2; they are never dropped. A table that must stay a
    table scrolls inside its own frame with its first column fixed; the page never scrolls sideways.
*   **The tablet (641 to 1100px) is its own band**: the sidebar folds, tables keep four or five columns with secondary
    fields as sublines, two narrow panels stack once either would be under about 340px.
*   Blocks that carry an action move up, not down (a one-line summary row above the list). Several panes show one
    region at a time and back returns to the list at its scroll position. Settings stack the label above its panel;
    a right rail moves under the main column or into a tab; builders show the work read-only. Check 390px every round.

## 12. House rules: what an app screen may do and may not  (A §13)

Feeds: critique and the kit-integrity check.

**Allowed on app screens, with limits**

| Allowed | Limit |
| ------- | ----- |
| 1px borders on cards, panels, tables, controls | About 1.1 to 1.3:1 against the ground on light; #1a1a1a on #000, #2e2e2e on #111; controls one step stronger. A border or a shadow, never both. |
| Row rules | 1px, 3 to 7% darker than the surface; no zebra, no header band |
| Dashed lines | In chart grids and empty slots only |
| Small labels above values | 12 to 14px, sentence case, 4.5:1; meta and axis text 11 to 12; nothing under 11; at most one tracked uppercase label on a screen |
| Rows of identical cards | Peer metrics or objects only: 3 to 6 across, equal widths, one gap, no orphan, no icon on top |
| Monospace | IDs, keys and code, or every figure as one style's decision |
| Pills | Inside rows and beside a value only; 16 to 24px tall; never above a heading |
| Index numbers | Only as data (a rank, a node number) |
| Icons | 14 to 20px outline, one set, grey; a container only if neutral, or node-type tiles in a builder |
| Shadows | On what floats; a resting card at most a small blur under 8% black |
| A second typeface | With one job |
| A gradient | Only as a fade under one line chart; a flat tint of about 14% is safer |

**Banned, and checked**

*   Gradients on grounds, buttons, cards, text and KPI tiles. Glows, glass, backdrop blur.
*   An icon in a coloured circle or tinted square on every KPI or card; icons in boxes repeated down a list.
*   Rainbow charts (over four hues, a hue per bar, one subject in two hues). Sparklines on KPIs.
*   Emoji in greetings, labels, nav or empty states.
*   Lorem ipsum, Acme, John Doe, "User 1"; vanity figures; totals that do not add up.
*   Status colour on a zero or undefined change. Every row a different hue, or a "left" amount in green on every row.
*   A dark or saturated sidebar on a light screen; a navy or slate dark theme.
*   The accent on chrome (a tinted nav row with a left bar, coloured tab pills, a brand fill on every button).
*   Uppercase tracked table headers, zebra rows, header bands. Left-aligned numbers, proportional figures in columns.
*   A hero header, a greeting with an emoji, an illustrated welcome banner; a title over 32px or a figure at 48px.
*   Pagination under a five-row overview list. A screen that names no product and offers no action.
*   Violet and indigo accents and cream with terracotta: **the source owner's taste, not a finding of the study**;
    10 of the 23 screens use violet or indigo as a data hue or one control. The kit's palettes decide for themselves
    whether to keep it; `measure.mjs` does not check it.

## 13. The tells of generated dashboards  (A §14)

Feeds: critique. Each tell, and what the 23 real screens do instead.

| Tell | Instead |
| ---- | ------- |
| A dark or tinted sidebar with a coloured active pill and a left bar | The ground; a neutral grey pill, or a brighter label on dark |
| "Welcome back, Alex" with a waving hand | A noun title at 24 and 600 |
| Four KPI cards, each with an icon in a tinted circle | One container split by hairlines, label over value |
| A green "+12.5%" pill and a sparkline on every KPI | A delta in words with its window; grey for zero; no sparkline |
| KPI values at 36 to 48px, bold, in the brand colour | 24 to 30px at 400 to 600 in ink |
| A gradient area chart, a smoothed spline, a dot on every point | A 2px straight line, no fill on 7 of 10, no markers |
| A rainbow palette | One hue per chart; four at most on a screen |
| Gridlines every 20px, axis lines on both sides, a legend for one series | 3 to 5 faint lines, no y-axis line, no legend |
| A fat donut with labels on slices and a total in the hole | A thin ring, no slice labels, the legend as a table |
| Cards with a 16 to 24px radius, a border and a large soft shadow | A border or a tone step, no shadow; one radius family |
| A zebra table under uppercase tracked headers, with a checkbox, avatar, chip and kebab on every row | Rules and alignment; 12px grey headers; one status mark |
| Left-aligned numbers in proportional digits | Right-aligned tabular figures, fixed decimals, grey units |
| Saturated status chips with white text | Pale tints with dark text of the same hue |
| The accent on every button, tab and link | No filled primary on 12 of 23; near-black where there is one |
| A top bar with search, a bell and an avatar on every screen, or one left mostly empty | None on 9 of 23; else search, the switcher or the object's name |
| Export, Share and a date picker clustered by the title | Real actions only; a freshness stamp |
| Placeholder people, round vanity totals, growth on a week-old account | The product's own data at its real size, totals summed from rows |
| Pagination under a short list | Capped rows and "View all" |
| An equal four-up grid, orphan cells, stretched cards | A column count chosen by the item count; spans that land on shared lines |
| Neon on dark, glowing borders, glass | True neutral darks, lightness steps, colour on the data |
| The kit's own face: stock Geist or Inter on #f8f8f8 with white 12px cards and no hue on the data, or lime on black | One face taken from the brief and one element only this product has |
| A coloured icon per category in a list | One grey icon set; colour, if any, on the numbers |
| An illustration and "No data yet" in an empty chart | The zero line drawn and one sentence in the frame |

A screen with every tell removed and nothing put in their place is a tidy template. What fills the space is the
product: its own data at its real size, the screen's one question answered by its biggest block, and a grid whose
sums close.
