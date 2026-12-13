# Screen report: <screen name>

| Field | Value |
| ----- | ----- |
| Status | <done, or open> |
| Route | <route> |
| One question | <what the screen answers, one line> |
| Template | <the template the screen started from, or "none"> |
| States | <the states built> |

## Result

Gate: <PASS, FAIL or OPEN> <the run id that `gate.mjs run` printed, such as g-20261203T120000-ab12>

Last line of the browser check: <the SUMMARY line of `check_ui.mjs --gate --only <screen> --full`>

Shots: `.agent/shots/<screen>/`

## Warnings left

| Warning | Why the screen is right as it is |
| ------- | -------------------------------- |
| <check and where, or "none"> | <reason> |

## Critique

Answers to the critique questions, read from the shots. Say what is wrong first. This reading never counts as passing.

| Question | Answer | What changed |
| -------- | ------ | ------------ |
| <question> | <yes or no> | <change, or "open"> |

## Gaps in the kit

<A part or variant the kit does not have, and what was done instead, or "none".>
