#!/usr/bin/env python3
"""Say which task of a planner-chimp plan can be built, and check what a build changed.

Usage:
    python3 task_status.py next  <plan.md> [--records DIR] [--json]
    python3 task_status.py check <plan.md> --task T-003 [--records DIR] [--json]
    python3 task_status.py scope <plan.md> --task T-003 --changed FILE [FILE ...]

next   lists the agent tasks that can start now, with the skill that builds each (a screen task is
       ui-chimp's, the rest are coder-chimp's), and the human tasks the plan waits for.
check  prints READY, or why coder-chimp may not start the task: it is human work, it is a screen, it
       is done, a task it depends on is not done, or an earlier phase is not finished.
scope  lists changed files outside the task's Touches, and fails on any deployment,
       pipeline, infrastructure or secret file, whatever the task says.

Records are one Markdown file per task in --records (default: build/<plan name>/ next to the
plan), each with a "| Status | ... |" row: done, built, blocked or failed. Only done counts
as finished; built means the code is written and waits for the user's checks. A screen task is
proved by its screen report instead, screens/<name>.md next to the plan: it counts as done when its
Status is done and it quotes a gate run that passed ("Gate: PASS g-...").

Standard library only. Python 3.8 or newer.
Exit 0: ready or in scope. Exit 1: not ready or out of scope. Exit 2: bad arguments.
"""
import argparse
import json
import re
import sys
from pathlib import Path

HEADING_RE = re.compile(r"^(#{1,6})\s+(.*?)\s*$")
HUMAN_TYPES = ("deploy", "cloud")
# Files only a human changes: release pipelines, containers, infrastructure and secrets.
HUMAN_FILES = re.compile(
    r"(^|/)(\.github/workflows/|\.gitlab-ci\.yml$|\.circleci/|azure-pipelines\.yml$|Jenkinsfile$|"
    r"Dockerfile[^/]*$|docker-compose[^/]*\.ya?ml$|compose\.ya?ml$|\.dockerignore$|"
    r"vercel\.json$|netlify\.toml$|fly\.toml$|render\.yaml$|app\.yaml$|Procfile$|serverless\.ya?ml$|"
    r"[^/]*\.tf$|[^/]*\.tfvars$|terraform/|pulumi[^/]*|cdk\.json$|cloudformation/|k8s/|kubernetes/|helm/|"
    r"\.env$|\.env\.(?!example$|sample$|template$)[^/]+$|[^/]*\.pem$|[^/]*\.key$|id_rsa[^/]*$)",
    re.I,
)


def read(path):
    try:
        return Path(path).read_text(encoding="utf-8")
    except (OSError, UnicodeDecodeError) as exc:
        print(f"ERROR: cannot read {path}: {exc}")
        sys.exit(2)


def parse_sections(text):
    sections, current, fenced = [], None, False
    for no, line in enumerate(text.splitlines(), 1):
        if line.lstrip().startswith(("```", "~~~")):
            fenced = not fenced
        m = None if fenced else HEADING_RE.match(line)
        if m:
            current = {"level": len(m.group(1)), "title": m.group(2), "line": no, "body": []}
            sections.append(current)
        elif current is not None:
            current["body"].append((no, line))
    return sections


def cells(line):
    return [c.strip() for c in re.split(r"(?<!\\)\|", line.strip().strip("|"))]


def table(section):
    rows, header = [], None
    for _, line in section["body"] if section else []:
        if not line.strip().startswith("|"):
            header = None
            continue
        c = cells(line)
        if header is None:
            header = [x.lower() for x in c]
        elif not all(re.fullmatch(r":?-{2,}:?", x) for x in c if x):
            rows.append(dict(zip(header, c)))
    return rows


def split_list(value):
    return [x.strip().strip("`") for x in value.split(",") if x.strip().strip("`") not in ("", "-")]


def section_named(sections, name, level=2):
    return next((s for s in sections if s["level"] == level and s["title"].lower() == name), None)


def children(sections, parent):
    if parent is None:
        return []
    out = []
    for s in sections[sections.index(parent) + 1:]:
        if s["level"] <= parent["level"]:
            break
        out.append(s)
    return out


def load_plan(path):
    sections = parse_sections(read(path))
    phases = [r.get("phase", "") for r in table(section_named(sections, "phases")) if re.match(r"P\d+$", r.get("phase", ""))]
    tasks = {}
    for sub in children(sections, section_named(sections, "tasks")):
        m = re.match(r"(P\d+)\b", sub["title"])
        if not m:
            continue
        for row in table(sub):
            tid = row.get("id", "")
            if re.match(r"T-\d+$", tid):
                tasks[tid] = {
                    "id": tid, "phase": m.group(1), "task": row.get("task", ""),
                    "type": row.get("type", "").lower(), "owner": row.get("owner", "").lower(),
                    "deps": split_list(row.get("depends on", "")),
                    "touches": split_list(row.get("touches", "")), "done": row.get("done when", ""),
                }
    if not tasks:
        print(f"ERROR: no tasks found in {path}; is it a planner-chimp plan?")
        sys.exit(2)
    return phases, tasks


def statuses(records):
    found = {}
    if records.is_dir():
        for f in records.glob("T-*.md"):
            m = re.search(r"^\|\s*Status\s*\|\s*([\w-]+)", f.read_text(encoding="utf-8"), re.M | re.I)
            found[f.stem.split()[0]] = m.group(1).lower() if m else "unknown"
    return found


def screen_name(task):
    m = re.match(r"Screen:\s*`?([a-z0-9-]+)", task["task"])
    return m.group(1) if m else None


def skill_for(task):
    return "ui-chimp" if task["type"] == "screen" else "coder-chimp"


def screen_statuses(tasks, screens):
    """The screen tasks proved by a screen report."""
    found = {}
    for tid, t in tasks.items():
        name = screen_name(t) if t["type"] == "screen" else None
        report = screens / f"{name}.md" if name else None
        if report and report.is_file():
            text = report.read_text(encoding="utf-8")
            m = re.search(r"^\|\s*Status\s*\|\s*([\w-]+)", text, re.M | re.I)
            passed = re.search(r"\bGate:\s*PASS\s+g-[\w-]+", text)
            found[tid] = "done" if m and m.group(1).lower() == "done" and passed else "built"
    return found


def clean(p):
    p = re.sub(r"\s*\(new\)$", "", p.strip()).replace("\\", "/")
    p = re.sub(r"/?\*.*$", "", p)
    p = p[2:] if p.startswith("./") else p.rstrip("/")
    return "" if p == "." else p


def inside(path, touches):
    path = clean(path)
    return any(t == "" or path == t or path.startswith(t + "/") for t in map(clean, touches))


def blockers(tid, phases, tasks, status):
    """Reasons a task may not start. Empty means it is ready."""
    t, why = tasks[tid], []
    if t["owner"] != "agent" or t["type"] in HUMAN_TYPES:
        why.append(f"{tid} is human work ({t['type']}, owner {t['owner']}); see Human steps in the plan")
    if status.get(tid) == "done":
        why.append(f"{tid} is already done")
    for dep in t["deps"]:
        if dep not in tasks:
            why.append(f"{tid} depends on {dep}, which is not in the plan")
        elif status.get(dep) != "done":
            kind = "human task, ask the user" if tasks[dep]["owner"] == "human" else status.get(dep, "not started")
            why.append(f"waiting for {dep} ({kind}): {tasks[dep]['task']}")
    if t["phase"] in phases:
        for earlier in phases[:phases.index(t["phase"])]:
            open_ = [x for x in tasks.values() if x["phase"] == earlier and status.get(x["id"]) != "done"]
            if open_:
                why.append(f"waiting for phase {earlier}: {', '.join(x['id'] for x in open_)} not done")
    return why


def main():
    ap = argparse.ArgumentParser(description="Plan task status for coder-chimp.")
    ap.add_argument("command", choices=("next", "check", "scope"))
    ap.add_argument("plan")
    ap.add_argument("--task")
    ap.add_argument("--records", help="folder of task records")
    ap.add_argument("--changed", nargs="*", default=[], help="files the build created or changed")
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args()

    plan = Path(args.plan)
    records = Path(args.records) if args.records else plan.parent / "build" / plan.stem
    phases, tasks = load_plan(plan)
    status = {**screen_statuses(tasks, plan.parent / "screens"), **statuses(records)}
    if args.command in ("check", "scope"):
        if not args.task:
            ap.error(f"{args.command} needs --task")
        if args.task not in tasks:
            print(f"ERROR: {args.task} is not a task in {plan}")
            sys.exit(2)

    if args.command == "next":
        open_ = [t for t in tasks.values() if status.get(t["id"]) != "done"]
        ready = [t["id"] for t in open_ if not blockers(t["id"], phases, tasks, status)]
        human = [t["id"] for t in open_ if t["owner"] == "human"
                 and all(status.get(d) == "done" for d in t["deps"])
                 and not [b for b in blockers(t["id"], phases, tasks, status) if b.startswith("waiting")]]
        review = sorted(tid for tid, s in status.items() if s == "built")
        result = {"records": str(records), "ready": ready, "skills": {t: skill_for(tasks[t]) for t in ready}, "human": human, "built": review,
                  "done": sorted(t for t, s in status.items() if s == "done"), "total": len(tasks)}
        if args.json:
            print(json.dumps(result, indent=2))
        else:
            print(f"Records: {records}")
            print(f"Done: {len(result['done'])} of {len(tasks)}")
            for tid in ready:
                print(f"READY  {tid} [{skill_for(tasks[tid])}]: {tasks[tid]['task']}")
            for tid in human:
                print(f"HUMAN  {tid}: {tasks[tid]['task']} (the user does this, then confirms)")
            for tid in review:
                print(f"BUILT  {tid}: waiting for the user to run its steps (and merge its branch)")
            if not (ready or human or review):
                print("ALL DONE" if len(result["done"]) == len(tasks) else "NOTHING READY: run check on a task to see why")
        sys.exit(0 if ready else 1)

    if args.command == "check":
        why = blockers(args.task, phases, tasks, status)
        t = tasks[args.task]
        if t["type"] == "screen":
            why.insert(0, f"{args.task} is a screen: ui-chimp builds it, not coder-chimp")
        if args.json:
            print(json.dumps({"task": args.task, "ready": not why, "reasons": why, "touches": t["touches"],
                              "done_when": t["done"]}, indent=2))
        else:
            for line in why:
                print(f"NOT READY: {line}")
            if not why:
                print(f"READY: {args.task}: {t['task']}")
                print(f"Touches: {', '.join(t['touches']) or '-'}")
                print(f"Done when: {t['done']}")
        sys.exit(1 if why else 0)

    # scope
    t, bad = tasks[args.task], False
    changed = [c for c in args.changed if not clean(c).startswith(".agent/")]
    for f in changed:
        if HUMAN_FILES.search(clean(f)):
            print(f"ERROR: {f} is a deployment or cloud file (pipeline, container, infrastructure or secret). Revert it")
            bad = True
        elif not inside(f, t["touches"]):
            print(f"OUTSIDE: {f} is not in the Touches of {args.task}; give the reason in the record")
            bad = True
    print(f"SUMMARY: {len(changed)} files checked against {args.task} Touches: {', '.join(t['touches']) or '-'}")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
