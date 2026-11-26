# Motion levels

Three steps. The project's `.agent/DESIGN.md` names one in its Elevation & Depth section ("Motion level: expressive"). With none named, use expressive and say so.

`scripts/check_motion.py` enforces three of these budgets: longest duration (`M005`), scroll-linked effects per page (`M012`) and spring bounce (`M019`), plus route and view transitions (`M016`). The rest (stagger gap, item travel, hover scale, parallax, text effects, hero and reveal behaviour) are checked by a reviewer. A test keeps the enforced numbers in this table in step with the script. Rule Q13 in `rules.md` covers all of them.

## Budgets

| Budget | Calm | Expressive | Showpiece |
|---|---|---|---|
| Longest duration (ms) | 300 | 600 | 1000 |
| Stagger gap (ms) | 30 | 30 to 80 | 80 to 150 |
| Item travel | up to 8px | up to 12px | no cap; the review judges it |
| Spring bounce (max) | 0 | 0.2 | 0.3 |
| Hover scale | none (colour, shadow, outline) | up to `--motion-scale-hover` | up to `--motion-scale-hover` |
| Scroll-linked effects per route (max) | 0 | 1 | 3 |
| Parallax | no | no | yes |
| Text effects (per-letter or per-word motion) | no | no | yes |
| Route transitions | no | no | yes (stability at the pinned versions still to be confirmed) |
| Hero entrance and scroll reveals | fade only | yes | yes |

## Where the numbers come from

| Budget | Basis |
|---|---|
| Calm 300ms | Emil: UI stays under 300ms (E-std). NN/g: 100 to 500ms, shortest that is not jarring. |
| Expressive 600ms | The longest token (`--motion-duration-reveal`, 600ms: hero entrance and scroll reveals, E-choreo-R). Every other token is 500ms or less. |
| Showpiece 1000ms | **Our budget.** Emil's WAAPI example uses 1000ms; no source sets a ceiling. NN/g warns that 500ms already drags, so use it for one scene, not for UI. |
| Stagger gaps | Emil: 30 to 80ms in product UI, 100 to 150ms for marketing or first run (E-choreo). Calm takes the low end. |
| Travel | Tokens top out at 12px (E-choreo-R). Calm stops at 8px, the list entrance value (E-animate-R). |
| Spring bounce | Emil: 0.1 to 0.3, and none in most UI (E-animate). Calm none; expressive up to 0.2, the example value; showpiece 0.3. |
| Hover scale | Emil's example is 1.05 behind the hover gate (E-std). Calm drops it. |
| Scroll-linked, parallax, text, route | **Our budgets**, set to keep the dial meaningful. Route transitions wait until View Transitions are confirmed stable at the pinned versions. |

## Token overrides

`tokens.css` ships the expressive values. When animate-chimp installs tokens for another level, it changes these, deletes the two rows marked remove (a calm site has no spring), and rewrites the first line to name the level (`/* motion tokens v1 calm */`). It changes nothing else:

| Token | Calm | Showpiece |
|---|---|---|
| `--motion-stagger-step` | 30ms | 80ms |
| `--motion-travel-lg` | 8px | 12px (unchanged) |
| `--motion-travel-hero` | 8px | 10px (unchanged) |
| `--motion-scale-hover` | 1 | 1.05 (unchanged) |
| `--motion-duration-reveal` | 300ms | 600ms (unchanged) |
| `--motion-duration-sheet` | 300ms | 500ms (unchanged) |
| `--motion-duration-toast` | 300ms | 400ms (unchanged) |
| `--motion-duration-spring` | remove | 506ms (unchanged) |
| `--ease-spring` | remove | unchanged |

Showpiece changes tokens only for the stagger gap. Its extra room comes from the budgets above, used by patterns that name their own values in a written timeline.

## How to read a level

- A level is a ceiling, not a target. The frequency gate still applies: a calm site and a showpiece site both leave 100-a-day actions unanimated.
- Under reduced motion every level collapses to fades (see `rules.md`, Q1).
- A skill that wants more than the level allows says so and asks; it does not exceed the budget quietly.
