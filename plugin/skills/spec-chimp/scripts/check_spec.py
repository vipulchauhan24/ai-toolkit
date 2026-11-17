#!/usr/bin/env python3
"""Check a finished spec against the spec template.

Usage:
    python3 check_spec.py <spec.md> [--template <spec-template.md>]

Checks (errors fail the run, warnings do not):
    - every heading of the template is present, and none is empty
    - no HTML comment and no <placeholder> is left
    - every "Undecided" points at a question row (Q-n) in section 9.1
    - every Q-n, FR-n, NFR-n, G-n, EC-n and R-n that is used is defined, and none is defined twice
    - every functional requirement has a priority and acceptance criteria
    - every non-functional requirement has a target
    - every risk row's RPN equals severity x occurrence x detection difficulty
    - every section 4.3 block is either filled or marked "Not applicable"

Standard library only. Python 3.8 or newer.
Exit 0: no errors. Exit 1: errors found. Exit 2: bad arguments or unreadable file.
"""
import argparse
import re
import sys
from pathlib import Path

ID_RE = re.compile(r"\b(?:NFR|FR|EC|G|R|Q)-\d+\b")
ID_DEF_RE = re.compile(r"^(?:NFR|FR|EC|G|R|Q)-\d+$")
HEADING_RE = re.compile(r"^(#{1,6})\s+(.*?)\s*$")
PLACEHOLDER_RE = re.compile(r"<(?!br\s*/?>)[A-Za-z][^<>\n]*>")
UNDECIDED_RE = re.compile(r'(?<!")\bUndecided\b(?!")(?!\s*\(Q-\d+)', re.IGNORECASE)
NA_NO_REASON_RE = re.compile(r'(?<!")Not applicable(?!")(?!\s*:\s*\S)', re.IGNORECASE)
PRIORITIES = {"must", "should", "could"}


def read(path):
    try:
        return Path(path).read_text(encoding="utf-8")
    except (OSError, UnicodeDecodeError) as exc:
        print(f"ERROR: cannot read {path}: {exc}")
        sys.exit(2)


def split_lines(text):
    """Return (line_no, text, in_fence) for every line."""
    out, fenced = [], False
    for no, line in enumerate(text.splitlines(), 1):
        if line.lstrip().startswith(("```", "~~~")):
            fenced = not fenced
            out.append((no, line, True))
            continue
        out.append((no, line, fenced))
    return out


def strip_code(line):
    return re.sub(r"`[^`]*`", "", line)


def parse_sections(text):
    """Return a list of dicts: level, title, line, body (list of (no, text))."""
    sections, current = [], None
    for no, line, fenced in split_lines(text):
        m = None if fenced else HEADING_RE.match(line)
        if m:
            current = {"level": len(m.group(1)), "title": m.group(2), "line": no, "body": []}
            sections.append(current)
        elif current is not None:
            current["body"].append((no, line))
    return sections


def norm(title):
    return re.sub(r"\s+", " ", title.strip().lower())


def cells(line):
    return [c.strip() for c in re.split(r"(?<!\\)\|", line.strip().strip("|"))]


def table_rows(section):
    """Return (header, rows) for the first table in a section; rows are (line_no, cells)."""
    header, rows, seen_sep = None, [], False
    for no, line in section["body"]:
        if not line.strip().startswith("|"):
            if header is not None and seen_sep:
                break
            continue
        c = cells(line)
        if header is None:
            header = c
        elif not seen_sep and all(re.fullmatch(r":?-{2,}:?", x) for x in c if x):
            seen_sep = True
        elif seen_sep:
            rows.append((no, c))
    return header or [], rows


def find(sections, prefix):
    for s in sections:
        if norm(s["title"]).startswith(prefix):
            return s
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("spec")
    ap.add_argument("--template", default=str(Path(__file__).resolve().parent.parent / "references" / "spec-template.md"))
    args = ap.parse_args()

    spec_text = read(args.spec)
    tpl_text = read(args.template)
    spec = parse_sections(spec_text)
    tpl = parse_sections(tpl_text)

    errors, warnings = [], []
    err = lambda no, msg: errors.append(f"ERROR line {no}: {msg}")
    warn = lambda no, msg: warnings.append(f"WARN  line {no}: {msg}")

    # 1. Headings present and not empty.
    have = {norm(s["title"]) for s in spec}
    for t in tpl:
        if t["level"] > 1 and norm(t["title"]) not in have:
            errors.append(f"ERROR: missing heading: {'#' * t['level']} {t['title']}")
    for i, s in enumerate(spec):
        has_body = any(l.strip() for _, l in s["body"])
        nxt = spec[i + 1] if i + 1 < len(spec) else None
        has_child = nxt is not None and nxt["level"] > s["level"]
        if not has_body and not has_child and s["level"] > 1:
            err(s["line"], f"empty section: {s['title']}")

    # 2. Comments, placeholders, bare Undecided, Not applicable without a reason.
    open_q = find(spec, "9.1")
    q_range = set()
    if open_q:
        q_range = {no for no, _ in open_q["body"]}
    in_comment = False
    for no, line, fenced in split_lines(spec_text):
        if fenced:
            continue
        if "<!--" in line or in_comment:
            err(no, "HTML comment left in the spec")
            in_comment = "-->" not in line
            continue
        plain = strip_code(line)
        for m in PLACEHOLDER_RE.finditer(plain):
            err(no, f"placeholder left: {m.group(0)[:60]}")
        if no in q_range:
            continue
        if UNDECIDED_RE.search(plain):
            err(no, 'bare "Undecided": write it as "Undecided (Q-n)" and add row Q-n to 9.1')
        if NA_NO_REASON_RE.search(plain):
            warn(no, '"Not applicable" without a reason: write "Not applicable: <reason>"')

    # 3. IDs: defined once, every use defined.
    defined = {}
    for s in spec:
        _, rows = table_rows(s)
        for no, c in rows:
            if c and ID_DEF_RE.match(c[0]):
                if c[0] in defined:
                    err(no, f"duplicate ID {c[0]} (first defined on line {defined[c[0]]})")
                else:
                    defined[c[0]] = no
    used = {}
    for no, line, fenced in split_lines(spec_text):
        if fenced:
            continue
        for m in ID_RE.finditer(strip_code(line)):
            used.setdefault(m.group(0), no)
    for i, no in sorted(used.items(), key=lambda x: x[1]):
        if i not in defined:
            err(no, f"{i} is used but not defined in any table")
    for i, no in defined.items():
        if i.startswith("Q-") and i not in used_outside(spec_text, i, no):
            warn(no, f"{i} is a question no line points at")

    # 4. Functional requirements.
    fr = find(spec, "3.1")
    fr_count = 0
    if fr:
        header, rows = table_rows(fr)
        for no, c in rows:
            if not c or not c[0].startswith("FR-"):
                continue
            fr_count += 1
            if len(c) < 5:
                err(no, f"{c[0]}: row has {len(c)} columns, expected 5")
                continue
            prio = c[2].strip().lower()
            if prio not in PRIORITIES and not re.match(r"undecided \(q-\d+", prio):
                err(no, f"{c[0]}: priority must be must, should or could (or Undecided (Q-n)), found {c[2]!r}")
            if not c[3].strip():
                err(no, f"{c[0]}: acceptance criteria are empty")
            elif not re.search(r"\b(given|then|when|shall|within|under|at least|at most|exactly|returns?)\b|\d|undecided", c[3], re.I):
                warn(no, f"{c[0]}: acceptance criteria may not be testable")
    else:
        pass

    # 5. Non-functional requirements.
    nfr = find(spec, "3.2")
    nfr_count = 0
    if nfr:
        _, rows = table_rows(nfr)
        for no, c in rows:
            if not c or not c[0].startswith("NFR-"):
                continue
            nfr_count += 1
            if len(c) < 5:
                err(no, f"{c[0]}: row has {len(c)} columns, expected 5")
            elif not c[3].strip():
                err(no, f"{c[0]}: target is empty (write a number, or Not applicable: <reason>)")

    # 6. Risk register arithmetic.
    risk = find(spec, "6.1")
    risk_count = 0
    if risk:
        _, rows = table_rows(risk)
        for no, c in rows:
            if not c or not c[0].startswith("R-") or len(c) < 8:
                continue
            risk_count += 1
            try:
                s_, o_, d_, rpn = (int(c[i]) for i in (4, 5, 6, 7))
            except ValueError:
                err(no, f"{c[0]}: severity, occurrence, detection and RPN must be whole numbers")
                continue
            if not all(1 <= v <= 10 for v in (s_, o_, d_)):
                err(no, f"{c[0]}: scores must be 1 to 10")
            if s_ * o_ * d_ != rpn:
                err(no, f"{c[0]}: RPN is {rpn}, but {s_} x {o_} x {d_} = {s_ * o_ * d_}")

    # 7. Section 4.3 blocks.
    blocks = [s for s in spec if re.match(r"[a-i]\. ", norm(s["title"])) and s["level"] == 4]
    filled = 0
    for b in blocks:
        body = " ".join(l for _, l in b["body"] if l.strip())
        if re.match(r"\s*not applicable", body, re.I):
            continue
        filled += 1
    if blocks and filled == 0:
        warn(blocks[0]["line"], "every 4.3 block is Not applicable: confirm the project type")

    # 8. Open questions table.
    q_rows = 0
    if open_q:
        _, rows = table_rows(open_q)
        for no, c in rows:
            if c and c[0].startswith("Q-"):
                q_rows += 1
                if len(c) < 6 or any(not x for x in c[1:6]):
                    err(no, f"{c[0]}: question, options, decider, needed by and fallback must all be filled")

    na_count = len(re.findall(r"Not applicable", spec_text, re.I))
    for line in errors + warnings:
        print(line)
    print(
        f"SUMMARY: {len(errors)} errors, {len(warnings)} warnings | "
        f"{fr_count} functional requirements, {nfr_count} non-functional rows, "
        f"{risk_count} risks, {q_rows} open questions, "
        f"{filled} of {len(blocks)} project-type blocks filled, {na_count} Not applicable lines"
    )
    if errors:
        sys.exit(1)
    print("OK: spec passes all checks")


def used_outside(text, qid, def_line):
    """Lines (as a set of IDs found) that mention qid on a line other than its definition row."""
    hits = set()
    for no, line in enumerate(text.splitlines(), 1):
        if no != def_line and re.search(rf"\b{re.escape(qid)}\b", line):
            hits.add(qid)
    return hits


if __name__ == "__main__":
    main()
