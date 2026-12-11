# Project name - Run state

| Field | Value |
| ----- | ----- |
| Input | .agent/orchestrator-input.md |
| Profile | standard |
| Mode | branch, from main / folder |
| Run mode | manual / auto |
| Look options | 3 |
| First screen | not built / waiting for you / approved YYYY-MM-DD |
| Started | YYYY-MM-DD |
| Updated | YYYY-MM-DD |

## Stages

Status is one of: pending, running, waiting for you, done, skipped.

| Stage | Status | Output | Approved | Note |
| ----- | ------ | ------ | -------- | ---- |
| Spec | done | .agent/shop-spec.md | 2026-11-28 | - |
| Motion | skipped | - | - | the kit's movement is enough |

## Build

| Wave | Task | Type | Skill | Branch | Status |
| ---- | ---- | ---- | ----- | ------ | ------ |
| 1 | T-001 | contract | coder-chimp | - | done |
| 2 | T-002 | screen | ui-chimp | - | waiting for you |

## Waiting for you

- What the user must do or answer before the run can go on, newest first.

## Agents

Parallel helpers only. "None" when no tasks ran in parallel.

| Task or stage | Agent ID | Last status | Tokens | Tool uses | Largest reads |
| ------------- | -------- | ----------- | ------ | --------- | ------------- |
| T-001 | a1b2c3 | built | not reported | not reported | plan (300 lines, once) |

## Feedback written

- None
