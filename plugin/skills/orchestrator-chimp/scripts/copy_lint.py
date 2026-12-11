#!/usr/bin/env python3
"""Check the copy of an application screen against app-copy-rules.md.

Usage:
    python3 copy_lint.py <copy file or folder> [...] [--terms terms.md] [--map screen-map.md] [--json]
    python3 copy_lint.py --project <dir> [--json]       the files in <dir>/.agent/copy/

A copy file is a markdown table of every string a screen can show: State, Where, Kind, Text (the shape is in
app-copy-rules.md). A folder is searched for *.md files; a file called terms.md is the product's terms, not a screen.
The terms file is found beside the first copy file, or given with --terms. Without one, the one-term-for-one-thing checks
are skipped and no-terms is a warning.

Each finding names the file and line, the screen's "Where", the text, and says what to do. FAIL blocks the finish; WARN is a
prompt to read the string again.

Standard library only. Python 3.8 or newer.
Exit 0: no FAIL. Exit 1: a FAIL. Exit 2: bad arguments or an unreadable file.
"""
import argparse
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent

KINDS = ("title", "button", "link", "label", "helper", "placeholder", "empty", "error", "success", "toast", "loading", "tooltip", "confirm", "body")
STATES = ("all", "empty", "loading", "error", "filled")
# every rule this file can report: app-copy-rules.md names the same ones (a test holds the two together)
RULES = (
    "format", "empty-text", "no-title", "no-empty-state", "no-error-state", "no-terms", "placeholder-text", "emoji", "greeting", "interjection",
    "exclamation", "model-phrase", "soft-model-phrase", "filler", "em-dash", "not-just", "all-caps", "title-case", "punctuation", "length",
    "generic-button", "weak-button", "button-verb", "button-object", "error-vague", "error-short", "error-no-next-step", "blame", "empty-vague",
    "empty-no-next-step", "loading-text", "term-synonym", "generic-noun", "map-screen", "map-state",
)
PHRASES = ("title", "button", "link", "label", "placeholder", "tooltip")  # strings that are phrases, not sentences

# the longest a string of a kind may be, in words: (a warning above this, a failure above that)
LENGTH = {"button": (4, 6), "link": (5, 8), "title": (5, 8), "label": (4, 7), "placeholder": (6, 10), "helper": (20, 35), "error": (30, 50), "empty": (25, 40),
          "success": (12, 20), "toast": (12, 20), "tooltip": (10, 16), "loading": (6, 10), "body": (45, 80), "confirm": (45, 80)}

EMOJI = re.compile("[\U0001F300-\U0001FAFF☀-➿⭐⭕️‍]")
PLACEHOLDER = re.compile(r"\b(lorem ipsum|todo|tbd|fixme|acme|john doe|jane doe|user \d+|firstname|lastname|foobar|foo bar|your name here|example\.com|123 main st)\b", re.I)
GREETING = re.compile(r"^\s*(welcome|hello|hi|hey|good (morning|afternoon|evening))\b", re.I)
INTERJECTION = re.compile(r"\b(oops|whoops|uh[- ]?oh|yikes)\b", re.I)
MODEL = re.compile(r"\b(delve[sd]?|unlock(s|ed|ing)?|elevate[sd]?|leverag(e|es|ed|ing)|seamless(ly)?|empower(s|ed|ing)?|supercharge[sd]?|revolutioni[sz]e[sd]?|game[- ]chang(er|ing)|cutting[- ]edge|tapestry|look no further)\b|in today's|it'?s important to note", re.I)
SOFT_MODEL = re.compile(r"\b(robust|streamlin(e|es|ed|ing)|effortless(ly)?|powerful|dive in|navigate the)\b", re.I)
FILLER = re.compile(r"\b(simply|easily|very|really|actually|basically|kindly)\b|in order to", re.I)
NOT_JUST = re.compile(r"\bnot (just|only)\b.*\bbut\b|\bmore than just\b", re.I)
GENERIC_BUTTON = {"submit", "ok", "okay", "yes", "no", "click here", "here", "go", "more", "read more"}
WEAK_BUTTON = {"confirm", "done", "proceed", "learn more"}
ONE_WORD_OK = {"save", "cancel", "retry", "close", "back", "next", "edit", "copy", "download", "search", "reset", "clear", "apply", "undo", "redo", "refresh"}
VERBS = set("""add apply approve archive ask assign attach back block browse build buy cancel change check choose clear close collapse combine compare
configure confirm connect continue convert copy create customize decline delete deny deploy disable discard dismiss download draft duplicate edit
enable enter expand explore export fetch filter find fix fork generate get give go hide import insert install invite join keep leave link load log
make mark merge move name next open order paste pause pick pin play post preview publish pull push read redo refresh reject reload remove rename reorder
replace reply report request reset resolve restore resume retry reveal review revert run save search select send set share show sign skip sort split
start stop submit subscribe switch sync take test toggle track transfer trim try turn undo unlink unpin update upgrade upload use validate verify view
visit watch write""".split())
ERROR_VAGUE = re.compile(r"^\s*(something went wrong|an error (has )?occurred|error|failed|invalid( input)?|unknown error|unexpected error|an unexpected error occurred|please try again)[.!]?\s*$", re.I)
ERROR_STEP = re.compile(r"\b(try|check|retry|reload|refresh|choose|select|enter|add|remove|wait|contact|use|make sure|upload|sign in|reconnect|free up|clear|delete|download|open|reduce|shorten|rename|fix|update|restore|restart|install|allow|turn on|turn off)\b", re.I)
BLAME = re.compile(r"\b(you entered|you typed|you failed|your mistake|you did(n't| not)|you forgot|you must have)\b", re.I)
EMPTY_VAGUE = re.compile(r"^\s*(no data( yet| available)?|nothing (here|to show|yet)( yet)?|no results( found)?|empty|no items?( yet)?|no (records|entries)( yet)?)[.!]?\s*$", re.I)
EMPTY_STEP = re.compile(r"\b(start|create|add|connect|import|invite|new|upload|write|build|try|choose|select|run|fork|open|begin|set up)\b", re.I)
LOADING_TEXT = re.compile(r"\bplease wait\b", re.I)
GENERIC_NOUN = re.compile(r"\b(items?|records?|entry|entries|elements?|stuff|things?)\b", re.I)


# ----------------------------------------------------------------------------------------------------- the rules file
def rule_ids_and_fixes(path=None):
    """{rule id: the 'Instead' text} from app-copy-rules.md, found beside this script or in a skill's references/."""
    candidates = [path] if path else [HERE / "app-copy-rules.md", HERE.parent / "references" / "app-copy-rules.md"]
    for candidate in candidates:
        if candidate and Path(candidate).is_file():
            found = {}
            for line in Path(candidate).read_text(encoding="utf-8").splitlines():
                m = re.match(r"^\| `([a-z-]+)` \| ([A-Z, ]+?) \| (.*?) \| (.*?) \|$", line)
                if m:
                    found[m.group(1)] = m.group(4).strip()
            return found
    return {}


# --------------------------------------------------------------------------------------------------------- reading
def split_row(line):
    cells = re.split(r"(?<!\\)\|", line.strip())
    return [c.replace("\\|", "|").strip() for c in cells[1:-1]] if line.strip().startswith("|") else None


def read_copy(path):
    """Rows of a copy file: [{state, where, kind, text, line}], and the format faults found while reading."""
    rows, problems, saw_table = [], [], False
    lines = path.read_text(encoding="utf-8").splitlines()
    for number, line in enumerate(lines, 1):
        cells = split_row(line)
        if cells is None:
            continue
        if all(re.fullmatch(r":?-{2,}:?", c) for c in cells if c):
            saw_table = True
            continue
        if [c.lower() for c in cells] == ["state", "where", "kind", "text"]:
            saw_table = True
            continue
        if len(cells) != 4:
            problems.append((number, "a row of the copy table needs four cells: State, Where, Kind, Text"))
            continue
        state, where, kind, text = cells
        if state.lower() not in STATES:
            problems.append((number, f'the state "{state}" is not one of {", ".join(STATES)}'))
            continue
        if kind.lower() not in KINDS:
            problems.append((number, f'the kind "{kind}" is not one of {", ".join(KINDS)}'))
            continue
        rows.append({"state": state.lower(), "where": where, "kind": kind.lower(), "text": text, "line": number})
    if not saw_table:
        problems.append((1, "there is no copy table: State, Where, Kind, Text"))
    return rows, problems


def read_terms(path):
    """({banned word: the term that replaces it}, the defined terms, the phrases to keep as they are)."""
    banned, terms, keep = {}, set(), []
    for line in path.read_text(encoding="utf-8").splitlines():
        cells = split_row(line)
        if cells and len(cells) >= 2 and not all(re.fullmatch(r":?-{2,}:?", c) for c in cells if c) and cells[0].lower() != "term":
            terms.add(cells[0].lower())
            for word in re.split(r"[,;]", cells[1]):
                if word.strip():
                    banned[word.strip().lower()] = cells[0]
        m = re.match(r"^keep:\s*(.+)$", line.strip(), re.I)
        if m:
            keep += [k.strip() for k in m.group(1).split(",") if k.strip()]
    return banned, terms, keep


# --------------------------------------------------------------------------------------------------------- linting
def words(text):
    return re.findall(r"[A-Za-z0-9][A-Za-z0-9'’-]*", text)


def lint_string(row, terms):
    """The findings for one string: [(rule, level, message)]."""
    banned, defined, keep = terms
    text, kind = row["text"], row["kind"]
    out = []
    add = lambda rule, level, message: out.append((rule, level, message))
    if not text.strip():
        return [("empty-text", "FAIL", "the string has no text")]
    shown = text
    for k in keep:
        shown = re.sub(re.escape(k), " ", shown, flags=re.I)
    w = words(shown)
    n = len(w)

    if EMOJI.search(text):
        add("emoji", "FAIL", "has an emoji")
    if PLACEHOLDER.search(text):
        add("placeholder-text", "FAIL", f'is placeholder text: "{PLACEHOLDER.search(text).group(0)}"')
    if kind == "title" and GREETING.search(text):
        add("greeting", "FAIL", "greets: a title is a noun")
    if INTERJECTION.search(text):
        add("interjection", "FAIL", f'says "{INTERJECTION.search(text).group(0)}"')
    if "!" in text:
        add("exclamation", "FAIL" if kind in ("title", "button", "error") else "WARN", "has an exclamation mark")
    if MODEL.search(text):
        add("model-phrase", "FAIL", f'uses "{MODEL.search(text).group(0)}"')
    if SOFT_MODEL.search(text):
        add("soft-model-phrase", "WARN", f'uses "{SOFT_MODEL.search(text).group(0)}"')
    filler = FILLER.search(text)
    if filler:
        add("filler", "WARN", f'has the filler "{filler.group(0)}"')
    elif kind in ("error", "button") and re.search(r"\bplease\b", text, re.I):
        add("filler", "WARN", 'has "please"')
    if "—" in text or "–" in text:
        add("em-dash", "WARN", "has a long dash")
    if NOT_JUST.search(text):
        add("not-just", "WARN", 'uses "not just ... but"')
    caps = [x for x in w if len(x) >= 6 and x.isalpha() and x.isupper()]
    if caps:
        add("all-caps", "FAIL", f'has "{caps[0]}" in capitals')
    alpha = [x for x in w if x[0].isalpha()]
    if kind in ("title", "button", "link", "label") and len(alpha) >= 3 and all(x[0].isupper() for x in alpha[1:]) and not all(x.isupper() for x in alpha[1:]):
        add("title-case", "WARN", "starts every word with a capital: use sentence case")
    ends_stop = text.rstrip().endswith(".")
    if kind in PHRASES and ends_stop:
        add("punctuation", "WARN", "is a phrase and ends with a full stop")
    if kind not in PHRASES and n >= 4 and not text.rstrip().endswith((".", "?", "…", ":")) and "!" not in text:
        add("punctuation", "WARN", "is a sentence and has no full stop")
    soft, hard = LENGTH.get(kind, (45, 80))
    if n > hard:
        add("length", "FAIL", f"is {n} words: a {kind} stays under {soft + 1}")
    elif n > soft:
        add("length", "WARN", f"is {n} words: a {kind} stays under {soft + 1}")
    low = text.strip().rstrip(".").lower()
    if kind in ("button", "link"):
        if low in GENERIC_BUTTON:
            add("generic-button", "FAIL", f'"{text}" says nothing about what happens')
        elif low in WEAK_BUTTON:
            add("weak-button", "WARN", f'"{text}" does not name what happens')
        elif kind == "button" and alpha:
            first = alpha[0].lower()
            if first not in VERBS and first != "new":
                add("button-verb", "WARN", "does not start with a verb")
            elif n == 1 and first not in ONE_WORD_OK:
                add("button-object", "WARN", "is a verb with no object")
    if kind == "error":
        if ERROR_VAGUE.match(text):
            add("error-vague", "FAIL", "does not say what happened")
        else:
            if n < 6:
                add("error-short", "WARN", "is short: say what happened and what to do")
            if not ERROR_STEP.search(text):
                add("error-no-next-step", "WARN", "gives no step to take")
        if BLAME.search(text):
            add("blame", "WARN", "blames the person")
    if kind == "empty":
        if EMPTY_VAGUE.match(text):
            add("empty-vague", "FAIL", "does not say what is missing or what to do")
        elif not EMPTY_STEP.search(text):
            add("empty-no-next-step", "WARN", "gives no next step")
    if kind == "loading" and LOADING_TEXT.search(text):
        add("loading-text", "WARN", "waits in words: a skeleton in the final layout needs none")
    for word, term in banned.items():
        if re.search(rf"\b{re.escape(word)}(s|es)?\b", shown, re.I):
            add("term-synonym", "FAIL", f'says "{word}": the term is "{term}"')
    for m in GENERIC_NOUN.finditer(shown):
        base = m.group(0).lower()
        if not any(base.startswith(t.rstrip("s")) or t.startswith(base.rstrip("s")) for t in defined):
            add("generic-noun", "WARN", f'says "{m.group(0)}": name the thing')
            break
    return out


def lint_file(path, terms, have_terms):
    """The findings for a copy file: [{file, line, where, text, rule, level, message}]."""
    rows, problems = read_copy(path)
    found = []
    base = {"file": str(path)}
    for number, message in problems:
        found.append({**base, "line": number, "where": "", "text": "", "rule": "format", "level": "FAIL", "message": message})
    for row in rows:
        for rule, level, message in lint_string(row, terms):
            found.append({**base, "line": row["line"], "where": row["where"], "text": row["text"], "rule": rule, "level": level, "message": message})
    if rows:
        kinds = {r["kind"] for r in rows}
        for rule, level, kind, message in (("no-title", "FAIL", "title", "has no string of kind title"), ("no-empty-state", "WARN", "empty", "has no string of kind empty"), ("no-error-state", "WARN", "error", "has no string of kind error")):
            if kind not in kinds:
                found.append({**base, "line": 1, "where": "the screen", "text": "", "rule": rule, "level": level, "message": message})
    if not have_terms:
        found.append({**base, "line": 1, "where": "the screen", "text": "", "rule": "no-terms", "level": "WARN", "message": "has no terms file beside it"})
    return found


def read_map(path):
    """{screen name: its states} from a screen map's table (columns Screen and States, among others)."""
    screens, header = {}, None
    for line in path.read_text(encoding="utf-8").splitlines():
        cells = split_row(line)
        if cells is None:
            header = None
        elif header is None:
            header = [c.lower() for c in cells]
        elif "screen" in header and "states" in header and not all(re.fullmatch(r":?-{2,}:?", c) for c in cells if c):
            row = dict(zip(header, cells))
            screens[row.get("screen", "").strip("`")] = [s.strip() for s in row.get("states", "").split(",")]
    return screens


def against_map(map_path, files):
    """Every screen of the map has its copy file, with words for its empty and error states."""
    screens = read_map(map_path)
    found = []
    add = lambda file, rule, level, message: found.append({"file": str(file), "line": 1, "where": "the screen", "text": "", "rule": rule, "level": level, "message": message})
    by_name = {f.stem: f for f in files}
    if not screens:
        add(map_path, "map-screen", "FAIL", "lists no screen")
    for name, states in screens.items():
        file = by_name.get(name)
        if not file:
            add(map_path, "map-screen", "FAIL", f'has the screen "{name}", which has no copy file {name}.md')
            continue
        rows, _ = read_copy(file)
        for state in ("empty", "error"):
            if state in states and not any(state in (r["state"], r["kind"]) for r in rows):
                add(file, "map-state", "FAIL", f"has no words for the {state} state, which the screen map lists")
    for name, file in by_name.items():
        if screens and name not in screens:
            add(file, "map-screen", "WARN", "is not a screen of the screen map")
    return found


def collect(paths):
    files = []
    for p in paths:
        p = Path(p)
        if p.is_dir():
            files += sorted(f for f in p.rglob("*.md") if f.name != "terms.md")
        elif p.is_file():
            files.append(p)
        else:
            raise FileNotFoundError(str(p))
    return files


def main(argv=None):
    ap = argparse.ArgumentParser(description="Check application copy against app-copy-rules.md.")
    ap.add_argument("paths", nargs="*", help="copy files, or folders of them")
    ap.add_argument("--project", help="check the copy of a project: every file in <project>/.agent/copy/ (nothing there is not a fault)")
    ap.add_argument("--terms", help="the terms file (default: terms.md beside the first copy file)")
    ap.add_argument("--map", help="a screen map: every screen in it has a copy file with words for its states")
    ap.add_argument("--json", action="store_true", help="print the findings as JSON")
    args = ap.parse_args(argv)
    if args.project:
        folder = Path(args.project) / ".agent" / "copy"
        if not folder.is_dir() or not collect([folder]):
            print(json.dumps({"files": [], "faults": [], "fails": 0, "warns": 0}) if args.json else "SUMMARY 0 FAIL, 0 WARN (no copy files)\nPASS")
            return 0
        args.paths = [str(folder)]
    elif not args.paths:
        ap.error("give a copy file or folder, or --project")
    try:
        files = collect(args.paths)
    except FileNotFoundError as error:
        print(f"copy_lint: {error} does not exist", file=sys.stderr)
        return 2
    if not files:
        print("copy_lint: no copy file found", file=sys.stderr)
        return 2
    terms_path = Path(args.terms) if args.terms else files[0].parent / "terms.md"
    have_terms = terms_path.is_file()
    try:
        terms = read_terms(terms_path) if have_terms else ({}, set(), [])
        found = [f for file in files for f in lint_file(file, terms, have_terms)]
        if args.map:
            found += against_map(Path(args.map), files)
    except (OSError, UnicodeDecodeError) as error:
        print(f"copy_lint: {error}", file=sys.stderr)
        return 2
    fixes = rule_ids_and_fixes()
    for f in found:
        f["how"] = fixes.get(f["rule"], "")
        # the names the finish gate reads
        f["check"] = f["rule"]
        f["what"] = (f'"{f["text"]}" ' if f["text"] else "") + f["message"]
    fails = sum(f["level"] == "FAIL" for f in found)
    if args.json:
        print(json.dumps({"files": [str(f) for f in files], "faults": found, "fails": fails, "warns": len(found) - fails}, indent=2))
    else:
        for f in sorted(found, key=lambda f: (f["level"] != "FAIL", f["file"], f["line"])):
            text = f' "{f["text"]}"' if f["text"] else ""
            print(f'{f["level"]} {f["rule"]}: {Path(f["file"]).name}:{f["line"]} {f["where"]}{text} {f["message"]}')
            if f["how"]:
                print(f'  Instead: {f["how"]}')
        print(f"SUMMARY {fails} FAIL, {len(found) - fails} WARN ({len(files)} files)")
        print("FAIL" if fails else "PASS")
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main())
