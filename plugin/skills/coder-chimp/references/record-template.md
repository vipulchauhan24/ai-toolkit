# T-001: Task title

| Field | Value |
| ----- | ----- |
| Status | done |
| Date | YYYY-MM-DD |
| Plan | .agent/example-plan.md |
| Owner | agent |

## Done when

The check from the plan, word for word.

## Result

What was run to prove it, and what it printed or showed.

## Files

| File | Change |
| ---- | ------ |
| src/example.ts | created |

## Outside Touches

None

## Checks

| Check | Command | Result |
| ----- | ------- | ------ |
| Done when | npm test -- example | passed |
| Tests | npm test | passed |
| React check | python3 scripts/check_react.py ... | 0 findings |

## React rules

Rules applied, and each React check finding left in place with its reason. "None" when
the task has no React code.

## Notes

Assumptions, skipped steps, and suggestions for later tasks. "None" when there are none.
