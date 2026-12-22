#!/usr/bin/env python3
"""Check a filled change request and keep the run tracker for its changes.

Usage:
    python3 changes.py check <change-request.md> [--json]
    python3 changes.py spec  <new-spec.md> <old-spec.md> [tracker.md]  list what a new spec version changes; write the tracker
    python3 changes.py init  <change-request.md> <tracker.md>      write the tracker (never over an existing one)
    python3 changes.py set   <tracker.md> <ID> <status> [--task T-004,T-005] [--plan <plan file>] [--note "text"]
    python3 changes.py show  <tracker.md> [--json]
    python3 changes.py verify <tracker.md>                          fail while an item is not finished

check: a row is filled when What is; every filled row needs an ID, a Kind (change, remove, add, bug) and What; IDs are unique; Priority is must, should or
could; a round with no filled row is an error.
Tracker statuses: pending, planned, building, done, skipped, rejected. `done` needs at least one task; `skipped` and `rejected`
need a note. verify exits 1 while any item is pending, planned or building, and prints the open items.

Standard library only. Python 3.8 or newer.
Exit 0: ok. Exit 1: errors or open items. Exit 2: bad arguments or unreadable file.
"""
import argparse
import json
import re
import sys
from datetime import date
from pathlib import Path

KINDS = ("change", "remove", "add", "bug")
PRIORITIES = ("must", "should", "could")
STATUSES = ("pending", "planned", "building", "done", "skipped", "rejected")
OPEN = ("pending", "planned", "building")
COLUMNS = ("ID", "Page", "Kind", "Priority", "What", "Status", "Tasks", "Note")


def read(path):
    try:
        return Path(path).read_text(encoding="utf-8")
    except (OSError, UnicodeDecodeError) as exc:
        print(f"ERROR: cannot read {path}: {exc}")
        sys.exit(2)


def cells(line):
    return [x.strip() for x in line.strip().strip("|").split("|")]


def tables(lines):
    """Yield (header, rows) for each table in the lines."""
    header, body = None, []
    for line in lines + [""]:
        if line.strip().startswith("|"):
            c = cells(line)
            if header is None:
                header = c
            elif not all(re.fullmatch(r":?-{2,}:?", x) for x in c if x):
                body.append(c)
        elif header is not None:
            yield header, body
            header, body = None, []


def parse_request(text):
    """Return (round fields, items, errors)."""
    fields, items, errors = {"Run mode": "auto", "Stop after planning": "yes"}, [], []
    section, page = None, ""
    block = []

    def flush():
        for header, body in tables(block):
            if "Field" in header[:1]:
                for c in body:
                    if len(c) >= 2 and c[1]:
                        fields[c[0]] = c[1]
            elif header[:1] == ["ID"] and "Page" in header:  # New pages
                for c in body:
                    if len(c) >= 5 and c[1]:
                        items.append({"id": c[0], "page": c[1], "kind": "add", "priority": c[4].lower(), "what": f"New page {c[1]} ({c[2]}): {c[3]}"})
            elif header[:1] == ["ID"] and "What" in header:
                for c in body:
                    row = dict(zip(header, c))
                    if row.get("What"):
                        items.append({"id": row.get("ID", ""), "page": page, "kind": row.get("Kind", "").lower(),
                                      "priority": row.get("Priority", "").lower(), "what": row.get("What", ""),
                                      "done_when": row.get("Done when", "")})

    for line in text.splitlines():
        m = re.match(r"(#{2,3})\s+(.+?)\s*$", line)
        if m:
            flush()
            block = []
            if m.group(1) == "##":
                section, page = m.group(2).lower(), ""
                if section == "whole app":
                    page = "Whole app"
                elif section == "new pages":
                    page = "New pages"
            else:
                page = re.sub(r"^Page:\s*", "", m.group(2))
        else:
            block.append(line)
    flush()

    seen = set()
    for it in items:
        if not it["id"]:
            errors.append(f"a row on {it['page'] or 'the file'} has no ID: {it['what'][:40]!r}")
            continue
        if it["id"] in seen:
            errors.append(f"{it['id']}: the ID is used twice")
        seen.add(it["id"])
        if it["kind"] not in KINDS:
            errors.append(f"{it['id']}: Kind must be one of {', '.join(KINDS)}, found {it['kind']!r}")
        if not it["what"]:
            errors.append(f"{it['id']}: What is empty")
        if it["priority"] and it["priority"] not in PRIORITIES:
            errors.append(f"{it['id']}: Priority must be must, should or could, found {it['priority']!r}")
        if not it["priority"]:
            it["priority"] = "should"
    if not items:
        errors.append("no change is filled in")
    if fields["Run mode"].lower() not in ("auto", "manual"):
        errors.append(f"Run mode must be auto or manual, found {fields['Run mode']!r}")
    if fields["Stop after planning"].lower() not in ("yes", "no"):
        errors.append(f"Stop after planning must be yes or no, found {fields['Stop after planning']!r}")
    if not fields.get("Name"):
        errors.append("Name is empty")
    return fields, items, errors


def spec_delta(new_text, old_text):
    """Requirement rows of a new spec: changed ("Changed in vN" marker or different text), new (ID not in the old spec), removed."""
    def reqs(text):
        out = {}
        for line in text.splitlines():
            m = re.match(r"\|\s*((?:FR|NFR)-\d+)\s*\|(.*)", line)
            if m:
                out[m.group(1)] = m.group(2).strip()
        return out
    new, old = reqs(new_text), reqs(old_text)
    items = []
    for rid, text in new.items():
        parts = [c.strip() for c in text.strip("| ").split("|")]
        cell = " - ".join(parts[:2]) if rid.startswith("NFR") else parts[0]
        if rid not in old:
            items.append({"id": rid, "kind": "add", "what": cell})
        elif re.match(r"Changed in v\d+", cell) or old[rid] != text:
            items.append({"id": rid, "kind": "change", "what": cell})
    items += [{"id": rid, "kind": "remove", "what": f"{rid} is not in the new spec"} for rid in old if rid not in new]
    return items


def render(title, fields, rows, started=None):
    out = [f"# {title} - Change tracker", "", "| Field | Value |", "| ----- | ----- |",
           f"| Round | {fields.get('Name', '')} |", f"| Plan | {fields.get('Plan') or 'newest plan'} |",
           f"| Started | {started or date.today().isoformat()} |", f"| Updated | {date.today().isoformat()} |", "",
           "Status is one of: pending, planned, building, done, skipped, rejected.", "",
           "| " + " | ".join(COLUMNS) + " |", "| " + " | ".join("--" for _ in COLUMNS) + " |"]
    for r in rows:
        out.append("| " + " | ".join(r.get(c, "").replace("|", "/").replace("\n", " ") or "-" for c in COLUMNS) + " |")
    return "\n".join(out) + "\n"


def load_tracker(path):
    text = read(path)
    fields, rows = {}, []
    for header, body in tables(text.splitlines()):
        if header[:1] == ["Field"]:
            fields = {c[0]: c[1] for c in body if len(c) >= 2}
        elif header[:1] == ["ID"]:
            rows = [{k: ("" if v == "-" else v) for k, v in zip(header, c)} for c in body]
    return text, fields, rows


def save_tracker(path, text, fields, rows):
    title = text.splitlines()[0].lstrip("# ").replace(" - Change tracker", "")
    Path(path).write_text(render(title, {"Name": fields.get("Round", ""), "Plan": fields.get("Plan", "")}, rows,
                                 fields.get("Started")), encoding="utf-8")


def summary(rows):
    counts = {s: 0 for s in STATUSES}
    for r in rows:
        counts[r.get("Status", "pending")] = counts.get(r.get("Status", "pending"), 0) + 1
    return counts


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    for name in ("check", "init", "set", "show", "verify", "spec"):
        p = sub.add_parser(name)
        p.add_argument("file")
        if name == "spec":
            p.add_argument("old")
            p.add_argument("tracker", nargs="?")
        if name == "init":
            p.add_argument("tracker")
        if name == "set":
            p.add_argument("id")
            p.add_argument("status")
            p.add_argument("--task", default="")
            p.add_argument("--plan", default="", help="the round's plan file; saved in the tracker, and task IDs are written with its name")
            p.add_argument("--note", default="")
        if name in ("check", "show"):
            p.add_argument("--json", action="store_true")
    args = ap.parse_args()

    if args.cmd == "spec":
        items = spec_delta(read(args.file), read(args.old))
        for i in items:
            print(f"{i['id']:8} {i['kind']:7} {i['what'][:80]}")
        print(f"{len(items)} requirements differ from {args.old}")
        if args.tracker and items:
            if Path(args.tracker).exists():
                print(f"ERROR: {args.tracker} exists; not overwritten")
                sys.exit(1)
            rows = [{"ID": i["id"], "Page": "spec", "Kind": i["kind"], "Priority": "should", "What": i["what"], "Status": "pending"}
                    for i in items]
            Path(args.tracker).parent.mkdir(parents=True, exist_ok=True)
            Path(args.tracker).write_text(render(Path(args.file).stem, {"Name": Path(args.file).stem}, rows), encoding="utf-8")
            print(f"OK: tracker written to {args.tracker}")
        sys.exit(0 if items else 1)

    if args.cmd in ("check", "init"):
        fields, items, errors = parse_request(read(args.file))
        if args.cmd == "check":
            if args.json:
                print(json.dumps({"round": fields, "items": items, "errors": errors}, indent=2))
            else:
                for e in errors:
                    print(f"ERROR: {e}")
                by_kind = {k: sum(1 for i in items if i["kind"] == k) for k in KINDS}
                print(f"Items: {len(items)} ({', '.join(f'{n} {k}' for k, n in by_kind.items() if n)})")
                print("OK: change request is complete" if not errors else f"SUMMARY: {len(errors)} errors")
            sys.exit(1 if errors else 0)
        if errors:
            for e in errors:
                print(f"ERROR: {e}")
            sys.exit(1)
        if Path(args.tracker).exists():
            print(f"ERROR: {args.tracker} exists; not overwritten")
            sys.exit(1)
        rows = [{"ID": i["id"], "Page": i["page"], "Kind": i["kind"], "Priority": i["priority"], "What": i["what"], "Status": "pending"}
                for i in items]
        Path(args.tracker).parent.mkdir(parents=True, exist_ok=True)
        Path(args.tracker).write_text(render(fields["Name"], fields, rows), encoding="utf-8")
        print(f"OK: {len(rows)} items written to {args.tracker}")
        return

    text, fields, rows = load_tracker(args.file)
    if not rows:
        print(f"ERROR: no tracker table in {args.file}")
        sys.exit(2)

    if args.cmd == "set":
        if args.status not in STATUSES:
            print(f"ERROR: status must be one of {', '.join(STATUSES)}")
            sys.exit(2)
        row = next((r for r in rows if r["ID"] == args.id), None)
        if row is None:
            print(f"ERROR: {args.id} is not in the tracker")
            sys.exit(1)
        if args.plan:
            fields["Plan"] = args.plan
        plan = Path(fields.get("Plan", "")).stem if fields.get("Plan", "") not in ("", "newest plan") else ""
        if args.task:
            # T-001 restarts in every plan: keep the plan's name with it
            row["Tasks"] = ",".join(t if ":" in t or not plan else f"{plan}:{t}" for t in args.task.split(","))
        if args.note:
            row["Note"] = args.note
        if args.status == "done" and not row.get("Tasks"):
            print(f"ERROR: {args.id} cannot be done without a task: pass --task")
            sys.exit(1)
        if args.status in ("skipped", "rejected") and not row.get("Note"):
            print(f"ERROR: {args.id} needs a --note saying why it is {args.status}")
            sys.exit(1)
        row["Status"] = args.status
        save_tracker(args.file, text, fields, rows)
        print(f"OK: {args.id} {args.status}")
        return

    counts = summary(rows)
    if args.cmd == "show":
        if args.json:
            print(json.dumps({"fields": fields, "counts": counts, "rows": rows}, indent=2))
        else:
            print(f"{len(rows)} items: " + ", ".join(f"{n} {s}" for s, n in counts.items() if n))
            for r in rows:
                print(f"{r['ID']:8} {r['Status']:9} {r['Kind']:7} {r['Page'][:24]:24} {r.get('Tasks') or '-'}")
        return

    open_rows = [r for r in rows if r["Status"] in OPEN]
    for r in open_rows:
        print(f"OPEN: {r['ID']} is {r['Status']}: {r['What'][:70]}")
    print(f"{len(rows) - len(open_rows)} of {len(rows)} items finished" + ("" if not open_rows else f", {len(open_rows)} open"))
    sys.exit(1 if open_rows else 0)


if __name__ == "__main__":
    main()
