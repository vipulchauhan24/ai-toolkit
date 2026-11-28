# Skill improvements - YYYY-MM-DD

| Field | Value |
| ----- | ----- |
| Feedback read | 6 files from .agent/feedback-inbox/ |
| Skills affected | coder-chimp, planner-chimp |
| Status | proposed |

## Summary

Two or three sentences: the patterns found and what changes.

## Changes

### C-1: Short name of the change

| Field | Value |
| ----- | ----- |
| Skill | coder-chimp |
| File | plugin/skills/coder-chimp/scripts/check_react.py |
| Feedback | `2026-11-28-coder-chimp-sort-copy`, `2026-11-30-coder-chimp-sort-local` |
| Cause | unclear instruction / missing rule / wrong fact / script bug / check too broad |
| Risk | What could get worse, and for which projects |

Before:

```text
The exact current text or code.
```

After:

```text
The new text or code.
```

Test: the test case added or changed, or "none: instruction only".

## Not changed

| Feedback | Reason |
| -------- | ------ |
| `2026-11-29-spec-chimp-tone` | One-off; the user changed their requirements |

## Steps for you

1. Read each change above, and say which to apply.
2. After they are applied: `python3 scripts/skill_validator.py --strict plugin/skills`
3. `python3 -m unittest discover -s scripts/tests -p "test_*.py"`
4. Try the changed skill: `claude --plugin-dir ./plugin`
5. Commit, and raise the plugin version as in DEVELOP.md when you release.
