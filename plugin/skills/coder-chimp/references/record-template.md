# T-001: Task title

| Field | Value |
| ----- | ----- |
| Status | built |
| Date | YYYY-MM-DD |
| Plan | .agent/example-plan.md |
| Type | setup / contract / logic / wire-up |
| Branch | coder/T-001 at abc1234, or "working folder" |

## Done when

The check from the plan, word for word.

## Steps for you

Run in: the project folder, or the worktree in branch mode. "None" in auto mode when nothing is left for you.

1. `bash .agent/checks.sh`: ends with "All checks passed." (`CHECKS_TIER=fast` ends with "Fast checks passed", which leaves out the build)

## Result

In auto mode, the gate's line exactly as printed, such as `Gate: PASS g-20261203T120000-ab12`. Never write a pass the gate did
not print: it compares this with its own history. In manual mode: "Confirmed by the user on YYYY-MM-DD", once they say so.

## For you to check

What needs a person. "None" otherwise.

## Files

| File | Change |
| ---- | ------ |
| lib/example.ts | created |

## Outside Touches

None

## Automatic checks

| Check | Result |
| ----- | ------ |
| React check | 0 findings |
| Scope | no problems |

## Notes

Assumptions, rules not followed and why, and suggestions. "None" when there are none.
