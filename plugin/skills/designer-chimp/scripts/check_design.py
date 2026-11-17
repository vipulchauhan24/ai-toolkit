#!/usr/bin/env python3
"""Check a DESIGN.md against the google-labs-code/design.md spec and the designer-chimp rules.

Usage:
    python3 check_design.py DESIGN.md [--min-target N] [--root DIR]

    --min-target N   warn when a button, input, tab or nav component is shorter than N px
                     (use 44 for mobile and touch-first products)
    --root DIR       project root for the paths named in the Sources section
                     (default: the folder that holds DESIGN.md)

The spec rules below are a snapshot of docs/spec.md at version alpha, checked against the raw
file on 2026-11-17. If the spec changes, this script does not follow it: re-read the spec.

Spec rules (google-labs-code/design.md, docs/spec.md):
    - tokens sit in YAML front matter (opened and closed by a line that is exactly ---) and/or in
      fenced yaml blocks; blocks merge; a top-level key may appear only once in the whole file
    - schema: version, name, description, omitted, colors, typography, rounded, spacing, components
    - colors are CSS colors, dimensions use px, em or rem, lineHeight is a dimension or a number
    - references are written {group.token} and must resolve; outside components they must point
      to a primitive value
    - body sections are ## headings in this order: Overview, Colors, Typography, Layout,
      Elevation & Depth, Shapes, Components, Do's and Don'ts; unknown sections are kept;
      a duplicate heading is an error; a missing section or token group warns unless listed in
      omitted (spacing also covers Layout, rounded also covers Shapes)
    - colors must define primary; component text and background pairs are contrast checked

designer-chimp rules on top of the spec:
    - the file has a name, an Open decisions section, and Sources and Changelog sections after the
      eight standard ones
    - no placeholders (angle-bracket or square-bracket stand-ins, TODO, TBD, lorem)
    - rules give something to inspect: vague sentences with no token, number or hex are flagged
    - every color token is used by a component or named in the prose
    - paths named in Sources exist; the prose mentions focus and token use (guide checklist)

ERROR fails the run. WARN is advice: fix it or be ready to say why the text is right as written.
Standard library only. Python 3.8 or newer.
Exit 0: no errors. Exit 1: errors found. Exit 2: bad arguments or unreadable file.
"""
import argparse
import json
import re
import sys
from pathlib import Path

TOP_KEYS = ("version", "name", "description", "omitted", "colors", "typography", "rounded", "spacing", "components")
TYPO_FIELDS = ("fontFamily", "fontSize", "fontWeight", "lineHeight", "letterSpacing", "fontFeature", "fontVariation")
COMPONENT_PROPS = ("backgroundColor", "textColor", "typography", "rounded", "padding", "size", "height", "width")
SECTION_ORDER = ["overview", "colors", "typography", "layout", "elevation", "shapes", "components", "dos-donts"]
SECTION_NAMES = {
    "overview": "Overview", "colors": "Colors", "typography": "Typography", "layout": "Layout",
    "elevation": "Elevation & Depth", "shapes": "Shapes", "components": "Components", "dos-donts": "Do's and Don'ts",
}
ALIASES = {
    "overview": "overview", "brand and style": "overview", "colors": "colors", "typography": "typography",
    "layout": "layout", "layout and spacing": "layout", "elevation": "elevation", "elevation and depth": "elevation",
    "shapes": "shapes", "components": "components", "dos and donts": "dos-donts",
}
EXTRA_SECTIONS = ("sources", "open decisions", "changelog")
NAMED_COLORS = set("""aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown
burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray
darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue
darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite
forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory
khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen
lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime
limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue
mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive
olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum
powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue
slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke
yellow yellowgreen transparent""".split())
HEX_RE = re.compile(r"^#(?:[0-9A-Fa-f]{3,4}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$")
FUNC_RE = re.compile(r"^(?:rgb|rgba|hsl|hsla|hwb|oklch|oklab|lch|lab|color-mix|color)\(.+\)$", re.I)
DIM_RE = re.compile(r"^-?\d+(?:\.\d+)?(?:px|em|rem)$")
REF_RE = re.compile(r"^\{([A-Za-z0-9_.\-]+)\}$")
VAGUE_RE = re.compile(
    r"\b(?:clean|modern|sleek|nice|beautiful|intuitive|user-friendly|pleasant|appropriate|professional|consistent(?:ly)?|"
    r"as needed|good|great|elegant|polished|seamless|visually appealing|easy to use|looks? and feels?)\b", re.I)
PLACEHOLDER_RE = re.compile(r"<(?!https?:)[A-Za-z][^<>\n]{0,60}>")
LEFTOVER_RE = re.compile(r"\b(?:TODO|TBD|FIXME)\b|lorem ipsum", re.I)
BRACKET_RE = re.compile(r"\[(?:[A-Z][A-Za-z ,/-]{2,40})\](?!\()")

errors = []
warns = []


def err(line, msg):
    errors.append((line, msg))


def warn(line, msg):
    warns.append((line, msg))


# ----------------------------------------------------------------------------- mini YAML


class YamlError(Exception):
    def __init__(self, line, msg):
        super().__init__(msg)
        self.line = line
        self.msg = msg


KEY_RE = re.compile(r"^([A-Za-z0-9_.\-]+):(?:\s+(.*))?$")


def parse_scalar(rest, ln):
    if rest.startswith('"'):
        m = re.match(r'^"((?:[^"\\]|\\.)*)"\s*(?:#.*)?$', rest)
        if not m:
            raise YamlError(ln, "unterminated or malformed double-quoted string")
        try:
            return json.loads('"' + m.group(1) + '"')
        except ValueError:
            return m.group(1)
    if rest.startswith("'"):
        m = re.match(r"^'((?:[^']|'')*)'\s*(?:#.*)?$", rest)
        if not m:
            raise YamlError(ln, "unterminated or malformed single-quoted string")
        return m.group(1).replace("''", "'")
    if rest.startswith("{"):
        raise YamlError(ln, "unquoted value starting with '{' is read as a YAML map; quote token references: \"{colors.primary}\"")
    if rest.startswith("#"):
        raise YamlError(ln, "unquoted value starting with '#' is read as a comment; quote colors: \"#1D4ED8\"")
    if rest[0] in "|>":
        raise YamlError(ln, "block scalars (| and >) are not supported; use a quoted one-line string")
    if rest.startswith("["):
        m = re.match(r"^\[(.*)\]\s*(?:#.*)?$", rest)
        if not m:
            raise YamlError(ln, "malformed inline list")
        inner = m.group(1).strip()
        return [parse_scalar(x.strip(), ln) for x in inner.split(",")] if inner else []
    rest = re.sub(r"\s+#.*$", "", rest).strip()
    if re.fullmatch(r"-?\d+", rest):
        return int(rest)
    if re.fullmatch(r"-?\d*\.\d+", rest):
        return float(rest)
    if rest in ("true", "false"):
        return rest == "true"
    if rest in ("null", "~"):
        return None
    return rest


def parse_block(lines, pos, indent, loc, path):
    s = lines[pos][1]
    if s == "-" or s.startswith("- "):
        return parse_list(lines, pos, indent, loc, path)
    return parse_map(lines, pos, indent, loc, path)


def parse_map(lines, pos, indent, loc, path):
    out = {}
    while pos < len(lines):
        ind, s, ln = lines[pos]
        if ind < indent:
            break
        if ind > indent:
            raise YamlError(ln, "unexpected indentation")
        if s == "-" or s.startswith("- "):
            break
        m = KEY_RE.match(s)
        if not m:
            raise YamlError(ln, f"expected 'key: value', got '{s[:40]}'")
        key, rest = m.group(1), (m.group(2) or "").strip()
        if key in out:
            raise YamlError(ln, f"duplicate key '{key}'")
        pos += 1
        loc[path + (key,)] = ln
        if rest == "":
            if pos < len(lines) and (lines[pos][0] > indent or (lines[pos][0] == indent and lines[pos][1].startswith("- "))):
                val, pos = parse_block(lines, pos, lines[pos][0], loc, path + (key,))
            else:
                val = None
        else:
            val = parse_scalar(rest, ln)
        out[key] = val
    return out, pos


def parse_list(lines, pos, indent, loc, path):
    items = []
    while pos < len(lines):
        ind, s, ln = lines[pos]
        if ind != indent or not (s == "-" or s.startswith("- ")):
            break
        content = s[1:].strip()
        pos += 1
        if content == "":
            if pos < len(lines) and lines[pos][0] > indent:
                val, pos = parse_block(lines, pos, lines[pos][0], loc, path)
            else:
                val = None
        elif KEY_RE.match(content):
            lines[pos - 1] = (indent + 2, content, ln)
            pos -= 1
            val, pos = parse_map(lines, pos, indent + 2, loc, path)
        else:
            val = parse_scalar(content, ln)
        items.append(val)
    return items, pos


def parse_yaml(text, first_line, loc):
    lines = []
    for i, raw in enumerate(text.split("\n")):
        lead = raw[:len(raw) - len(raw.lstrip())]
        if "\t" in lead:
            raise YamlError(first_line + i, "tab indentation is not allowed in YAML")
        stripped = raw.strip()
        if not stripped or stripped.startswith("#"):
            continue
        lines.append((len(raw) - len(raw.lstrip(" ")), stripped, first_line + i))
    if not lines:
        return {}
    val, pos = parse_block(lines, 0, lines[0][0], loc, ())
    if pos < len(lines):
        raise YamlError(lines[pos][2], "could not read this line; check the indentation")
    if not isinstance(val, dict):
        raise YamlError(lines[0][2], "tokens must be a mapping of keys to values")
    return val


# ----------------------------------------------------------------------------- color maths


def to_rgb(value):
    v = value.strip()
    if HEX_RE.match(v):
        h = v[1:]
        if len(h) in (3, 4):
            h = "".join(ch * 2 for ch in h)
        return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
    m = re.match(r"^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)", v, re.I)
    if m:
        return tuple(int(x) for x in m.groups())
    m = re.match(r"^hsla?\(\s*(-?[\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%", v, re.I)
    if m:
        h, sat, lig = float(m.group(1)) % 360 / 360, float(m.group(2)) / 100, float(m.group(3)) / 100
        q = lig * (1 + sat) if lig < 0.5 else lig + sat - lig * sat
        pq = 2 * lig - q

        def chan(t):
            t %= 1
            if t < 1 / 6:
                return pq + (q - pq) * 6 * t
            if t < 1 / 2:
                return q
            if t < 2 / 3:
                return pq + (q - pq) * (2 / 3 - t) * 6
            return pq
        return tuple(round(chan(h + d) * 255) for d in (1 / 3, 0, -1 / 3))
    if v.lower() == "white":
        return (255, 255, 255)
    if v.lower() == "black":
        return (0, 0, 0)
    return None


def luminance(rgb):
    def lin(c):
        c = c / 255.0
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (lin(c) for c in rgb)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def ratio(a, b):
    la, lb = luminance(a), luminance(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)


def is_color(value):
    if not isinstance(value, str):
        return False
    v = value.strip()
    return bool(HEX_RE.match(v) or FUNC_RE.match(v) or v.lower() in NAMED_COLORS)


def is_dim(value):
    return isinstance(value, str) and bool(DIM_RE.match(value.strip()))


def px(value):
    m = re.match(r"^(-?\d+(?:\.\d+)?)px$", str(value).strip())
    return float(m.group(1)) if m else None


# ----------------------------------------------------------------------------- file structure


def split_file(text):
    """Return (front_matter_text, front_first_line, body_lines, body_first_line)."""
    lines = text.split("\n")
    if lines and lines[0].lstrip("\ufeff") == "---":
        for i in range(1, len(lines)):
            if lines[i] == "---":
                return "\n".join(lines[1:i]), 2, lines[i + 1:], i + 2
        err(1, "front matter opens with --- but is never closed with a line that is exactly ---")
        return "", 2, lines[1:], 2
    return None, 0, lines, 1


def scan_body(body, first_line):
    headings, prose, blocks = [], [], []
    in_fence, lang, cur, cur_start = False, "", [], 0
    for i, line in enumerate(body):
        no = first_line + i
        fm = re.match(r"^\s*```\s*([A-Za-z]*)", line)
        if fm:
            if not in_fence:
                in_fence, lang, cur, cur_start = True, fm.group(1).lower(), [], no + 1
            else:
                if lang in ("yaml", "yml"):
                    blocks.append((cur_start, "\n".join(cur)))
                in_fence = False
            continue
        if in_fence:
            cur.append(line)
            continue
        hm = re.match(r"^(#{1,6})\s+(.*?)\s*#*\s*$", line)
        if hm:
            headings.append((no, len(hm.group(1)), hm.group(2)))
        prose.append((no, line))
    if in_fence:
        err(first_line, "a code fence is opened and never closed")
    return headings, prose, blocks


def canon(title):
    t = title.lower().replace("&", "and").replace("’", "'").replace("'", "")
    t = re.sub(r"[^a-z0-9 ]+", " ", t)
    return re.sub(r"\s+", " ", t).strip()


# ----------------------------------------------------------------------------- token checks


class Tree:
    def __init__(self, data, loc):
        self.data, self.loc = data, loc

    def line(self, *path):
        for n in range(len(path), 0, -1):
            if tuple(path[:n]) in self.loc:
                return self.loc[tuple(path[:n])]
        return 1

    def lookup(self, dotted):
        node = self.data
        for part in dotted.split("."):
            if isinstance(node, dict) and part in node:
                node = node[part]
            else:
                return KeyError
        return node

    def resolve(self, value, where, in_components, line):
        """Follow {references}. Returns (resolved, ok)."""
        seen = []
        while isinstance(value, str) and ("{" in value or "}" in value):
            m = REF_RE.match(value.strip())
            if not m:
                err(line, f"{where}: '{value}' is not a valid token reference; write it as {{group.token}} with nothing else in the value")
                return None, False
            path = m.group(1)
            if path in seen:
                err(line, f"{where}: reference cycle through {{{path}}}")
                return None, False
            seen.append(path)
            target = self.lookup(path)
            if target is KeyError:
                err(line, f"{where}: reference {{{path}}} does not resolve to any token")
                return None, False
            if isinstance(target, dict) and not in_components:
                err(line, f"{where}: reference {{{path}}} points to a group; outside components it must point to a single value")
                return None, False
            value = target
        return value, True


def check_tokens(tree, body_text, omitted_names):
    d = tree.data
    for key in d:
        if key not in TOP_KEYS:
            warn(tree.line(key), f"unknown top-level key '{key}' (spec keys: {', '.join(TOP_KEYS)})")
    if not isinstance(d.get("name"), str) or not d.get("name", "").strip():
        err(tree.line("name"), "name is required and must be a non-empty string")
    if "version" in d and d["version"] != "alpha":
        warn(tree.line("version"), f"version is '{d['version']}'; the current spec version is alpha")

    colors = d.get("colors")
    if not isinstance(colors, dict) or not colors:
        err(tree.line("colors"), "colors group is missing; define at least primary")
        colors = {}
    elif "primary" not in colors:
        err(tree.line("colors"), "colors must define 'primary'")
    for group in ("typography", "rounded", "spacing", "components"):
        if not d.get(group) and group not in omitted_names:
            warn(tree.line(group), f"missing token group '{group}'; add it or list it under omitted in the front matter")
    resolved_colors = {}
    for name, val in colors.items():
        line = tree.line("colors", name)
        val, ok = tree.resolve(val, f"colors.{name}", False, line)
        if not ok:
            continue
        if not is_color(val):
            err(line, f"colors.{name} is '{val}', which is not a valid CSS color")
            continue
        resolved_colors[name] = val
        if to_rgb(val) is None:
            warn(line, f"colors.{name} uses a color format the contrast check cannot read (it reads hex, rgb, hsl, white and black); hex is the safest choice")
    for name, val in resolved_colors.items():
        if name.startswith("on-") and name[3:] in resolved_colors:
            a, b = to_rgb(val), to_rgb(resolved_colors[name[3:]])
            if a and b and ratio(a, b) < 4.5:
                err(tree.line("colors", name), f"colors.{name} on colors.{name[3:]} is {ratio(a, b):.2f}:1; text pairs need 4.5:1")

    typo = d.get("typography", {})
    resolved_typo = {}
    if typo and not isinstance(typo, dict):
        err(tree.line("typography"), "typography must be a mapping of token names to typography objects")
        typo = {}
    for name, tok in (typo or {}).items():
        line = tree.line("typography", name)
        if not isinstance(tok, dict):
            err(line, f"typography.{name} must be an object with fontFamily, fontSize and so on")
            continue
        out = {}
        for f, v in tok.items():
            fl = tree.line("typography", name, f)
            v, ok = tree.resolve(v, f"typography.{name}.{f}", False, fl)
            if not ok:
                continue
            out[f] = v
            if f not in TYPO_FIELDS:
                warn(fl, f"typography.{name}.{f} is not a spec field ({', '.join(TYPO_FIELDS)})")
            elif f in ("fontSize", "letterSpacing") and not is_dim(v):
                err(fl, f"typography.{name}.{f} is '{v}'; use a dimension with px, em or rem")
            elif f == "lineHeight" and not (is_dim(v) or (isinstance(v, (int, float)) and not isinstance(v, bool) and v > 0)):
                err(fl, f"typography.{name}.lineHeight is '{v}'; use a dimension or a unitless number")
            elif f == "fontWeight" and not (isinstance(v, int) or (isinstance(v, str) and v.isdigit())):
                err(fl, f"typography.{name}.fontWeight is '{v}'; use a number such as 400 or 600")
            elif f == "fontFamily" and not (isinstance(v, str) and v.strip()):
                err(fl, f"typography.{name}.fontFamily must be a non-empty string")
        for need in ("fontFamily", "fontSize"):
            if need not in out:
                warn(line, f"typography.{name} has no {need}")
        size = px(out.get("fontSize", ""))
        if size is not None and size < 12:
            warn(line, f"typography.{name} is {size:g}px; text below 12px is hard to read")
        if name == "body-md" and size is not None and size < 14:
            warn(line, f"typography.body-md is {size:g}px; body text should be 14px or more")
        resolved_typo[name] = out

    for group in ("rounded", "spacing"):
        g = d.get(group, {})
        if g and not isinstance(g, dict):
            err(tree.line(group), f"{group} must be a mapping of scale levels to values")
            continue
        for name, val in (g or {}).items():
            line = tree.line(group, name)
            val, ok = tree.resolve(val, f"{group}.{name}", False, line)
            if not ok:
                continue
            if group == "rounded" and not is_dim(val):
                err(line, f"rounded.{name} is '{val}'; use a dimension with px, em or rem")
            if group == "spacing" and not (is_dim(val) or isinstance(val, (int, float)) or isinstance(val, str)):
                err(line, f"spacing.{name} must be a dimension or a number")

    comps = d.get("components", {})
    if comps and not isinstance(comps, dict):
        err(tree.line("components"), "components must be a mapping of component names to property maps")
        comps = {}
    heights = {}
    for cname, props in (comps or {}).items():
        cline = tree.line("components", cname)
        if not isinstance(props, dict):
            err(cline, f"components.{cname} must be a map of properties")
            continue
        res = {}
        for p, v in props.items():
            pl = tree.line("components", cname, p)
            v, ok = tree.resolve(v, f"components.{cname}.{p}", True, pl)
            if not ok:
                continue
            res[p] = v
            if p not in COMPONENT_PROPS:
                warn(pl, f"components.{cname}.{p} is not a spec component property ({', '.join(COMPONENT_PROPS)})")
            elif p in ("backgroundColor", "textColor") and not is_color(v):
                err(pl, f"components.{cname}.{p} is '{v}', which is not a valid color")
            elif p == "typography" and not isinstance(v, dict):
                err(pl, f"components.{cname}.typography must reference a typography token, such as {{typography.body-md}}")
            elif p in ("rounded", "padding", "size", "height", "width"):
                if isinstance(v, str) and not is_dim(v):
                    if all(is_dim(x) for x in v.split()) and v.split():
                        warn(pl, f"components.{cname}.{p} is '{v}'; the spec type is a single dimension, so use a spacing token and a height instead")
                    else:
                        err(pl, f"components.{cname}.{p} is '{v}'; use a dimension with px, em or rem")
                elif not isinstance(v, str):
                    err(pl, f"components.{cname}.{p} must be a dimension string such as 12px")
        bg, fg = res.get("backgroundColor"), res.get("textColor")
        if isinstance(bg, str) and isinstance(fg, str) and to_rgb(bg) and to_rgb(fg):
            tok = res.get("typography") if isinstance(res.get("typography"), dict) else {}
            size, weight = px(tok.get("fontSize", "")), tok.get("fontWeight", 400)
            weight = int(weight) if str(weight).isdigit() else 400
            large = size is not None and (size >= 24 or (size >= 18.66 and weight >= 700))
            need = 3.0 if large else 4.5
            r = ratio(to_rgb(bg), to_rgb(fg))
            if r < need:
                err(cline, f"components.{cname}: textColor on backgroundColor is {r:.2f}:1; needs {need}:1")
        if "height" in res and px(res["height"]) is not None:
            heights[cname] = px(res["height"])
    return resolved_colors, resolved_typo, comps or {}, heights


def check_orphans(tree, colors, typos, body_text):
    blob = json.dumps(tree.data.get("components", {}))
    for name in colors:
        used = f"{{colors.{name}}}" in blob
        named = re.search(r"(?<![A-Za-z0-9-])" + re.escape(name) + r"(?![A-Za-z0-9-])", body_text, re.I) is not None
        if not used and not named:
            warn(tree.line("colors", name), f"colors.{name} is never used by a component and never named in the prose; say what it is for or remove it")
    for name in typos:
        used = f"{{typography.{name}}}" in blob
        named = re.search(r"(?<![A-Za-z0-9-])" + re.escape(name) + r"(?![A-Za-z0-9-])", body_text, re.I) is not None
        if not used and not named:
            warn(tree.line("typography", name), f"typography.{name} is never used by a component and never named in the prose; say where it applies")


# ----------------------------------------------------------------------------- prose checks


def check_sections(headings, prose, omitted_canon, comps):
    h2 = [(no, t) for no, lvl, t in headings if lvl == 2]
    h1 = [h for h in headings if h[1] == 1]
    if len(h1) > 1:
        warn(h1[1][0], "more than one # title; the spec allows one optional title")
    for no, lvl, t in headings:
        if lvl != 2 and canon(t) in ALIASES:
            warn(no, f"'{t}' is a standard section name at heading level {lvl}; the spec parses only ## headings as sections")
    seen = {}
    for no, t in h2:
        c = canon(t)
        key = ALIASES.get(c, c)
        if key in seen:
            err(no, f"duplicate section '## {t}' (first at line {seen[key]}); the spec rejects duplicate headings")
        else:
            seen[key] = no
    known = [(no, ALIASES[canon(t)]) for no, t in h2 if canon(t) in ALIASES]
    last = -1
    for no, key in known:
        idx = SECTION_ORDER.index(key)
        if idx < last:
            err(no, f"section '{SECTION_NAMES[key]}' is out of order; the spec order is {', '.join(SECTION_NAMES[k] for k in SECTION_ORDER)}")
        last = max(last, idx)
    for key in SECTION_ORDER:
        if key not in seen and key not in omitted_canon:
            warn(1, f"missing section '## {SECTION_NAMES[key]}'; add it or list it under omitted in the front matter")
    extras = {canon(t): no for no, t in h2}
    for name in EXTRA_SECTIONS:
        if name not in extras:
            (err if name == "open decisions" else warn)(1, f"missing section '## {name.title()}'")
    last_standard = max([n for n, _ in known], default=0)
    for name in EXTRA_SECTIONS:
        if name in extras and extras[name] < last_standard:
            warn(extras[name], f"'## {name.title()}' should come after the eight standard sections")

    def section_lines(key):
        start = seen.get(key)
        if not start:
            return []
        nxt = min([no for no, _ in h2 if no > start], default=10 ** 9)
        return [(no, ln) for no, ln in prose if start < no < nxt]

    ov = " ".join(ln for _, ln in section_lines("overview"))
    if "overview" in seen and len(ov.split()) < 30:
        warn(seen["overview"], "Overview is under 30 words; state the product, the audience and the intended feel")
    dd = section_lines("dos-donts")
    bullets = [1 for _, ln in dd if re.match(r"^\s*(?:[-*+]|\d+\.)\s+\S", ln)]
    if "dos-donts" in seen and len(bullets) < 6:
        warn(seen["dos-donts"], f"Do's and Don'ts has {len(bullets)} rules; give at least three of each")
    comp_text = " ".join(ln for _, ln in section_lines("components"))
    if "components" in seen:
        for cname in comps:
            if re.search(r"-(?:hover|active|focus|disabled|pressed|selected)$", cname):
                continue
            if cname not in comp_text:
                warn(seen["components"], f"component '{cname}' has tokens but the Components section never mentions it")
    return seen


def check_text(prose, color_tokens, skip_lines):
    hexes = {v.lower() for v in color_tokens.values() if isinstance(v, str) and HEX_RE.match(v)}
    vague_hits = 0
    for no, line in prose:
        plain = line
        if PLACEHOLDER_RE.search(re.sub(r"`[^`]*`", "", line)):
            err(no, "placeholder in angle brackets; replace it with the real value")
        if LEFTOVER_RE.search(line):
            err(no, "TODO, TBD or lorem ipsum left in the text")
        if BRACKET_RE.search(re.sub(r"`[^`]*`", "", line)):
            warn(no, "square-bracket text looks like a leftover placeholder")
        for h in re.findall(r"#[0-9A-Fa-f]{6}\b", line):
            if hexes and h.lower() not in hexes:
                warn(no, f"{h} appears in the prose but is not a color token; add it to colors or use a token name")
        if no in skip_lines or line.strip().startswith("#"):
            continue
        for sent in re.split(r"(?<=[.!?])\s+", plain):
            if VAGUE_RE.search(sent) and not re.search(r"\d|`|#[0-9A-Fa-f]{3,6}|\{", sent) and vague_hits < 6:
                warn(no, f"vague wording with nothing to inspect: \"{sent.strip()[:90]}\". Name a token, a number or a component")
                vague_hits += 1


def check_sources(prose, headings, root):
    h2 = [(no, t) for no, lvl, t in headings if lvl == 2]
    start = next((no for no, t in h2 if canon(t) == "sources"), None)
    if start is None:
        return
    nxt = min([no for no, _ in h2 if no > start], default=10 ** 9)
    for no, line in prose:
        if not start < no < nxt:
            continue
        for span in re.findall(r"`([^`]+)`", line):
            looks = "/" in span or re.search(r"\.(?:css|scss|ts|tsx|js|jsx|json|md|mdx|swift|kt|xml|dart|vue|svelte)$", span)
            if not looks or re.match(r"^[a-z]+://", span) or " " in span.strip() or span.startswith("--"):
                continue
            if re.search(r"\bplanned\b", line, re.I):
                continue
            target = (root / span.strip().rstrip("/")).resolve()
            if not target.exists():
                warn(no, f"path '{span}' in Sources does not exist under {root}; fix it or mark it planned")


def check_baseline(prose_text):
    if not re.search(r"\bfocus", prose_text, re.I):
        warn(1, "the prose never mentions keyboard focus; say how focus is shown (ring width, color, offset)")
    if not re.search(r"\btokens?\b", prose_text, re.I):
        warn(1, "the prose never tells the builder to use the tokens instead of raw values")


# ----------------------------------------------------------------------------- main


def main():
    ap = argparse.ArgumentParser(description="Check a DESIGN.md")
    ap.add_argument("file")
    ap.add_argument("--min-target", type=float, default=0)
    ap.add_argument("--root", default="")
    args = ap.parse_args()
    path = Path(args.file)
    try:
        text = path.read_text(encoding="utf-8").replace("\r\n", "\n")
    except (OSError, UnicodeDecodeError) as exc:
        print(f"cannot read {path}: {exc}", file=sys.stderr)
        return 2

    front, front_line, body, body_line = split_file(text)
    headings, prose, blocks = scan_body(body, body_line)
    sources = []
    if front is not None:
        sources.append((front_line, front))
    sources.extend(blocks)

    merged, loc, first_seen = {}, {}, {}
    for first, src in sources:
        try:
            block_loc = {}
            data = parse_yaml(src, first, block_loc)
        except YamlError as exc:
            err(exc.line, f"YAML: {exc.msg}")
            continue
        for key, val in data.items():
            if key in merged:
                err(block_loc.get((key,), first), f"top-level key '{key}' is defined twice (first at line {first_seen[key]}); the spec rejects this")
            else:
                merged[key] = val
                first_seen[key] = block_loc.get((key,), first)
        for k, v in block_loc.items():
            loc.setdefault(k, v)
    if not merged and not errors:
        err(1, "no design tokens found; add YAML front matter between --- lines")

    tree = Tree(merged, loc)
    omitted = merged.get("omitted") or []
    omitted_canon, omitted_names = set(), set()
    if isinstance(omitted, list):
        for o in omitted:
            name = o.get("section") if isinstance(o, dict) else o
            if isinstance(name, str):
                omitted_names.add(canon(name))
                omitted_canon.add(ALIASES.get(canon(name), canon(name)))
                omitted_canon.add({"spacing": "layout", "rounded": "shapes"}.get(canon(name), canon(name)))

    prose_text = "\n".join(ln for _, ln in prose)
    if merged:
        colors, typos, comps, heights = check_tokens(tree, prose_text, omitted_names)
        check_orphans(tree, colors, typos, prose_text)
        if args.min_target:
            for cname, h in heights.items():
                if re.search(r"button|input|tab|nav|chip", cname) and h < args.min_target:
                    warn(tree.line("components", cname), f"components.{cname} is {h:g}px high; touch targets should be {args.min_target:g}px or more")
    else:
        colors, comps = {}, {}
    if prose:
        check_sections(headings, prose, omitted_canon, comps)
        title_lines = {no for no, _, _ in headings}
        check_text(prose, colors, title_lines)
        check_sources(prose, headings, Path(args.root).resolve() if args.root else path.resolve().parent)
        check_baseline(prose_text)

    for no, msg in sorted(errors, key=lambda x: x[0]):
        print(f"ERROR line {no}: {msg}")
    for no, msg in sorted(warns, key=lambda x: x[0]):
        print(f"WARN  line {no}: {msg}")
    print(f"SUMMARY {len(errors)} error(s), {len(warns)} warning(s)")
    if errors:
        return 1
    print("OK")
    return 0


if __name__ == "__main__":
    sys.exit(main())
