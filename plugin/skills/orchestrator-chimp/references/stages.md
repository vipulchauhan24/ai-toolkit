# Stages

Each stage runs one skill in this session, or writes a checklist for the user. Only
parallel build tasks go to runner-chimp. Stages run top to bottom. A skipped stage is
marked `skipped` in the state file.

| Stage | Skill | Gives the skill | Produces | Stops for the user |
| ----- | ----- | --------------- | -------- | ------------------ |
| Spec | spec-chimp | Source, Source text, Kind, Constraints | `.agent/<name>-spec.md` | After spec approval, and its questions |
| Spec review | reviewer-chimp | The spec | `.agent/<name>-spec.review.md` | When it finds gaps that matter |
| Architecture | architect-chimp | The spec, Cloud provider, Budget, Personal data | `.agent/<name>-architecture.md` | After architecture approval |
| Design | designer-chimp | The spec or Source | `.agent/DESIGN.md` | Its questions, and thin content |
| Copy | copywriter-chimp | The spec or Source, DESIGN.md | `.agent/<name>-copy.md` | Its questions |
| Plan | planner-chimp | The spec (or Source), the architecture, DESIGN.md, the copy, Parallel branches, Default branch | `.agent/<name>-plan.md` | After plan approval |
| Plan review | reviewer-chimp | The plan | `.agent/<name>-plan.review.md` | When it finds gaps that matter |
| Build | coder-chimp, one task per run | Plan path and task, or a Quick task | Code, records in `.agent/build/` | After the first screen. Manual: after every task or wave. Auto: on a failure, and after a wave to merge |
| Motion | animate-chimp or choreograph-chimp, then review-animations-chimp | The interface files | Code, `.agent/motion-review.md` | A Block verdict |
| Review | none | Records and changed files | A review list in the checklist file | The user does it |
| Verify | none | The plan's requirements and the records | A verify checklist | The user runs it |
| Release | none | The plan's human tasks, spec section 5.3 | A release checklist | The user does it |
| Retrospective | none | The state file and feedback files | A summary of feedback written | Never |

## Skipping

- **Skip by input:** the profile or the Stages table.
- **Skip by fact:** Design and Copy are skipped when the project has no interface or no
  user-facing text; Motion when the project is not React or Next.js. Say which and why.
- **What changes downstream:**
  - No Spec: planner-chimp and architect-chimp read the Source directly; requirements
    get numbers in the plan's Requirements table.
  - No Architecture: planner-chimp makes the technical choices, marked `proposed`.
  - No Plan: Build uses the Quick tasks, one at a time in the working folder. There is no
    dependency order and no parallel work. coder-chimp writes records in
    `.agent/build/adhoc/`.
- **Never skipped:** the human ownership of deployment and cloud work, and coder-chimp's
  own scope and React checks.

## Auto run mode

Approvals, the first screen, human
tasks, merges and pushes still wait for the user. After the Motion stage
run the check script, fix at most twice, and in folder mode commit the motion files as
`Motion: <what changed>` only when it passes.

## Approvals

When an approval is `yes`, stop after the stage, show the output path and its open
questions and proposed decisions, and wait for "approved" or changes. Make changes with
the same skill, without reading its inputs again. Record the date of approval. When it is
`no`, carry on and note that the choices stay proposals.

## The checklists

Write them to `.agent/run/<name>-checklist.md`, one section per stage, as numbered steps
with the exact commands. Take commands from the package manifest scripts and the records.

- **Review:** run `/code-review` on the changes (say that it costs tokens and the user picks
  the level); for interface work, run review-animations-chimp if Motion was skipped but
  the code animates.
- **Verify:** in auto mode, start with every "For you to check" item from the records.
  Then install, migrate locally, run `.agent/checks.sh` (or, without it, tests,
  lint, type check and build); then each `must` requirement with the task that serves it and its Done when.
- **Release:** each human task of type `deploy` or `cloud` that is not done, with its
  Human steps from the plan; then the "Success check after release" from the spec.
