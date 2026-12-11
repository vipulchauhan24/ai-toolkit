#!/usr/bin/env python3
"""Validate every skill in this repo against the skill template and the Anthropic skills guide.

Usage:
    python3 scripts/skill_validator.py                  # every skill under ./plugin/skills
    python3 scripts/skill_validator.py plugin/skills/spec-chimp
    python3 scripts/skill_validator.py path/to/skills-root other/skill
    python3 scripts/skill_validator.py --strict -v      # warnings fail the run; show info lines

What it checks (rule ids are printed next to each finding):
    Structure    folder name, exact SKILL.md name, no README.md, only scripts/ references/ assets/,
                 no empty files
    Frontmatter  delimiters, YAML shape, name (kebab-case, 64 max, equals folder, no reserved words),
                 description (1024 max, no angle brackets, WHAT, WHEN, trigger phrases, negative
                 trigger, third person), license, compatibility (500 max), metadata, allowed-tools,
                 hooks (well formed, no CLAUDE_SKILL_DIR, guarded, timed), unknown fields
    Body         line and token budget, one H1, required sections, two or more examples, leftover
                 template placeholders, HTML comments, TODO markers
    Files        every linked or mentioned file exists, no link leaves the skill folder, no file
                 uses ${CLAUDE_PLUGIN_ROOT} (a skill must work on its own), every bundled file is
                 mentioned in SKILL.md, references are one level deep, scripts parse
    Across       duplicate skill names, trigger phrases shared by two skills

Severity: error (fails the run), warn (fails only with --strict), info (shown only with -v).
Exit codes: 0 clean, 1 findings at a failing severity, 2 bad arguments or no skills found.

Standard library only. Python 3.8 or newer. PyYAML is used as an extra strict check when installed.
"""
from __future__ import annotations

import argparse
import ast
import json
import re
import shutil
import subprocess
import sys
from dataclasses import dataclass, field
from pathlib import Path
from typing import Dict, List, Optional, Tuple

ERROR, WARN, INFO = "error", "warn", "info"

NAME_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
RESERVED_WORDS = ("claude", "anthropic")
KNOWN_FIELDS = {"name", "description", "license", "compatibility", "metadata", "allowed-tools", "hooks"}
HOOK_EVENTS = {"PreToolUse", "PostToolUse", "UserPromptSubmit", "Stop", "SubagentStop", "SessionStart", "SessionEnd", "PreCompact", "Notification"}
ALLOWED_TOP_LEVEL = {"SKILL.md", "scripts", "references", "assets"}
BUNDLE_DIRS = ("scripts", "references", "assets")
MAX_NAME = 64
MAX_DESCRIPTION = 1024
MAX_COMPATIBILITY = 500
MAX_BODY_LINES = 500
WARN_BODY_LINES = 450
MAX_BODY_TOKENS = 5000  # rough: characters / 4

# Text that only exists in an unfilled skill template.
TEMPLATE_LEFTOVERS = re.compile(
    r"\[(?:skill-name|WHAT|WHEN|NEGATIVE TRIGGER|Skill Title|First major step|Second major step|"
    r"exact command|output skeleton|common scenario|realistic request|Hard rule|Verifiable condition|"
    r"author-or-org|category\]|Condition|Another one|input name|other-skill|Concrete situation)",
)
PATH_MENTION_RE = re.compile(r"(?<![\w/.\-])((?:scripts|references|assets)/[\w][\w./\-]*[\w])")
LINK_RE = re.compile(r"\]\(\s*([^)\s]+)(?:\s+\"[^\"]*\")?\s*\)")
HEADING_RE = re.compile(r"^(#{1,6})\s+(.*?)\s*#*\s*$")
USE_SKILL_RE = re.compile(r"\buse ([a-z][a-z0-9]*(?:-[a-z0-9]+)+)\b")


@dataclass
class Finding:
    severity: str
    rule: str
    message: str
    file: str = "SKILL.md"
    line: Optional[int] = None

    def where(self) -> str:
        return f"{self.file}:{self.line}" if self.line else self.file


@dataclass
class SkillResult:
    path: Path
    findings: List[Finding] = field(default_factory=list)
    name: Optional[str] = None
    phrases: List[str] = field(default_factory=list)

    def add(self, severity: str, rule: str, message: str, file: str = "SKILL.md", line: Optional[int] = None):
        self.findings.append(Finding(severity, rule, message, file, line))

    def count(self, severity: str) -> int:
        return sum(1 for f in self.findings if f.severity == severity)


# ----------------------------------------------------------------------------- frontmatter parsing


@dataclass
class Entry:
    value: object  # str, list of str, or dict of str -> str
    line: int
    kind: str  # scalar, block, map, list, flow, empty
    quoted: bool = False
    child_quoted: Dict[str, bool] = field(default_factory=dict)


def _unquote(raw: str) -> Tuple[str, bool]:
    raw = raw.strip()
    if len(raw) >= 2 and raw[0] == raw[-1] and raw[0] in "\"'":
        inner = raw[1:-1]
        if raw[0] == '"':
            inner = inner.replace('\\"', '"').replace("\\\\", "\\")
        else:
            inner = inner.replace("''", "'")
        return inner, True
    return raw, False


def _strip_comment(text: str) -> str:
    return re.sub(r"\s+#.*$", "", text).strip()


def parse_frontmatter(lines: List[str], first_line_no: int, res: SkillResult) -> Dict[str, Entry]:
    """A small YAML reader that covers what skill frontmatter uses. It reports shapes YAML would reject."""
    out: Dict[str, Entry] = {}
    n = len(lines)
    i = 0
    while i < n:
        raw = lines[i]
        line_no = first_line_no + i
        if not raw.strip() or raw.lstrip().startswith("#"):
            i += 1
            continue
        if "\t" in raw[: len(raw) - len(raw.lstrip())]:
            res.add(ERROR, "frontmatter-tab", "tab used for indentation; YAML allows spaces only", line=line_no)
        if raw[0] in " \t":
            res.add(ERROR, "frontmatter-indent", "unexpected indentation outside a field", line=line_no)
            i += 1
            continue
        m = re.match(r"^([^\s:#][^:]*?)\s*:(?:\s+(.*))?$", raw)
        if not m:
            res.add(ERROR, "frontmatter-syntax", f"not a 'key: value' line: {raw[:60]!r}", line=line_no)
            i += 1
            continue
        key, rest = m.group(1), (m.group(2) or "").rstrip()
        j = i + 1
        while j < n and (not lines[j].strip() or lines[j][0] in " \t"):
            j += 1
        block = lines[i + 1 : j]
        while block and not block[-1].strip():
            block.pop()
        if key in out:
            res.add(ERROR, "frontmatter-duplicate", f"field '{key}' appears twice", line=line_no)

        entry: Entry
        if re.fullmatch(r"[>|][+-]?\d*", rest):
            body = [b for b in block]
            indents = [len(b) - len(b.lstrip()) for b in body if b.strip()]
            cut = min(indents) if indents else 0
            body = [b[cut:].rstrip() for b in body]
            if rest.startswith(">"):
                paras, cur = [], []
                for b in body:
                    if b.strip():
                        cur.append(b.strip())
                    elif cur:
                        paras.append(" ".join(cur))
                        cur = []
                if cur:
                    paras.append(" ".join(cur))
                text = "\n".join(paras)
            else:
                text = "\n".join(body)
            entry = Entry(text.strip(), line_no, "block")
        elif key == "hooks" and rest == "" and any(b.strip() for b in block):
            # events, lists of hooks, mappings: too deep for the reader above, so the block is kept as it is and read by check_hooks
            entry = Entry("\n".join(block), line_no, "hooks")
        elif rest == "":
            content = [b for b in block if b.strip()]
            if not content:
                entry = Entry("", line_no, "empty")
            elif content[0].lstrip().startswith("- "):
                items = [c.lstrip()[2:].strip() for c in content if c.lstrip().startswith("- ")]
                entry = Entry([_unquote(x)[0] for x in items], line_no, "list")
            else:
                mapping: Dict[str, str] = {}
                quoted: Dict[str, bool] = {}
                for c in content:
                    cm = re.match(r"^\s+([^\s:#][^:]*?)\s*:\s*(.*)$", c)
                    if not cm:
                        res.add(ERROR, "frontmatter-syntax", f"cannot read nested line: {c.strip()[:60]!r}", line=line_no)
                        continue
                    sub_key, sub_val = cm.group(1), cm.group(2)
                    is_quoted_val = sub_val.strip()[:1] in ("\"", "'")
                    text, was_quoted = _unquote(sub_val if is_quoted_val else _strip_comment(sub_val))
                    mapping[sub_key] = text
                    quoted[sub_key] = was_quoted
                entry = Entry(mapping, line_no, "map", child_quoted=quoted)
        elif rest[0] in "\"'":
            text = rest
            if not (len(rest) >= 2 and rest[-1] == rest[0]):
                text = " ".join([rest] + [b.strip() for b in block])
            value, _ = _unquote(text)
            entry = Entry(value, line_no, "scalar", quoted=True)
        elif rest[0] in "[{":
            entry = Entry(rest, line_no, "flow")
        else:
            text = _strip_comment(rest)
            if block:
                text = " ".join([text] + [b.strip() for b in block])
            if re.search(r":\s", text) or text.endswith(":"):
                res.add(
                    ERROR,
                    "frontmatter-colon",
                    f"unquoted value of '{key}' contains ': '; YAML reads it as a nested map. Quote it or use '>-'",
                    line=line_no,
                )
            if text[:1] in "@`%*&!|>":
                res.add(ERROR, "frontmatter-syntax", f"value of '{key}' starts with a reserved YAML character", line=line_no)
            entry = Entry(text, line_no, "scalar")
        out[key] = entry
        i = j
    return out


def check_hooks(ent: Entry, res: SkillResult) -> None:
    """The hooks a skill declares in its frontmatter: well formed, and safe to run in a project that has no armed build."""
    if ent.kind != "hooks":
        res.add(ERROR, "hooks-shape", "hooks must be a block: event names, each with a list of hooks", line=ent.line)
        return
    text = str(ent.value)
    events = re.findall(r"^ {1,4}([A-Za-z]+):\s*$", text, flags=re.M)
    if not events:
        res.add(ERROR, "hooks-shape", "hooks has no event (such as Stop) with hooks under it", line=ent.line)
    for event in events:
        if event not in HOOK_EVENTS:
            res.add(WARN, "hooks-event", f"'{event}' is not a Claude Code hook event ({', '.join(sorted(HOOK_EVENTS))})", line=ent.line)
    types = re.findall(r"^\s*(?:-\s*)?type:\s*(\S+)", text, flags=re.M)
    commands = re.findall(r"^\s*(?:-\s*)?command:\s*(.+?)\s*$", text, flags=re.M)
    if not commands:
        res.add(ERROR, "hooks-shape", "a hook needs 'type: command' and a 'command:'", line=ent.line)
    if len(types) != len(commands) or any(t.strip("'\"") != "command" for t in types):
        res.add(ERROR, "hooks-shape", "each hook needs 'type: command' and a 'command:' (other hook types are not used by skills)", line=ent.line)
    for command in commands:
        if "CLAUDE_SKILL_DIR" in command:
            res.add(ERROR, "hooks-skill-dir", "CLAUDE_SKILL_DIR is empty inside a hook command: call a copy in the project, as the gate does ($CLAUDE_PROJECT_DIR)", line=ent.line)
        if "|| exit 0" not in command:
            res.add(WARN, "hooks-unguarded", "the command should do nothing when its script is missing ('test -f <script> || exit 0; ...'): a hook runs in every project the skill is used in", line=ent.line)
    if not re.search(r"^\s*timeout:\s*\d+", text, flags=re.M):
        res.add(WARN, "hooks-timeout", "no timeout: a hook that runs checks needs one (600 for the gate)", line=ent.line)


# ----------------------------------------------------------------------------- body helpers


def strip_inline_code(text: str) -> str:
    return re.sub(r"`[^`\n]*`", "", text)


def body_lines(lines: List[str], first_line_no: int):
    """Yield (line_no, text, in_fence)."""
    fenced = False
    for idx, line in enumerate(lines):
        no = first_line_no + idx
        if line.lstrip().startswith(("```", "~~~")):
            fenced = not fenced
            yield no, line, True
            continue
        yield no, line, fenced


def slug(heading: str) -> str:
    text = strip_inline_code(heading).lower()
    text = re.sub(r"[^\w\s-]", "", text)
    return re.sub(r"\s", "-", text.strip())


def read_text(path: Path, res: SkillResult, rel: str) -> Optional[str]:
    try:
        raw = path.read_bytes()
    except OSError as exc:
        res.add(ERROR, "file-unreadable", f"cannot read: {exc}", file=rel)
        return None
    if raw.startswith(b"\xef\xbb\xbf"):
        res.add(ERROR, "file-bom", "file starts with a byte order mark; remove it", file=rel)
        raw = raw[3:]
    try:
        return raw.decode("utf-8")
    except UnicodeDecodeError:
        res.add(ERROR, "file-encoding", "file is not valid UTF-8", file=rel)
        return None


# ----------------------------------------------------------------------------- validation of one skill


def validate_skill(skill_dir: Path, known_skills: set) -> SkillResult:
    res = SkillResult(skill_dir)
    folder = skill_dir.name

    # ---- structure
    if not NAME_RE.match(folder) or len(folder) > MAX_NAME:
        res.add(ERROR, "folder-name", f"folder '{folder}' must be kebab-case (a-z, 0-9, single hyphens) and 64 characters or fewer", file=".")
    entries = sorted(p for p in skill_dir.iterdir() if not p.name.startswith(".") and p.name != "__pycache__")
    names = {p.name for p in entries}
    if "SKILL.md" not in names:
        variants = [p.name for p in entries if p.name.lower() == "skill.md"]
        if variants:
            res.add(ERROR, "skill-md-name", f"found '{variants[0]}'; the file must be named exactly SKILL.md", file=".")
        else:
            res.add(ERROR, "skill-md-missing", "no SKILL.md in this folder", file=".")
        return res
    for p in entries:
        if p.name.lower().startswith("readme"):
            res.add(ERROR, "no-readme", "README files do not belong in a skill folder; put docs in SKILL.md or references/", file=p.name)
        elif p.name not in ALLOWED_TOP_LEVEL and not p.name.lower().startswith("license"):
            res.add(WARN, "stray-file", f"'{p.name}' is not SKILL.md, scripts/, references/, assets/ or a licence file", file=p.name)
        if p.is_file() and p.stat().st_size == 0:
            res.add(ERROR, "empty-file", "file is empty", file=p.name)
    bundled: List[Path] = []
    for d in BUNDLE_DIRS:
        base = skill_dir / d
        if base.is_dir():
            for f in sorted(base.rglob("*")):
                if f.is_file() and "__pycache__" not in f.parts and f.suffix != ".pyc" and not f.name.startswith("."):
                    bundled.append(f)
                    if f.stat().st_size == 0:
                        res.add(ERROR, "empty-file", "file is empty", file=f.relative_to(skill_dir).as_posix())

    text = read_text(skill_dir / "SKILL.md", res, "SKILL.md")
    if text is None:
        return res
    if "\r\n" in text:
        res.add(WARN, "line-endings", "SKILL.md uses CRLF line endings; use LF")
    all_lines = text.replace("\r\n", "\n").split("\n")

    # ---- frontmatter
    if not all_lines or all_lines[0].strip() != "---":
        res.add(ERROR, "frontmatter-open", "SKILL.md must start with a line containing only ---", line=1)
        return res
    end = next((i for i in range(1, len(all_lines)) if all_lines[i].strip() == "---"), None)
    if end is None:
        res.add(ERROR, "frontmatter-close", "frontmatter is never closed with a --- line", line=1)
        return res
    fm_lines = all_lines[1:end]
    fm = parse_frontmatter(fm_lines, 2, res)
    fm_text = "\n".join(fm_lines)
    if "<" in fm_text or ">" in fm_text:
        for i, l in enumerate(fm_lines):
            # '>' or '>-' alone starts a folded scalar; anything else is an angle bracket.
            cleaned = re.sub(r"^\s*[\w-]+:\s*>[+-]?\d*\s*$", "", l)
            if "<" in cleaned or ">" in cleaned:
                res.add(ERROR, "frontmatter-angle", "angle brackets are not allowed in frontmatter (it is injected into the system prompt)", line=2 + i)
                break
    try:
        import yaml  # type: ignore

        try:
            loaded = yaml.safe_load(fm_text)
            if not isinstance(loaded, dict):
                res.add(ERROR, "frontmatter-yaml", "frontmatter is not a YAML mapping", line=2)
        except yaml.YAMLError as exc:
            res.add(ERROR, "frontmatter-yaml", f"PyYAML cannot parse the frontmatter: {str(exc).splitlines()[0]}", line=2)
    except ImportError:
        pass

    for key, ent in fm.items():
        if key not in KNOWN_FIELDS:
            res.add(WARN, "frontmatter-unknown-field", f"'{key}' is not a recognised field (name, description, license, compatibility, metadata, allowed-tools, hooks)", line=ent.line)

    if "hooks" in fm:
        check_hooks(fm["hooks"], res)

    # name
    name_ent = fm.get("name")
    if not name_ent or not isinstance(name_ent.value, str) or not name_ent.value.strip():
        res.add(ERROR, "name-missing", "'name' is required", line=2)
    else:
        name = name_ent.value.strip()
        res.name = name
        if len(name) > MAX_NAME:
            res.add(ERROR, "name-length", f"name is {len(name)} characters; the limit is {MAX_NAME}", line=name_ent.line)
        if not NAME_RE.match(name):
            res.add(ERROR, "name-format", f"name '{name}' must use a-z, 0-9 and single hyphens, with no leading or trailing hyphen", line=name_ent.line)
        if name != folder:
            res.add(ERROR, "name-folder", f"name '{name}' must equal the folder name '{folder}'", line=name_ent.line)
        for word in RESERVED_WORDS:
            if word in name.lower():
                res.add(ERROR, "name-reserved", f"name contains the reserved word '{word}'", line=name_ent.line)

    # description
    d_ent = fm.get("description")
    if not d_ent or not isinstance(d_ent.value, str) or not d_ent.value.strip():
        res.add(ERROR, "description-missing", "'description' is required and must not be empty", line=2)
    else:
        desc = " ".join(d_ent.value.split())
        line = d_ent.line
        if len(desc) > MAX_DESCRIPTION:
            res.add(ERROR, "description-length", f"description is {len(desc)} characters; the limit is {MAX_DESCRIPTION}", line=line)
        elif len(desc) > 1000:
            res.add(WARN, "description-length", f"description is {len(desc)} characters, close to the {MAX_DESCRIPTION} limit", line=line)
        if len(desc) < 80:
            res.add(WARN, "description-short", "description is very short; say what it does, when to use it and what it is not for", line=line)
        if not re.search(r"\buse (?:this |it )?(?:when|for|whenever)\b|\bwhen the user\b|\btrigger", desc, re.I):
            res.add(WARN, "description-when", "description has no WHEN clause (for example 'Use when the user says ...')", line=line)
        if not re.search(r"\bnot (?:for|when|to be used|meant)\b", desc, re.I):
            res.add(WARN, "description-negative", "description has no negative trigger ('Not for X (use other-skill)')", line=line)
        quoted_phrases = re.findall(r"\"([^\"]{3,80})\"", desc)
        res.phrases = [p.strip().lower() for p in quoted_phrases]
        if not quoted_phrases:
            res.add(WARN, "description-phrases", "description has no quoted trigger phrases a user would really say", line=line)
        if re.match(r"(?i)helps? (?:with|you)\b", desc):
            res.add(WARN, "description-vague", "description starts with 'Helps with'; say what the skill does", line=line)
        without_quotes = re.sub(r"\"[^\"]*\"", "", desc)
        if re.search(r"\b(?:I|I'm|I'll|my|me|you|your|we|our)\b", without_quotes):
            res.add(WARN, "description-person", "description should be third person (no I, you, we)", line=line)
        for ref in USE_SKILL_RE.findall(desc):
            if ref not in known_skills:
                res.add(INFO, "unknown-skill-reference", f"description says 'use {ref}', which is not a skill in this repo", line=line)

    # optional fields
    lic = fm.get("license")
    if lic and not str(lic.value).strip():
        res.add(WARN, "license-empty", "license is present but empty; fill it or delete the line", line=lic.line)
    comp = fm.get("compatibility")
    if comp:
        c = " ".join(str(comp.value).split())
        if not c:
            res.add(ERROR, "compatibility-empty", "compatibility is present but empty", line=comp.line)
        elif len(c) > MAX_COMPATIBILITY:
            res.add(ERROR, "compatibility-length", f"compatibility is {len(c)} characters; the limit is {MAX_COMPATIBILITY}", line=comp.line)
    elif any(f.suffix in (".py", ".sh", ".ps1", ".js") for f in bundled if f.relative_to(skill_dir).parts[0] == "scripts"):
        res.add(WARN, "compatibility-missing", "the skill bundles scripts but declares no 'compatibility' (runtime and tools it needs)")
    meta = fm.get("metadata")
    if not meta:
        res.add(WARN, "metadata-missing", "no 'metadata' block (author, version, category are expected)")
    elif meta.kind != "map":
        res.add(ERROR, "metadata-shape", "metadata must be a mapping of keys to values", line=meta.line)
    else:
        m = meta.value  # type: ignore[assignment]
        for k in ("author", "version"):
            if not m.get(k):  # type: ignore[union-attr]
                res.add(WARN, "metadata-field", f"metadata.{k} is missing", line=meta.line)
        ver = m.get("version")  # type: ignore[union-attr]
        if ver and not meta.child_quoted.get("version") and re.fullmatch(r"\d+(?:\.\d+)?", ver):
            res.add(WARN, "metadata-version", f"metadata.version {ver} is read as a number; quote it, for example \"{ver}.0\"", line=meta.line)
        elif ver and not re.fullmatch(r"\d+\.\d+\.\d+(?:[-+][\w.]+)?", ver):
            res.add(WARN, "metadata-version", f"metadata.version '{ver}' is not major.minor.patch", line=meta.line)
    tools = fm.get("allowed-tools")
    if tools:
        t = str(tools.value).strip()
        if not t:
            res.add(WARN, "allowed-tools-empty", "allowed-tools is present but empty; fill it or delete the line", line=tools.line)
        elif "," in t:
            res.add(WARN, "allowed-tools-format", "allowed-tools is space-separated; remove the commas", line=tools.line)

    # ---- body
    body_start = end + 1
    body = all_lines[body_start:]
    body_first_no = body_start + 1
    body_text = "\n".join(body)
    if not body_text.strip():
        res.add(ERROR, "body-empty", "SKILL.md has no instructions after the frontmatter", line=body_first_no)
        return res
    if len(body) > MAX_BODY_LINES:
        res.add(ERROR, "body-length", f"body is {len(body)} lines; the limit is {MAX_BODY_LINES}. Move detail to references/", line=body_first_no)
    elif len(body) > WARN_BODY_LINES:
        res.add(WARN, "body-length", f"body is {len(body)} lines, close to the {MAX_BODY_LINES} limit", line=body_first_no)
    approx_tokens = len(body_text) // 4
    if approx_tokens > MAX_BODY_TOKENS:
        res.add(WARN, "body-tokens", f"body is about {approx_tokens} tokens; the budget is about {MAX_BODY_TOKENS}", line=body_first_no)

    headings: List[Tuple[int, int, str]] = []  # level, line, text
    comment_open = False
    for no, line, fenced in body_lines(body, body_first_no):
        if fenced:
            continue
        plain = strip_inline_code(line)
        if "<!--" in plain or comment_open:
            res.add(ERROR, "html-comment", "HTML comment left in the body; delete it before shipping", line=no)
            comment_open = "-->" not in plain
        m = HEADING_RE.match(line)
        if m:
            headings.append((len(m.group(1)), no, m.group(2)))
        if re.search(r"\b(?:TODO|FIXME|XXX)\b", plain):
            res.add(WARN, "todo-marker", "TODO/FIXME marker left in the body", line=no)
        mm = TEMPLATE_LEFTOVERS.search(plain)
        if mm:
            res.add(ERROR, "template-placeholder", f"unfilled template text: {mm.group(0)}...", line=no)

    h1 = [h for h in headings if h[0] == 1]
    if not h1:
        res.add(ERROR, "h1-missing", "the body needs one H1 title", line=body_first_no)
    elif len(h1) > 1:
        res.add(WARN, "h1-multiple", f"{len(h1)} H1 headings; use one", line=h1[1][1])

    h2 = [(ln, txt) for lvl, ln, txt in headings if lvl == 2]

    def has_section(prefix: str) -> Optional[Tuple[int, str]]:
        return next(((ln, t) for ln, t in h2 if t.lower().startswith(prefix)), None)

    required = [
        ("instructions", ERROR, "section-instructions", "## Instructions"),
        ("when to use", WARN, "section-when-to-use", "## When to use"),
        ("when not to use", WARN, "section-when-not", "## When not to use"),
        ("examples", WARN, "section-examples", "## Examples"),
        ("troubleshooting", WARN, "section-troubleshooting", "## Troubleshooting"),
    ]
    for prefix, sev, rule, label in required:
        if not has_section(prefix):
            res.add(sev, rule, f"missing section '{label}'")
    if bundled and not has_section("bundled resources"):
        res.add(WARN, "section-bundled", "the skill bundles files but has no '## Bundled resources' section")

    def section_text(prefix: str) -> str:
        start = has_section(prefix)
        if not start:
            return ""
        out_lines = []
        for no, line, fenced in body_lines(body, body_first_no):
            if no <= start[0]:
                continue
            m = HEADING_RE.match(line)
            if not fenced and m and len(m.group(1)) <= 2:
                break
            out_lines.append(line)
        return "\n".join(out_lines)

    for prefix, rule in (("instructions", "section-empty"), ("troubleshooting", "section-empty")):
        sec = has_section(prefix)
        if sec and not section_text(prefix).strip():
            res.add(ERROR if prefix == "instructions" else WARN, rule, f"section '{sec[1]}' is empty", line=sec[0])
    ex = has_section("examples")
    if ex:
        n_examples = len([1 for lvl, ln, t in headings if lvl == 3 and ln > ex[0] and t.lower().startswith("example")])
        if n_examples < 2:
            res.add(WARN, "examples-count", f"{n_examples} worked example(s) under '## Examples'; the template asks for at least two (one common, one edge or paraphrased)", line=ex[0])

    # ---- links and mentioned files
    heading_slugs = {slug(t) for _, _, t in headings}
    mentioned: Dict[str, int] = {}
    for no, line, fenced in body_lines(body, body_first_no):
        if not fenced:
            for target in LINK_RE.findall(strip_inline_code(line)):
                if re.match(r"^[a-z][a-z0-9+.\-]*:", target, re.I):
                    continue
                if target.startswith("#"):
                    if target[1:] and target[1:] not in heading_slugs:
                        res.add(WARN, "anchor-missing", f"link to {target} matches no heading in this file", line=no)
                    continue
                path_part = target.split("#", 1)[0]
                if not path_part:
                    continue
                if "CLAUDE_PLUGIN_ROOT" in path_part:
                    continue  # reported by the plugin-root check below
                resolved = (skill_dir / path_part).resolve()
                try:
                    rel = resolved.relative_to(skill_dir.resolve()).as_posix()
                except ValueError:
                    res.add(ERROR, "link-outside", f"link '{target}' leaves the skill folder", line=no)
                    continue
                if not resolved.exists():
                    res.add(ERROR, "link-broken", f"linked file does not exist: {path_part}", line=no)
                else:
                    mentioned.setdefault(rel, no)
        for m in PATH_MENTION_RE.finditer(line):
            p = m.group(1).rstrip(".")
            if not (skill_dir / p).exists():
                res.add(ERROR, "file-missing", f"mentioned file does not exist: {p}", line=no)
            else:
                mentioned.setdefault(Path(p).as_posix(), no)

    # orphan files and chained references
    for f in bundled:
        rel = f.relative_to(skill_dir).as_posix()
        # a file counts as mentioned when its path is, or when a folder above it is (a folder of copied data is one thing to load)
        covered = any(rel.startswith(m.rstrip("/") + "/") for m in mentioned if "." not in Path(m).name)
        if rel not in mentioned and not covered:
            res.add(WARN, "orphan-file", f"'{rel}' is never mentioned in SKILL.md, so the agent will not know to load it", file=rel)
    for f in bundled:
        rel = f.relative_to(skill_dir).as_posix()
        if rel.startswith("references/") and f.suffix == ".md":
            ref_text = f.read_text(encoding="utf-8", errors="replace")
            for m in PATH_MENTION_RE.finditer(ref_text):
                target = m.group(1).rstrip(".")
                if target != rel and target.startswith("references/") and (skill_dir / target).exists():
                    res.add(WARN, "reference-chain", f"{rel} points to {target}; keep references one level deep (SKILL.md -> reference)", file=rel)
                    break

    # a skill copied on its own has no plugin root
    for f in [skill_dir / "SKILL.md"] + bundled:
        content = f.read_text(encoding="utf-8", errors="replace")
        for no, line in enumerate(content.splitlines(), 1):
            if "CLAUDE_PLUGIN_ROOT" in line:
                res.add(ERROR, "plugin-root", "uses CLAUDE_PLUGIN_ROOT, which breaks a skill installed on its own; bundle the file in the skill",
                        file=f.relative_to(skill_dir).as_posix(), line=no)
                break

    # ---- scripts
    for f in bundled:
        rel = f.relative_to(skill_dir).as_posix()
        if not rel.startswith("scripts/"):
            continue
        if f.suffix == ".py":
            try:
                ast.parse(f.read_text(encoding="utf-8"), filename=rel)
            except SyntaxError as exc:
                res.add(ERROR, "script-syntax", f"Python syntax error: {exc.msg}", file=rel, line=exc.lineno)
            except (OSError, UnicodeDecodeError) as exc:
                res.add(ERROR, "script-unreadable", f"cannot read script: {exc}", file=rel)
        elif f.suffix == ".sh":
            if shutil.which("bash"):
                proc = subprocess.run(["bash", "-n", str(f)], capture_output=True, text=True)
                if proc.returncode != 0:
                    res.add(ERROR, "script-syntax", f"bash -n failed: {proc.stderr.strip().splitlines()[0] if proc.stderr.strip() else 'syntax error'}", file=rel)
            else:
                res.add(INFO, "script-unchecked", "bash not found; shell script syntax not checked", file=rel)

    for ref in USE_SKILL_RE.findall(body_text):
        if ref not in known_skills and ref != res.name:
            res.add(INFO, "unknown-skill-reference", f"body says 'use {ref}', which is not a skill in this repo")
            break
    return res


# ----------------------------------------------------------------------------- discovery and reporting


def discover(args_paths: List[str], default_root: Path) -> List[Path]:
    paths = [Path(p) for p in args_paths] if args_paths else [default_root]
    skills: List[Path] = []
    for p in paths:
        if not p.exists():
            print(f"error: path not found: {p}", file=sys.stderr)
            sys.exit(2)
        p = p.resolve()
        if p.is_file():
            print(f"error: {p} is a file; pass a skill folder or a folder of skills", file=sys.stderr)
            sys.exit(2)
        if (p / "SKILL.md").exists() or any(c.name.lower() == "skill.md" for c in p.iterdir() if c.is_file()):
            skills.append(p)
        else:
            for child in sorted(p.iterdir()):
                if child.is_dir() and not child.name.startswith((".", "_")) and child.name != "__pycache__":
                    skills.append(child)
    seen, unique = set(), []
    for s in skills:
        if s not in seen:
            seen.add(s)
            unique.append(s)
    return unique


def main() -> int:
    ap = argparse.ArgumentParser(description="Validate skills against the skill template and guide.")
    ap.add_argument("paths", nargs="*", help="skill folders, or folders that contain skills (default: ./plugin/skills)")
    ap.add_argument("--strict", action="store_true", help="treat warnings as failures")
    ap.add_argument("-v", "--verbose", action="store_true", help="also show info lines")
    ap.add_argument("--json", action="store_true", help="print findings as JSON")
    ap.add_argument("--no-color", action="store_true", help="disable colour")
    args = ap.parse_args()

    repo_root = Path(__file__).resolve().parent.parent
    skill_dirs = discover(args.paths, repo_root / "plugin" / "skills")
    if not skill_dirs:
        print("error: no skill folders found", file=sys.stderr)
        return 2

    known = {d.name for d in skill_dirs} | {d.name for d in (repo_root / "plugin" / "skills").glob("*") if d.is_dir()}
    results = [validate_skill(d, known) for d in skill_dirs]

    # across skills
    by_name: Dict[str, List[SkillResult]] = {}
    by_phrase: Dict[str, List[SkillResult]] = {}
    for r in results:
        if r.name:
            by_name.setdefault(r.name, []).append(r)
        for ph in set(r.phrases):
            by_phrase.setdefault(ph, []).append(r)
    for name, rs in by_name.items():
        if len(rs) > 1:
            for r in rs:
                r.add(ERROR, "name-duplicate", f"name '{name}' is used by {len(rs)} skills: {', '.join(x.path.name for x in rs)}")
    for ph, rs in by_phrase.items():
        if len(rs) > 1:
            for r in rs:
                others = ", ".join(x.path.name for x in rs if x is not r)
                r.add(WARN, "trigger-overlap", f'trigger phrase "{ph}" is also claimed by {others}; the wrong skill may fire')

    use_color = sys.stdout.isatty() and not args.no_color
    paint = lambda code, s: f"\033[{code}m{s}\033[0m" if use_color else s
    colors = {ERROR: "31", WARN: "33", INFO: "36"}

    if args.json:
        payload = [
            {
                "skill": r.path.name,
                "path": str(r.path),
                "findings": [f.__dict__ for f in r.findings if args.verbose or f.severity != INFO],
            }
            for r in results
        ]
        print(json.dumps(payload, indent=2))
    else:
        for r in results:
            shown = [f for f in r.findings if args.verbose or f.severity != INFO]
            order = {ERROR: 0, WARN: 1, INFO: 2}
            shown.sort(key=lambda f: (order[f.severity], f.file, f.line or 0))
            errs, warns = r.count(ERROR), r.count(WARN)
            status = paint("31", "FAIL") if errs else (paint("33", "WARN") if warns else paint("32", "PASS"))
            print(f"{status}  {r.path.name}  ({errs} errors, {warns} warnings)")
            for f in shown:
                tag = paint(colors[f.severity], f"{f.severity.upper():5}")
                print(f"    {tag} {f.rule:<26} {f.message}  [{f.where()}]")
        print()
        width = max(len(r.path.name) for r in results)
        print(f"{'skill':<{width}}  errors  warnings  result")
        for r in results:
            errs, warns = r.count(ERROR), r.count(WARN)
            result = "FAIL" if errs or (args.strict and warns) else "ok"
            print(f"{r.path.name:<{width}}  {errs:>6}  {warns:>8}  {result}")
        total_e = sum(r.count(ERROR) for r in results)
        total_w = sum(r.count(WARN) for r in results)
        failed = [r for r in results if r.count(ERROR) or (args.strict and r.count(WARN))]
        print(f"\n{len(results)} skills checked: {len(results) - len(failed)} passed, {len(failed)} failed ({total_e} errors, {total_w} warnings)")

    failing = any(r.count(ERROR) or (args.strict and r.count(WARN)) for r in results)
    return 1 if failing else 0


if __name__ == "__main__":
    sys.exit(main())
