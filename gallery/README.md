# Gallery

The benchmark of the UI kit plan (`.agent/ui-kit-plan.md`, section 2): the briefs, the shots of what the plugin
builds, and your ratings. It lives in this repository, not in the plugin.

| Path | What it holds | State |
| ---- | ------------- | ----- |
| `briefs/skill-builder.md` | App A, a real project: 9 screens | written (Phase 0) |
| `briefs/ledgerline.md` | App B, a fictional B2B SaaS: 17 screens | written (Phase 0) |
| `briefs/sameness-*.md` | Three briefs in different fields for the sameness test | written (Phase 0) |
| `runs/2026-12-02-baseline/` | The current plugin's output, before the kit | the editor screen of Skill Builder only |
| `ratings.md` | Your 1 to 10 ratings, per run and screen | empty |
| `index.html`, `scripts/gallery.py` | A page that shows the latest run beside the baseline, with your ratings. Write it again with `python3 scripts/gallery.py` | written |
| `references/`, `blind/`, `experiments/` | The Phase 5 visit experiment | Phase 5; `references/` is ignored by git |

## The baseline

`runs/2026-12-02-baseline/skill-builder/editor/` is the only screen the current plugin (0.9.2) has built from the
benchmark. The shots are the plugin's own check output (4 widths, light and dark). `result.json` holds the numbers
`shared/kit/scripts/measure.mjs` took from a production build of the same code at 1440 light, 1440 dark and 390
light, with each measure that fell outside `quality-bar.json`.

The other 8 screens of app A and all 17 of app B were never built, so they have no baseline. Phase 1 onward builds
them with the kit and compares with this one.

What the numbers say about the baseline editor: it sits inside every range except control height (44px against
the study's 27 to 40, because the project holds itself to 44px touch targets) and, on a phone, the gap between its
two panels and one blank band inside a card. That is structure, not taste: the ranges cannot see composition,
proportion or feel, so a screen can pass them and still look plain. Your rating decides.

Phase 1 uses your rating to decide whether a measure misfires: a measure that warns on a screen you rate 8 or more
is dropped.

## Taking a run

You start every run: you give each brief to the orchestrator and look at the result. The scripts only measure and
compare; they never build. Your ratings and your look at the three sameness shots are manual.

For each screen, at 1440 and 390 in light and dark: shoot it, run
`node shared/kit/scripts/measure.mjs <url> [--click "<selector>"] --width 1440 --theme light`, and put the files in
`runs/<date>/<app>/<screen>/`. `check_ui.mjs` (Phase 1) does both. Then rate the screen in `ratings.md`.

## The sameness test

Deal the three `briefs/sameness-*.md` one after another, with history on, and build each overview screen. Put the three
shots in `runs/<date>/sameness/<product>/`, then run both checks and write the page. Look at the three side by side
there and say whether any two look like the same product.

```bash
python3 scripts/sameness.py deals <finance project> <devtool project> <clinic project>
```

```bash
python3 scripts/sameness.py shots <finance light-1440.png> <devtool light-1440.png> <clinic light-1440.png>
```

```bash
python3 scripts/gallery.py
```
