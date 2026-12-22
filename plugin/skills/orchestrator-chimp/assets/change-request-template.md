# Change request

Fill in the tables, save the file and give it back to Claude (for example: "Apply this change request:
.agent/change-request.md"). One row per change. Leave the rows you do not need empty; empty rows are ignored. Lines starting with
`>` are help text; leave them. To add a row, copy a row. To add a page, copy a whole `### Page` block.

## Round

| Field | Value | Options |
| ----- | ----- | ------- |
| Name | | A short name for this round, as in `round-2`. Used in file names |
| Plan | | Path to the plan this round builds on. Empty: the newest `.agent/*-plan*.md` |
| Run mode | auto | auto, manual. As in the project input |
| Stop after planning | yes | yes, no. yes: you read the new tasks before anything is built |

## Pages

> One block per page, with its route. Kind says what you want done. Priority is must, should or could. In "What", write what you
> see now and what you want instead, in a sentence or two. Put a screenshot path or a "Done when" only if it helps.

### Page: (page name, as in the screen map) - route

| ID | Kind | Priority | What | Done when |
| -- | ---- | -------- | ---- | --------- |
| C-001 | change | must | | |
| C-002 | remove | should | | |
| C-003 | add | could | | |

### Page: (another page) - route

| ID | Kind | Priority | What | Done when |
| -- | ---- | -------- | ---- | --------- |
| C-004 | | | | |

> Kind is one of: `change` (it exists and should work or look differently), `remove` (take it away), `add` (it does not exist yet),
> `bug` (it should already work and does not).

## New pages

> A page that does not exist yet. Say the one question it answers.

| ID | Page | Route | The one question it answers | Priority |
| -- | ---- | ----- | --------------------------- | -------- |
| N-001 | | | | |

## Whole app

> Changes that touch every page: look, words, navigation, data, speed, access.

| ID | Kind | Priority | What | Done when |
| -- | ---- | -------- | ---- | --------- |
| A-001 | | | | |

## Keep as it is

> Things that work and must not change in this round.

- 

## Notes

> Anything else Claude should know.
