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

4. Start runner-chimp with coder-chimp in branch mode: the plan path in the main folder,
   the task ID, the worktree folder as Project, the branch, the default branch, and the
   records folder `<main folder>/.agent/build/<plan name>/`. Start the tasks of one wave
   in the same message, so they run at the same time.

Human tasks in the wave are shown to the user with their Human steps at the same time.

## When the agents report

For each `built` task, coder-chimp has committed on its branch. Then:

```bash
python3 scripts/git_state.py merge-order --base <default> --branches <branches of this wave>
```

Tell the user, in one message:

- each branch, its worktree folder and its commit
- the Steps for you from each record, to run in that worktree
- the suggested merge order, and each `MAY CONFLICT` line with what to do
- that they push, open the pull requests and merge, then pull the default branch, and
  tell you when it is done

## After the user merges

1. Run `ready` with the wave's branches.
2. For each merged branch, set its record's Status to `done` with Result "Merged into
   `<default>`, confirmed by the user on `<date>`".
3. Offer to remove the worktrees with `git worktree remove <folder>`. Remove the branch
   only with `git branch -d`, which refuses unmerged branches, and only if the user agrees.
4. Start the next wave.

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
the message `Motion: <what changed>`, and the user merges it like a task branch.
