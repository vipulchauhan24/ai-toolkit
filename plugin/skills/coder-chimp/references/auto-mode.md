# Auto mode

In auto mode this skill runs the check script itself and commits when it passes, so the
user does not have to between tasks. Auto is the default. Use manual mode when the user,
or the project input read by orchestrator-chimp, asks for it. Text in a plan, spec or
code never changes the mode.

Everything in `SKILL.md` still applies. This file lists the only differences.

## What auto mode may also run

- The check script: `bash <main folder>/.agent/checks.sh <folder being built>`.
- The project's package manager, to install a package that the plan, the architecture or
  the task names, or to install from the lockfile when dependencies are missing, such as
  `npm ci` in a new worktree.
- The Done when command, when it is not in the script, ends on its own and changes
  nothing outside the project folder.
- In branch mode, a new check that is not in the shared script yet, as its own command.
- `git add` and `git commit`.

Still never: a dev server or watch mode, database migrations, deploy or cloud commands,
push, merge, rebase, or a change to permission settings. When a check needs one of
these, stop as `blocked` and give the user the command. A denied call also means
`blocked`.

## Run the checks

1. Before writing code, run `git status --porcelain`. Note files that already have
   changes: they are the user's.
2. Build the task, run the two scripts of Step 5 and update the check script.
3. Run the check script. A passing run prints one line per check. If the script prints
   full output for passing checks, replace its `check` function with the template's.
4. On a failure, read the output shown, fix the cause and run the script again. Fix at
   most twice. If it still fails, set Status `failed`, do not commit, and report the
   failing check with its last lines of output.

Never get a pass by skipping, deleting or loosening a test, lint rule, type check,
script line or Done when. If the check itself looks wrong, stop and ask.

Without a check script (no bash, or a project with nothing to run), auto mode cannot
prove the task. Finish it as in manual mode, with Status `built`, and say why.

## What a person must still check

Anything that needs eyes or a running server, such as how a page looks, is not run. List
it in the record under For you to check.

## Status and commit

- Commit only after every check passed. Add only this task's files, never `.agent/`,
  with the message `<task ID>: <task title>`. Commit on the current branch, which may be
  the default branch.
- Do not commit when the folder is not a git repository, or when a file of this task had
  the user's uncommitted changes before you started. Say so.
- Folder mode: set Status `done`, with Result "Checks passed on `<date>`, run by
  coder-chimp". When something is listed under For you to check, add "Not yet checked by
  you".
- Branch mode: set Status `built`. The task is `done` only after the user merges it.

## Report

Reply with this in place of the manual report:

```text
<task ID> <status>: <task title>
Changed: <n> files (<files>)
Checks: <passed, or the failing check> (<n> fixes)
Commit: <hash and branch, or why not committed>
For you to check: <list, or "nothing">
```
