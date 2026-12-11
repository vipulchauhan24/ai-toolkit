# Project input

Fill in the Value column, keep the tables as they are, save the file and give it back to Claude (for example: "Here is my project
input: .agent/orchestrator-input.md"). An empty value uses the default named in Options. Lines starting with `>` are help text;
leave them. This runs SaaS web applications: apps people sign in to and work in.

## Project

| Field | Value | Options |
| ----- | ----- | ------- |
| Name | | A short name, used in file names |
| Source | | Path to a brief, notes, spec or repository folder, or `below` to paste the brief under Source text |
| Existing code | no | yes, no |

## Profile

| Field | Value | Options |
| ----- | ----- | ------- |
| Profile | standard | standard, quick, custom |

> standard: every stage. quick: build the tasks you list under Quick tasks, then the review, verify and release checklists.
> custom: the Stages table below decides. The Stages table is read only for custom.

## Look

| Field | Value | Options |
| ----- | ----- | ------- |
| Look options | 3 | 0 to 4. 0: one look is dealt from the kind and the brief and used. 1 to 4: that many looks are dealt and shown to you in your browser, and you pick one |

> Colours, fonts, corner shapes and spacing make a look. With options you see them on a sample screen before any screen is
> built; with 0 you see the look for the first time on the first built screen.

## Stages

| Stage | Run | What it does |
| ----- | --- | ------------ |
| Spec | yes | spec-chimp writes the spec |
| Spec review | yes | reviewer-chimp finds gaps in the spec |
| Screen map | yes | planner-chimp names every screen, its one question and its states |
| Copy | yes | copywriter-chimp writes the words of every screen |
| Look | yes | designer-chimp deals the look |
| Plan | yes | planner-chimp splits the work into tasks |
| Plan review | yes | reviewer-chimp finds gaps in the plan |
| Data contract | yes | coder-chimp writes each screen's data shape and sample data |
| Screens | yes | ui-chimp builds each screen on the sample data and checks it in a browser |
| Logic | yes | coder-chimp builds data, APIs and tests |
| Wire-up | yes | coder-chimp swaps in the real data and ui-chimp checks the screens again |
| Motion | yes | the motion skills add only what the kit does not already move |
| Review | yes | a list of review steps for you |
| Verify | yes | a checklist for you to run on the finished work |
| Release | yes | your deployment and cloud tasks |
| Retrospective | yes | feedback files for anything that went wrong |

> To see the screens before any logic is written: custom, with Logic and Wire-up set to no.

## Build

| Field | Value | Options |
| ----- | ----- | ------- |
| Run mode | auto | auto, manual. auto: Claude runs the checks and commits each passing task. manual: you run them and commit |
| Parallel branches | no | yes, no. yes needs a plan and a git repository with a first commit |
| Max agents at once | 2 | 1, 2 or 3 |
| Default branch | | The branch to start task branches from. Empty: found from git |
| Branch prefix | coder/ | Prefix of task branch names, as in coder/T-003 |
| Worktree folder | | Where task worktrees go. Empty: a folder next to the project, named after it with `-worktrees` |

## Approvals

| Field | Value | Options |
| ----- | ----- | ------- |
| After spec | yes | yes, no. no keeps the spec's choices as proposals and carries on |
| After plan | yes | yes, no. The screen map is approved with the plan |

## Constraints

| Field | Value | Options |
| ----- | ----- | ------- |
| Cloud provider | | AWS, Azure, GCP, other, none, undecided |
| Fixed stack | | Languages, frameworks and databases already chosen |
| Budget | | Monthly running cost limit, if any |
| Personal data | | yes, no, unsure |

## Quick tasks

> Only for the quick profile: the changes to build, in order. Files may be empty.

| ID | Task | Files | Done when |
| -- | ---- | ----- | --------- |
| T-001 | | | |

## Source text

> Paste the brief here when Source is `below`.

## Notes

> Anything else Claude should know.
