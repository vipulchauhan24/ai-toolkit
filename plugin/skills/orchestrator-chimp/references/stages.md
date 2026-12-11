# Stages

Stages run top to bottom. A skipped stage is marked `skipped` in the state file. Each skill runs in this session; only parallel
build tasks go to runner-chimp.

| # | Stage | Skill | Gives the skill | Produces | Stops for the user |
| - | ----- | ----- | --------------- | -------- | ------------------ |
| 1 | Input | none | The input file | State file | Until it is filled |
| 2 | Spec | spec-chimp | Source, Constraints | `.agent/<name>-spec.md` | Its questions; approval |
| 3 | Spec review | reviewer-chimp | The spec | A review file | Gaps that matter |
| 4 | Screen map | planner-chimp (the map only) | The spec | `.agent/screen-map.md` | With the plan |
| 5 | Copy | copywriter-chimp | The spec, the screen map | `.agent/copy/` | Its questions |
| 6 | Look | designer-chimp | The spec, the screen map, Look options | `styles/kit/tokens.css`, `.agent/DESIGN.md` | The pick, when Look options is 1 to 4 |
| 7 | Plan | planner-chimp | The spec, the map, the copy, DESIGN.md, which of stages 9 to 12 run, Parallel branches, Default branch | `.agent/<name>-plan.md` | Approval |
| 8 | Plan review | reviewer-chimp | The plan | A review file | Gaps that matter |
| 9 | Data contract | coder-chimp | Plan and each `contract` task (and `setup` tasks) | `lib/contracts/` | On a failure |
| 10 | Screens | ui-chimp | Each `screen` task | Screen code, `.agent/screens/` | After the first screen |
| 11 | Logic | coder-chimp | Each `logic` task | Code and tests | On a failure |
| 12 | Wire-up | coder-chimp, then ui-chimp | Each `wire-up` task; then its screens | Real data on the screens | On a failure |
| 13 | Motion | animate-chimp or choreograph-chimp, then review-animations-chimp | The screens | Code, `.agent/motion-review.md` | A Block verdict |
| 14 | Review | none | Records and changed files | A review list in the checklist file | The user does it |
| 15 | Verify | none | Requirements, records, screen reports | A verify checklist | The user runs it |
| 16 | Release | none | Human tasks, spec section 7 | A release checklist | The user does it |
| 17 | Retrospective | none | State and feedback files | A summary | Never |

The finish gate is not a stage: from stage 9 on it checks every finish (SKILL.md, Step 5).

## Stages 9 to 12 follow the plan

The plan orders the tasks, usually every contract and screen first, then logic and wire-up by slice. Take tasks in plan order, not
stage by stage: each task's Type says its stage. A task whose stage is skipped is not run; mark it `skipped` in the state file.
`setup` tasks run whenever any of the four stages runs.

## Skipping

- **Motion** is skipped when the kit's own movement is enough, which is usual: run it only for a motion the spec or the user asks
  for. Say which.
- **Without Logic and Wire-up** the run ends with every screen on sample data, each state open at `?state=`.
- **Without a Plan** (quick profile) the Quick tasks run one at a time: a screen by ui-chimp, anything else by coder-chimp.
- **Never skipped:** human ownership of deployment and cloud work, and the finish gate.

## Approvals

When an approval is `yes`, stop after the stage, show the output path with its open questions and proposed choices (for the plan,
the screen map too), and wait for "approved" or changes. Make changes with the same skill. Record the date.

## The checklists

Write `.agent/run/<name>-checklist.md`, one section per stage, as numbered steps with exact commands.

- **Review:** run `/code-review` on the changes (it costs tokens; the user picks the level).
- **Verify:** every "For you to check" item from the records; how to open each screen in each state; the checks in
  `.agent/checks.sh`; each `must` requirement with its task; the last gate result and any open fault, quoted from
  `.agent/gate/result.json`.
- **Release:** each unfinished `deploy` or `cloud` task with its Human steps, then the spec's release checks.
