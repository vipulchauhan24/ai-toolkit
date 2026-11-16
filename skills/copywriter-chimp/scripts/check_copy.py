#!/usr/bin/env python3
"""Check finished copy against the copywriter-chimp rules.

Usage:
    python3 check_copy.py <copy.md> [--humor N] [--grade N] [--allow w1,w2]
    python3 check_copy.py - [--humor N] [--grade N] [--allow w1,w2] < text   (inline mode)

File mode expects these H2 sections (case-insensitive, any order):
    Style brief, Copy, Alternates (optional), Facts, Needs confirmation
All deliverable text sits under Copy and Alternates. Labelled items are written as
"- **Headline:** text", "- **CTA:** text" and so on; labels drive the length checks.
Each fact is a bullet with its source, for example
    - Close time fell from 5 days to 1 (result: pilot, interview 2026-03)
A fact may carry (result: ...), (commitment: ...), (target: ...) or (sample).
A line "allow: word, phrase" anywhere in the file exempts the client's own words.

Inline mode has no sections: the whole input is copy, and the fact checks are skipped.

--humor N   humor dial 1-5 from the style brief (default 3): exclamation marks, emoji
--grade N   highest reading grade to accept (default 9; use 12 for expert readers)
--allow     comma-separated words or phrases the client owns (buzzword, virtue and
            "coming soon" checks skip them)

Errors fail the run, warnings do not:
    ERROR  missing or empty section; leftover placeholder or chat residue; "coming soon";
           generic call to action; a number in the copy that is not a result, commitment
           or sample fact; a quote or name not in the facts; a sample fact with no
           "Sample:" line in Needs confirmation; a habit above its fail level
    WARN   a habit above its allowed count; claim words with no fact; vague call to
           action; long headline, subhead, CTA or subject; long sentences; high reading
           grade; "we" outweighing "you"; even rhythm; fact with no source

Standard library only. Python 3.8 or newer.
Exit 0: no errors. Exit 1: errors found. Exit 2: bad arguments or unreadable file.
"""
import argparse
import math
import re
import statistics
import sys
from pathlib import Path

REQUIRED = ["style brief", "copy", "facts", "needs confirmation"]
COPY_SECTIONS = ("copy", "alternates")

AI_WORD_RE = re.compile(
    r"\b(?:delve[sd]?|delving|tapestry|testament|pivotal|underscor(?:e|es|ed|ing)|showcas(?:e|es|ed|ing)|realm|"
    r"embark(?:s|ed|ing)?|beacon|multifaceted|myriad|plethora|meticulous(?:ly)?|intricate|interplay|garner(?:s|ed)?|"
    r"leverag(?:e|es|ed|ing)|utili[sz](?:e|es|ed|ing)|elevat(?:e|es|ed|ing)|unlock(?:s|ed|ing)?|unleash(?:es|ed|ing)?|"
    r"empower(?:s|ed|ing)?|harness(?:es|ed|ing)?|supercharg(?:e|es|ed|ing)|turbocharg(?:e|es|ed|ing)|"
    r"seamless(?:ly)?|effortless(?:ly)?|cutting-edge|revolutioni[sz](?:e|es|ed|ing)|revolutionary|transformative|"
    r"holistic|next-level|next-gen(?:eration)?|world-class|best-in-class|game-chang(?:er|ing)|state-of-the-art|"
    r"synerg(?:y|ies)|reimagin(?:e|es|ed|ing)|robust|nestled|vibrant|groundbreaking|unparalleled|"
    r"streamlin(?:e|es|ed|ing)|foster(?:s|ed|ing)?|crucial|comprehensive|innovative|passionate|turnkey|"
    r"powerful|user-friendly|easy-to-use)\b",
    re.IGNORECASE,
)
STOCK_RE = re.compile(
    r"in today'?s (?:fast-paced|digital|modern)|unlock the power|take (?:\w+ ){1,3}to the next level|look no further|"
    r"at your fingertips|say goodbye to|whether you'?re|the future of \w+ is|where \w+ meets \w+|built for the modern|"
    r"imagine a world|ready to transform|join thousands|trusted by teams worldwide|one-stop shop|results-driven|"
    r"detail-oriented|team player|proven track record|in the heart of|in summary\b|in conclusion\b|let that sink in|"
    r"here'?s the thing|it'?s important to note|are you tired of|we are passionate|we'?re passionate|we believe\b|our mission is|"
    r"oops\b|something went wrong|please try again later|take .{0,20} to the next level",
    re.IGNORECASE,
)
CONTRAST_RE = re.compile(
    r"\bnot (?:just|only|merely)\b|\b(?:it|this|that)(?:'|’)?s not\b|\bisn(?:'|’)t (?:just|only|a|an|about)\b|"
    r"\brather than\b|\binstead of\b|\bwithout the\b|\bmore than (?:just )?an?\b|\bNo \w+[.,] No \w+",
    re.IGNORECASE,
)
PUFFERY_RE = re.compile(
    r"\bserves? as\b|\bstands? as\b|\bboasts?\b|\bplays? an? (?:key|vital|crucial|pivotal|important) role\b|"
    r"\bis a reminder\b|\bspeaks? volumes\b|\brefers? to\b",
    re.IGNORECASE,
)
ING_RIDER_RE = re.compile(
    r",\s+(?:ensuring|highlighting|showcasing|fostering|enabling|allowing|providing|helping|empowering|underscoring|"
    r"reflecting|delivering|driving)\b",
    re.IGNORECASE,
)
VIRTUE_RE = re.compile(
    r"\b(?:honest(?:ly)?|genuine(?:ly)?|truly|simply|actually|thoughtful(?:ly)?|intentional(?:ly)?|dependable)\b",
    re.IGNORECASE,
)
TRANSITION_RE = re.compile(r"(?:^|[.!?]\s+)(?:additionally|furthermore|moreover|notably|consequently)\b", re.IGNORECASE)
PROCESS_RE = re.compile(r"\bthis section\b|\bbelow,? you(?:'|’)ll find\b|\bhere are \d|\bwe(?:'|’)ve added\b|\bon this page\b", re.IGNORECASE)
TRIPLE_RE = re.compile(r"\b[\w-]+, [\w-]+,? and [\w-]+\b")
TRICOLON_RE = re.compile(r"(?:^|[.!?]\s)(\w+(?: \w+)?)\.\s+(\w+(?: \w+)?)\.\s+(\w+(?: \w+)?)\.")
RESIDUE_RE = re.compile(
    r"lorem ipsum|\{\{|\}\}|\bas an ai\b|i hope this helps|^certainly[!,]|would you like me|let me know if|"
    r"your (?:name|text) here|placeholder text|\bhere(?:'|’)s a (?:draft|template)\b|utm_source=",
    re.IGNORECASE,
)
PLACEHOLDER_RES = [
    (re.compile(r"\[[^\]\n]*\](?!\()"), "bracketed placeholder"),
    (re.compile(r"<(?!br\s*/?>)[A-Za-z/][^<>\n]*>"), "angle-bracket placeholder"),
    (re.compile(r"\b(?:TODO|TBD|XXX|FIXME)\b"), "TODO marker"),
]
STOCK_NAME_RE = re.compile(
    r"\b(?:Sarah Chen|Alex Rivera|Priya Sharma|Okafor|Elara|Marcus Webb|Jane Doe|John Doe|Acme|Northwind|Halcyon|Kestrel|Nimbus)\b"
)
COMING_SOON_RE = re.compile(r"coming soon", re.IGNORECASE)
CLAIM_WORDS = [
    "best", "fastest", "#1", "number one", "leading", "guaranteed", "trusted by", "thousands", "millions",
    "award-winning", "unmatched", "unrivalled", "unrivaled", "featured in",
]
# id: (allowed per 250 words, fail above this many per 250 words or None when it only warns)
BUDGETS = {
    "ai-word": (0, 2), "stock-phrase": (0, 1), "contrast": (1, 3), "puffery": (0, 2), "ing-rider": (1, 3),
    "virtue": (2, None), "transition": (1, None), "triple": (2, None), "tricolon": (0, 1),
    "process-talk": (0, 1), "em-dash": (2, None),
}
GENERIC_CTA_FAIL = {"submit", "click here", "click", "here", "ok", "okay", "yes", "no"}
GENERIC_CTA_WARN = {"learn more", "read more", "get started", "more", "explore", "discover", "see more", "go"}
MAX_WORDS = {"headline": 12, "title": 14, "h1": 12, "subhead": 35, "subtitle": 35, "cta": 5, "button": 5}
MAX_CHARS = {
    "meta title": 60, "title tag": 60, "meta description": 160, "subject": 60,
    "preview": 110, "push title": 40, "push body": 100, "tagline": 50,
}
LABEL_RE = re.compile(r"^(?:\*\*|__)?(?P<label>[^:*_\n]{1,40}?)(?:\*\*|__)?:(?:\*\*|__)?\s+(?P<text>\S.*)$")
NUM_RE = re.compile(r"(?<![\w.])(\$|€|£|₹)?\d[\d,]*(?:\.\d+)?\s?(%|x|k|m|b|\+)?(?![\w])", re.IGNORECASE)
QUOTE_RE = re.compile(r"[“\"]([^”\"\n]{20,})[”\"]")
EMOJI_RE = re.compile("[\U0001F300-\U0001FAFF☀-➿]")


class Result:
    def __init__(self):
        self.errors = 0
        self.warns = 0

    def add(self, level, line, msg):
        where = f"line {line}: " if line else ""
        print(f"{level} {where}{msg}")
        if level == "ERROR":
            self.errors += 1
        else:
            self.warns += 1


def read_input(path):
    if path == "-":
        return sys.stdin.read()
    try:
        return Path(path).read_text(encoding="utf-8")
    except (OSError, UnicodeDecodeError) as exc:
        print(f"ERROR cannot read {path}: {exc}")
        sys.exit(2)


def clean(line):
    """Drop markdown that is not prose: inline code, link targets, bare URLs."""
    line = re.sub(r"`[^`]*`", " ", line)
    line = re.sub(r"\]\([^)]*\)", "]", line)
    line = re.sub(r"https?://\S+", " ", line)
    return line


def split_sections(text):
    """Return (sections, copy_lines, allow). sections: title -> [(no, line)]."""
    sections, current, fenced = {}, None, False
    copy_lines, allow = [], set()
    for no, line in enumerate(text.splitlines(), 1):
        if line.lstrip().startswith(("```", "~~~")):
            fenced = not fenced
            continue
        m = None if fenced else re.match(r"^##\s+(.+?)\s*#*\s*$", line)
        if m:
            current = m.group(1).strip().lower()
            sections.setdefault(current, [])
            continue
        am = re.match(r"^\s*(?:[-*]\s+)?allow:\s*(.+)$", line, re.IGNORECASE)
        if am and not fenced:
            allow |= {w.strip().lower() for w in am.group(1).split(",") if w.strip()}
            continue
        if current is not None:
            sections[current].append((no, line))
            if not fenced and current.startswith(COPY_SECTIONS):
                copy_lines.append((no, line))
    return sections, copy_lines, allow


def find_section(sections, name):
    for title in sections:
        if title == name or title.startswith(name):
            return title
    return None


def num_key(token):
    return re.sub(r"[,\s]", "", token).lower()


def num_keys(text):
    keys = set()
    for m in NUM_RE.finditer(text):
        k = num_key(m.group(0))
        keys.add(k)
        keys.add(re.sub(r"\D", "", k))
    keys.discard("")
    return keys


def norm(s):
    return re.sub(r"[^a-z0-9]+", " ", s.lower()).strip()


def syllables(word):
    word = re.sub(r"[^a-z]", "", word.lower())
    if not word:
        return 0
    word = re.sub(r"(?:es|ed|e)$", "", word) or word
    return max(1, len(re.findall(r"[aeiouy]+", word)))


def reading_grade(prose):
    sentences = [s for s in re.split(r"(?<=[.!?])\s+", prose) if len(s.split()) >= 2]
    words = re.findall(r"[A-Za-z']+", prose)
    if len(sentences) < 3 or len(words) < 40:
        return None
    syl = sum(syllables(w) for w in words)
    return 0.39 * len(words) / len(sentences) + 11.8 * syl / len(words) - 15.59


def main():
    ap = argparse.ArgumentParser(description="Check copy against the copywriter-chimp rules.")
    ap.add_argument("path", help="copy file, or - for stdin")
    ap.add_argument("--humor", type=int, default=3, choices=range(1, 6), help="humor dial 1-5 (default 3)")
    ap.add_argument("--grade", type=float, default=9.0, help="highest reading grade to accept (default 9)")
    ap.add_argument("--allow", default="", help="comma-separated client words exempt from word checks")
    args = ap.parse_args()

    text = read_input(args.path)
    res = Result()
    inline = args.path == "-"
    allow = {w.strip().lower() for w in args.allow.split(",") if w.strip()}

    facts_text = None
    fact_lines = []
    needs_text = ""
    if inline:
        copy_lines, fenced = [], False
        for no, line in enumerate(text.splitlines(), 1):
            if line.lstrip().startswith(("```", "~~~")):
                fenced = not fenced
                continue
            if not fenced:
                copy_lines.append((no, line))
        print("INFO inline mode: sections and fact checks are skipped; check numbers, quotes and names by hand against the input")
    else:
        sections, copy_lines, file_allow = split_sections(text)
        allow |= file_allow
        missing = [r for r in REQUIRED if not find_section(sections, r)]
        for name in missing:
            res.add("ERROR", 0, f"missing section: '## {name.title()}'")
        if "copy" not in missing and not any(t.strip() for _, t in copy_lines):
            res.add("ERROR", 0, "the Copy section is empty")
        ft = find_section(sections, "facts")
        if ft:
            fact_lines = [(no, t) for no, t in sections[ft] if t.strip()]
            facts_text = "\n".join(t for _, t in fact_lines)
            if not facts_text.strip():
                res.add("ERROR", 0, "the Facts section is empty (write 'none given' if so)")
        nt = find_section(sections, "needs confirmation")
        needs_text = "\n".join(t for _, t in sections[nt]) if nt else ""

    # Facts: sources, samples, targets
    usable_facts = ""
    target_only_keys = set()
    if facts_text is not None:
        usable, targets = [], []
        has_sample = False
        for no, t in fact_lines:
            if re.match(r"^\s*(?:none given|none)\.?\s*$", t, re.IGNORECASE):
                continue
            if "(sample" in t.lower():
                has_sample = True
            if re.search(r"\(target\b", t, re.IGNORECASE):
                targets.append(t)
            else:
                usable.append(t)
            if t.lstrip().startswith(("-", "*")) and not re.search(r"\([^)]+\)", t):
                res.add("WARN", no, "fact has no source in parentheses")
        usable_facts = "\n".join(usable)
        target_only_keys = num_keys("\n".join(targets)) - num_keys(usable_facts)
        if has_sample and not re.search(r"\bsample\b\s*:", needs_text, re.IGNORECASE):
            res.add("ERROR", 0, "facts include a (sample) detail but Needs confirmation has no 'Sample:' line")

    body = [(no, clean(t)) for no, t in copy_lines if t.strip()]
    prose = " ".join(t for _, t in body)
    words = re.findall(r"[A-Za-z0-9'’-]+", prose)
    units = max(1, math.ceil(len(words) / 250))

    # Placeholders, chat residue, coming soon
    for no, t in body:
        for rx, label in PLACEHOLDER_RES:
            for m in rx.finditer(t):
                res.add("ERROR", no, f"{label}: {m.group(0)[:40]}")
        for m in RESIDUE_RE.finditer(t):
            res.add("ERROR", no, f"chat or template leftover: '{m.group(0)[:40]}'")
        if COMING_SOON_RE.search(t) and "coming soon" not in allow:
            res.add("ERROR", no, "'coming soon' placeholder text (allow it only on a real waitlist or launch page)")

    # Habits counted against a budget
    hits = {k: [] for k in BUDGETS}
    for no, t in body:
        low = t.lower()
        for m in AI_WORD_RE.finditer(t):
            w = m.group(0).lower()
            if not any(a in w or w in a for a in allow):
                hits["ai-word"].append((no, w))
        for m in STOCK_RE.finditer(t):
            if m.group(0).lower() not in allow:
                hits["stock-phrase"].append((no, m.group(0).lower()))
        for m in CONTRAST_RE.finditer(t):
            hits["contrast"].append((no, m.group(0).lower()))
        for m in PUFFERY_RE.finditer(t):
            hits["puffery"].append((no, m.group(0).lower()))
        for m in ING_RIDER_RE.finditer(t):
            hits["ing-rider"].append((no, m.group(0).strip(", ").lower()))
        for m in VIRTUE_RE.finditer(t):
            if m.group(0).lower() not in allow:
                hits["virtue"].append((no, m.group(0).lower()))
        for m in TRANSITION_RE.finditer(t):
            hits["transition"].append((no, m.group(0).strip(". ").lower()))
        for m in PROCESS_RE.finditer(t):
            hits["process-talk"].append((no, m.group(0).lower()))
        for m in TRIPLE_RE.finditer(t):
            hits["triple"].append((no, m.group(0).lower()))
        for m in TRICOLON_RE.finditer(t):
            hits["tricolon"].append((no, m.group(0).strip().lower()))
        dashes = t.count("—") + t.count(" -- ")
        for _ in range(dashes):
            hits["em-dash"].append((no, "em dash"))
    for key, found in hits.items():
        allowed, fail_above = BUDGETS[key]
        if len(found) > allowed * units:
            level = "ERROR" if fail_above is not None and len(found) > fail_above * units else "WARN"
            samples = "; ".join(f"line {no}: {w}" for no, w in found[:4])
            res.add(level, 0, f"{key}: {len(found)} found (allowed {allowed * units}) - {samples}")

    # Claim words need a fact
    low_facts = (usable_facts or "").lower()
    for no, t in body:
        low = t.lower()
        for w in CLAIM_WORDS:
            if re.search(r"(?<![\w-])" + re.escape(w) + r"(?![\w-])", low) and w not in low_facts and w not in allow:
                res.add("WARN", no, f"claim word '{w}' has no support in Facts")

    # Facts must back the numbers, quotes and names
    if facts_text is not None:
        keys = num_keys(usable_facts)
        norm_facts = norm(usable_facts)
        for no, t in body:
            t2 = re.sub(r"\b(?:step|steps|stage|phase)\s+\d+\b|\b\d+\s+of\s+\d+\b", " ", t, flags=re.IGNORECASE)
            for m in NUM_RE.finditer(t2):
                tok = m.group(0).strip()
                key = num_key(tok)
                digits = re.sub(r"\D", "", key)
                if key in keys or (digits and digits in keys):
                    continue
                strong = bool(m.group(1) or m.group(2)) or len(digits) >= 2
                if key in target_only_keys or digits in target_only_keys:
                    res.add("ERROR", no, f"number '{tok}' is only a target in Facts: a target is never written as something that happened")
                else:
                    res.add("ERROR" if strong else "WARN", no,
                            f"number '{tok}' is not a result, commitment or sample in Facts: add the fact or remove the number")
            for m in QUOTE_RE.finditer(t):
                quote = norm(m.group(1))
                if quote and quote not in norm_facts:
                    res.add("ERROR", no, f"quote not found word for word in Facts: \"{m.group(1)[:50]}\"")
            for m in STOCK_NAME_RE.finditer(t):
                if norm(m.group(0)) not in norm_facts:
                    res.add("ERROR", no, f"stock or invented name '{m.group(0)}' is not in Facts")

    # Labelled items
    for no, t in body:
        m = LABEL_RE.match(re.sub(r"^\s*(?:[-*+]|\d+\.)\s+", "", t.strip()))
        if not m:
            continue
        label = m.group("label").strip().lower()
        item = re.sub(r"[*_]", "", m.group("text")).strip()
        n_words = len(item.split())
        bare = item.rstrip(".!").lower()
        if label in ("cta", "button", "action"):
            if bare in GENERIC_CTA_FAIL:
                res.add("ERROR", no, f"generic call to action '{item}': use a verb plus the outcome")
            elif bare in GENERIC_CTA_WARN:
                res.add("WARN", no, f"vague call to action '{item}': name what happens if you can")
        if label in MAX_WORDS and n_words > MAX_WORDS[label]:
            res.add("WARN", no, f"{label} is {n_words} words (aim for {MAX_WORDS[label]} or fewer)")
        for key, limit in MAX_CHARS.items():
            if label.startswith(key) and len(item) > limit:
                res.add("WARN", no, f"{label} is {len(item)} characters (limit about {limit})")
        if label.startswith("alt") and re.match(r"^(?:an? )?(?:image|picture|photo|graphic) of\b", item, re.IGNORECASE):
            res.add("WARN", no, "alt text starts with 'image of': say what the image shows")
        if label.startswith("error") and re.search(r"\b(invalid|failed|failure|illegal|incorrect)\b", item.lower()) \
                and not re.search(r"\b(try|check|enter|use|choose|contact|retry|add|select|fix)\b", item.lower()):
            res.add("WARN", no, "error message blames or names the failure but not what to do next")

    # Punctuation, emoji, exclamation marks
    allowed_excl = {1: 0, 2: 0, 3: 2, 4: 5, 5: 10}[args.humor]
    excl = prose.count("!")
    if excl > allowed_excl:
        res.add("WARN", 0, f"{excl} exclamation marks; humor {args.humor} allows about {allowed_excl}")
    if args.humor <= 2 and EMOJI_RE.search(prose):
        res.add("WARN", 0, f"emoji in the copy; humor {args.humor} does not use them")

    # Reader focus, rhythm, reading grade
    if len(words) >= 40:
        we = len(re.findall(r"\b(?:we|we're|we've|we'll|our|ours|us)\b", prose, re.IGNORECASE))
        you = len(re.findall(r"\b(?:you|you're|you've|you'll|your|yours)\b", prose, re.IGNORECASE))
        if we > you:
            res.add("WARN", 0, f"'we/our' appears {we} times and 'you/your' {you}: put the reader in the subject")
        sentences = [s for s in re.split(r"(?<=[.!?])\s+", prose) if len(s.split()) >= 2]
        lengths = [len(s.split()) for s in sentences]
        if len(lengths) >= 5:
            avg = sum(lengths) / len(lengths)
            if avg > 22:
                res.add("WARN", 0, f"average sentence is {avg:.0f} words (aim for 20 or fewer)")
        if len(lengths) >= 6:
            mean = statistics.mean(lengths)
            if mean >= 8 and statistics.pstdev(lengths) / mean < 0.25:
                res.add("WARN", 0, "sentences are all about the same length: let length follow meaning")
        grade = reading_grade(prose)
        if grade is not None and grade > args.grade + 1:
            res.add("WARN", 0, f"reading grade about {grade:.0f} (target {args.grade:.0f} or lower): shorter words and sentences")

    print(f"SUMMARY: {res.errors} error(s), {res.warns} warning(s), {len(words)} words checked")
    if res.errors:
        sys.exit(1)
    print("OK")


if __name__ == "__main__":
    main()
