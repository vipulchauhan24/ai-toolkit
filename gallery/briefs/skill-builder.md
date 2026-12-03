# Benchmark brief: Skill Builder (app A)

| Field | Value |
| ----- | ----- |
| App | A, a real project, 9 screens |
| Kind of product | devtools and builder (taste-skill kinds `devtools`, `builder`) |
| Source of truth | The project's own brief, `.agent/brief.md` in the skill-builder repository (208 lines). This file keeps what the benchmark needs and points back to it for the rest. |
| Used for | The benchmark of plan section 2.1: the plugin builds these 9 screens, you rate each from 1 to 10 |
| Baseline | `gallery/runs/2026-12-02-baseline/skill-builder/editor/`, the editor screen as the current plugin built it. The other 8 screens were never built, so they have no baseline |

## Product

Skill Builder is an open source (MIT) web app for creating, checking, improving and combining agent skills. The name
is "Skill Builder" for now. A skill is a folder in the Agent Skills format: a `SKILL.md` plus `scripts/`,
`references/` and `assets/`, edited in a file tree and exported as a zip.

## People and access

*   Public. No sign-up, no sign-in, no accounts, no database.
*   A visitor's skills and workflows are saved in the browser (IndexedDB), which is the only copy. The app warns that
    clearing site data deletes the work, offers download-all and restore, shows an error when a save fails, and
    versions the stored data.
*   People who write and maintain agent skills: a developer working for an hour at a time, on a laptop, sometimes
    on a phone.
*   Light and dark themes. Fully responsive. At 360px wide the workflow builder is fully usable by touch.

## What the product does, in the order it ships

1.  **Create** a skill from the skill template, a guided form, an AI draft, or an import (a `SKILL.md`, a zip, or a
    fork of a gallery skill). Zips over 10 MB or 200 files, or with paths leaving the folder, are rejected. The body
    is edited in MDXEditor (rich text, with a source mode); the frontmatter is edited beside it.
2.  **Check** the skill with `skill_validator.py`, run in the browser (Pyodide). Rules are labelled as Skill Builder's
    rules, each with an explanation of the fix. Nothing blocks download. With a key, AI results from the trimmer and
    reviewer skills appear as a read-only list.
3.  **Poke holes** and **Trim** (AI, with the visitor's own key): Before / After / Why rows the visitor accepts or
    rejects.
4.  **Gallery** of the author's skills, each labelled with what it needs (other skills, the plugin, local tools).
    Visitors read them or fork them into Create.
5.  **Workflow builder**: a drag-and-drop canvas (sequence, condition, parallel, loop, human approval). Nodes are
    gallery skills and the visitor's drafts. The output is an orchestrator `SKILL.md` in a zip with the skills it
    uses. Invalid graphs show their errors and block export. The app does not run workflows.
6.  **Install instructions** for Claude (apps and Claude Code), ChatGPT and Codex, Gemini CLI, and Cursor and Copilot.
7.  **AI keys**: the visitor brings an Anthropic, OpenAI, Google or OpenRouter key. A key lasts until the tab closes
    unless the visitor ticks Remember; it can be removed and is never exported. Each provider has a default model the
    visitor can change. The app says when a key passes through the server.

## The 9 screens

The names and their order are those of the plan. The question, the kind and the states are written for the
benchmark from the brief above; where the brief does not say, the line says so.

| # | Screen | Its one question | Kind of screen | States to build |
| - | ------ | ---------------- | -------------- | --------------- |
| 1 | Create start, with drafts | Where do I start, or which draft do I go back to? | list plus start choices | no drafts yet, drafts listed, a draft that failed to save, loading the store |
| 2 | Editor workspace | Is this skill right, and what does the check say? | editor workspace (files, editor, details beside it) | rich text and source mode, check not run, check with findings, a save error, the storage warning |
| 3 | Gallery list | Which skill do I want to read or fork? | list | loading, the list, a skill needing other skills (labelled) |
| 4 | Gallery skill view | What does this skill do, what does it need, and can I fork it? | record detail | the skill, its files, its requirements, fork |
| 5 | Workflow canvas | Is this workflow valid, and can I export it? | editor workspace (canvas) | empty canvas, a valid graph, an invalid graph with errors that block export, a missing skill |
| 6 | Install instructions | How do I install this skill where I work? | detail with steps | one tab per tool: Claude (apps and Claude Code), ChatGPT and Codex, Gemini CLI, Cursor and Copilot |
| 7 | AI keys settings | Which providers can I use, and where does my key go? | settings | no key, a key for this tab only, a remembered key, an error for a bad key, the notice about the server |
| 8 | Sign-in-free empty first run | What is this, and what can I do before I have made anything? | first-run empty product | the first visit: no drafts, no workflows, no keys; nothing asks the visitor to sign in |
| 9 | Error page | What went wrong, and is my work safe? | error page | a missing page; a failed load of the store (the brief says the browser store is the only copy, so the page must say where the work is) |

## Data that must look real

*   The gallery shows skills from `plugin/skills/` of the ai-toolkit repository: names such as `reviewer-chimp`,
    `trimmer-chimp`, `markdown-chimp`, with their real descriptions and what each needs.
*   Drafts have names, a time last saved, and a check result (for example "3 findings").
*   The check shows the validator's rule names and a fix for each; no placeholder text.
*   The workflow canvas shows named skills as nodes and each kind of step.

## Constraints that change the screens

*   The stack is fixed: Next.js, TypeScript, Tailwind CSS, Base UI, pnpm, Vitest and Playwright. The editor is
    MDXEditor and the canvas is React Flow. Both must be usable on a phone.
*   No account menu, no billing, no notifications: this product has none.
*   Copy names the product's own things (drafts, skills, workflows, checks), not "items" or "records".

## How the benchmark uses this brief

Give the brief and the 9 screens to the orchestrator as a project input. Build each screen. Take the shots at 1440
and 390 in light and dark, run `measure.mjs`, and rate each screen in `gallery/ratings.md`.
