#!/usr/bin/env python3
"""Check a Markdown file against the Google Markdown style guide.

Usage:
    python3 check_markdown.py FILE [--original ORIGINAL] [--max N] [--summary]

Lints FILE and prints one line per problem:

    FILE:LINE: fix|report: rule-id: message

  fix     a formatting-only problem that can be corrected without changing a word
  report  a problem that needs the author (wording, heading names, link targets)

With --original, FILE is also compared with ORIGINAL (the copy taken before any
edit). The comparison fails when a word changed, when front matter changed, or
when a code fence language was changed or removed. Adding a fence language is
allowed.

Never modifies any file. Uses only the Python standard library (3.8 or newer).

Exit codes:
    0  no fix-class problem left, and (with --original) no content change
    1  at least one fix-class problem, or a content change
    2  bad usage or unreadable file
"""

import argparse
import difflib
import re
import sys
from collections import Counter
from pathlib import Path

MAX_COLS = 80
VAGUE_LINK_TEXT = {"here", "link", "this", "this link", "click here", "this page",
                   "page", "read more", "more", "url", "website"}

FENCE_OPEN_RE = re.compile(r"^(\s*)(`{3,}|~{3,})(.*)$")
ATX_RE = re.compile(r"^ {0,3}(#{1,6})(?:[ \t]+(.*))?$")
ATX_NOSPACE_RE = re.compile(r"^ {0,3}(#{1,6})[^#\s]")
SETEXT_UL_RE = re.compile(r"^ {0,3}(=+|-{2,})[ \t]*$")
HR_RE = re.compile(r"^ {0,3}([-*_])([ \t]*\1){2,}[ \t]*$")
LIST_RE = re.compile(r"^(\s*)([*+-]|\d{1,9}[.)])([ \t]+(.*)|[ \t]*)$")
TABLE_SEP_RE = re.compile(r"^\s*\|?[\s:|-]*-[\s:|-]*$")
REFDEF_RE = re.compile(r"^\s{0,3}\[[^\]]+\]:\s*\S+")
MDFORMAT_OFF_RE = re.compile(r"<!--\s*mdformat\s+off\s*-->")
MDFORMAT_ON_RE = re.compile(r"<!--\s*mdformat\s+on\s*-->")
CODE_SPAN_RE = re.compile(r"`[^`\n]*`")
LINK_RE = re.compile(r"(?<!!)\[([^\]]+)\]\(([^)\s]*)[^)]*\)")
IMAGE_EMPTY_ALT_RE = re.compile(r"!\[\s*\]\(")
HTML_TAG_RE = re.compile(r"</?[A-Za-z][A-Za-z0-9-]*(?:\s[^<>]*)?/?>")
# Units that must not be split when judging whether a long line can be broken.
ATOM_RE = re.compile(
    r"!?\[[^\]]*\]\([^)]*\)|!?\[[^\]]*\]\[[^\]]*\]|`[^`\n]+`|https?://\S+|<[^<>\s]+>"
)


def fail(msg):
    print(f"check_markdown.py: ERROR: {msg}", file=sys.stderr)
    sys.exit(2)


def read_lines(path):
    p = Path(path)
    if not p.is_file():
        fail(f"file not found: {p}")
    try:
        text = p.read_text(encoding="utf-8")
    except UnicodeDecodeError:
        fail(f"{p} is not valid UTF-8")
    text = text.replace("\r\n", "\n")
    lines = text.split("\n")
    if lines and lines[-1] == "":
        lines.pop()
    return lines


def indent_of(line):
    expanded = line.expandtabs(4)
    return len(expanded) - len(expanded.lstrip(" "))


def scan(lines):
    """Classify every line. Returns (kinds, info) where info holds per-line extras."""
    n = len(lines)
    kinds = [None] * n
    info = [dict() for _ in range(n)]

    # Front matter.
    if n and lines[0].rstrip() == "---":
        for j in range(1, n):
            if lines[j].rstrip() in ("---", "..."):
                for k in range(j + 1):
                    kinds[k] = "front"
                break

    fence = None          # (char, length) while inside a fenced block
    in_comment = False
    protected = False
    in_list = False

    for i in range(n):
        if kinds[i]:
            continue
        line = lines[i]
        s = line.strip()
        prev = kinds[i - 1] if i else None

        if protected:
            kinds[i] = "prot"
            if MDFORMAT_ON_RE.search(line):
                protected = False
            continue
        if fence:
            kinds[i] = "code"
            m = re.match(r"^\s*(`{3,}|~{3,})\s*$", line)
            if m and m.group(1)[0] == fence[0] and len(m.group(1)) >= fence[1]:
                kinds[i] = "fence_close"
                fence = None
            continue
        if in_comment:
            kinds[i] = "comment"
            if "-->" in line:
                in_comment = False
            continue
        if MDFORMAT_OFF_RE.search(line):
            kinds[i] = "prot"
            protected = True
            continue

        m = FENCE_OPEN_RE.match(line)
        if m and not (m.group(2)[0] == "`" and "`" in m.group(3)):
            kinds[i] = "fence_open"
            info[i]["lang"] = m.group(3).strip()
            info[i]["indent"] = indent_of(line)
            fence = (m.group(2)[0], len(m.group(2)))
            if info[i]["indent"] == 0 and prev == "blank":
                in_list = False       # an unindented fence after a blank line ends the list
            continue

        if s == "":
            kinds[i] = "blank"
            continue

        if s.startswith("<!--"):
            kinds[i] = "comment"
            if "-->" not in s[4:]:
                in_comment = True
            continue

        m = ATX_RE.match(line)
        m2 = ATX_NOSPACE_RE.match(line)
        if m or m2:
            kinds[i] = "heading"
            mm = m or m2
            level = len(mm.group(1))
            text = (m.group(2) or "") if m else line.strip()[level:]
            text = re.sub(r"[ \t]+#+[ \t]*$", "", text).strip()
            info[i].update(level=level, text=text, nospace=bool(m2 and not m))
            in_list = False
            continue

        if SETEXT_UL_RE.match(line) and prev == "text" and not in_list:
            kinds[i] = "setext_ul"
            kinds[i - 1] = "setext_text"
            info[i]["level"] = 1 if s.startswith("=") else 2
            info[i - 1]["text"] = lines[i - 1].strip()
            in_list = False
            continue

        if HR_RE.match(line):
            kinds[i] = "hr"
            if prev == "blank" or prev is None:
                in_list = False
            continue

        if s.startswith("|"):
            kinds[i] = "table"
            continue

        m = LIST_RE.match(line)
        if m:
            kinds[i] = "list"
            marker = m.group(2)
            ind = indent_of(line)
            info[i].update(marker=marker, indent=ind)
            # Exact spacing between marker and text.
            after = line[len(m.group(1)) + len(marker):]
            spaces = len(after) - len(after.lstrip(" \t"))
            has_text = bool(after.strip())
            info[i]["spaces"] = spaces if has_text else None
            info[i]["text_col"] = ind + len(marker) + (spaces if has_text else 1)
            in_list = True
            continue

        ind = indent_of(line)
        if ind >= 4 and not in_list and prev in ("blank", "icode", None):
            kinds[i] = "icode"
            continue

        if REFDEF_RE.match(line):
            kinds[i] = "refdef"
            continue

        if re.match(r"^\s*</?[A-Za-z]", line):
            kinds[i] = "html"
            continue

        kinds[i] = "text"
        if ind == 0 and prev == "blank":
            in_list = False

    # Tables without a leading pipe: a separator row marks its header and body.
    for i in range(n):
        if kinds[i] in ("text", "table") and "|" in lines[i] and TABLE_SEP_RE.match(lines[i]):
            kinds[i] = "table"
            j = i - 1
            if j >= 0 and kinds[j] == "text" and "|" in lines[j]:
                kinds[j] = "table"
            j = i + 1
            while j < n and kinds[j] in ("text", "table") and "|" in lines[j]:
                kinds[j] = "table"
                j += 1
    return kinds, info


def lint(lines, kinds, info):
    out = []  # (line number, class, rule, message)

    def add(i, cls, rule, msg):
        out.append((i + 1, cls, rule, msg))

    n = len(lines)
    no_ws_check = {"code", "icode", "prot", "front"}

    # Whitespace.
    for i, line in enumerate(lines):
        if kinds[i] in no_ws_check or line == line.rstrip():
            continue
        nxt_text = i + 1 < n and kinds[i + 1] not in ("blank", None)
        if line.endswith("  ") and line.strip() and nxt_text:
            add(i, "fix", "trailing-whitespace",
                "two trailing spaces force a line break: end the line with a backslash instead")
        else:
            add(i, "fix", "trailing-whitespace", "trailing whitespace")

    # Headings.
    headings = []  # (line index, level, text)
    for i in range(n):
        k = kinds[i]
        if k == "setext_ul":
            add(i, "fix", "setext-heading",
                "underlined heading: use an ATX heading (#) instead")
            headings.append((i - 1, info[i]["level"], info[i - 1]["text"]))
        elif k == "heading":
            level, text = info[i]["level"], info[i]["text"]
            headings.append((i, level, text))
            if info[i]["nospace"]:
                add(i, "fix", "heading-space", "add a space after the #")
            if i > 0 and kinds[i - 1] not in ("blank", "front"):
                add(i, "fix", "heading-blank-before", "add a blank line before the heading")
            if i + 1 < n and kinds[i + 1] != "blank":
                add(i, "fix", "heading-blank-after", "add a blank line after the heading")
    if headings:
        h1 = [h for h in headings if h[1] == 1]
        if headings[0][1] != 1:
            add(headings[0][0], "report", "first-heading",
                "the first heading should be a level-one heading (the title)")
        for extra in h1[1:]:
            add(extra[0], "report", "single-h1", "only one H1 is allowed: use H2 or deeper")
        seen = {}
        for idx, _lvl, text in headings:
            key = re.sub(r"\s+", " ", text.lower()).strip()
            if not key:
                continue
            if key in seen:
                add(idx, "report", "unique-heading",
                    f'heading "{text}" repeats line {seen[key] + 1}: use a unique, descriptive name')
            else:
                seen[key] = idx

    # Code.
    prev_kind = None
    for i in range(n):
        k = kinds[i]
        if k == "fence_open" and not info[i]["lang"]:
            add(i, "fix", "fence-language", "declare the language of the code block (use text if unsure)")
        if k == "icode" and prev_kind != "icode":
            add(i, "fix", "indented-code", "indented code block: use a fenced code block")
        prev_kind = k

    # Lists.
    i = 0
    while i < n:
        if kinds[i] != "list":
            i += 1
            continue
        # A block runs until a non-blank line at indent 0 that is not a list item,
        # or a blank line followed by such a line.
        start, j, last_content = i, i, i
        while j < n:
            k = kinds[j]
            if k == "blank":
                j += 1
                continue
            if k == "fence_open" and info[j]["indent"] == 0 and kinds[j - 1] == "blank":
                break                  # an unindented fence after a blank line ends the list
            if k in ("list", "code", "fence_open", "fence_close", "icode") or indent_of(lines[j]) > 0:
                last_content = j
                j += 1
                continue
            if k in ("text", "refdef") and not (kinds[j - 1] == "blank"):
                last_content = j       # lazy continuation line
                j += 1
                continue
            break
        block = range(start, last_content + 1)
        items = [b for b in block if kinds[b] == "list"]
        simple = all(
            info[b]["indent"] == 0 for b in items
        ) and all(kinds[b] in ("list", "blank") for b in block)
        stack = []  # (marker indent, text column)
        for b in block:
            k = kinds[b]
            if k == "list":
                marker, ind = info[b]["marker"], info[b]["indent"]
                if marker in ("-", "+"):
                    add(b, "fix", "bullet-marker", f"use * for bullets, not {marker}")
                while stack and stack[-1][0] >= ind:
                    stack.pop()
                if not simple:
                    spaces = info[b]["spaces"]
                    want = max(4, len(marker) + 1) - len(marker)
                    if ind % 4:
                        add(b, "fix", "list-indent", "indent nested lists in multiples of 4 spaces")
                    elif spaces is not None and spaces != want:
                        add(b, "fix", "list-indent",
                            f"use {want} space(s) after '{marker}' so the text starts at a 4-column offset")
                # Column the item's text should start at once the marker is fixed.
                stack.append((ind, ind + max(4, len(marker) + 1) if not simple
                              else info[b]["text_col"]))
            elif k in ("text", "refdef") and stack and not simple:
                want = stack[-1][1]
                if indent_of(lines[b]) != want and indent_of(lines[b]) < want:
                    add(b, "fix", "list-indent",
                        f"wrapped list text should be indented {want} spaces")
            elif k == "fence_open" and stack:
                cols = {c for _m, c in stack}
                if info[b]["indent"] not in cols and info[b]["indent"] != 0:
                    add(b, "fix", "code-in-list",
                        "indent the code block to the list item's text so it stays in the list")
        i = last_content + 1

    # Long lines.
    exempt = {"code", "icode", "fence_open", "fence_close", "heading", "setext_ul", "table",
              "comment", "html", "prot", "front", "refdef", "hr", "blank"}
    for i in range(n):
        if kinds[i] in exempt or len(lines[i]) <= MAX_COLS:
            continue
        content = lines[i]
        m = LIST_RE.match(content)
        if m and kinds[i] == "list":
            content = (m.group(4) or "")
        masked = ATOM_RE.sub(lambda mm: re.sub(r"\s", "\x00", mm.group(0)), content)
        if len(masked.split()) < 2:
            continue
        add(i, "fix", "line-length", f"line is {len(lines[i])} characters: break it at 80 (links may run over)")

    # Links, images, HTML (report only).
    for i in range(n):
        if kinds[i] in ("code", "icode", "fence_open", "fence_close", "prot", "front", "comment"):
            continue
        plain = CODE_SPAN_RE.sub("", lines[i])
        for text, url in LINK_RE.findall(plain):
            t = text.strip().lower()
            if t in VAGUE_LINK_TEXT or t == url.lower():
                add(i, "report", "link-text", f'link text "{text}" does not say what the target is')
        if re.search(r"\]\(\.\./", plain):
            add(i, "report", "relative-link", "avoid ../ in links: use a path from the repository root")
        if IMAGE_EMPTY_ALT_RE.search(plain):
            add(i, "report", "image-alt", "image has no alt text")
        if kinds[i] != "table" and HTML_TAG_RE.search(plain):
            add(i, "report", "html", "prefer Markdown to HTML")

    out.sort(key=lambda t: (t[0], t[2]))
    return out


def words(lines, kinds, info):
    """Word list for content comparison, ignoring fence languages."""
    stripped = []
    for i, line in enumerate(lines):
        if kinds[i] == "fence_open":
            m = FENCE_OPEN_RE.match(line)
            line = (m.group(1) + m.group(2)) if m else line
        stripped.append(line)
    return re.findall(r"[^\W_]+", "\n".join(stripped))


def compare(orig_lines, new_lines):
    problems = []
    ok, oi = scan(orig_lines)
    nk, ni = scan(new_lines)

    def front(lines, kinds):
        return [ln for ln, k in zip(lines, kinds) if k == "front"]

    if front(orig_lines, ok) != front(new_lines, nk):
        problems.append("front matter changed (it must stay identical)")

    langs_o = Counter(oi[i]["lang"] for i, k in enumerate(ok) if k == "fence_open" and oi[i]["lang"])
    langs_n = Counter(ni[i]["lang"] for i, k in enumerate(nk) if k == "fence_open" and ni[i]["lang"])
    lost = langs_o - langs_n
    if lost:
        problems.append("code fence language changed or removed: " + ", ".join(sorted(lost)))

    a, b = words(orig_lines, ok, oi), words(new_lines, nk, ni)
    if a != b:
        sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
        diffs = [op for op in sm.get_opcodes() if op[0] != "equal"]
        problems.append(f"words changed ({len(diffs)} difference(s))")
        for tag, i1, i2, j1, j2 in diffs[:8]:
            ctx = " ".join(a[max(0, i1 - 3):i1])
            before = " ".join(a[i1:i2]) or "(nothing)"
            after = " ".join(b[j1:j2]) or "(nothing)"
            problems.append(f'  near "{ctx}": was "{before}", now "{after}"')
        if len(diffs) > 8:
            problems.append(f"  ... {len(diffs) - 8} more")
    return problems


def main():
    ap = argparse.ArgumentParser(description="Check a Markdown file against the Google style guide.")
    ap.add_argument("file")
    ap.add_argument("--original", help="copy of the file from before any edit; verifies no word changed")
    ap.add_argument("--max", type=int, default=60, help="most problem lines to print (default 60)")
    ap.add_argument("--summary", action="store_true", help="print counts per rule only")
    args = ap.parse_args()

    lines = read_lines(args.file)
    kinds, info = scan(lines)
    found = lint(lines, kinds, info)
    fixes = [f for f in found if f[1] == "fix"]
    reports = [f for f in found if f[1] == "report"]

    if not args.summary:
        for ln, cls, rule, msg in found[: args.max]:
            print(f"{args.file}:{ln}: {cls}: {rule}: {msg}")
        if len(found) > args.max:
            print(f"... {len(found) - args.max} more (raise --max to see them)")

    by_rule = Counter((cls, rule) for _ln, cls, rule, _m in found)
    if by_rule:
        print("by rule: " + ", ".join(f"{rule} {n} [{cls}]" for (cls, rule), n in sorted(by_rule.items())))
    print(f"{args.file}: {len(fixes)} to fix, {len(reports)} to report")

    content_changed = False
    if args.original:
        problems = compare(read_lines(args.original), lines)
        if problems:
            content_changed = True
            print("CONTENT CHANGED: this was meant to be formatting only")
            for p in problems:
                print("  " + p)
        else:
            print("content: unchanged (no word, front matter or fence language changed)")

    sys.exit(1 if fixes or content_changed else 0)


if __name__ == "__main__":
    main()
