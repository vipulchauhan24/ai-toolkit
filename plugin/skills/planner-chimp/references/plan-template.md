# <Project Name> - Plan

| Field | Value |
| ----- | ----- |
| Status | draft |
| Date | <YYYY-MM-DD> |
| Spec | <path of the source> |
| Spec status | <draft / in review / approved / not stated> |
| Screen map | <path of screen-map.md> |
| Parallel | <yes / no> |
| Default branch | <branch name, or "none: not a git repository"> |

## Summary

<Two or three sentences: what gets built, in how many phases, and what the
human has to do.>

## Decisions

| ID | Decision | Choice | Reason | Spec section | Status |
| -- | -------- | ------ | ------ | ------------ | ------ |
| D-1 | <what had to be settled> | <the choice> | <why, from the spec's constraints> | <4.2> | <fixed / proposed> |

## Requirements

<Keep this table only when the source has no FR-n or NFR-n IDs. Otherwise delete
this section.>

| ID | Requirement | Priority | Source |
| -- | ----------- | -------- | ------ |
| FR-001 | <requirement, in the source's words> | <must / should / could> | <where in the source> |

## Phases

| Phase | Goal | Done when | Depends on |
| ----- | ---- | --------- | ---------- |
| P1 | <a working slice a person can try> | <a check anyone can run, and its result> | - |

## Tasks

### P1: <phase name>

| ID | Task | Type | Owner | Depends on | Touches | Done when | Requirements |
| -- | ---- | ---- | ----- | ---------- | ------- | --------- | ------------ |
| T-001 | <one change, starting with a verb> | <setup / contract / screen / logic / wire-up / deploy / cloud> | <agent / human> | - | <files or folders, comma separated> | <command, test or visible result> | FR-001 |

## Human steps

<One subsection for every task whose Owner is human. Write "None" when there are
no human tasks.>

### T-002: <task title>

- Why: <what depends on this>
- Steps: <what to do, in order>
- Give back: <names of the settings, URLs or variables the build needs, never a
  secret value, or "Nothing">
- Check: <how to tell it worked>

## Not planned

| Requirement | Reason |
| ----------- | ------ |
| <FR or NFR ID, or "None"> | <why no task covers it> |

## Not deployment work

<Only for an agent task that the check flags as deployment or cloud work, but
that is ordinary application code. Write "None" otherwise.>

| Task | Reason |
| ---- | ------ |
| <task ID> | <why this changes no environment, account or release> |

## Open questions

| ID | Question | Blocks | If unanswered |
| -- | -------- | ------ | ------------- |
| Q-1 | <question, or "None"> | <task IDs> | <proposed default, or "stop and ask"> |

## Run order

<Do not write this section by hand. The check script fills it.>
