# Notice

The UI kit is written fresh for ai-toolkit. Data, numbers and ideas come from the sources below. Each file that
takes something names its source with a short tag (such as T2.1), defined here.

## taste-skill 2.1.5, the app-screen mode (MIT)

Tag `T2.1`. Taken from `github.com/Leonxlnx/taste-skill`, as it stood at commit `12af471` (version 2.1.5,
2026-10-25), through the fork `vipulchauhan24/taste-skill`. Version 2.5.0 removed this mode; the commit is still in
the history.

The kit's JSON files carry no credit or provenance of their own, so the copies in the skills stay small. The credit
and the commit live here. Source tags in the files mean: `T2.1` is this source; `A §n` is section n of
`references/app-screens.md`; `rules.mjs` and `probe.mjs` are in `scripts/lib/`, all at the commit above.

What is taken, and where it lands:

| What | Source file at that commit | Lands in |
| ---- | -------------------------- | -------- |
| The 7 app styles: tokens, colour budget, font, density, shell, signature, ways to take a face from a brief | `skills/taste-skill/library/app.json` | `tokens/styles.json` (data; the source's per-style notes and study references are left out, and text that named taste-skill's own tools is reworded) |
| The 5 shells, 25 screen patterns and 13 kinds of product | `skills/taste-skill/library/app.json` | `kinds.json` (data; the same) |
| The measured ranges of the study of 23 real product screens | `skills/taste-skill/references/app-screens.md` | `quality-bar.json`, `quality-bar.md` |
| The thresholds of the 23 app checks | `skills/taste-skill/scripts/lib/rules.mjs` | `quality-bar.md` (the app checks table) and `scripts/lib/judge.mjs` (the same thresholds as code, rewritten) |
| The in-page measurements: shell, panels, shadows, borders, ragged rows, blank bands, icon chips, figures, chart hues, type, and the colour and ground logic behind a contrast check | `skills/taste-skill/scripts/lib/probe.mjs` | `scripts/measure.mjs` and `scripts/check_ui.mjs` (logic ported from Chrome DevTools calls to Playwright, then extended) |
| The rules of the app chapter, the testing warning, the house rules and the tells of generated dashboards | `skills/taste-skill/references/app-screens.md` | `app-rules.md` (rewritten in our own words, with the numbers kept) |

The study's screenshots stayed private in the source and its products are not named there or here. Its numbers
come from 23 screens chosen by one person.

```text
MIT License

Copyright (c) 2026 Leonxlnx

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## taste-skill 2.5.1 (MIT)

Tag `T2.5`. Taken from `github.com/Leonxlnx/taste-skill` at commit `952435f` (version 2.5.1), same licence text as
above.

| What | Source file at that commit | Lands in |
| ---- | -------------------------- | -------- |
| The accent colours of 15 palettes made for SaaS, developer-tool and finance products (the seeds of those palettes; the greys and every other colour are derived here) | `skills/taste-skill/library/palettes.json` | `tokens/palettes.json` |
| The choice of 12 font families, from its list of pairings | `skills/taste-skill/library/type.json` | `tokens/type.json` |
| The design of the finish gate: a marker for an armed build, a count of rounds, a Stop hook that never traps the agent, and a user override that records their words. Written fresh; no code is taken | `skills/taste-skill/scripts/gate.mjs` | `shared/gate/gate.mjs` |
| The curated list of 458 app marks and 38 file types, with each mark's set, name and measured drawing box, and the way a mark is fetched, cropped and credited. Written fresh; the list is data | `skills/taste-skill/assets/icons/index.json`, `skills/taste-skill/scripts/icons.mjs` | `icons/index.json`, `scripts/icons.mjs` |

The other 19 palettes are our own. Fonts are installed from Fontsource (MIT); each font keeps its own open licence,
mostly the SIL Open Font License.

## Icon sets fetched by `icons.mjs`

`icons.mjs` downloads marks into a project; none is stored in the kit. Each fetch writes a `credits.json` beside the
files it fetched.

| Set | Source and version | Licence |
| --- | ------------------ | ------- |
| `logos` | SVG Logos by Gil Barbara, `github.com/gilbarbara/logos` at commit `d6960ed` | CC0-1.0 |
| `si` | Simple Icons 16.30.0, `github.com/simple-icons/simple-icons` | CC0-1.0 |
| `file` | VSCode Icons through `@iconify-json/vscode-icons` 1.2.30, `github.com/vscode-icons/vscode-icons` | MIT |

The licences cover the drawings. Every brand mark remains the trademark of its owner: show one only to name a product
the app really works with, never to suggest that its owner endorses the app.
