# Branch mode

Branch mode is on when Parallel branches is `yes`, the folder is a git repository with a
first commit, and the plan says `| Parallel | yes |`. Every agent task then runs in its own
worktree, on its own branch made from the default branch. The user pushes, opens pull
requests and merges. The orchestrator never pushes, merges, rebases or deletes an
unmerged branch.

## Before each wave

Run the readiness check with every branch of the earlier waves:

```bash
python3 scripts/git_state.py ready --base <default> --branches <branches of earlier waves>
```

Start the wave only when it prints `READY`. Otherwise show each `NOT READY` line as a step
for the user (for example `git switch main`, `git pull`, or "merge coder/T-002"), and
wait. A squash merge cannot be detected: when the user says a branch was squash-merged,
record that in the state file and leave it out of `--branches`.

The check compares with the upstream as of the last `git fetch`. Ask the user to run
`git pull` on the default branch before saying a wave is merged.

## Starting the agent tasks of a wave

For each agent task, up to Max agents at once at a time:

1. Branch name: `<Branch prefix><task ID>`, for example `coder/T-003`. If it exists, stop
   and ask; never reuse or overwrite a branch.
2. Worktree folder: `<Worktree folder>/<task ID>`. Default Worktree folder: a folder next
   to the project named `<project folder name>-worktrees`, so the project's own tools do
   not scan the copies.
3. Create it from the default branch, never from the current branch or another task
   branch:

```bash
git worktree add -b coder/T-003 ../shop-worktrees/T-003 main
```

4. Copy `.agent/screens.json`, `.agent/copy/`, `.agent/screen-map.md`, `.agent/DESIGN.md` and `.agent/checks.sh`, those that exist, into the
   worktree's `.agent/`, and install the project's packages in the worktree from its lockfile (auto mode).
5. Run the task's skill (coder-chimp, or ui-chimp for a `screen` task) in branch mode with: the plan path in the main folder, the task ID,
   the worktree folder as Project, the branch, the default branch, and the records folder
   `<main folder>/.agent/build/<plan name>/`.
   - **One agent task in the wave:** run it in this session with the Skill tool.
   - **Two or more:** start one runner-chimp per task (agent type
     `ai-toolkit:runner-chimp`, with a prompt of `Skill`, `Task`, `Inputs` and
     `Project`), all in the same message, so they run at the same time. If runner-chimp
     is not available, run the tasks in this session one at a time.

The finish gate is armed in each worktree by the skill that builds there, never in the main folder: the main folder does not
hold the task's changes. Each record or screen report quotes the gate run of its worktree.

Each helper's task says to commit on its branch. Human tasks in the wave are shown to the user with their Human steps at the same time.

## When the tasks report

For a helper, record its agent ID, tokens, tool uses and `Reads`. On `NEEDS_INPUT`, ask
the user and send the answers to the same agent with SendMessage. On `BLOCKED` or
`FAILED`, act as for a stage. A failed step in its branch goes back to the same agent.

For each screen task, copy its report to the main folder's `.agent/screens/` and add its entry to the main
`.agent/screens.json`. For each `built` task, coder-chimp or ui-chimp has committed on its branch. In auto mode it
committed only after the checks passed; a `failed` task has no commit. Then:

```bash
python3 scripts/git_state.py merge-order --base <default> --branches <branches of this wave>
```

Tell the user, in one message:

- each branch, its worktree folder and its commit
- the Steps for you from each record, to run in that worktree; in auto mode, the check
  result and only the For you to check items
- the suggested merge order, and each `MAY CONFLICT` line with what to do
- that they push, open the pull requests and merge, then pull the default branch, and
  tell you when it is done

## After the user merges

1. Run `ready` with the wave's branches.
2. For each merged branch, set its record's Status to `done` with Result "Merged into
   `<default>`, confirmed by the user on `<date>`".
3. Add each line under New checks in those records to `.agent/checks.sh`, creating it
   from coder-chimp's template if it is missing.
4. Offer to remove the worktrees with `git worktree remove <folder>`. Remove the branch
   only with `git branch -d`, which refuses unmerged branches, and only if the user agrees.
5. Start the next wave.

## Without git

If Parallel branches is `yes` but `git_state.py info` says the folder is not a repository
or has no commit, ask the user once to run:

```bash
git init
```

```bash
git add -A
```

```bash
git commit -m "Initial commit"
```

If they decline, run planner-chimp with Parallel `no`, warn that every task will run one
at a time in the working folder, and record the reason in the state file.

## Other code-changing stages

Motion work in branch mode also gets a worktree and a branch, such as `coder/motion`. The
motion skills do not commit, so the orchestrator commits their files on that branch with
the message `Motion: <what changed>`, and the user merges it like a task branch. In auto
mode, run the check script first and commit only when it passes.
