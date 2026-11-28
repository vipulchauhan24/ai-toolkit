#!/usr/bin/env python3
"""Collect feedback files written by orchestrator-chimp and group them by skill.

Usage:
    python3 collect_feedback.py <folder or file> [...] [--handled LEDGER.md] [--json]

Reads every *.md feedback file, checks its fields, leaves out files already listed in the
handled ledger, and prints the open feedback grouped by skill, most severe first.

Standard library only. Python 3.8 or newer.
Exit 0: done. Exit 1: some files are not valid feedback. Exit 2: bad arguments.
"""
import argparse
import json
import re
import sys
from pathlib import Path

FIELDS = ("Skill", "Skill version", "Plugin version", "Date", "Stage", "Kind", "Severity")
KINDS = ("failed", "wrong output", "check misfired", "user correction", "rule broken", "plan conflict", "token use")
SEVERITY = {"high": 0, "medium": 1, "low": 2}


def parse(path):
    text = path.read_text(encoding="utf-8")
    title = re.search(r"^#\s+Feedback:\s*(.+)$", text, re.M)
    fields = dict(re.findall(r"^\|\s*([A-Za-z ]+?)\s*\|\s*([^|]*?)\s*\|\s*$", text, re.M))
    sections = dict(re.findall(r"^##\s+(.+?)\s*\n(.*?)(?=^##\s|\Z)", text, re.M | re.S))
    problems = [f"no '{f}' field" for f in FIELDS if not fields.get(f)]
    if not title:
        problems.append("no '# Feedback: ...' title")
    if fields.get("Kind", "").lower() not in KINDS:
        problems.append(f"Kind must be one of: {', '.join(KINDS)}")
    if fields.get("Severity", "").lower() not in SEVERITY:
        problems.append("Severity must be high, medium or low")
    if not sections.get("What went wrong", "").strip():
        problems.append("'What went wrong' is empty")
    return {
        "file": str(path), "id": path.stem, "title": title.group(1).strip() if title else path.stem,
        "skill": fields.get("Skill", "unknown"), "version": fields.get("Skill version", ""),
        "kind": fields.get("Kind", "").lower(), "severity": fields.get("Severity", "").lower(),
        "stage": fields.get("Stage", ""), "date": fields.get("Date", ""),
        "wrong": sections.get("What went wrong", "").strip(), "problems": problems,
    }


def main():
    ap = argparse.ArgumentParser(description="Group feedback files by skill.")
    ap.add_argument("paths", nargs="+")
    ap.add_argument("--handled", help="ledger of feedback IDs already handled")
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args()

    files = []
    for p in map(Path, args.paths):
        if p.is_dir():
            files += sorted(p.rglob("*.md"))
        elif p.is_file():
            files.append(p)
        else:
            print(f"ERROR: {p} does not exist")
            sys.exit(2)
    handled = set()
    if args.handled and Path(args.handled).is_file():
        handled = set(re.findall(r"`([\w.-]+)`", Path(args.handled).read_text(encoding="utf-8")))

    items = [parse(f) for f in files]
    invalid = [i for i in items if i["problems"]]
    open_ = [i for i in items if not i["problems"] and i["id"] not in handled]
    groups = {}
    for i in open_:
        groups.setdefault(i["skill"], []).append(i)
    for g in groups.values():
        g.sort(key=lambda i: (SEVERITY[i["severity"]], i["date"]))

    if args.json:
        print(json.dumps({"groups": groups, "invalid": invalid, "handled": len(items) - len(open_) - len(invalid)}, indent=2))
    else:
        for skill, g in sorted(groups.items(), key=lambda kv: (min(SEVERITY[i["severity"]] for i in kv[1]), kv[0])):
            print(f"## {skill}: {len(g)} open")
            for i in g:
                print(f"- [{i['severity']}] {i['kind']}: {i['title']} ({i['id']}, {i['stage']})")
        for i in invalid:
            print(f"INVALID {i['file']}: {'; '.join(i['problems'])}")
        print(f"SUMMARY: {len(open_)} open in {len(groups)} skills, {len(items) - len(open_) - len(invalid)} already handled, {len(invalid)} invalid")
    sys.exit(1 if invalid else 0)


if __name__ == "__main__":
    main()
