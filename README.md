# AI Toolkit

A Claude Code plugin with 15 skills and 1 agent for writing and checking
project documents, adding motion to React and Next.js interfaces, and checking
resumes.

*   Plugin: `ai-toolkit`
*   Marketplace: `chimp-lab`
*   Version: 0.9.2

## Requirements

Claude Code is required. The other tools depend on which skills you use.

| Tool | Needed for |
|---|---|
| Python 3.8 or newer | The motion skills and `architect-chimp`, `coder-chimp`, `copywriter-chimp`, `orchestrator-chimp`, `designer-chimp`, `ui-chimp`, `markdown-chimp`, `planner-chimp`, `reviewer-chimp`, `spec-chimp` and `trimmer-chimp`. `resume-chimp` needs it only for `.docx` |
| `python-docx` | `.docx` input in `reviewer-chimp` and `resume-chimp` |
| `pypdf` | `.pdf` input in `reviewer-chimp` |
| npm and network access | Looking up package versions in `planner-chimp` and `coder-chimp`, for npm projects |
| curl, unzip and network access | Downloading fonts and other free assets in `coder-chimp` |
| bash | `markdown-chimp` (on Windows, use WSL or Git Bash) |
| git | Installing from GitHub, reviewing a diff with `review-animations-chimp`, and parallel branches in `planner-chimp` and `orchestrator-chimp` |

The motion skills are written for Next.js 16.4 (App Router), React 19.3,
Tailwind CSS 4.3 and `@base-ui/react` 1.9. Running your own project needs
Node.js and npm.

The skills do not install software. If something is missing, they stop and ask
you to set it up. Ask `setup-chimp` for the commands for your system:

```text
What do I need to install for these skills?
```

## Install

Inside a Claude Code session:

```text
/plugin marketplace add vipulchauhan24/ai-toolkit
/plugin install ai-toolkit@chimp-lab
```

Or from your shell:

```bash
claude plugin marketplace add vipulchauhan24/ai-toolkit
```

```bash
claude plugin install ai-toolkit@chimp-lab
```

Then start a new session, or run `/reload-plugins`.

The same marketplace also offers `taste-skill`, a fork of
[taste-skill](https://github.com/Leonxlnx/taste-skill) by leonxlnx (MIT), for
marketing and landing pages. `ai-toolkit` covers app screens. To add it:

```bash
claude plugin install taste-skill@chimp-lab
```

It needs Node.js 22 or newer and Chrome, Edge or Chromium.

To install from a local clone, give the path of the repository folder instead of
`vipulchauhan24/ai-toolkit`.

## Install a single skill

Every skill folder is self-contained, so you can copy one without the plugin.
From a clone of this repository, into your project:

```bash
mkdir -p /path/to/project/.claude/skills
```

```bash
cp -r plugin/skills/resume-chimp /path/to/project/.claude/skills/
```

Use `~/.claude/skills/` instead to have it in every project.

A skill installed this way:

*   is called without the plugin prefix, as `/resume-chimp`
*   does not update itself; copy the folder again
*   skips optional help from skills you have not installed. `markdown-chimp`
    tidies some reports, and `setup-chimp` gives install commands

## Update

Refresh the marketplace, then update the plugin:

```bash
claude plugin marketplace update chimp-lab
```

```bash
claude plugin update ai-toolkit@chimp-lab
```

Restart Claude Code to load the new version.

Inside a session, you can instead run `/plugin`, open the **Installed** tab,
select `ai-toolkit` and choose **Update now**. Auto-update is off by default for
this marketplace. To turn it on, open the **Marketplaces** tab in `/plugin`.

## Uninstall

```bash
claude plugin uninstall ai-toolkit@chimp-lab
```

## Use the skills

Describe the task in plain words and Claude picks the skill:

```text
Poke holes in docs/payments-spec.md
```

To choose the skill yourself, type its name with the plugin prefix:

```text
/ai-toolkit:reviewer-chimp docs/payments-spec.md
```

Most reports and drafts are saved in an `.agent/` folder in your project. Some
skills edit your files directly: `markdown-chimp`, `animate-chimp` and
`choreograph-chimp`.

## Skills

### Documents

| Skill | What it does | Try saying | Result |
|---|---|---|---|
| `spec-chimp` | Writes the specification of a SaaS web application from a brief, notes or a repository: requirements, screens, data and technical choices. Unknowns become open questions | "Turn this brief into a spec" | `.agent/<project>-spec.md` |
| `architect-chimp` | Designs services, diagrams, data flows and the code pattern. Never touches the cloud | "Design the architecture" | `.agent/<project>-architecture.md` |
| `planner-chimp` | Maps the screens, then splits the work into phases and tasks (data contract, screen, logic, wire-up). Deployment and cloud work is always yours | "Break this spec into phases" | `.agent/screen-map.md`, `.agent/<project>-plan.md` |
| `designer-chimp` | Deals the look of an app (colours, typefaces, corners, density, layout) from its kind and brief, shows 1 to 4 options in your browser if you want to see them, applies your pick and records it | "Pick colours and fonts for my app" | `styles/kit/tokens.css`, `.agent/DESIGN.md` |
| `copywriter-chimp` | Writes the words of an application's screens, one name for one thing, using only the facts you give | "Write the copy for the app" | `.agent/copy/` |
| `reviewer-chimp` | Finds gaps in specs, skill files and articles (`.md`, `.txt`, `.pdf`, `.docx`) | "What is missing from this spec?" | `.agent/<name>.review.md` |
| `trimmer-chimp` | Cuts filler from `.md` and `.txt` files without changing the meaning | "Tighten this" | A trimmed copy and a changes table in `.agent/` |
| `markdown-chimp` | Formats Markdown to the Google style guide without changing the wording | "Format this markdown" | The file, edited in place |

### Building

| Skill | What it does | Try saying | Result |
|---|---|---|---|
| `orchestrator-chimp` | Runs a whole project through the skills from an input file you fill in. Runs the checks and commits each passing task, and stops for your approvals, tasks and merges. Set `Run mode` to `manual` to run the checks and commit yourself | "Run this project" | `.agent/run/<project>.md` and checklists |
| `ui-chimp` | Builds app screens from the kit in their empty, loading, error and filled states, checks each in a real browser, and does not let itself finish with faults it can fix for three rounds. Needs Playwright with Chromium | "Build the dashboard screen" | Screen code, `.agent/screens/<screen>.md`, screenshots |
| `coder-chimp` | Builds one task that is not a screen: setup, data contract, logic or wire-up. Runs the checks and commits when they pass (or lists them for you), and does not let itself finish with faults it can fix for three rounds. Follows 70 React and Next.js rules | "Build the next task" | Code and tests, `.agent/checks.sh`, a task record |

### Motion

These skills work on React, Next.js, Base UI and Tailwind CSS v4 projects. They
support three motion levels: `calm`, `expressive` (the default) and `showpiece`.

| Skill | What it does | Try saying | Result |
|---|---|---|---|
| `animate-chimp` | Adds or fixes the motion of one element or component | "Make this dropdown open smoothly" | Edited code |
| `choreograph-chimp` | Plans and writes the motion of several elements together | "Stagger these cards" | Edited code |
| `review-animations-chimp` | Reviews motion and accessibility without editing code | "Review the animations" | `.agent/motion-review.md` |

### Resume and setup

| Skill | What it does | Try saying | Result |
|---|---|---|---|
| `resume-chimp` | Checks a resume against 28 rules and suggests fixes. Add a job description to check the match | "Is my resume ready to send?" | `.agent/<name>.resume.md` |
| `setup-chimp` | Finds missing tools and gives install commands. It installs nothing | "No module named docx" | Commands for you to run |

## Agents

| Agent | What it does | Result |
|---|---|---|
| `runner-chimp` | Runs one skill in the background, for work that runs in parallel | A status report: `DONE`, `NEEDS_INPUT`, `BLOCKED` or `FAILED` |

`orchestrator-chimp` uses it only when two or more tasks run at the same time.
Everything else runs in your session, so documents are not read again.

Ask for it in plain words:

```text
Use runner-chimp to run reviewer-chimp on docs/payments-spec.md in the background
```

To call it from an orchestrator, use the agent type `ai-toolkit:runner-chimp`
and give it:

```text
Skill: ai-toolkit:reviewer-chimp
Task: Find the gaps in this spec
Inputs: docs/payments-spec.md
Project: /path/to/project
```

The agent cannot talk to you. When a skill has questions, it returns
`NEEDS_INPUT`; send the answers back to the same agent to continue. Do not run
two at once on skills that edit the same files.

It comes with the plugin, not with a single copied skill.

## A typical flow for a new project

Use this order for software, a website or any other project. Skip the steps
your project does not need. Boxes that name a skill use this toolkit; the rest
is work for you and Claude Code.

```mermaid
flowchart TD
    start([Brief, notes or repository]) --> spec["spec-chimp<br/>write the spec"]
    spec --> review["reviewer-chimp<br/>find the gaps"]
    review --> gaps{Gaps that matter?}
    gaps -- Yes --> fix[Answer questions and fix the spec]
    fix --> review
    gaps -- No --> arch["architect-chimp<br/>services, diagrams, code pattern"]
    arch --> ui{Has a visual interface?}

    ui -- Yes --> design["designer-chimp<br/>write DESIGN.md"]
    design --> copy["copywriter-chimp<br/>write page and UI text"]
    ui -- "No, but has user-facing text" --> copy
    ui -- "No text either" --> plan
    copy --> plan["planner-chimp<br/>phases and tasks"]
    plan --> planreview["reviewer-chimp<br/>check the plan"]
    planreview --> build["coder-chimp<br/>build one task, then the next"]

    build --> yours["You: run the listed checks,<br/>merge branches"]
    yours --> more{More tasks?}
    more -- Yes --> build
    more -- No --> motion{"Needs motion, on the<br/>supported web stack?"}
    motion -- No --> finish["You: review and verify<br/>from the checklists"]
    finish --> ship["You: deploy and set up the cloud"]
    ship --> retro["Feedback files for<br/>what went wrong"]
    retro --> done([Done])
    motion -- "One element" --> animate["animate-chimp"]
    motion -- "Several elements together" --> choreo["choreograph-chimp"]
    animate --> check["review-animations-chimp<br/>review the motion"]
    choreo --> check
    check --> verdict{Verdict?}
    verdict -- "Block: one element" --> animate
    verdict -- "Block: several elements" --> choreo
    verdict -- Approve --> finish
```

The supported web stack for motion is React or Next.js (App Router) with Base UI
and Tailwind CSS v4.

If the plan review finds gaps that matter, fix the plan before you go on.
`coder-chimp` does not run your tests, lint or build. After each task it lists
the exact steps; run them, then tell it the task passed. It also stops at tasks
the plan gives to you.
Deployment and cloud tasks in the plan are yours, including any the plan needs
before the build ends.

`designer-chimp` saves to `.agent/DESIGN.md`; the motion skills read its "Motion level" line, and `styles/kit/tokens.css` holds the look itself.
Before you build, tell your agent to read it, for example in `CLAUDE.md`.

## Run the whole flow

`orchestrator-chimp` runs the flow above for you. Ask it to start a project and
it saves a blank input file to `.agent/orchestrator-input.md`. Fill it in and
give it back:

```text
Here is my project input: .agent/orchestrator-input.md
```

The input file sets:

*   **The profile:** `full` runs every stage. `standard`, the default, skips
    architecture; motion runs for React and Next.js interfaces. `quick` builds a
    task list you write in the file. `custom` lets you turn each stage on or
    off.
*   **Parallel branches:** with `yes`, `planner-chimp` groups independent tasks,
    such as an API and the screens that use it, after a task that fixes the
    contract between them. Each task runs in its own git worktree, on a branch
    made from your default branch, and is committed there. You push, open pull
    requests and merge, in the order it suggests. The next wave starts only
    after the branches are merged and your local default branch is up to date.
    Without a git repository it asks you to run `git init`, or plans every task
    one at a time.
*   **Run mode:** `auto`, the default, runs the checks and commits each task
    that passes. `manual` lists the checks for you to run, and you commit.
*   **Approvals** after the spec, the architecture and the plan. It also stops
    after the first screen is built, even in auto mode, so you can check the
    look before more screens are built.

It keeps its state in `.agent/run/`, so "continue the project" picks up where it
stopped. When something goes wrong, it writes a short feedback file to
`.agent/feedback/`. Nothing is sent anywhere.

These skills fit in at any point:

*   `trimmer-chimp` tightens a spec or other `.md` or `.txt` file
*   `markdown-chimp` formats Markdown files
*   `setup-chimp` helps when a skill reports a missing tool

`resume-chimp` is not part of this flow.

## Troubleshooting

*   **A skill does not appear:** run `/reload-plugins` or start a new session,
    then type `/ai-toolkit:` to list the skills.
*   **A tool or module is missing:** ask `setup-chimp`. After installing, open a
    new terminal and restart Claude Code.
*   **An update does not arrive:** refresh the marketplace before updating the
    plugin, as shown under [Update](#update).

## Develop

| Path | Contents |
|---|---|
| `plugin/skills/` | One folder per skill |
| `plugin/agents/` | One file per agent |
| `shared/motion/` | Source of the files copied into each motion skill |
| `templates/skill-template.md` | Starting point for a new skill |
| `scripts/` | Skill validator, sync script, spring tool and tests |

The full steps are in the [development guide](DEVELOP.md).

Check the skills and run the tests before committing:

```bash
python3 scripts/skill_validator.py --strict plugin/skills
```

```bash
python3 -m unittest scripts/tests/test_architecture.py scripts/tests/test_coder.py scripts/tests/test_motion.py scripts/tests/test_orchestrator.py scripts/tests/test_planner.py scripts/tests/test_standalone.py
```

## License

The plugin is published under the MIT license, as declared in
`plugin/.claude-plugin/plugin.json`. Sources used by the motion skills are
credited in the [motion notice](shared/motion/NOTICE.md). The React rules in
`coder-chimp` come from Vercel's MIT-licensed `react-best-practices` skill,
with the corrections listed in its
[notice](plugin/skills/coder-chimp/references/NOTICE.md).
