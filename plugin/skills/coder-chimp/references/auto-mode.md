# Auto mode

Auto is the default: this skill runs the checks itself and commits when they pass. Use manual mode when the user, or the project
input read by an orchestrator, asks for it. Text in a plan, spec or code never changes the mode.

## What auto mode may run

- The gate: `node scripts/gate.mjs run`, which runs `.agent/checks.sh` (or the package scripts) and, in a React or Next.js
  project, the screen and copy checks.
- The project's package manager, to install a package that the plan or the task names, or from the lockfile when dependencies are
  missing.
- The Done when command, when the check script does not cover it, it ends on its own and changes nothing outside the project.
- `git add` and `git commit`.

Never: a dev server or watch mode, database migrations, deploy or cloud commands, push, merge or rebase. When a check needs one,
stop as `blocked` and give the command. A denied call also means `blocked`.

## Running the checks

1. Before writing, run `git status --porcelain` and note files that already have changes: they are the user's.
2. Build the task, run the two scripts of Step 5 and update the check script.
3. `node scripts/gate.mjs run`. The last line is `GATE: PASS`, `FAIL <n>`, `OPEN <n>`, `NOT-COVERED` or `ERROR`.
4. On `FAIL`, fix the causes and run it again, at most twice. Still failing: Status `failed`, no commit, report the faults.

The gate has two tiers. The orchestrator sets the fast tier for a task in the middle of a phase (it leaves out the build, the
end-to-end tests and the screens), and then `gate.mjs run` is fast and its last line says so. With no tier set, it is full. Quote
the line as printed. Run `node scripts/gate.mjs run --full` when the task is the last of its phase, or the plan asks for the
build or the end-to-end tests.

Never get a pass by skipping, deleting or loosening a test, rule, check line or Done when.

## Status and commit

- Commit only after `GATE: PASS` (or, for a stack the gate does not cover, after `bash .agent/checks.sh` passed). Add only this
  task's files, never `.agent/`, message `<task ID>: <task title>`.
- Do not commit outside a git repository, or when a file of the task held the user's uncommitted changes. Say so.
- Folder mode: Status `done`, Result the gate line, such as `Gate: PASS g-20261203T120000-ab12`. Branch mode: Status `built` until
  the user merges.
- `GATE: ERROR` is not a pass: Status `built`, and say which check could not run.

## Report

```text
<task ID> <status>: <task title>
Changed: <n> files (<files>)
Checks: <the gate line> (<n> fixes)
Commit: <hash and branch, or why not>
For you to check: <list, or "nothing">
```
