<!--
SKILL TEMPLATE
==============
Copy this file to `skills/<skill-name>/SKILL.md`, then replace every [BRACKETED] value
and delete every HTML comment (including this one) before shipping.

Sources:
  - Agent Skills specification: https://agentskills.io/specification
  - Anthropic skills guide: docs/anthropic-skills-guide/

FOLDER LAYOUT
  skills/<skill-name>/
  ├── SKILL.md        required, exactly this name (case-sensitive)
  ├── scripts/        optional: executable code (Python, Bash, JS). Self-contained, clear errors.
  ├── references/     optional: detailed docs loaded on demand. Keep each file focused.
  └── assets/         optional: templates, images, data files used in output

FOLDER RULES
  - Folder name = `name` in the frontmatter, kebab-case.
  - No README.md inside the skill folder. Put docs in SKILL.md or references/.
  - Link files by relative path from the skill root, one level deep
    (SKILL.md -> references/x.md, never x.md -> y.md -> z.md).

FRONTMATTER RULES (enforced by scripts/skill_validator.py, see HOW TO VALIDATE below)
  name           required. 1-64 chars. a-z, 0-9, hyphens. No leading/trailing hyphen,
                 no "--". Must match the folder name. Must not contain "claude" or "anthropic".
  description    required. 1-1024 chars. No angle brackets (< or >). Say WHAT it does,
                 WHEN to use it (real phrases a user would say), and what it is NOT for.
                 Written in third person. Never "Helps with X".
  license        optional. Short license name or bundled license file.
  compatibility  optional. 1-500 chars. Only if there are real environment requirements.
  metadata       optional. String keys to string values. Keep keys unique-ish.
  allowed-tools  optional, experimental. Space-separated, e.g. "Bash(git:*) Read".

SIZE BUDGET
  - Metadata (name + description): ~100 tokens, always in context.
  - SKILL.md body: under 500 lines and about 5,000 tokens. Move the rest to references/.
  - Frontmatter is injected into the system prompt, so never put instructions
    or angle brackets in it.

HOW TO VALIDATE
  Run from the repo root, with Python 3.8 or newer (standard library only):

    python3 scripts/skill_validator.py                    # every skill under skills/
    python3 scripts/skill_validator.py skills/<skill-name> # one skill
    python3 scripts/skill_validator.py --strict -v        # warnings also fail; show info lines
    python3 scripts/skill_validator.py --json             # machine-readable output

  Run it after the last edit, and again after any other skill is added or renamed:
  some checks compare skills with each other.

  Severity
    error   fails the run (exit 1). Fix before shipping.
    warn    fails only with --strict. Fix, or be able to say why the text is right as written.
    info    shown only with -v. For example, a "use other-skill" that is not in this repo.

  What it checks
    Structure     kebab-case folder; file named exactly SKILL.md; no README.md; only SKILL.md,
                  scripts/, references/, assets/ and a licence file; no empty files
    Frontmatter   opens and closes with ---; parses as YAML; name rules above; description rules
                  above (WHAT, WHEN, quoted trigger phrases, a "Not for" clause, third person);
                  compatibility, metadata (author, version as a quoted string) and allowed-tools
                  shape; no unknown fields; no angle brackets; no unquoted ": " in a value
    Body          under 500 lines and about 5,000 tokens; one H1; sections "When to use",
                  "When not to use", "Instructions", "Examples" (at least two "### Example"),
                  "Troubleshooting", and "Bundled resources" when files are bundled; no leftover
                  [BRACKETS] from this template; no HTML comments; no TODO
    Files         every linked or mentioned scripts/, references/ or assets/ path exists; no link
                  leaves the skill folder; every bundled file is mentioned in SKILL.md; references
                  do not link to other references; .py files parse; .sh files pass bash -n
    Across skills no two skills share a name; a quoted trigger phrase claimed by two skills warns

  What it cannot check. Do these by hand (they are also in the checklist at the end):
    - the instructions are correct, specific and complete
    - the skill triggers on obvious and paraphrased requests, and stays silent on unrelated ones
    - the skill works alongside the other skills that are loaded
-->
---
name: [skill-name]
description: >-
  [WHAT: one sentence on what the skill does and what it produces.]
  Use when [WHEN: the user says "[phrase 1]", "[phrase 2]", "[phrase 3]", or shares
  [file type / input]]. Not for [NEGATIVE TRIGGER: neighbouring task] (use [other-skill] instead).
license: [MIT | Apache-2.0 | delete this line]
compatibility: [Needs git and network access | Designed for Claude Code | delete this line]
metadata:
  author: [author-or-org]
  version: "1.0.0"
  category: [category]
allowed-tools: [Bash(git:*) Read Write | delete this line]
---

# [Skill Title]

[One or two sentences: the outcome this skill delivers and who it is for. No restating the description.]

## When to use

- [Concrete situation or request that should activate this skill]
- [Another one]

## When not to use

- [Situation that looks similar but belongs to another skill or plain chat] -> use [other-skill]

## Inputs

<!-- Delete this section if the skill needs nothing from the user. -->

| Input | Required | Notes |
|---|---|---|
| [input name] | Yes | [Format, where to find it, what to do if missing] |
| [input name] | No | [Default used when omitted] |

If a required input is missing, ask once for everything that is missing, then continue.

## Instructions

<!--
Write imperative, specific steps. Name the exact command, file, tool or output.
Bad:  "Validate the data before proceeding."
Good: "Run `python scripts/validate.py --input {filename}`. If it fails, fix missing
       required fields first, then date formats (YYYY-MM-DD)."
Put critical rules first. For checks that must never be skipped, bundle a script:
code is deterministic, wording is not.
Pick the shape that fits and delete the others:
  - Sequential workflow: numbered steps with dependencies and validation gates.
  - Iterative refinement: draft -> check -> fix -> repeat until a stated bar is met.
  - Context-aware selection: a decision list for which tool or path to take.
  - Domain intelligence: rules or checks that run before the action.
-->

### Step 1: [First major step]

[What to do and why it matters, in one or two lines.]

```bash
[exact command, e.g. python scripts/fetch_data.py --project-id PROJECT_ID]
```

Expected: [what success looks like]. If it fails, see [Troubleshooting](#troubleshooting).

### Step 2: [Second major step]

[Action. Name inputs carried over from Step 1.]

- [Decision rule: if X, do A. Otherwise do B.]

### Step 3: [Verify]

Check the result before reporting it:

- [ ] [Verifiable condition 1]
- [ ] [Verifiable condition 2]

If any check fails, return to Step [N] and fix it. Do not report success until all pass.

## Critical rules

<!-- Keep to the few rules that must never be broken. Delete the section if none. -->

- [Hard rule, stated as an observable condition, e.g. "Never overwrite the input file."]
- [Another]

## Output

[Exact shape of what the user gets: file path, format, sections, length. Show a skeleton if the format is fixed.]

```text
[output skeleton]
```

## Examples

### Example 1: [common scenario]

**User says:** "[realistic request]"

**Actions:**
1. [Step taken]
2. [Step taken]

**Result:** [What the user ends up with]

### Example 2: [edge case or paraphrased request]

**User says:** "[a differently worded request that should still trigger this skill]"

**Result:** [...]

## Bundled resources

<!-- List only what exists. Say when to load each file. Delete rows you do not use. -->

| File | Load when |
|---|---|
| [references/REFERENCE.md](references/REFERENCE.md) | [Condition, e.g. "you need rate limits, pagination or error codes"] |
| [scripts/validate.py](scripts/validate.py) | [Condition, e.g. "after Step 2, to check the output"] |
| [assets/template.md](assets/template.md) | [Condition, e.g. "when producing the final report"] |

## Troubleshooting

**Error:** [Exact message or symptom]
**Cause:** [Why it happens]
**Solution:** [Specific fix]

**Error:** [Another common failure]
**Cause:** [...]
**Solution:** [...]

<!--
PRE-SHIP CHECKLIST (delete this block when done)
  [ ] Folder is kebab-case and equals `name`; file is exactly SKILL.md; no README.md in the folder
  [ ] Frontmatter opens and closes with ---, parses as YAML, has no < or >
  [ ] description states WHAT, WHEN (with real trigger phrases) and a negative trigger
  [ ] description is 1024 chars or fewer; name is 64 or fewer
  [ ] Body is under 500 lines; heavy detail lives in references/ one level deep
  [ ] Every step is specific and actionable; critical rules come early
  [ ] Error handling and at least two examples are present
  [ ] Every file linked in the body exists
  [ ] No leftover [BRACKETS] or HTML comments
  [ ] `python3 scripts/skill_validator.py --strict` exits 0 for every skill (all of the above that
      a script can check; fix every error and warning, then run it once more)
  [ ] Triggers on obvious and paraphrased requests; stays silent on unrelated ones
  [ ] Works alongside other skills (does not assume it is the only one loaded)
-->
