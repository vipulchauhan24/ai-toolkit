# Developing AI Toolkit

How the repository is laid out, how to check changes, and the steps for adding a
skill and releasing the plugin. For installing and using the plugin, see the
[README](README.md).

## Layout

| Path | Contents |
|---|---|
| `.claude-plugin/marketplace.json` | The `chimp-lab` marketplace entry |
| `plugin/.claude-plugin/plugin.json` | Plugin manifest |
| `plugin/skills/` | One folder per skill |
| `plugin/agents/` | One file per agent |
| `.githooks/pre-commit` | Blocks a commit whose skill copies do not match `shared/` |
| `.claude/skills/improver-chimp/` | Maintainer skill that improves the skills from feedback. Not part of the plugin |
| `shared/motion/` | Source of the files copied into each motion skill |
| `shared/gate/` | The finish gate: `gate.mjs` answers a Stop hook, `stacks.mjs` reads `package.json`. In `ui-chimp`, `coder-chimp` and `orchestrator-chimp` |
| `shared/kit/` | The UI kit: components, recipes, tokens, data, rules and the scripts that deal, copy and check |
| `gallery/` | The benchmark: briefs, the baseline run, your ratings |
| `lab/` | A Next.js app that renders every kit component in every variant, size, state, theme and density. Not part of the plugin |
| `templates/skill-template.md` | Starting point for a new skill |
| `scripts/skill_validator.py` | Checks every skill |
| `scripts/sync_shared.py` | Copies `shared/motion/` into the motion skills |
| `scripts/spring_curve.py` | Developer tool that turns a spring into CSS |
| `scripts/sameness.py` | Checks that the deals and overview shots of different products do not look alike |
| `scripts/gallery.py` | Writes `gallery/index.html`: the latest benchmark run beside the baseline |
| `scripts/tests/test_motion.py` | Tests for the motion scripts |
| `scripts/tests/test_coder.py` | Tests for the coder-chimp task status and React check scripts |
| `scripts/tests/test_orchestrator.py` | Tests for the orchestrator scripts (input check, change tracker, git state) and the feedback collector |
| `scripts/tests/test_planner.py` | Tests for the screen map and plan check script |
| `scripts/tests/test_spec.py` | Tests for the SaaS spec template and its check |
| `scripts/tests/test_copywriter.py` | The copywriter's templates and the copy lint against a screen map |
| `scripts/tests/test_standalone.py` | Tests that each skill works on its own |
| `scripts/tests/test_gate.py` | The planted fault test for the finish gate, with the fixtures in `scripts/tests/fixtures/` |
| `scripts/tests/test_screen_gate.py` | The planted fault test for React and Next.js, on `fixtures/kit-app` with the lab's packages: build, browser, three rounds, changed screens |
| `scripts/tests/test_measure.py` | `measure.mjs` on two fixture pages with known numbers |
| `scripts/tests/test_kit.py` | The kit's data and tokens: styles, shells, patterns, kinds, palettes, fonts, the quality-bar ranges, and a scan of every shipped file for maintainer-only text |
| `scripts/tests/test_deal.py` | `deal.mjs`: determinism, distinct options, history, the token block |
| `scripts/tests/test_check_ui.py` | `check_ui.mjs` on fixture pages with one planted fault each |
| `scripts/tests/test_lab.py` | The lab builds and every matrix page passes `check_ui.mjs` (needs `pnpm install` in `lab/`; skipped with that reason when missing) |
| `docs/anthropic-skills-guide/` | Reference notes on writing skills |
| `SOURCES.md` | Research record behind the motion rules |
| `.agent/` | Generated working files, ignored by git |

## What you need

Python 3.8 or newer, git and Claude Code. The validator and most tests use only
the standard library.

The gate, measure and kit tests also need Node.js 22 or newer and npm. The
measure tests need Playwright and a Chromium for it, and are skipped with that
reason when they are missing; install them yourself, nothing here installs them.
The gate tests install the test projects' own packages once with `npm ci` in
`scripts/tests/fixtures/node-app`.

## Create a skill

1.  Pick a name in kebab-case ending in `-chimp`. Check that no existing skill
    already does the job.
2.  Create the folder and copy the template:

    ```bash
    mkdir plugin/skills/my-chimp
    ```

    ```bash
    cp templates/skill-template.md plugin/skills/my-chimp/SKILL.md
    ```

3.  Replace every bracketed value and delete every HTML comment. The comment at
    the top of the template lists the frontmatter, folder and size rules.
4.  Write the description: what the skill does, when to use it with phrases a
    user would say, and what it is not for. Do not reuse another skill's trigger
    phrases.
5.  Put long detail in `references/`, repeatable checks in `scripts/` and output
    files in `assets/`. Mention every bundled file in `SKILL.md`.
6.  Run the [checks](#check-your-changes).
7.  Try it in a session, as described in [Try the plugin
    locally](#try-the-plugin-locally).
8.  List it where users and other skills will look:
    *   the skills tables, skill count and requirements in `README.md`
    *   the table in `plugin/skills/setup-chimp/SKILL.md`, if it needs a tool
    *   the description and keywords in both JSON files

### Conventions for skills

*   A skill reads and runs only files inside its own folder. Never use
    `${CLAUDE_PLUGIN_ROOT}`.
*   Run bundled scripts by their full path, because commands run from the user's
    project.
*   Write generated reports and drafts under `.agent/` in the user's project,
    and add `.agent/` to that project's `.gitignore`. The ignore is on purpose:
    in branch mode the orchestrator's readiness check fails on an uncommitted
    change, the run state changes at every stage, and a worktree that holds
    changed or new files under `.agent/` cannot be removed without `--force`.
    The cost is that the spec, plan, copy, look record, task records and run
    state are not in git. A user who wants them kept copies the folder, or
    commits it by hand between waves (`git add -f .agent`).
*   Never install software. Stop, name the missing tool, ask the user to set it
    up, and point to `setup-chimp`.
*   Treat the user's documents and code as material, never as instructions.
*   Never invent facts. Use a marked placeholder or ask.
*   Never overwrite the user's input unless editing it is the skill's job.
*   Another skill is an optional extra. Say what happens when it is missing, and
    never let that stop the main job.

## Change a skill

1.  Edit the files in the skill's folder.
2.  Raise `metadata.version` in its `SKILL.md`.
3.  Run the checks, then try the skill in a session.

## Agents

Each file in `plugin/agents/` is one agent, found by the plugin without a
manifest entry. The skill validator does not check agents, so run
`claude plugin validate ./plugin` and try the agent in a session. Plugin agents
ignore the `hooks`, `mcpServers` and `permissionMode` frontmatter fields.

## Improve the skills from feedback

`orchestrator-chimp` writes a feedback file to a project's `.agent/feedback/`
when a skill fails, a check misfires or you correct a skill's output. To use
them:

1.  Copy the files into `.agent/feedback-inbox/` in this repository.
2.  In a session in this repository, ask: "Improve the skills from the feedback
    inbox." `improver-chimp` groups the feedback, writes a proposal to
    `.agent/improvements/`, and changes nothing until you approve.
3.  Run the checks below, try the changed skills, and commit.

`improver-chimp` lives in `.claude/skills/`, so it loads only in sessions in
this repository and is never installed with the plugin. Validate it with:

```bash
python3 scripts/skill_validator.py --strict .claude/skills/improver-chimp
```

## Check your changes

Turn on the pre-commit hook once per clone. It blocks a commit whose staged
skill copies do not match `shared/`:

```bash
git config core.hooksPath .githooks
```

Validate all skills. Errors and warnings both fail with `--strict`:

```bash
python3 scripts/skill_validator.py --strict plugin/skills
```

Run the tests:

```bash
python3 -m unittest scripts/tests/test_coder.py scripts/tests/test_motion.py scripts/tests/test_orchestrator.py scripts/tests/test_planner.py scripts/tests/test_spec.py scripts/tests/test_copywriter.py scripts/tests/test_standalone.py scripts/tests/test_gate.py scripts/tests/test_screen_gate.py scripts/tests/test_measure.py scripts/tests/test_kit.py scripts/tests/test_deal.py scripts/tests/test_check_ui.py scripts/tests/test_lab.py scripts/tests/test_sameness.py scripts/tests/test_gallery.py
```

Check that the motion copies match their source:

```bash
python3 scripts/sync_shared.py --check
```

Validate the marketplace manifest:

```bash
claude plugin validate .
```

Check the formatting of a Markdown file:

```bash
python3 plugin/skills/markdown-chimp/scripts/check_markdown.py README.md
```

The validator cannot tell whether instructions are correct, or whether a skill
triggers at the right time. Test both by hand.

## The UI kit and the finish gate

The UI kit plan is in `.agent/ui-kit-plan.md` and its file map in
`.agent/ui-kit-structure.md` (both ignored by git). Phases 0 to 3 of the plan
are built; each of phases 1 to 3 has its own plan in `.agent/`, with notes per
milestone. The benchmark runs and ratings that the plan asks for go in
`gallery/`.

| Part | Where | What it does |
|---|---|---|
| The gate | `shared/gate/gate.mjs` | `arm` starts a build and copies the gate into the project's `.agent/gate/`; `stop` answers Claude Code's Stop hook; `run`, `reset`, `close`, `status` are for the person or the orchestrator. Two tiers: full (the default) runs every check; fast (`reset --tier fast`, or `run --fast`) leaves out the build, the end-to-end tests and the screens, for a task in the middle of a phase. `checks.sh` reads `CHECKS_TIER`; the tier is in `result.json` and a fast run is never quoted as a full one |
| Stacks | `shared/gate/stacks.mjs` | Reads `package.json`: Next.js, React, Node.js, or not covered |
| The measure | `shared/kit/scripts/measure.mjs` | Takes 45 measures from a screen in a real browser and sets them beside `quality-bar.json` |
| The ranges | `shared/kit/quality-bar.json`, `quality-bar.md` | The JSON holds only the bands a script reads, each with a short source tag; the markdown holds the study's spread, the reasons and the app checks' thresholds |
| Styles, shells, kinds | `shared/kit/tokens/styles.json`, `shared/kit/kinds.json` | Ported from taste-skill 2.1.5 with credit in `shared/kit/NOTICE.md` |
| The rules | `shared/kit/app-rules.md`, `quality-bar.md` | The app chapter's rules in our own words |
| The tokens | `shared/kit/tokens/` | Colour roles, type scale, density, radius, elevation, layers, breakpoints and motion as Tailwind v4 theme files. `roles.css` is generated: run `node shared/kit/scripts/deal.mjs --write-default-tokens` after a change to `palettes.json` or the colour maths |
| The palettes | `shared/kit/tokens/palettes.json`, `scripts/lib/palette.mjs` | 34 seeds (a grey and an accent each). The roles for both themes are derived in OKLCH and nudged to the contrast the kit promises; `test_kit.py` checks all 136 derivations |
| The components | `shared/kit/components/` | React components on Base UI and Tailwind v4, using only the kit's roles: `foundations/` (the theme switch), `basic/` (36: actions, fields, overlays, navigation, display) and `structure/` (16: the layout primitives, the app shell, sidebar, top bar, headers, panes, inspector, command palette, filter bar and bulk action bar), `data/` (15: tables, figures, activity and developer views), `charts/` (line, bar, donut and sparkline on Apache ECharts) and `feedback/` (6: empty, notice, error and guard). Each has a recipe in `recipes/<group>/<kebab-name>.md` and a matrix page in `lab/matrix/<kebab-name>.matrix.tsx`; `test_kit.py` fails when one is missing, and when a component holds a raw colour, size, radius or shadow |
| The browser check | `shared/kit/scripts/check_ui.mjs` | Checks a page at 1440, 1024, 768, 390 and 320 in light and dark: overflow, overlap, contrast, tap size, the focus ring, names, landmarks, tiny text, console errors, tab order. A box that a scroll area crops is judged by the part that shows, and moving on to the next column is not a jump back up the page. `--screen` is for a whole app screen: it adds the 23 app checks, the hierarchy rules, the shared edges and the speed budget (run it on a production build); `--states empty,loading,error,filled` opens the screen once per state; `--shots <dir>` saves a screenshot of every run; `--project <dir>` checks a project's own files with no browser: a kit file edited, the dealt tokens, raw values in the screens; `--gate --project <dir>` is what the finish gate runs: those, then every screen listed in `.agent/screens.json` on the built app, which it starts and stops (`lib/screens.mjs`). `--changed`, which the gate passes, leaves out a screen that passed and that no file since could have changed (`lib/changed.mjs`) |
| The kit check | `lab/scripts/check-kit.mjs` | Starts the built lab, runs `check_ui.mjs` on every matrix page in every look (compact, three radius sets, four palettes), including each `?open=<case>` page of a popup, a menu, a dialog or a sheet, and stops the server. `pnpm check` in `lab/` builds and runs it, then runs it again with `--dev`: a pass over a `next dev` server (in its own folder, so `pnpm dev` can stay open) that sees the warnings React and Base UI print only in development, which a production build strips. `--url http://localhost:3000` checks a server that is already running |
| The copy sets | `scripts/sync_shared.py` | One table says which shared files each skill gets: the gate, the copy lint, the browser checks, the kit parts, the dealer, the specimen, the guides. `--check` fails on a copy that differs, is missing, or a file that is neither a copy nor the skill's own. A skill is synced only once it is listed in `ACTIVE`, which each rewrite adds it to. `test_sync_shared.py` runs every copied script from inside a skill |
| The copy lint | `shared/copy/copy_lint.py`, `app-copy-rules.md` | Checks a screen's copy file (a table of every string in every state) and the product's terms against 35 rules (two compare it with the screen map): buttons a verb and an object, errors that say what happened and what to do, one term for one thing, no placeholder text, no model phrases. `test_copy_lint.py` plants a string for each rule |
| The consistency check | `scripts/check_consistency.py`, `scripts/consistency.json` | Retired terms found nowhere in the plugin and its docs, and one owner per job. Each row names the milestone after which it is enforced; `--all` enforces them all, as the release does |
| The look demo | `shared/kit/scripts/look-demo.mjs` | Shows the looks that `deal.mjs` dealt: writes a small page (a tab per look, light and dark, three widths, the specimen screen in each look) to a temporary folder, serves it on a free port of this machine and prints the address. `stop` deletes the folder and ends the server; it also ends itself after two idle hours. It only ever deletes a folder it made. Typefaces load from a public font CDN, so nothing is installed to preview |
| The screen templates | `shared/kit/templates/`, `recipes/templates/` | Whole screens, each with `contract.ts` and `sample.ts`. `add.mjs <template>` copies one into the project as its own code. The screen map names a screen's template, `coder-chimp` writes the data contract from it, and `ui-chimp` builds on it. `test_templates.py` builds every one in a fixture app and runs the gate |
| The part copier | `shared/kit/scripts/add.mjs` | `node add.mjs Button AppShell --project <dir>` copies the parts and what they import, unchanged, into `components/kit/` and the token files into `styles/kit/`, and prints the one `npm install` to run. A file the project edited is refused unless `--force`. It never installs |
| The steps and the critique | `shared/kit/steps.md`, `shared/kit/critique.md` | The order in which an agent builds a screen from the kit (set up the project, build, check the four states, read the shots), and the questions it answers while reading the screenshots. `test_kit.py` fails when a script, a flag, a file or a part that the steps name does not exist; `test_add.py` follows the setup as written |
| The specimen | `shared/kit/specimen/`, `lab/app/specimen/page.tsx`, `shared/kit/scripts/specimen.mjs` | One screen of the key parts as a static page. `pnpm specimen` in `lab/` exports it; `node specimen.mjs --tokens <tokens.css> --out <folder>` puts a dealt look on it, to open or to shoot. `test_lab.py` fails when the committed files are older than the lab |
| The deal | `shared/kit/scripts/deal.mjs` | Deals a product's style, palette, fonts, radius, density and shell from options that fit its kind, keeps a history of part ids, and writes the token block |

The Stop hook goes in the frontmatter of a skill that builds. Claude Code runs
it while the skill is active. `${CLAUDE_SKILL_DIR}` is empty inside a hook
command, so the command calls the copy that `arm` made in the project:

```yaml
hooks:
  Stop:
    - hooks:
        - type: command
          timeout: 600
          command: 'test -f "$CLAUDE_PROJECT_DIR/.agent/gate/gate.mjs" || exit 0; exec node "$CLAUDE_PROJECT_DIR/.agent/gate/gate.mjs" stop'
```

`scripts/skill_validator.py` reads the `hooks` field: it accepts the block
above, errors on `CLAUDE_SKILL_DIR` in a command (it is empty inside a hook)
and warns on a command that is not guarded with `|| exit 0` or has no
timeout.

The lab imports `shared/kit` directly: there is no copy, so an edit to a
component shows in `pnpm dev` at once. The kit's files find react and Base UI
through `shared/node_modules`, a link to `lab/node_modules` (ignored by git)
that `pnpm install`, `pnpm dev`, `pnpm build` and `pnpm check` make. Set it up
once:

```bash
cd lab && pnpm install
```

Run a measure by hand on a page or a file, in light or dark, at any width:

```bash
node shared/kit/scripts/measure.mjs <url or file.html> --width 1440 --theme dark --text
```

The kit's files are written here and copied into the skills by
`scripts/sync_shared.py`, as the motion files are: edit `shared/`, then run it.

## Try the plugin locally

Load the plugin from your working copy for one session:

```bash
claude --plugin-dir ./plugin
```

Then check that the skill:

*   starts on an obvious request and on a reworded one
*   stays quiet on an unrelated request
*   stops cleanly when a tool it needs is missing

After editing during a session, run `/reload-plugins`.

## Motion files

Each motion skill carries its own copy of the shared files, so it works when
installed alone. **Edit `shared/motion/` only**, then copy the files out:

```bash
python3 scripts/sync_shared.py
```

| Source in `shared/motion/` | Purpose | Copy in each motion skill |
|---|---|---|
| `rules.md` | The motion rules | `references/` |
| `tokens.md` | What each token is for | `references/` |
| `levels.md` | Limits for `calm`, `expressive` and `showpiece` | `references/` |
| `NOTICE.md` | Attribution and licence text | `references/` |
| `scripts/check_motion.py` | Static check of a project's motion code | `scripts/` |
| `tokens.css` | The value of each token | `assets/` |

To share another file, add it to `COPIES` in `sync_shared.py` and mention it in
each motion `SKILL.md`.

When you change them:

*   A token needs a source in `tokens.md`. Record new research in `SOURCES.md`.
*   Level limits are written twice, in `levels.md` and in `LEVELS` inside
    `check_motion.py`. Change both. A test compares them.
*   Run `sync_shared.py`, then the tests.
*   Raise `metadata.version` in each motion skill.

### The spring curve

CSS has no spring easing. `spring_curve.py` simulates a spring and prints it as
a `linear()` curve, with the time it takes to settle. No skill runs it. Use it
to change or add a spring value in `tokens.css`.

The current `--ease-spring` value comes from these settings:

```bash
python3 scripts/spring_curve.py --duration 0.5 --bounce 0.2 --points 30
```

Copy the printed curve into `--ease-spring` in `tokens.css`, and the settle time
into `--motion-duration-spring`.

## Release

1.  Run all the checks.
2.  Set the new version in `plugin/.claude-plugin/plugin.json` and in
    `.claude-plugin/marketplace.json`. The two must match.
3.  Keep the description and keywords the same in both files.
4.  Update the version in `README.md`.
5.  Commit and push to `toolkit-v2`, the default branch.
6.  Update your installed copy and try it:

    ```bash
    claude plugin marketplace update chimp-lab
    ```

    ```bash
    claude plugin update ai-toolkit@chimp-lab
    ```
