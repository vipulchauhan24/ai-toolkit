#!/usr/bin/env python3
"""Check that a trimmed text file kept the meaning-carrying parts of the original.

Usage:
    python3 check_trim.py ORIGINAL TRIMMED

Compares the two files and prints:
  - word counts and the percentage cut
  - LOST: anything that carries meaning and is missing from the trimmed text
  - NEW WORDS: words in the trimmed text that never appear in the original

Trimming only deletes and swaps a few padded phrases, so LOST should be empty and
NEW WORDS should be a handful of short swap words such as "to", "because", "if".

Checked as hard facts (a drop is reported as LOST):
  numbers, URLs and link targets, fenced code blocks, inline code, headings,
  table rows, front matter, negations, modal verbs, conditionals, quantifiers.

Uses only the Python standard library (3.8 or newer). Never modifies either file.

Exit codes:
    0  nothing lost
    1  something was lost: restore it, or justify it in the changes file
    2  bad usage or unreadable file
"""

import re
import sys
from collections import Counter
from pathlib import Path

NEGATIONS = {"not", "no", "never", "cannot", "nor", "without", "neither", "none",
             "nothing", "nobody", "nowhere"}
MODALS = {"must", "shall", "should", "may", "might", "can", "could", "will", "would"}
CONDITIONALS = {"if", "unless", "only", "except", "until", "whether", "provided"}
QUANTIFIERS = {"all", "every", "each", "any", "both", "always", "sometimes", "often",
               "rarely", "few", "several"}

WORD_RE = re.compile(r"[^\W_]+(?:['’][^\W_]+)*", re.UNICODE)
NUMBER_RE = re.compile(r"\d+(?:[.,:/-]\d+)*%?")
URL_RE = re.compile(r"https?://[^\s)>\]\"']+")
LINK_TARGET_RE = re.compile(r"\]\(([^)\s]+)")
FENCE_RE = re.compile(r"^(```|~~~)[^\n]*\n.*?^\1[ \t]*$", re.DOTALL | re.MULTILINE)
INLINE_CODE_RE = re.compile(r"`[^`\n]+`")
HEADING_RE = re.compile(r"^#{1,6}\s+(.*\S)\s*$", re.MULTILINE)
TABLE_ROW_RE = re.compile(r"^\s*\|.*$", re.MULTILINE)


def load(path):
    p = Path(path)
    if not p.is_file():
        print(f"check_trim.py: ERROR: file not found: {p}", file=sys.stderr)
        sys.exit(2)
    try:
        return p.read_text(encoding="utf-8-sig").replace("\r\n", "\n")
    except UnicodeDecodeError:
        print(f"check_trim.py: ERROR: {p} is not valid UTF-8", file=sys.stderr)
        sys.exit(2)


def front_matter(text):
    m = re.match(r"^---\n.*?\n---[ \t]*(?:\n|$)", text, re.DOTALL)
    return m.group(0) if m else ""


def words(text):
    return [w.lower().replace("’", "'") for w in WORD_RE.findall(text)]


def is_negation(w):
    return w in NEGATIONS or w.endswith("n't")


def drops(before, after):
    """Items whose count fell, as (item, before_count, after_count)."""
    out = []
    for item, n in before.items():
        if after[item] < n:
            out.append((item, n, after[item]))
    return sorted(out, key=lambda t: str(t[0]))


def short(s, limit=70):
    s = s.replace("\n", " \\n ")
    return s if len(s) <= limit else s[: limit - 3] + "..."


def main():
    if len(sys.argv) != 3:
        print(__doc__.split("\n\n")[1].strip(), file=sys.stderr)
        sys.exit(2)
    orig, trim = load(sys.argv[1]), load(sys.argv[2])

    ow, tw = words(orig), words(trim)
    pct = 0.0 if not ow else (len(ow) - len(tw)) * 100.0 / len(ow)
    print(f"words: {len(ow)} -> {len(tw)} ({pct:.1f}% cut)")

    lost = []  # (label, [detail strings])

    def add(label, items, fmt):
        if items:
            lost.append((label, [fmt(i) for i in items]))

    fm_o, fm_t = front_matter(orig), front_matter(trim)
    if fm_o != fm_t:
        lost.append(("front matter", ["front matter was changed or removed (it must stay identical)"]))

    body_o = orig.replace(fm_o, "", 1) if fm_o else orig
    body_t = trim.replace(fm_t, "", 1) if fm_t else trim

    fences_o = Counter(m.group(0) for m in FENCE_RE.finditer(body_o))
    fences_t = Counter(m.group(0) for m in FENCE_RE.finditer(body_t))
    add("fenced code blocks", drops(fences_o, fences_t),
        lambda t: f"block changed or removed: {short(t[0])}")

    # Remove fenced code before the prose checks so code is judged only as code.
    prose_o = FENCE_RE.sub(" ", body_o)
    prose_t = FENCE_RE.sub(" ", body_t)

    add("inline code", drops(Counter(INLINE_CODE_RE.findall(prose_o)),
                             Counter(INLINE_CODE_RE.findall(prose_t))),
        lambda t: f"{t[0]}  ({t[1]} -> {t[2]})")
    add("headings", drops(Counter(HEADING_RE.findall(prose_o)),
                          Counter(HEADING_RE.findall(prose_t))),
        lambda t: f"{short(t[0])}  ({t[1]} -> {t[2]})")

    rows_o, rows_t = len(TABLE_ROW_RE.findall(prose_o)), len(TABLE_ROW_RE.findall(prose_t))
    if rows_t < rows_o:
        lost.append(("table rows", [f"table lines {rows_o} -> {rows_t} (never delete a row)"]))

    links_o = Counter(URL_RE.findall(prose_o) + LINK_TARGET_RE.findall(prose_o))
    links_t = Counter(URL_RE.findall(prose_t) + LINK_TARGET_RE.findall(prose_t))
    add("URLs and link targets", drops(links_o, links_t),
        lambda t: f"{short(t[0])}  ({t[1]} -> {t[2]})")

    nums_o = Counter(NUMBER_RE.findall(URL_RE.sub(" ", prose_o)))
    nums_t = Counter(NUMBER_RE.findall(URL_RE.sub(" ", prose_t)))
    add("numbers", drops(nums_o, nums_t), lambda t: f"{t[0]}  ({t[1]} -> {t[2]})")

    pw_o, pw_t = Counter(words(prose_o)), Counter(words(prose_t))
    def where(word):
        """Up to two places in the original where the word occurs, for quick triage."""
        hits = []
        for m in re.finditer(r"(?<![^\W_])" + re.escape(word) + r"(?![^\W_])", prose_o, re.IGNORECASE):
            a, b = max(0, m.start() - 35), min(len(prose_o), m.end() + 35)
            hits.append("..." + prose_o[a:b].replace("\n", " ") + "...")
            if len(hits) == 2:
                break
        return "; ".join(f'"{h}"' for h in hits)

    for label, test in (("negations", is_negation), ("modal verbs", MODALS.__contains__),
                        ("conditionals and 'only'", CONDITIONALS.__contains__),
                        ("quantifiers", QUANTIFIERS.__contains__)):
        before = Counter({w: n for w, n in pw_o.items() if test(w)})
        add(label, drops(before, pw_t), lambda t: f"'{t[0]}'  ({t[1]} -> {t[2]})  e.g. {where(t[0])}")

    if lost:
        print("LOST (restore each one, or justify it in the changes file):")
        for label, details in lost:
            print(f"  {label}:")
            for d in details:
                print(f"    - {d}")
    else:
        print("LOST: nothing")

    new_words = sorted(set(tw) - set(ow))
    shown = ", ".join(new_words[:40]) + (" ..." if len(new_words) > 40 else "")
    print(f"NEW WORDS ({len(new_words)}): {shown if new_words else 'none'}")
    if len(new_words) > 10:
        print("  note: many new words suggests rewriting. Trimming should only delete and swap padded phrases.")

    sys.exit(1 if lost else 0)


if __name__ == "__main__":
    main()
