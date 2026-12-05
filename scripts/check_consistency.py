#!/usr/bin/env python3
"""Check the plugin for the contradictions that a rewrite of the skills can leave behind.

Usage:
    python3 scripts/check_consistency.py [--all] [--json]

Two checks, both driven by scripts/consistency.json:

  retired   A term that the plan retired (a deleted skill, a replaced script, an old stage order) must be found nowhere in
            plugin/, README.md, DEVELOP.md, SOURCES.md, docs/ or templates/.
  owners    One owner per job. For each job, the owner's description says it does the job (its marker is found before the
            "Not for" clause), and no other skill's description does.

A row has "after": the milestone whose rewrite makes it true. A row with "enforced": false is only reported as pending. --all
treats every row as enforced, which is what the release does.

Standard library only. Python 3.8 or newer.
Exit 0: nothing found. Exit 1: a contradiction. Exit 2: unreadable data.
"""
import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = Path(__file__).resolve().parent / "consistency.json"
SCAN = ("plugin", "README.md", "DEVELOP.md", "SOURCES.md", "docs", "templates")
SKIP_DIRS = {"__pycache__", "node_modules", "anthropic-skills-guide", ".git"}
TEXT = {".md", ".py", ".json", ".mjs", ".txt", ".yml", ".yaml", ".html", ".css", ".sh"}


def files_under(root, names=SCAN):
    for name in names:
        path = root / name
        if path.is_file():
            yield path
        elif path.is_dir():
            for f in sorted(path.rglob("*")):
                if f.is_file() and f.suffix in TEXT and not any(part in SKIP_DIRS for part in f.relative_to(root).parts):
                    yield f


def scan_retired(root, rows):
    """[(row, file, line number, line)] for every retired term still in the tree."""
    found = []
    for row in rows:
        pattern = re.compile(row["pattern"], re.I if row.get("ignore_case") else 0)
        for f in files_under(root):
            rel = f.relative_to(root).as_posix()
            if any(rel.startswith(e) for e in row.get("except", [])):
                continue
            for number, line in enumerate(f.read_text(encoding="utf-8", errors="replace").splitlines(), 1):
                if pattern.search(line):
                    found.append((row, rel, number, line.strip()[:120]))
    return found


def description_of(skill_md):
    """The description of a skill, and the part of it before its first 'Not for' clause (what it claims to do)."""
    text = skill_md.read_text(encoding="utf-8")
    m = re.search(r"^description:\s*(?:>-?|\|-?)?\s*\n((?:[ \t]+.*\n?)+)", text, flags=re.M)
    if m:
        body = " ".join(line.strip() for line in m.group(1).splitlines())
    else:
        m = re.search(r"^description:\s*(.+)$", text, flags=re.M)
        body = m.group(1).strip() if m else ""
    return body, re.split(r"\bNot for\b|\bNot a\b|\bNot to\b", body, maxsplit=1)[0]


def check_owners(skills_dir, rows):
    """[(row, skill, what)] for a job whose owner does not claim it, or that another skill claims too."""
    claims = {}
    for skill_md in sorted(skills_dir.glob("*/SKILL.md")):
        claims[skill_md.parent.name] = description_of(skill_md)[1]
    problems = []
    for row in rows:
        marker = re.compile(row["marker"], re.I)
        owner = row["owner"]
        if owner not in claims:
            problems.append((row, owner, "is not a skill in the plugin"))
            continue
        if not marker.search(claims[owner]):
            problems.append((row, owner, f'does not say it does "{row["job"]}"'))
        for skill, text in claims.items():
            if skill != owner and marker.search(text):
                problems.append((row, skill, f'also claims "{row["job"]}", which {owner} owns'))
    return problems


def main(argv=None):
    ap = argparse.ArgumentParser(description="Check the plugin for retired terms and for jobs with two owners.")
    ap.add_argument("--all", action="store_true", help="enforce every row, as the release does")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--root", type=Path, default=ROOT, help="the repository (for tests)")
    args = ap.parse_args(argv)
    try:
        data = json.loads(DATA.read_text(encoding="utf-8"))
    except (OSError, ValueError) as error:
        print(f"check_consistency: cannot read {DATA}: {error}", file=sys.stderr)
        return 2
    live = lambda rows: [r for r in rows if args.all or r.get("enforced")]
    pending = lambda rows: [r for r in rows if not (args.all or r.get("enforced"))]
    retired = scan_retired(args.root, live(data["retired"]))
    owners = check_owners(args.root / "plugin" / "skills", live(data["owners"]))
    waiting = pending(data["retired"]) + pending(data["owners"])
    if args.json:
        print(json.dumps({"retired": [{"term": r["pattern"], "file": f, "line": n, "text": t} for r, f, n, t in retired],
                          "owners": [{"job": r["job"], "skill": s, "what": w} for r, s, w in owners],
                          "pending": [r.get("pattern") or r["job"] for r in waiting]}, indent=2))
    else:
        for row, file, number, text in retired:
            print(f'ERROR retired: {file}:{number} still says "{row["pattern"]}" ({row["why"]}): {text}')
        for row, skill, what in owners:
            print(f"ERROR owner: {skill} {what}")
        print(f"{len(retired)} retired terms found, {len(owners)} owner problems, {len(waiting)} rows pending a rewrite")
    return 1 if retired or owners else 0


if __name__ == "__main__":
    sys.exit(main())
