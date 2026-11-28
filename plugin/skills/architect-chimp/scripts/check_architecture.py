#!/usr/bin/env python3
"""Check that an architecture document's tables and diagrams agree.

Usage:
    python3 check_architecture.py <architecture.md> [--spec <spec.md>] [--diagrams-only]

Checks (errors fail the run, warnings do not):
    - every section is there, and no <placeholder> or HTML comment is left
    - component IDs are unique; app, store and service components name a requirement that exists
    - every diagram node is a documented component
    - the Data flow diagram and the Data flows table show the same pairs
    - flows with personal data say how it is protected
    - every service has a choice with an alternative, and a setup item for the human
    - a price or limit is not stated as unverified
    - code architecture has a pattern and rules that can be checked

It does not fully check Mermaid syntax, and it cannot judge the design.

Standard library only. Python 3.8 or newer.
Exit 0: no errors. Exit 1: errors found. Exit 2: bad arguments or unreadable file.
"""
import argparse
import re
import sys
from pathlib import Path

DIAGRAMS = ("system context", "deployment", "data flow")
BASE_SECTIONS = ("summary", "components") + DIAGRAMS + ("data flows",)
DESIGN_SECTIONS = ("service choices", "code architecture", "setup the human does", "risks and open questions")
KINDS = ("actor", "external", "app", "store", "service")

HEADING_RE = re.compile(r"^(#{1,6})\s+(.*?)\s*$")
COMPONENT_RE = re.compile(r"^C\d+$")
REQ_RE = re.compile(r"\b(?:NFR|FR)-\d+\b")
PLACEHOLDER_RE = re.compile(r"<(?!br\s*/?>)[A-Za-z\"][^<>\n]*>")
ARROW_RE = re.compile(r"\s*(?:<)?(?:-{2,}|={2,}|-\.+-)(?:>|[xo](?=\s))?\s*")
AMOUNT_RE = re.compile(
    r"[$€£₹]\s?\d|\b\d[\d,.]*\s?(?:usd|eur|inr|dollars?)\b|\bfree tier\b|\bper (?:month|hour|request)\b[^|]*\d|"
    r"\d[^|]*\bper (?:month|hour|request)\b",
    re.I,
)


def read(path):
    try:
        return Path(path).read_text(encoding="utf-8")
    except (OSError, UnicodeDecodeError) as exc:
        print(f"ERROR: cannot read {path}: {exc}")
        sys.exit(2)


def parse_sections(text):
    """Return a list of dicts: level, title, line, body (list of (line_no, text))."""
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


def named(sections, name, level=2):
    return next((s for s in sections if s["level"] == level and s["title"].lower() == name), None)


def cells(line):
    return [c.strip() for c in re.split(r"(?<!\\)\|", line.strip().strip("|"))]


def table(section):
    """Return the rows of every table in a section as dicts keyed by lower-case header."""
    rows, header, fenced = [], None, False
    for no, line in section["body"] if section else []:
        if line.lstrip().startswith(("```", "~~~")):
            fenced = not fenced
        if fenced or not line.strip().startswith("|"):
            header = None
            continue
        c = cells(line)
        if header is None:
            header = [x.lower() for x in c]
        elif not all(re.fullmatch(r":?-{2,}:?", x) for x in c if x):
            row = dict(zip(header, c))
            row["_line"] = no
            rows.append(row)
    return rows


def mermaid_blocks(section):
    blocks, current = [], None
    for no, line in section["body"]:
        stripped = line.strip()
        if current is None and re.match(r"(```|~~~)\s*mermaid\b", stripped):
            current = []
        elif current is not None and stripped.startswith(("```", "~~~")):
            blocks.append(current)
            current = None
        elif current is not None:
            current.append((no, stripped))
    return blocks


def edges_and_nodes(line):
    """Return (node tokens, edge pairs) for one line of a flowchart."""
    s = re.sub(r'"[^"]*"', "", line)
    s = re.sub(r"\|[^|]*\|", " ", s)
    s = re.sub(r":::\w+", "", s)
    previous = None
    while previous != s:  # drop shape brackets from the inside out
        previous = s
        s = re.sub(r"\[[^\[\]()]*\]|\([^\[\]()]*\)|\{[^{}\[\]()]*\}", "", s)
    groups = [[t for t in re.split(r"[&;\s]+", part) if t] for part in ARROW_RE.split(s)]
    pairs = [(a, b) for left, right in zip(groups, groups[1:]) for a in left for b in right]
    return [t for g in groups for t in g], pairs


def requirements_in(sections):
    found = {}
    for s in sections:
        for row in table(s):
            first = row.get("id", "")
            if not REQ_RE.fullmatch(first):
                continue
            if any(str(row.get(k, "")).lower().startswith("not applicable") for k in ("requirement", "target and load")):
                continue
            found[first] = row.get("priority", "").lower()
    return found


def main():
    ap = argparse.ArgumentParser(description="Check an architecture document.")
    ap.add_argument("document")
    ap.add_argument("--spec", help="the spec the design was made from")
    ap.add_argument("--diagrams-only", action="store_true", help="check components, diagrams and flows only")
    args = ap.parse_args()

    text = read(args.document)
    sections = parse_sections(text)
    errors, warnings = [], []
    err = lambda no, msg: errors.append(f"ERROR line {no}: {msg}")
    warn = lambda no, msg: warnings.append(f"WARN  line {no}: {msg}")

    wanted = BASE_SECTIONS if args.diagrams_only else BASE_SECTIONS + DESIGN_SECTIONS
    for name in wanted:
        if not named(sections, name):
            errors.append(f"ERROR: missing section: ## {name.capitalize()}")

    for no, line in enumerate(text.splitlines(), 1):
        plain = re.sub(r"`[^`]*`", "", line)
        if "<!--" in plain:
            err(no, "HTML comment left in the document")
        m = PLACEHOLDER_RE.search(plain)
        if m:
            err(no, f"placeholder left: {m.group(0)[:60]}")

    # Requirements
    own = named(sections, "requirements")
    required = requirements_in(parse_sections(read(args.spec))) if args.spec else {}
    if not required and own:
        required = requirements_in([own])

    # Components
    components = {}
    for row in table(named(sections, "components")):
        cid, no = row.get("id", ""), row["_line"]
        if not COMPONENT_RE.match(cid):
            err(no, f"component ID must look like C1, found {cid!r}")
            continue
        if cid in components:
            err(no, f"duplicate component {cid}")
            continue
        kind = row.get("kind", "").strip("`").lower()
        if kind not in KINDS:
            err(no, f"{cid}: kind must be one of {', '.join(KINDS)}")
        reqs = REQ_RE.findall(row.get("requirements", ""))
        if kind in ("app", "store", "service") and not reqs and not args.diagrams_only:
            err(no, f"{cid}: names no requirement. Remove it, or say which requirement needs it")
        for r in reqs:
            if required and r not in required:
                err(no, f"{cid}: {r} is not a requirement in the source")
        components[cid] = {"kind": kind, "reqs": reqs, "line": no}
    if not components:
        errors.append("ERROR: no components found")
    if not args.diagrams_only:
        used = {r for c in components.values() for r in c["reqs"]}
        for r, priority in required.items():
            if priority == "must" and r not in used:
                warnings.append(f"WARN : must requirement {r} is not served by any component")

    # Diagrams
    drawn, flow_edges = set(), {}
    for name in DIAGRAMS:
        section = named(sections, name)
        if not section:
            continue
        blocks = mermaid_blocks(section)
        if not blocks:
            if not any(re.match(r"\s*Not applicable:\s*\S", l) for _, l in section["body"]):
                err(section["line"], f"{section['title']}: needs a mermaid block or 'Not applicable: reason'")
            continue
        for block in blocks:
            lines = [(no, l) for no, l in block if l and not l.startswith("%%")]
            if not lines or not re.match(r"(flowchart|graph)\s+(LR|RL|TB|TD|BT)\b", lines[0][1]):
                err(lines[0][0] if lines else section["line"], "diagram must start with 'flowchart LR' or 'flowchart TB'")
                continue
            for no, line in lines[1:]:
                if re.match(r"(subgraph\b|end$|direction\b|classDef\b|class\b|style\b|linkStyle\b)", line):
                    continue
                nodes, pairs = edges_and_nodes(line)
                for node in nodes:
                    if node in components:
                        drawn.add(node)
                    else:
                        err(no, f"diagram node {node!r} is not in the Components table")
                if name == "data flow":
                    for pair in pairs:
                        flow_edges.setdefault(pair, no)
    for cid, c in components.items():
        if cid not in drawn:
            warn(c["line"], f"{cid} appears in no diagram")

    # Data flows
    rows = {}
    for row in table(named(sections, "data flows")):
        fid, no = row.get("id", ""), row["_line"]
        if fid.lower() == "none":
            continue
        pair = (row.get("from", ""), row.get("to", ""))
        rows.setdefault(pair, no)
        for end in pair:
            if end not in components:
                err(no, f"{fid}: {end!r} is not a component")
        personal = row.get("personal data", "").lower()
        if personal not in ("yes", "no"):
            err(no, f"{fid}: 'Personal data' must be yes or no")
        elif personal == "yes" and row.get("protection", "").strip().lower() in ("", "-", "none"):
            err(no, f"{fid}: carries personal data but states no protection")
    for pair, no in rows.items():
        if flow_edges and pair not in flow_edges:
            err(no, f"data flow {pair[0]} to {pair[1]} has no edge in the Data flow diagram")
    for pair, no in flow_edges.items():
        if pair not in rows and all(p in components for p in pair):
            err(no, f"data flow {pair[0]} to {pair[1]} has no row in the Data flows table")

    services = [cid for cid, c in components.items() if c["kind"] == "service"]
    if not args.diagrams_only:
        choices = {}
        for row in table(named(sections, "service choices")):
            cid, no = row.get("component", ""), row["_line"]
            choices[cid] = no
            if cid not in services:
                err(no, f"{cid!r} has a service choice but is not a service component")
            for column in ("choice", "alternative", "why", "cost driver", "checked"):
                if row.get(column, "").strip() in ("", "-"):
                    err(no, f"{cid}: '{column.capitalize()}' is empty")
            checked = row.get("checked", "")
            sourced = re.search(r"https?://\S+", checked) and re.search(r"\d{4}-\d{2}-\d{2}", checked)
            if checked and not sourced and checked.strip("`").lower() != "unverified":
                err(no, f"{cid}: 'Checked' must be a documentation URL with a date, or unverified")
            amount = AMOUNT_RE.search(" | ".join(row.get(k, "") for k in ("choice", "why", "cost driver")))
            if amount and not sourced:
                err(no, f"{cid}: states a price or limit but is unverified")

        setup = {c for row in table(named(sections, "setup the human does"))
                 for c in re.findall(r"\bC\d+\b", row.get("component", ""))}
        for cid in services:
            no = components[cid]["line"]
            if cid not in choices:
                err(no, f"{cid}: service has no row under Service choices")
            if cid not in setup:
                err(no, f"{cid}: service has no item under Setup the human does")

        code = named(sections, "code architecture")
        if code:
            if not any(re.match(r"\s*Pattern:\s*\S", l) for _, l in code["body"]):
                err(code["line"], "Code architecture needs a 'Pattern:' line")
            rules = table(named(sections, "rules", level=3))
            if not rules:
                err(code["line"], "Code architecture needs at least one row under '### Rules'")
            for row in rules:
                if row.get("how to check", "").strip() in ("", "-"):
                    err(row["_line"], f"{row.get('id', 'rule')}: 'How to check' is empty")

    for line in errors + warnings:
        print(line)
    print(
        f"SUMMARY: {len(errors)} errors, {len(warnings)} warnings | {len(components)} components, "
        f"{len(services)} services, {len(rows)} data flows, {len(required)} requirements"
    )
    if errors:
        sys.exit(1)
    print("OK: architecture passes all checks")


if __name__ == "__main__":
    main()
