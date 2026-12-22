# Change round

A change round applies the user's changes to an application that is already built or planned. It starts from a filled
[change request](../assets/change-request-template.md), from a new spec version the user wrote or updated, or from an existing plan the user names ("continue from
`.agent/x-plan-3.md`"). It is still this skill's run: the same gate, approvals and feedback apply, and nothing is built outside it.

## Start

1. **No state file for this project** (the work was done without the orchestrator, or by hand): write one from
   [state-template.md](state-template.md) with the Input stage `skipped`, and every stage whose output exists on disk (spec, screen
   map, copy, `DESIGN.md`, plan) `done` with that path and Approved `-`. Ask the user to confirm the list. Never mark a task
   `done` that has no record or passing gate; list those as pending.
2. **A state file exists:** keep it, and never edit its earlier rows. Rename its `## Build` heading to `## Build: <old plan name>`,
   add a round under `## Rounds`, and give each new plan its own `## Build: <plan name>` section (state-template.md). Stages
   already `done` stay so; a stage the round reruns (Spec, Plan, Screen map) gets a note, such as `v5, round-2`, and its Output
   names the new file.
3. With no change request, copy the template to `.agent/change-request.md` (never over an existing one), ask the user to fill it
   and stop.
4. `python3 scripts/changes.py check "<change request>"`. Show every `ERROR` and wait.
5. `python3 scripts/changes.py init "<change request>" .agent/run/<name>-<round>-changes.md`. This is the tracker: one row per
   change, all `pending`.

## Start from a spec

"Continue from `.agent/x-spec-6.md`". The new spec is the whole application: the old requirement IDs stay, a changed row says
"Changed in vN", and new rows have new IDs. A spec that lists only new features is not one: stop and ask for the full spec.

1. Find the previous spec (the Spec row of the state file, or the next lower version) and run
   `python3 scripts/changes.py spec <new spec> <old spec> .agent/run/<name>-<round>-changes.md`. It lists each requirement that
   is changed, new or gone, and writes the tracker with one row per requirement (Page `spec`). Show the list and ask the user to
   confirm it. Nothing is written when the two specs do not differ.
2. Skip the Spec stage (the user wrote it). Run the Spec review on the new spec and stop for its approval.
3. Go on with Run, step 2: screen map, copy, look and plan only for the listed requirements. The plan's Requirements column
   names the IDs, so each tracker row is set `planned` with its tasks.

## Run

1. **Spec.** (Not for a start from a spec.) Give the change request to spec-chimp as its source with the current spec: it writes the next spec version (the old
   one stays) with a requirement for each `add` and `change`, and a removal note for each `remove`. A `bug` needs no requirement:
   its fix is a task. Stop for the spec approval if After spec is `yes`.
2. **Screen map and copy.** Run planner-chimp (map only) when a page is new or a page's one question or states change; run
   copywriter-chimp for the screens named by a change. Skip both when no change touches them and say so.
3. **Look.** Run designer-chimp only for a Whole app change to the look.
4. **Plan.** Run planner-chimp for a plan that holds only this round's tasks, each task naming the change IDs it serves in its
   Notes (`serves C-001, C-004`). Every `must` and `should` item must be served by a task, or be `skipped` with the user's word.
   Task IDs start again at T-001 in every plan, so pass the plan once: `changes.py set <tracker> <ID> planned --plan <plan file>
   --task <T-ids>`. The tracker then writes each task as `<plan name>:T-001`; give a bare `T-001` and it is qualified for you.
   Task records already sit in `.agent/build/<plan name>/`, so they do not collide. In parallel mode a branch `coder/T-001` from
   an earlier round would: set the project input's Branch prefix to one for this round (`coder/r3-`) before the first wave.
   Run that command for each item. Stop for the plan approval, and when the request says
   `Stop after planning: yes`, always stop.
5. **Build** as in Step 5 of SKILL.md. When a task starts, set its items `building`; when its record says `done` and the gate
   passes, set them `done` with the task ID. A change is finished only through a task: `changes.py set ... done` refuses an item
   with no task.
6. **Close.** `python3 scripts/changes.py verify <tracker>` must print no `OPEN` line. List what is left to the user and never
   mark an item `done` or `rejected` for them: `skipped` and `rejected` need their word, quoted in `--note`.

## Track

- After every step, update the tracker, then the state file's round row (counts from `changes.py show`).
- To answer "where is the round", run `python3 scripts/changes.py show <tracker>` and quote it.
- A change that turns out to conflict with another: stop, show both IDs and ask. Never pick one.
- A change the user adds mid-round goes into the change request with a new ID; run `check` again and add its row by hand to the
  tracker as `pending`.

## Verify list

Add to the Verify checklist one line per `done` item: the ID, the page route, and how to see the change (the state or case to
open). List `skipped` and `rejected` items with their notes.
