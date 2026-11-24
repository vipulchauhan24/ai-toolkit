#!/usr/bin/env python3
"""Shared code for the kit scripts (build_index.py, check_kit.py, new_kit_entry.py).

The kit is a folder of sourced, tested HTML, CSS and JS effects. One entry is one folder:

    kit/<category>/<id>/entry.md      front matter + the sections listed in REQUIRED_SECTIONS
    kit/<category>/<id>/<files>       .html, .css, .js only, named in the front matter
    kit/<category>/<id>/<proof>       a screenshot or recording of the entry working

Rules are in docs/kit-maintenance.md. This module holds the parser, the validator, the
content hash and the index and sources renderers. Standard library only. Python 3.8 or newer.
"""
from __future__ import annotations

import hashlib
import json
import re
from datetime import date
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
DEFAULT_KIT = REPO / "plugin" / "kit"

KINDS = {
    "motion": ("press", "hover", "focus", "reveal", "scroll-linked", "parallax",
               "transition", "loading", "text", "cursor", "feedback"),
    "look": ("hero", "features", "proof", "pricing", "cta", "nav", "footer",
             "typography", "depth", "texture", "layout"),
}
INTENSITIES = ("calm", "expressive", "showpiece")
CODE_EXT = (".html", ".css", ".js")
PROOF_EXT = (".png", ".jpg", ".jpeg", ".webp", ".gif", ".mp4", ".webm")
# Licences code may be taken under. "own" means written for this kit from a publicly
# described technique, with every source credited.
OPEN_LICENCES = ("MIT", "Apache-2.0", "CC0-1.0", "BSD-2-Clause", "BSD-3-Clause", "ISC", "Unlicense")
ENTRY_LICENCES = OPEN_LICENCES + ("own",)
TOOK = ("technique", "code", "values")
REDUCED = ("removed", "static", "instant", "opacity-only", "not-applicable")

SCALAR_KEYS = ("id", "version", "kind", "intensity", "needs-js", "licence", "browser-support",
               "reduced-motion", "proof")
LIST_KEYS = ("files", "tokens", "sources", "shipped-by")
REQUIRED_KEYS = {
    "motion": ("id", "version", "kind", "intensity", "needs-js", "licence", "browser-support",
               "reduced-motion", "proof", "files", "tokens", "sources", "shipped-by"),
    "look": ("id", "version", "kind", "intensity", "needs-js", "licence", "browser-support",
             "proof", "files", "tokens", "sources", "shipped-by"),
}
REQUIRED_SECTIONS = {
    "motion": ("Use when", "Avoid when", "Behavior contract", "Reduced motion", "Changelog"),
    "look": ("Use when", "Avoid when", "Behavior contract", "Changelog"),
}
CONTRACT_SECTION = "Behavior contract"

LAYOUT_PROP = r"(?<!\w)(?:width|height|top|left|right|bottom|inset|margin(?:-[a-z]+)?|padding(?:-[a-z]+)?)(?![\w-])"
KIT_ID = re.compile(r"^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$")
CHANGELOG_LINE = re.compile(r"^- v(\d+)( breaking)?: (\S.*)$")


# ---------------------------------------------------------------------------------------------
# Parsing
# ---------------------------------------------------------------------------------------------

class Entry:
    def __init__(self, category, dirpath, raw):
        self.category = category
        self.dir = dirpath
        self.raw = raw
        self.meta = {}
        self.body = ""
        self.sections = {}
        self.parse_errors = []
        self._parse()

    @property
    def folder_id(self):
        return self.dir.name

    @property
    def label(self):
        return "%s/%s" % (self.category, self.dir.name)

    def _parse(self):
        lines = self.raw.replace("\r\n", "\n").split("\n")
        if not lines or lines[0].strip() != "---":
            self.parse_errors.append("entry.md must start with a line that is exactly ---")
            self.body = "\n".join(lines)
            return
        end = None
        for i in range(1, len(lines)):
            if lines[i].strip() == "---":
                end = i
                break
        if end is None:
            self.parse_errors.append("front matter is not closed by a line that is exactly ---")
            return
        key = None
        for n in range(1, end):
            raw = lines[n]
            s = raw.strip()
            if not s or s.startswith("#"):
                continue
            if raw[:1] in (" ", "\t") or s.startswith("- "):
                if key in LIST_KEYS and s.startswith("- "):
                    self.meta[key].append(_unquote(s[2:].strip()))
                else:
                    self.parse_errors.append("line %d: unexpected indented line" % (n + 1))
                continue
            m = re.match(r"^([a-z][a-z-]*):\s*(.*)$", raw)
            if not m:
                self.parse_errors.append("line %d: not a 'key: value' line" % (n + 1))
                key = None
                continue
            k, v = m.group(1), m.group(2).strip()
            if k in self.meta:
                self.parse_errors.append("line %d: '%s' appears twice" % (n + 1, k))
            if k not in SCALAR_KEYS and k not in LIST_KEYS:
                self.parse_errors.append("line %d: unknown key '%s'" % (n + 1, k))
                key = None
                continue
            key = k
            if k in LIST_KEYS:
                self.meta[k] = []
                if v:
                    self.parse_errors.append(
                        "line %d: '%s' is a list; put each item on its own '- item' line" % (n + 1, k))
            else:
                self.meta[k] = _unquote(v)
        self.body = "\n".join(lines[end + 1:])
        self.sections = split_sections(self.body)


def _unquote(s):
    if len(s) >= 2 and s[0] == s[-1] and s[0] in "\"'":
        return s[1:-1]
    return s


def split_sections(body):
    """Map each '## Title' to the text under it. Headings inside code fences are ignored."""
    sections = {}
    title = None
    buf = []
    fenced = False
    for line in body.split("\n"):
        if line.strip().startswith("```"):
            fenced = not fenced
        m = None if fenced else re.match(r"^## (.+?)\s*$", line)
        if m:
            if title is not None:
                sections[title] = "\n".join(buf).strip()
            title, buf = m.group(1), []
        elif title is not None:
            buf.append(line)
    if title is not None:
        sections[title] = "\n".join(buf).strip()
    return sections


def find_entries(kit):
    """Return (entries, errors). An entry is kit/<category>/<id>/entry.md."""
    entries, errors = [], []
    if not kit.is_dir():
        return entries, ["kit folder not found: %s" % kit]
    for cat_dir in sorted(p for p in kit.iterdir() if p.is_dir()):
        if cat_dir.name.startswith((".", "_")) or cat_dir.name == "templates":
            continue
        if cat_dir.name not in KINDS:
            if list(cat_dir.glob("*/entry.md")):
                errors.append("%s: unknown category '%s' (known: %s)"
                              % (cat_dir.name, cat_dir.name, ", ".join(KINDS)))
            continue
        for d in sorted(p for p in cat_dir.iterdir() if p.is_dir()):
            if d.name.startswith((".", "_")):
                continue
            f = d / "entry.md"
            if not f.is_file():
                errors.append("%s/%s: entry.md is missing" % (cat_dir.name, d.name))
                continue
            entries.append(Entry(cat_dir.name, d, f.read_text(encoding="utf-8")))
    return entries, errors


# ---------------------------------------------------------------------------------------------
# Field parsing helpers
# ---------------------------------------------------------------------------------------------

def parse_source(line):
    """'url | author | YYYY-MM-DD | licence | technique|code|values' -> list of 5 or None."""
    parts = [p.strip() for p in line.split(" | ")]
    return parts if len(parts) == 5 and all(parts) else None


def parse_shipped(line):
    """'name | url | observed YYYY-MM-DD | note' -> list of 4 or None."""
    parts = [p.strip() for p in line.split(" | ")]
    return parts if len(parts) == 4 and all(parts) else None


def valid_date(s):
    try:
        return date.fromisoformat(s) <= date.today()
    except ValueError:
        return False


def parse_changelog(text):
    """Return a list of (version, breaking, text) from the Changelog section."""
    out = []
    for line in text.split("\n"):
        m = CHANGELOG_LINE.match(line.strip())
        if m:
            out.append((int(m.group(1)), bool(m.group(2)), m.group(3)))
    return out


def marker(entry_id, version):
    return "kit:%s@%s" % (entry_id, version)


# ---------------------------------------------------------------------------------------------
# Hash: what counts as a behavior change
# ---------------------------------------------------------------------------------------------

def entry_hash(entry):
    """Hash of every listed code file plus the Behavior contract text.

    Sources, proof, use-when text and the changelog are left out on purpose: changing them
    does not change what a builder copies or how a port must behave.
    """
    h = hashlib.sha256()
    for name in sorted(entry.meta.get("files", [])):
        p = entry.dir / name
        data = p.read_bytes().replace(b"\r\n", b"\n") if p.is_file() else b"<missing>"
        h.update(name.encode("utf-8") + b"\0" + data + b"\0")
    contract = "\n".join(l.rstrip() for l in entry.sections.get(CONTRACT_SECTION, "").split("\n"))
    h.update(b"contract\0" + contract.strip().encode("utf-8"))
    return h.hexdigest()


# ---------------------------------------------------------------------------------------------
# Validation
# ---------------------------------------------------------------------------------------------

def validate_entry(entry):
    """Return (errors, warnings) as plain strings. Index consistency is checked elsewhere."""
    errors, warns = [], []
    e = lambda msg: errors.append("%s: %s" % (entry.label, msg))
    w = lambda msg: warns.append("%s: %s" % (entry.label, msg))
    cat = entry.category
    meta = entry.meta

    for msg in entry.parse_errors:
        e(msg)
    if entry.parse_errors and not meta:
        return errors, warns

    if "TODO" in entry.raw:
        e("a TODO placeholder is still in entry.md")

    for key in REQUIRED_KEYS[cat]:
        if key not in meta:
            e("front matter is missing '%s'" % key)

    # Scalars
    eid = meta.get("id", "")
    if eid and eid != entry.folder_id:
        e("id '%s' does not match the folder name '%s'" % (eid, entry.folder_id))
    if not KIT_ID.match(entry.folder_id):
        e("folder name must be kebab-case (a-z, 0-9, hyphens)")
    version = None
    if "version" in meta:
        if re.fullmatch(r"[1-9]\d*", meta["version"]):
            version = int(meta["version"])
        else:
            e("version must be a whole number from 1")
    if meta.get("kind") and meta["kind"] not in KINDS[cat]:
        e("kind '%s' is not valid for %s (use one of: %s)" % (meta["kind"], cat, ", ".join(KINDS[cat])))
    if meta.get("intensity") and meta["intensity"] not in INTENSITIES:
        e("intensity must be one of: %s" % ", ".join(INTENSITIES))
    if meta.get("needs-js") and meta["needs-js"] not in ("true", "false"):
        e("needs-js must be true or false")
    if meta.get("licence") and meta["licence"] not in ENTRY_LICENCES:
        e("licence '%s' is not allowed (use one of: %s)" % (meta["licence"], ", ".join(ENTRY_LICENCES)))
    if "browser-support" in meta and not meta["browser-support"]:
        e("browser-support is empty")
    if cat == "motion" and meta.get("reduced-motion") and meta["reduced-motion"] not in REDUCED:
        e("reduced-motion must be one of: %s" % ", ".join(REDUCED))

    # Files
    code_files = []
    for name in meta.get("files", []):
        if "/" in name or "\\" in name or name.startswith("."):
            e("file '%s' must sit directly in the entry folder" % name)
            continue
        if not name.lower().endswith(CODE_EXT):
            e("file '%s' is not .html, .css or .js (the kit holds only those)" % name)
            continue
        if not (entry.dir / name).is_file():
            e("file '%s' does not exist" % name)
            continue
        code_files.append(name)
    if "files" in meta and not meta["files"]:
        e("files is empty")
    proof = meta.get("proof", "")
    if proof:
        if not proof.lower().endswith(PROOF_EXT) or "/" in proof or "\\" in proof:
            e("proof must be an image or video file in the entry folder (%s)" % ", ".join(PROOF_EXT))
        elif not (entry.dir / proof).is_file():
            e("proof file '%s' does not exist: record the entry working in a browser" % proof)

    has_js = any(n.lower().endswith(".js") for n in code_files)
    if meta.get("needs-js") in ("true", "false") and (meta["needs-js"] == "true") != has_js:
        e("needs-js is %s but the entry %s a .js file" % (meta["needs-js"], "has" if has_js else "has no"))

    # Tokens
    for t in meta.get("tokens", []):
        if not re.fullmatch(r"--[a-z][a-z0-9-]*", t):
            e("token '%s' must look like --duration-hover" % t)

    # Sources and shipped-by
    if "sources" in meta and not meta["sources"]:
        e("sources is empty: an entry needs at least one primary source")
    for line in meta.get("sources", []):
        p = parse_source(line)
        if not p:
            e("source '%s' must be: url | author | YYYY-MM-DD | licence | technique, code or values" % line[:60])
            continue
        url, _author, accessed, licence, took = p
        if not re.match(r"^https?://\S+$", url):
            e("source url '%s' must start with http:// or https://" % url[:60])
        if not valid_date(accessed):
            e("source date '%s' is not a real date up to today (YYYY-MM-DD)" % accessed)
        if took not in TOOK:
            e("source 'took' is '%s', use one of: %s" % (took, ", ".join(TOOK)))
        elif took == "code" and licence not in OPEN_LICENCES:
            e("code taken from %s under '%s': code may only come from %s" % (url[:50], licence, ", ".join(OPEN_LICENCES)))
    if "shipped-by" in meta and not meta["shipped-by"]:
        e("shipped-by is empty: name at least one real product that ships this effect")
    for line in meta.get("shipped-by", []):
        p = parse_shipped(line)
        if not p:
            e("shipped-by '%s' must be: name | url | observed YYYY-MM-DD | what it does there" % line[:60])
            continue
        if not re.match(r"^https?://\S+$", p[1]):
            e("shipped-by url '%s' must start with http:// or https://" % p[1][:60])
        m = re.fullmatch(r"observed (\d{4}-\d{2}-\d{2})", p[2])
        if not m or not valid_date(m.group(1)):
            e("shipped-by date '%s' must be 'observed YYYY-MM-DD' with a real date" % p[2])

    # Body sections
    for title in REQUIRED_SECTIONS[cat]:
        if title not in entry.sections:
            e("section '## %s' is missing" % title)
        elif not entry.sections[title]:
            e("section '## %s' is empty" % title)

    # Changelog
    log = parse_changelog(entry.sections.get("Changelog", ""))
    if "Changelog" in entry.sections and not log:
        e("Changelog needs lines like '- v1: first version' or '- v2 breaking: changed the easing'")
    if log:
        versions = [v for v, _b, _t in log]
        if versions != sorted(set(versions)):
            e("Changelog versions must be unique and in ascending order")
        if version is not None and versions[-1] != version:
            e("version is %s but the last Changelog line is v%s" % (version, versions[-1]))

    # Code
    if code_files and version is not None and eid:
        _validate_code(entry, code_files, version, e, w)
    return errors, warns


def strip_css_comments(css):
    return re.sub(r"/\*.*?\*/", "", css, flags=re.S)


def keyframe_blocks(css):
    """Yield (name, block text) for each @keyframes rule, matching braces."""
    for m in re.finditer(r"@keyframes\s+([\w-]+)\s*\{", css):
        depth, i = 1, m.end()
        while i < len(css) and depth:
            depth += {"{": 1, "}": -1}.get(css[i], 0)
            i += 1
        yield m.group(1), css[m.end():i - 1]


def _validate_code(entry, code_files, version, e, w):
    mk = marker(entry.meta["id"], version)
    texts = {n: (entry.dir / n).read_text(encoding="utf-8") for n in code_files}
    css_names = [n for n in code_files if n.lower().endswith(".css")]
    js_names = [n for n in code_files if n.lower().endswith(".js")]

    for n in css_names + js_names:
        if mk not in texts[n]:
            e("%s must contain the marker '%s' in a comment (the version in the file is out of step)" % (n, mk))
        other = re.findall(r"kit:([a-z0-9-]+)@(\d+)", texts[n])
        for oid, over in other:
            if oid == entry.meta["id"] and over != str(version):
                e("%s carries a stale marker kit:%s@%s" % (n, oid, over))

    declared = set(entry.meta.get("tokens", []))
    used, defined = set(), set()
    all_code = ""
    for n in css_names:
        css = strip_css_comments(texts[n])
        all_code += css
        used |= set(re.findall(r"var\(\s*(--[\w-]+)", css))
        defined |= set(re.findall(r"(--[\w-]+)\s*:", css))

        if re.search(r"transition(?:-property)?\s*:[^;{}]*(?<![\w-])all(?![\w-])", css):
            e("%s: 'transition: all' is not allowed; name the properties" % n)
        for m in re.finditer(r"transition(?:-property)?\s*:\s*([^;}]+)", css):
            hit = re.search(LAYOUT_PROP, m.group(1))
            if hit:
                e("%s: transitions '%s'; animate transform and opacity, not layout" % (n, hit.group(0)))
        for name, block in keyframe_blocks(css):
            hit = re.search(LAYOUT_PROP + r"(?=\s*:)", block)
            if hit:
                e("%s: @keyframes %s animates '%s'; animate transform and opacity, not layout" % (n, name, hit.group(0)))
        if re.search(r":hover", css) and not re.search(r"hover\s*:\s*hover", css):
            e("%s: uses :hover outside @media (hover: hover)" % n)
        if re.search(r"outline\s*:\s*(?:none|0)\b", css):
            w("%s: removes an outline; make sure :focus-visible has a replacement" % n)
        for m in re.finditer(r"(?:transition|animation)(?:-duration)?\s*:\s*([^;}]+)", css):
            for num, unit in re.findall(r"(\d*\.?\d+)(ms|s)\b", m.group(1)):
                ms = float(num) * (1000 if unit == "s" else 1)
                if ms > 1000 and "infinite" not in m.group(1):
                    w("%s: a duration of %g%s is long for UI; check it is a showpiece effect" % (n, float(num), unit))
        if re.search(r"@import\s+(?:url\()?\s*[\"']?https?:|url\(\s*[\"']?https?:", css):
            e("%s: loads a network resource; kit code must be self-contained" % n)

    for n, text in texts.items():
        if n.lower().endswith(".html"):
            plain = re.sub(r"<!--.*?-->", "", text, flags=re.S)
            if re.search(r"""(?:src|href)\s*=\s*["']https?://""", plain):
                e("%s: loads a network resource; kit code must be self-contained" % n)
    for n in js_names:
        all_code += texts[n]
        if re.search(r"""(?:from\s+|import\(\s*)["']https?:""", texts[n]):
            e("%s: imports from the network; kit code must be self-contained" % n)

    external = used - defined
    for t in sorted(external - declared):
        e("css uses var(%s) but the front matter 'tokens' does not list it" % t)
    for t in sorted(declared - external):
        w("token %s is listed but no css reads it" % t)

    if entry.category == "motion":
        reduced = entry.meta.get("reduced-motion")
        motion_re = r"@keyframes|(?<![\w-])(?:transition|animation)(?:-[a-z]+)?\s*:"
        has_guard = "prefers-reduced-motion" in all_code or any(
            "prefers-reduced-motion" in texts[n] for n in js_names)
        if reduced == "not-applicable":
            if re.search(motion_re, all_code):
                e("reduced-motion is not-applicable but the css animates or transitions")
        elif reduced in REDUCED and not has_guard:
            e("reduced-motion is '%s' but no file mentions prefers-reduced-motion" % reduced)


# ---------------------------------------------------------------------------------------------
# Index and sources
# ---------------------------------------------------------------------------------------------

def index_path(kit):
    return kit / "index.json"


def sources_path(kit):
    return kit / "SOURCES.md"


def load_index(kit):
    p = index_path(kit)
    if not p.is_file():
        return None
    try:
        data = json.loads(p.read_text(encoding="utf-8"))
    except ValueError:
        return None
    return data if isinstance(data, dict) and isinstance(data.get("entries"), dict) else None


def record_for(entry, previous=None):
    """The index record for a valid entry. `previous` carries over no_bump notes."""
    log = parse_changelog(entry.sections.get("Changelog", ""))
    ver, breaking, text = log[-1]
    meta = entry.meta
    return {
        "category": entry.category,
        "kind": meta["kind"],
        "intensity": meta["intensity"],
        "needs_js": meta["needs-js"] == "true",
        "version": int(meta["version"]),
        "hash": entry_hash(entry),
        "marker": marker(meta["id"], meta["version"]),
        "path": "%s/%s" % (entry.category, entry.folder_id),
        "files": sorted(meta["files"]),
        "tokens": sorted(meta["tokens"]),
        "licence": meta["licence"],
        "latest_change": {"version": ver, "breaking": breaking, "text": text},
        "no_bump": list((previous or {}).get("no_bump", [])),
    }


def render_index(records):
    return json.dumps({"schema": 1, "entries": records}, indent=2, sort_keys=True) + "\n"


def render_sources(entries):
    out = ["# Kit sources", "",
           "Generated by `scripts/build_index.py` from each entry's front matter. Do not edit by hand.",
           ""]
    if not entries:
        out += ["No entries yet.", ""]
    for en in sorted(entries, key=lambda x: x.label):
        out += ["## %s (%s, v%s)" % (en.folder_id, en.category, en.meta.get("version", "?")), ""]
        out += ["| URL | Author | Accessed | Licence | Took |", "|---|---|---|---|---|"]
        for line in en.meta.get("sources", []):
            p = parse_source(line)
            if p:
                out.append("| " + " | ".join(c.replace("|", "/") for c in p) + " |")
        out += ["", "Shipped by:", ""]
        for line in en.meta.get("shipped-by", []):
            p = parse_shipped(line)
            if p:
                out.append("- [%s](%s), %s: %s" % (p[0], p[1], p[2], p[3]))
        out.append("")
    return "\n".join(out)


def check_unique_ids(entries):
    seen, errors = {}, []
    for en in entries:
        if en.folder_id in seen:
            errors.append("%s: id '%s' is already used by %s (ids are unique across categories)"
                          % (en.label, en.folder_id, seen[en.folder_id]))
        seen[en.folder_id] = en.label
    return errors
