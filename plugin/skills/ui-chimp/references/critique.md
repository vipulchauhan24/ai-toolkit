# Critique: reading a screen's screenshots

Numbers: T2.1 A §13 and §14 (the house rules and the tells of generated dashboards), and the testing warning in
`quality-bar.md`. Each question below is answered from a screenshot, not from the code.

Read this after `check_ui.mjs --screen --shots` has run and every FAIL is fixed. `check_ui.mjs` reads structure: sizes,
gaps, contrast, shadows. It cannot see whether a screen is plain, whether it belongs to its product, or whether its
biggest block answers its question. That is what these questions are for.

**Which shots to open.** Six, not forty. The check saves `<screen>-<state>-<theme>-<width>.png` for every state, both themes and five widths, and
all of them stay on disk. The questions below are answered from these:

| Questions | Shot to open |
| --------- | ------------ |
| 1 the first screen, 2 the tells, 3 edges and rhythm, 4 type, 8 the face | `<screen>-filled-light-1440.png` |
| 5 the states | `<screen>-empty-light-1440.png`, `<screen>-loading-light-1440.png` and `<screen>-error-light-1440.png` |
| 6 the phone | `<screen>-filled-light-390.png` |
| 7 dark | `<screen>-filled-dark-1440.png` |

Open another shot only when a WARN or FAIL names it, or when an answer cannot be given from these six. The check prints where
a fault showed as `[empty 768 dark]`: that is `<screen>-empty-dark-768.png`.

Two rules hold for every answer:

*   **Your own reading guides the fixes and never counts as passing.** A model tends to approve its own work. So answer
    each question by saying what is wrong first. A "no" you cannot fix in three rounds goes into the screen report as
    open; it is not left out.
*   **A warning is a prompt to look, not an order.** If the screen is right and the range is wrong for it, say so in
    the report and leave it. A screen inside every range can still look plain.

Write each answer as a row of the screen report: the question, yes or no, and what changes.

## 1. The first screen: 1440 by 900, light

*   What is this screen's one question? Is the biggest block, and the biggest figure, the answer to it?
*   Is there one line under the title that says what is true in today's data, beside the action it leads to?
*   Does everything the brief names show its header and first rows without scrolling?
*   Is the most frequent job one click away, with its control beside the answer? A screen with no control for its main
    job reads as a report.
*   Is the product named: its mark and name at the top of the shell, and the scope it is showing?
*   Cover the logo. Could this screenshot belong to another product? Name what is only this product's: its people and
    objects at their real size, the words of its trade, one element no other product has.
*   Squint. Where does the eye land first, and then second? It should go title, answer, evidence, action.
*   Where is the colour? It belongs on the data. Count the filled buttons (one at most) and look for the accent on
    navigation, tabs or links.

## 2. The tells

Look for each of these. A "yes" is a fault, and the right-hand column is the fix.

| Is there… | Instead |
| --------- | ------- |
| a tinted or dark sidebar with a coloured active pill and a left bar | the ground, with a neutral grey pill |
| a greeting ("Welcome back"), or an emoji anywhere | a noun title at 24px |
| four KPI cards, each with an icon in a tinted circle | one container split by hairlines: label over value |
| a green "+12.5%" pill or a sparkline on every figure | a change in words with its window; grey for zero |
| figures at 36 to 48px, bold, in the brand colour | 24 to 30px in ink |
| a gradient area chart, a smoothed line, a dot on every point | a 2px straight line, no fill, no markers |
| a rainbow of chart colours, or a legend for one series | one hue per chart; no legend for one series |
| a fat donut with labels on its slices | a thin ring, the legend as a table |
| cards with a large radius, a border and a soft shadow | a border or a tone step, never both; one radius family |
| a zebra table under uppercase headers, a checkbox, avatar, chip and menu on every row | rules and alignment; 12px grey headers; one status mark |
| numbers aligned left, in proportional digits | right-aligned tabular figures, fixed decimals |
| saturated status chips with white text | pale tints with dark text of the same hue |
| a top bar with search, a bell and an avatar that holds nothing real | no top bar, or one that names where you are |
| Export, Share and a date picker clustered by the title | real actions only, and a freshness stamp |
| placeholder people, round vanity totals, "growth" on a week-old account | the product's own data at its real size, totals summed from rows |
| pagination under a short list | capped rows and "View all" |
| an equal four-up grid, an orphan cell, a stretched card | a column count chosen by the item count |
| neon on dark, glowing borders, glass | true neutral darks, lightness steps |
| the kit's own face: a stock typeface on a plain ground with no hue on the data | one face taken from the brief |
| a coloured icon for each category in a list | one grey icon set |
| an illustration and "No data yet" in an empty chart | the zero line drawn, and one sentence in the frame |

A screen with every tell removed and nothing put in their place is a tidy template. What fills the space is the
product.

## 3. Edges and rhythm

*   Do the title and every block start on one left edge and end on one right edge? Does the grid's arithmetic close
    (three blocks of 372 and two gaps of 17 make 1152)?
*   Is there one gap, in both directions?
*   Do cards in one row end on one bottom edge? Is there an orphan cell or a lone card beside a blank area?
*   Is there a band of empty canvas at the right, or a card with a blank band inside it?
*   Does a short table or list stop at about 760px and pair with the next block, instead of stretching across?
*   Are the sums right? A fact shown twice is one value; a total is computed from the rows as they are displayed.

## 4. Type

*   One h1, at about 24px, a noun. Is anything bigger than 32px? Is any figure 48px?
*   Do the sizes come from the scale: nine at most, body 14, nothing under 11?
*   Are numbers in tables right-aligned and tabular? Are IDs in monospace and cut to eight characters with a copy
    button?
*   Is there a second typeface, and does it have exactly one job?

## 5. The states

Read the empty, loading and error shots as carefully as the filled one.

*   **Empty:** does the section keep its frame and its header, and say one sentence about what to do? Is an empty chart
    drawn (the zero line), not replaced by a picture?
*   **Loading:** is it the final layout, each value a flat grey bar at its real size, with labels already shown? Does
    anything shift when the data lands?
*   **Error:** is it inside the block that failed, with one sentence on what failed and when the data was last good,
    and a Retry? A full-screen banner is wrong.
*   **Zero and missing:** is a real zero printed as a zero, and a missing value a grey dash at body size?

## 6. The phone: 390 by 844

*   Is the sidebar folded into a 48px bar with the screen's name, a menu button and at most one action?
*   Does the page scroll sideways anywhere? It must not.
*   Does the first list row start in the top 60% of the screen? Are the filters one row of chips or a sheet?
*   Does a table become two-line rows, with the fields moved to the second line and none dropped?
*   Can a finger reach every control: 44px, with room between them?

## 7. Dark

*   Is it one ground with lightness steps, not a navy or slate theme?
*   Do borders and text still read, and do the chart hues hold?
*   Does anything that looked quiet in light become invisible?

## 8. The face

*   Is the dealt typeface really on the screen, or is the browser's fallback showing?
*   Does the ground, the figure face or the data hue show what the brief is about, on the first screenshot?
*   Would the product's own people recognise their words in the labels and the empty states?
