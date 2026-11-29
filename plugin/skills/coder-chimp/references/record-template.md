# T-001: Task title

| Field | Value |
| ----- | ----- |
| Status | built |
| Date | YYYY-MM-DD |
| Plan | .agent/example-plan.md |
| Owner | agent |
| Branch | coder/T-001 at abc1234, or "working folder" |

## Done when

The check from the plan, word for word.

## Steps for you

Run in: the project folder, or the worktree folder in branch mode.

1. `npm install zod` (only if a package was added)
2. `bash .agent/checks.sh`: ends with "All checks passed.", including the new test
   "rejects an empty note"

## New checks

Lines added to the check script, or in branch mode still to be added. "None" when the
script did not need to change.

## For you to check

Auto mode only: what needs a person, such as how a page looks. "None" otherwise.

## Result

Filled when the user reports back: "Confirmed by the user on YYYY-MM-DD", or what failed.
In auto mode, filled by coder-chimp.

## Files

| File | Change |
| ---- | ------ |
| src/example.ts | created |

## Outside Touches

None

## Automatic checks

| Check | Result |
| ----- | ------ |
| React check | 0 findings |
| Scope | no problems |

## React rules

Rules applied, and each React check finding left in place with its reason. "None" when
the task has no React code.

## Notes

Assumptions, skipped steps, and suggestions for later tasks. "None" when there are none.
