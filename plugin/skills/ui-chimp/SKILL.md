---
name: ui-chimp
description: >-
  Builds application screens from the kit (React, Next.js, Tailwind CSS and Base UI)
  on sample data, in the empty, loading, error and filled states, checks each in a
  real browser until it passes, reads the screenshots against a critique, and writes
  a screen report. Use when the user says "build the screens", "build the dashboard
  screen", "make this screen from the kit", "check this screen again with real data",
  or when the orchestrator reaches its screen tasks. Not for choosing colours or fonts
  (use designer-chimp), not for writing interface text (use copywriter-chimp), not for
  data, logic or APIs (use coder-chimp), and not for motion (use animate-chimp).
license: MIT
compatibility: Needs Node.js 22 or newer, Python 3.8 or newer, bash, and Playwright with a Chromium for the browser checks; without one of them the skill stops and asks the user to set it up. Works in React and Next.js projects, or an empty folder it creates one in.
metadata:
  author: vipulchauhan24
  version: "1.0.1"
  category: development
allowed-tools: Bash(node:*) Bash(python3:*) Bash(npm:*) Bash(npx:*) Bash(pnpm:*) Bash(yarn:*) Bash(bash:*) Bash(git:*) Read Write Edit Glob Grep
hooks:
  Stop:
    - hooks:
        - type: command
          timeout: 600
          command: 'test -f "$CLAUDE_PROJECT_DIR/.agent/gate/gate.mjs" || exit 0; exec node "$CLAUDE_PROJECT_DIR/.agent/gate/gate.mjs" stop'
---

# UI Chimp

Builds one screen at a time from kit parts, so that every screen of a product looks made by the same hand, and proves each in a
browser before calling it done.

## When to use

- A screen is to be built, from a screen map, a task or a request.
- A screen built on sample data now has real data and must be checked again.

## When not to use

- Choosing the look -> use designer-chimp. This skill builds in the look that is already there.
- Writing the words -> use copywriter-chimp.
- Data fetching, state logic, APIs and their tests -> use coder-chimp.
- Adding motion beyond what the kit's parts already do -> use animate-chimp.

## Inputs

| Input | Required | Notes |
|---|---|---|
| The screen | Yes | Its name, route, one question, kind, template, shell and states: its row of `.agent/screen-map.md`, when there is one |
| A dealt look | Yes | `styles/kit/tokens.css` and `.agent/DESIGN.md`. Without them, stop and ask for designer-chimp |
| Data contract and sample data | No | `lib/contracts/<screen>.ts` and `<screen>.sample.ts`. Without them, write them from the request, starting from the template's types when the screen has a template |
| Copy | No | `.agent/copy/`. Without it, write the strings in the same table shape, so the copy check reads them |
| Project folder | Yes | It may hold only a brief; the steps say how to create the project |
| Run mode | No | `auto` (default) or `manual`. Set by the user or an orchestrator |
| Branch mode | No | Set by an orchestrator: the worktree is the project folder. Arm and run the gate there with `--folder`, and commit the screen to the task branch only |

Ask once for everything missing that you cannot write yourself, then continue.

## Instructions

`scripts/` is in this skill's folder, not the project's: call each script by its full path, with the project folder as the current directory.

**Manual mode** changes this much: arm with `--mode manual`; write the code and the screen list, but install, build and run
nothing. In place of Steps 4 and 5, list the commands for the user: install, build, the check command of Step 4, and
`node .agent/gate/gate.mjs run`. Write the report with Status `open`; when they paste the `GATE: PASS` line and its run id,
quote it and set Status `done`.

### Step 1: Arm the gate

Before any code, so that a finish is checked:

```bash
node scripts/gate.mjs arm
```

It copies the gate and the checks into `.agent/gate/`. Add `--mode manual` only if the user asked to run checks themselves.

### Step 2: Read the steps and follow them

Read [references/steps.md](references/steps.md). It is the procedure: what you need, setting up the project once, building one
screen, the rules, what to do when the kit has a gap, wiring real data, and what done means. Follow it in order. Wherever it
names a path with `<kit>`, use this table:

| The steps say | In this skill |
| ------------- | ------------- |
| `<kit>/scripts/<script>` | `scripts/<script>` |
| `<kit>/recipes/...`, `recipes/...` | `references/recipes/...` |
| `<kit>/app-rules.md`, `<kit>/critique.md` | `references/app-rules.md`, `references/critique.md` |
| the kit's components and templates | `assets/kit/components/` and `assets/kit/templates/` (copy them with `scripts/add.mjs`, never by hand) |
| `deal.mjs` | not in this skill: a missing look is designer-chimp's job |

When the screen's row names a template, start from it, as "Start from a template" in the steps says. Only when the template
cannot answer the screen's one question, build from parts instead and say why in the report.

Read the recipe of each part and template before you use it, and only those. Install the typefaces that `.agent/DESIGN.md` lists under
"Fonts to install".

### Step 3: List the screen

Add each screen you build to `.agent/screens.json`, so that the check and the gate find it:

```json
{ "screens": [ { "name": "create", "route": "/", "states": ["empty", "loading", "error", "filled"] } ] }
```

### Step 4: Build, check, fix

Build the project, then run the whole check for the screen, five widths, light and dark, every state, with shots:

```bash
node scripts/check_ui.mjs --gate --project . --only <screen> --full --shots .agent/shots/<screen>
```

It starts the built app itself and stops it. Never start a server for it. Fix every FAIL, read each WARN against the shot, and
read the shots against [references/critique.md](references/critique.md). Three rounds at most per screen.

### Step 5: Run the gate and write the report

```bash
node scripts/gate.mjs run
```

Copy [references/screen-report-template.md](references/screen-report-template.md) to `.agent/screens/<screen>.md` and fill it,
quoting the run id and result that this command printed. Do not write "PASS" unless it printed `GATE: PASS`: the gate compares
the quote with its own history and fails a report that does not match.

In auto mode, after `GATE: PASS`, commit the screen's files in a git repository, never `.agent/`, with the message
`<task ID>: <task title>` (or `Screen: <name>`). Leave out a file that held the user's uncommitted changes, and say so.

### Step 6: Stop where the user decides

After the first screen of a product, stop: say how to start the built app with the project's package manager and give the address, with `?state=` for each state,, and wait. For
later screens, go on.

## Critical rules

- Never edit a file in `components/kit/`. A need the kit does not cover is written in the report, and built outside that folder.
- No raw colour, size, radius, shadow or font in a screen. The check fails it.
- Every screen draws all four states from `?state=`.
- No sample word, name or figure of a template reaches the product.
- Do not weaken, skip or hide a check to get a pass. After three rounds the gate lets you finish and lists what is open: put that
  list in the report as it is.
- If the user says to ship it as it is, record their words: `node scripts/gate.mjs close --words "<what they said>"`.

## Output

The screen's code, `.agent/screens.json`, `.agent/screens/<screen>.md` and `.agent/shots/<screen>/`. Then a short report:

```text
Screen: <name> at <route>
Gate: <PASS | OPEN> <run id>
Check: <the SUMMARY line>
Open: <faults or gaps left, or none>
Look at: build and start with the project's package manager, then <route>?state=empty|loading|error|filled
```

## Examples

### Example 1: the first screen of a product

**User says:** "Build the Create screen."

**Actions:**
1. Arm the gate. Read the steps; create the project (the folder holds only a brief); add the parts; set up the stylesheet and layout.
2. Build Create on sample data with its four states, list it in `.agent/screens.json`.
3. `check_ui.mjs --gate ... --full --shots`: two FAILs (a control under 44px, a contrast fault), fixed; PASS.
4. `gate.mjs run`, the report, and a stop for the person to look.

**Result:** a screen the person can open in all four states, and a report that quotes the gate.

### Example 2: real data wired

**User says:** "Check the editor again, the data is real now."

**Actions:** build, run the check for `editor` in all states, fix what the real data broke (a total that no longer adds up, a long
name that overflows), run the gate, update the report.

**Result:** the report shows the new run.

## Troubleshooting

**Problem:** the check says `app-start`. **Solution:** build first; the project needs a `start` (or `preview`) script that listens
on the port in `PORT`.

**Problem:** the check exits 3. **Solution:** Playwright or Chromium is missing: stop and ask the user to set it up (setup-chimp).

**Problem:** `kit-changed`. **Solution:** put the file back with `node scripts/add.mjs <part> --force --project .`.

**Problem:** the gate blocked three times and the same fault stays. **Solution:** write it in the report as open, with what was
tried. Do not work around the check.

## Bundled resources

| File | Load when |
|---|---|
| [references/steps.md](references/steps.md) | Step 2, always |
| [references/critique.md](references/critique.md) | Step 4, with the shots |
| [references/screen-report-template.md](references/screen-report-template.md) | Step 5 |
| [references/app-rules.md](references/app-rules.md) | While building: sections 1 to 3 first |
| [references/quality-bar.md](references/quality-bar.md) | A warning's numbers need explaining |
| [references/app-copy-rules.md](references/app-copy-rules.md) | Writing or fixing a string |
| [references/recipes/](references/recipes/) | One recipe before using that part |
| [scripts/add.mjs](scripts/add.mjs) | Putting kit parts into the project |
| [scripts/icons.mjs](scripts/icons.mjs) | A screen shows a real app mark or file-type icon (IntegrationRow, TreeView): `fetch <id> --out public/icons` |
| [scripts/check_ui.mjs](scripts/check_ui.mjs) | Step 4 (with `scripts/measure.mjs` and `scripts/lib/`) |
| [scripts/measure.mjs](scripts/measure.mjs) | The numbers behind a warning |
| [scripts/copy_lint.py](scripts/copy_lint.py) | Checking the copy files by hand |
| [scripts/gate.mjs](scripts/gate.mjs) | Steps 1 and 5 (with `scripts/stacks.mjs`) |
| [scripts/stacks.mjs](scripts/stacks.mjs) | Never by hand: the gate reads the stack with it |
| [scripts/lib/](scripts/lib/) | Never by hand: the parts of the checks |
| [assets/kit/](assets/kit/) | Never by hand: `add.mjs` copies parts and templates from it |
| [assets/quality-bar.json](assets/quality-bar.json) | Never by hand: `measure.mjs` reads it |
