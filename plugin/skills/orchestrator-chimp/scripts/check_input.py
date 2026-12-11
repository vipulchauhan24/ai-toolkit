#!/usr/bin/env python3
"""Check a filled project input file and print the settings the orchestrator will use.

Usage:
    python3 check_input.py <input.md> [--json]

Checks (errors fail the run, warnings do not):
    - Name and Source are filled; Source text is there when Source is "below"
    - Profile, Run mode, Look options (0 to 4), yes/no fields and Max agents at once have allowed values
    - the stages fit together: each has the stages it builds on, building needs a plan or Quick tasks, and Parallel
      branches needs a plan

Standard library only. Python 3.8 or newer.
Exit 0: no errors. Exit 1: errors found. Exit 2: bad arguments or unreadable file.
"""
import argparse
import json
import re
import sys
from pathlib import Path

STAGES = ("Spec", "Spec review", "Screen map", "Copy", "Look", "Plan", "Plan review", "Data contract", "Screens", "Logic",
          "Wire-up", "Motion", "Review", "Verify", "Release", "Retrospective")
BUILD = ("Data contract", "Screens", "Logic", "Wire-up")
PROFILES = {
    "standard": set(STAGES),
    "quick": set(BUILD) | {"Review", "Verify", "Release", "Retrospective"},
}
# a stage and what it cannot run without
NEEDS = (("Spec review", "Spec"), ("Screen map", "Spec"), ("Copy", "Screen map"), ("Look", "Screen map"), ("Plan", "Screen map"),
         ("Plan review", "Plan"), ("Screens", "Data contract"), ("Wire-up", "Screens"), ("Wire-up", "Logic"), ("Motion", "Screens"))
YES_NO = ("yes", "no")
DEFAULTS = {
    "Existing code": "no", "Profile": "standard", "Run mode": "auto", "Parallel branches": "no", "Max agents at once": "2",
    "Branch prefix": "coder/", "After spec": "yes", "After plan": "yes", "Look options": "3",
}


def read(path):
    try:
        return Path(path).read_text(encoding="utf-8")
    except (OSError, UnicodeDecodeError) as exc:
        print(f"ERROR: cannot read {path}: {exc}")
        sys.exit(2)


def sections(text):
    out, name = {}, None
    for line in text.splitlines():
        m = re.match(r"##\s+(.+?)\s*$", line)
        if m:
            name = m.group(1).lower()
            out[name] = []
        elif name:
            out[name].append(line)
    return out


def rows(lines):
    """Table rows as lists of cells, without the header and separator."""
    found, header = [], None
    for line in lines:
        if not line.strip().startswith("|"):
            header = None
            continue
        c = [x.strip() for x in line.strip().strip("|").split("|")]
        if header is None:
            header = c
        elif not all(re.fullmatch(r":?-{2,}:?", x) for x in c if x):
            found.append(c)
    return found


def main():
    ap = argparse.ArgumentParser(description="Check a project input file.")
    ap.add_argument("input")
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args()

    parts = sections(read(args.input))
    errors, warnings = [], []
    fields = dict(DEFAULTS)
    for name in ("project", "profile", "look", "build", "approvals", "constraints"):
        if name not in parts:
            if name != "look":  # an older input has no Look section: the default holds
                errors.append(f"missing section: ## {name.capitalize()}")
            continue
        for c in rows(parts[name]):
            if len(c) >= 2 and c[1]:
                fields[c[0]] = c[1]

    for key in ("Name", "Source"):
        if not fields.get(key):
            errors.append(f"{key} is empty")
    source_text = "\n".join(l for l in parts.get("source text", []) if l.strip() and not l.startswith(">")).strip()
    if fields.get("Source", "").strip("`").lower() == "below" and not source_text:
        errors.append("Source is 'below' but Source text is empty")

    profile = fields["Profile"].lower()
    if profile not in (*PROFILES, "custom"):
        errors.append(f"Profile must be standard, quick or custom, found {fields['Profile']!r}")
        profile = "standard"
    if profile == "custom":
        table = {c[0]: c[1].lower() for c in rows(parts.get("stages", [])) if len(c) >= 2}
        for stage in STAGES:
            value = table.get(stage, "")
            if value not in YES_NO:
                errors.append(f"Stages: {stage} must be yes or no, found {value!r}")
        stages = {s for s in STAGES if table.get(s) == "yes"}
    else:
        stages = set(PROFILES[profile])

    for key in ("Existing code", "Parallel branches", "After spec", "After plan"):
        if fields[key].lower() not in YES_NO:
            errors.append(f"{key} must be yes or no, found {fields[key]!r}")
    if fields["Max agents at once"] not in ("1", "2", "3"):
        errors.append(f"Max agents at once must be 1, 2 or 3, found {fields['Max agents at once']!r}")

    if fields["Look options"] not in ("0", "1", "2", "3", "4"):
        errors.append(f"Look options must be a whole number from 0 to 4, found {fields['Look options']!r}")

    run_mode = fields["Run mode"].lower()
    if run_mode not in ("manual", "auto"):
        errors.append(f"Run mode must be manual or auto, found {fields['Run mode']!r}")
        run_mode = "auto"

    quick = [c for c in rows(parts.get("quick tasks", [])) if len(c) >= 2 and c[1]]
    if profile == "custom":
        for stage, need in NEEDS:
            if stage in stages and need not in stages:
                errors.append(f"{stage} needs the {need} stage")
    if stages & set(BUILD) and "Plan" not in stages and not quick:
        errors.append("Building without a plan needs at least one row under Quick tasks")
    parallel = fields["Parallel branches"].lower() == "yes"
    if parallel and "Plan" not in stages:
        errors.append("Parallel branches needs the Plan stage, which decides what can run together")
    if quick and "Plan" in stages:
        warnings.append("Quick tasks are ignored because the Plan stage makes the tasks")
    for key in ("After spec", "After plan"):
        if fields[key].lower() == "no":
            warnings.append(f"{key} is no: choices stay proposals and the run does not stop for them")

    result = {
        "name": fields.get("Name", ""), "source": fields.get("Source", ""),
        "existing_code": fields["Existing code"].lower() == "yes", "profile": profile,
        "stages": [s for s in STAGES if s in stages], "skipped": [s for s in STAGES if s not in stages],
        "look_options": int(fields["Look options"]) if fields["Look options"] in ("0", "1", "2", "3", "4") else 3,
        "run_mode": run_mode, "parallel": parallel, "max_agents": int(fields["Max agents at once"]) if fields["Max agents at once"] in ("1", "2", "3") else 1,
        "default_branch": fields.get("Default branch", ""), "branch_prefix": fields["Branch prefix"],
        "worktree_folder": fields.get("Worktree folder", ""),
        "approvals": {k: fields[k].lower() == "yes" for k in ("After spec", "After plan")},
        "constraints": {k: fields.get(k, "") for k in ("Cloud provider", "Fixed stack", "Budget", "Personal data")},
        "quick_tasks": [{"id": c[0], "task": c[1], "files": c[2] if len(c) > 2 else "", "done_when": c[3] if len(c) > 3 else ""} for c in quick],
        "errors": errors, "warnings": warnings,
    }
    if args.json:
        print(json.dumps(result, indent=2))
    else:
        for e in errors:
            print(f"ERROR: {e}")
        for w in warnings:
            print(f"WARN:  {w}")
        print(f"Profile: {profile}")
        print(f"Look options: {result['look_options']}")
        print(f"Run mode: {run_mode}")
        print(f"Stages: {', '.join(result['stages'])}")
        print(f"Skipped: {', '.join(result['skipped']) or 'none'}")
        print(f"Parallel branches: {'yes, up to ' + str(result['max_agents']) + ' at once' if parallel else 'no'}")
        print("OK: input is complete" if not errors else f"SUMMARY: {len(errors)} errors")
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
