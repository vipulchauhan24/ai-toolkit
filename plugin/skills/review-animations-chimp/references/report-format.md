# Report format: motion-review.md

Write the report to `.agent/motion-review.md`, or the next free `.agent/motion-review-N.md`, or a path the user gives that ends in `.md`, does not exist and is not one of the scanned files. Never overwrite an existing file. The report is the only file this skill writes.

## Skeleton

```text
# Motion review

Date: <YYYY-MM-DD>. Level: <calm | expressive | showpiece> (<from DESIGN.md | default>).
Scope: <paths, diff or route reviewed>. Files scanned: <n>.
Script: check_motion.py <n errors, n warnings, n waived>.

## Verdict: Block | Approve | Approve (<rules> not verified)

<One or two sentences: why. Write "Approve (Q2, Q6, Q14 not verified)" when any quality rule sits under Not verified.>

## Findings

| # | Rule / code | file:line | What it does now | Why it matters | Fix (token) | Owner |
|---|---|---|---|---|---|---|
| 1 | Q7 / M013 | app/page.tsx:12 | `<h1 className="opacity-0 ...">` starts hidden | Blank page with JavaScript off | `animate-rise` | choreograph-chimp |

## Earlier findings

<Re-review only: each row of the earlier report as resolved, still open or waived, with one line of evidence. Leave the section out on a first review.>

## Waived

<Errors the user approved over budget, with the code, the file:line and the user's words; and any breach found by hand that the user approved, with the rule, the place and the user's words. "None." when empty.>

## Dismissed warnings

<One line each: the code, file:line and why it is right as written. "None." when empty.>

## Rules read in code

<One line per rule checked by reading: "code read, no miss", the finding's row number, or "none in scope".>

## Not verified

<Rules that need a browser or a person, each with its procedure. "None." when empty.>

## By eye

<The manual checks to run, as a short checklist: procedures F, I, J, L and (with cacheComponents) R from rules.md, and reduced motion on.>
```

## Columns

- **Rule / code.** The rule id that was missed (Q1 to Q16, S1 to S10) and, when the script found it, its code, for example `Q7 / M013`. Not a word like "high". `M000` (a file could not be read) is not a finding: report it in the header. The order of rows is the ranking.
- **file:line.** One row per place. Several places with the same cause share a row only when one fix covers them; list them in the cell.
- **What it does now.** The code or behaviour, quoted or described in a line.
- **Why it matters.** One sentence in plain words: who is hurt and how.
- **Fix.** The change, naming the token or class. Never "make it smoother".
- **Owner.** The skill that would make the fix. Name it; never call it. Defaults by rule:

  | Owner | Rules and codes |
  |---|---|
  | `animate-chimp` | Q2, Q3, Q4, Q5, Q6, Q8 to Q11, Q12 (tokens `M011`, easing and duration `M006`), Q14, scroll progress and parallax (`M012`, `M018` on those), S3 to S5, S8, S9 |
  | `choreograph-chimp` | Q7 and `M013` (a hidden heading or first-viewport text), Q15 and `M012` / `M018` on section reveals, S6, S7, and any finding about timing between elements |
  | `designer-chimp` | Q13 when `DESIGN.md` names the wrong level; otherwise the skill that built the effect |
  | the user | Q12 `M010` (an animation library: approve it, or remove it themselves), and S1 or S2 removals that are a product choice |
  | manual change | Q9 loading indicators and Q16 split text have no recipe yet: write the fix as the exact change (for example an `aria-label`), and name `animate-chimp` as the closest owner |

  When a finding spans two owners, split it into two rows.

## Ranking

Quality rules before style rules. Within a family, rank by how often the motion is seen, and break ties by damage, in this order: content hidden (Q7, Q15) over lost focus or a cut exit (Q2, Q14) over unsafe motion (Q1, Q9, Q16) over broken behaviour (Q3, Q6, Q8) over performance and craft (Q4, Q5, Q10, Q11) over drift (Q12, Q13). When two rules conflict, Q1 beats Q9 for loading indicators, Q7 beats any entrance, Q2 beats any exit.

## Verdict

**Block** when any ERROR from the script (not waived) or any unresolved Q miss remains. **Approve** otherwise, with the Not verified and Waived lists filled in; when any quality rule is under Not verified, write it as `Approve (Q2, Q6 not verified)` in the header and the reply. Warnings alone do not block: each is either a finding or listed under Dismissed warnings with its reason.

## What the report never contains

- Edited code. The skill never edits.
- A fix with no token or class.
- A rule the code does not break.
- A claim that something passed when it was not run: write it under Not verified.
