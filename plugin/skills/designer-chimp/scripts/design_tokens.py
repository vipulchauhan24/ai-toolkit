#!/usr/bin/env python3
"""Pick and expand a designer-chimp preset into DESIGN.md front matter.

Usage:
    python3 design_tokens.py list [--type TYPE]
    python3 design_tokens.py match (--text "brief" | --file PATH | --file -) [--type TYPE]
                                   [--dials D,F,W,B,R] [--top N]
    python3 design_tokens.py show PRESET_ID
    python3 design_tokens.py expand PRESET_ID --name NAME [--description TEXT]
                                   [--set colors.primary=#123456 ...] [--body PROSE.md] [--out FILE]
    python3 design_tokens.py check-presets

Commands:
    list          every product type, or every preset in one type, as a short table
    match         rank product types from the signal words in a brief, then rank the presets
                  of the best (or given) type by keywords and by distance on the five dials
    show          one preset as JSON, with its type's guidance, to write the prose from
    expand        turn a preset into the complete YAML front matter of a DESIGN.md: colors,
                  typography scale, rounded, spacing and component tokens, all references
                  resolved. --set overrides a preset value (brand colors, fonts, sizes)
    check-presets validate every JSON file under assets/presets (maintainer command)

The five dials, each 1 to 5: density (airy to dense), formality (playful to serious),
warmth (cool to warm), boldness (quiet to loud), roundness (sharp to soft).

Standard library only. Python 3.8 or newer.
Exit 0: ok. Exit 1: findings or an unusable result. Exit 2: bad arguments or unreadable data.
"""
import argparse
import json
import re
import sys
from pathlib import Path

PRESET_DIR = Path(__file__).resolve().parent.parent / "assets" / "presets"
DIAL_NAMES = ("density", "formality", "warmth", "boldness", "roundness")
COLOR_KEYS = ("primary", "on-primary", "secondary", "tertiary", "neutral", "surface", "surface-alt",
              "on-surface", "on-surface-muted", "border", "error", "success")
HEX_RE = re.compile(r"^#(?:[0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$")
RADIUS_NAMES = ("none", "sm", "md", "lg", "xl", "full")
COMPONENT_KEYS = ("button-lg", "input", "card", "badge", "chip", "nav-item", "table-row", "list-item",
                  "code-block", "product-card", "callout", "tab-bar-item")
ELEVATION_WORDS = ("border", "shadow", "flat", "tonal", "offset", "glow", "blur", "layer", "outline", "rule")


# ----------------------------------------------------------------------------- color maths


def parse_hex(value):
    v = value.lstrip("#")
    if len(v) == 3:
        v = "".join(ch * 2 for ch in v)
    return tuple(int(v[i:i + 2], 16) for i in (0, 2, 4))


def to_hex(rgb):
    return "#" + "".join(f"{max(0, min(255, round(c))):02X}" for c in rgb)


def luminance(rgb):
    def lin(c):
        c = c / 255.0
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (lin(c) for c in rgb)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast(a, b):
    la, lb = luminance(parse_hex(a)), luminance(parse_hex(b))
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)


def mix(a, b, t):
    ra, rb = parse_hex(a), parse_hex(b)
    return to_hex(tuple(x + (y - x) * t for x, y in zip(ra, rb)))


def is_dark(colors):
    return luminance(parse_hex(colors["surface"])) < 0.2


def state_color(primary, on_primary, strength):
    """Hover or pressed color: shift away from the label color, keep 4.5:1 with it."""
    toward = "#000000" if luminance(parse_hex(on_primary)) > 0.5 else "#FFFFFF"
    for t in (strength, strength * 0.6, strength * 0.3):
        candidate = mix(primary, toward, t)
        if contrast(candidate, on_primary) >= 4.5:
            return candidate
    return primary


# ----------------------------------------------------------------------------- data loading


def load_types():
    if not PRESET_DIR.is_dir():
        sys.exit(f"error: preset folder not found: {PRESET_DIR}")
    types = {}
    for path in sorted(PRESET_DIR.glob("*.json")):
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, ValueError) as exc:
            print(f"error: cannot read {path.name}: {exc}", file=sys.stderr)
            sys.exit(2)
        if data.get("type") != path.stem:
            print(f"error: {path.name}: 'type' must equal the file name ({path.stem})", file=sys.stderr)
            sys.exit(2)
        types[data["type"]] = data
    if not types:
        print(f"error: no preset files in {PRESET_DIR}", file=sys.stderr)
        sys.exit(2)
    return types


def find_preset(types, preset_id):
    for tdata in types.values():
        for p in tdata["presets"]:
            if p["id"] == preset_id:
                return tdata, p
    return None, None


def words_in(text, phrase):
    return re.search(r"(?<![a-z0-9])" + re.escape(phrase.lower()) + r"s?(?![a-z0-9])", text) is not None


# ----------------------------------------------------------------------------- list, match, show


def cmd_list(args):
    types = load_types()
    if not args.type:
        for tid, t in types.items():
            print(f"{tid:18} {len(t['presets']):2} presets  {t['label']}")
        return 0
    if args.type not in types:
        print(f"error: unknown type '{args.type}'. Types: {', '.join(types)}", file=sys.stderr)
        return 2
    for p in types[args.type]["presets"]:
        tone = "dark " if is_dark(p["colors"]) else "light"
        dials = "".join(str(d) for d in p["dials"])
        print(f"{p['id']:20} {tone} dials {dials}  {p['colors']['primary']}  r{p['shape']['md']:<2} "
              f"{p['font']['display']:22} {', '.join(p['mood'])}")
    return 0


def cmd_match(args):
    types = load_types()
    if args.file:
        text = sys.stdin.read() if args.file == "-" else Path(args.file).read_text(encoding="utf-8", errors="replace")
    else:
        text = args.text or ""
    text = text.lower()
    dials = None
    if args.dials:
        try:
            dials = [int(x) for x in args.dials.split(",")]
            assert len(dials) == 5 and all(1 <= d <= 5 for d in dials)
        except (ValueError, AssertionError):
            print("error: --dials needs five integers from 1 to 5, e.g. 4,4,2,2,2", file=sys.stderr)
            return 2

    ranked = []
    for tid, t in types.items():
        hits = [s for s in t["signals"] if words_in(text, s)]
        ranked.append((len(hits), tid, hits))
    ranked.sort(key=lambda x: (-x[0], x[1]))
    print("Product types by signal words found:")
    for score, tid, hits in ranked[:3]:
        print(f"  {tid:18} score {score}  {', '.join(hits[:8]) or '-'}")
    if ranked[0][0] == 0 and not args.type:
        print("No signal word matched. Decide the type from the spec by hand (references/flavor-guide.md),")
        print("then run: match --type TYPE --dials D,F,W,B,R")
        return 0
    if len(ranked) > 1 and ranked[0][0] == ranked[1][0] and ranked[0][0] > 0 and not args.type:
        print("  (tie for first: the product may be a mix. Pick by the main surface the user touches.)")
    tid = args.type or ranked[0][1]
    if tid not in types:
        print(f"error: unknown type '{tid}'", file=sys.stderr)
        return 2
    print(f"\nPresets in {tid}:")
    scored = []
    for p in types[tid]["presets"]:
        kw = [k for k in p["best_for"] if words_in(text, k)]
        mood = [m for m in p["mood"] if words_in(text, m)]
        near = 0.0
        if dials:
            near = (20 - sum(abs(a - b) for a, b in zip(dials, p["dials"]))) / 4.0
        scored.append((2 * len(kw) + len(mood) + near, p, kw, mood, near))
    scored.sort(key=lambda x: (-x[0], x[1]["id"]))
    for total, p, kw, mood, near in scored[:args.top]:
        extra = f"keywords {', '.join(kw + mood) or '-'}"
        if dials:
            extra += f"; dial fit {near:.1f}/5"
        print(f"  {p['id']:20} {total:4.1f}  {p['name']}: {p['why']}")
        print(f"  {'':20}       {extra}")
    if not dials and all(s[2] == [] and s[3] == [] for s in scored):
        print("  (no keyword matched; score the five dials from the brief and pass --dials)")
    return 0


def cmd_show(args):
    types = load_types()
    tdata, preset = find_preset(types, args.preset)
    if not preset:
        print(f"error: unknown preset '{args.preset}'. Run: list --type TYPE", file=sys.stderr)
        return 2
    out = {"type": tdata["type"], "label": tdata["label"], "guidance": tdata["guidance"],
           "components": tdata["components"], "preset": preset}
    print(json.dumps(out, indent=2, ensure_ascii=False))
    return 0


# ----------------------------------------------------------------------------- expand


OPTIONAL_KEYS = {"max", "row_h", "nav_h", "button_lg_h", "button_lg_x", "label_tracking", "button_tracking",
                 "badge", "chip", "primary_needs_border", "mono"}


def apply_overrides(preset, sets):
    for item in sets or []:
        if "=" not in item:
            raise ValueError(f"--set needs path=value, got '{item}'")
        path, value = item.split("=", 1)
        parts = path.split(".")
        node = preset
        for key in parts[:-1]:
            if not isinstance(node.get(key), dict):
                raise ValueError(f"--set {path}: '{key}' is not a group in this preset")
            node = node[key]
        last = parts[-1]
        if last not in node and last not in OPTIONAL_KEYS:
            raise ValueError(f"--set {path}: unknown key '{last}'")
        old = node.get(last)
        if parts[0] == "colors":
            if not HEX_RE.match(value):
                raise ValueError(f"--set {path}: '{value}' is not a #RGB or #RRGGBB hex color")
            node[last] = to_hex(parse_hex(value))
            continue
        if isinstance(old, bool) or last == "primary_needs_border":
            node[last] = value.lower() in ("1", "true", "yes")
        elif isinstance(old, int) or (old is None and re.fullmatch(r"-?\d+", value)):
            node[last] = int(value)
        elif isinstance(old, float):
            node[last] = float(value)
        else:
            node[last] = value


def build_tokens(tdata, p, name, description):
    c = dict(p["colors"])
    f, sh, sp = p["font"], p["shape"], p["space"]
    warnings = []

    # derived state colors
    c["primary-hover"] = state_color(c["primary"], c["on-primary"], 0.14)
    c["primary-active"] = state_color(c["primary"], c["on-primary"], 0.24)

    # typography
    base = f["base"]
    small = max(12, base - 2)
    lh_body = f["leading"]
    lh_head = f["head_leading"]
    weight_label = 600 if f["hw"] >= 600 else 500

    def tok(family, size, weight, lh, ls="0em"):
        return {"fontFamily": family, "fontSize": f"{size}px", "fontWeight": weight,
                "lineHeight": round(lh, 2), "letterSpacing": ls}

    typo = {
        "headline-display": tok(f["display"], f["display_px"], f["hw"], lh_head, f["tracking"]),
        "headline-lg": tok(f["display"], f["lg_px"], f["hw"], lh_head + 0.05, f["tracking"]),
        "headline-md": tok(f["display"], f["md_px"], f["hw"], lh_head + 0.1),
        "body-lg": tok(f["body"], base + 2, 400, lh_body),
        "body-md": tok(f["body"], base, 400, lh_body),
        "body-sm": tok(f["body"], small, 400, lh_body),
        "label-lg": tok(f["body"], base, weight_label, 1.3, f.get("button_tracking", "0em")),
        "label-md": tok(f["body"], small, weight_label, 1.3),
        "label-sm": tok(f["body"], max(12, base - 3), weight_label, 1.3, f.get("label_tracking", "0.02em")),
    }
    if f.get("mono"):
        typo["code-md"] = tok(f["mono"], max(12, base - 1), 400, 1.6)

    # rounded
    rounded = {"none": "0px", "sm": f"{sh['sm']}px", "md": f"{sh['md']}px", "lg": f"{sh['lg']}px",
               "xl": f"{round(sh['lg'] * 1.5)}px", "full": "9999px"}

    # spacing
    u = sp["unit"]
    spacing = {"xs": f"{u}px", "sm": f"{2 * u}px", "md": f"{4 * u}px", "lg": f"{6 * u}px",
               "xl": f"{8 * u}px", "xxl": f"{12 * u}px",
               "button-height": f"{sp['button_h']}px", "button-x": f"{sp['button_x']}px",
               "input-height": f"{sp['input_h']}px", "input-x": f"{sp['input_x']}px",
               "card-padding": f"{sp['card_pad']}px", "gap": f"{sp['gap']}px",
               "section-gap": f"{sp['section']}px", "page-margin": f"{sp['margin']}px",
               "border-width": f"{sp['border']}px"}
    if sp.get("max"):
        spacing["container-max"] = f"{sp['max']}px"
    comps = tdata["components"]
    if "button-lg" in comps:
        spacing["button-lg-height"] = f"{sp.get('button_lg_h', sp['button_h'] + 8)}px"
        spacing["button-lg-x"] = f"{sp.get('button_lg_x', sp['button_x'] + 6)}px"
    if "table-row" in comps or "list-item" in comps:
        spacing["row-height"] = f"{sp.get('row_h', sp['input_h'] + 8)}px"
    if "tab-bar-item" in comps:
        spacing["nav-height"] = f"{sp.get('nav_h', 56)}px"

    # components
    def r(path):
        return "{" + path + "}"

    btn_r = r("rounded." + sh["button"])
    components = {
        "button-primary": {"backgroundColor": r("colors.primary"), "textColor": r("colors.on-primary"),
                           "typography": r("typography.label-lg"), "rounded": btn_r,
                           "padding": r("spacing.button-x"), "height": r("spacing.button-height")},
        "button-primary-hover": {"backgroundColor": r("colors.primary-hover"), "textColor": r("colors.on-primary")},
        "button-primary-active": {"backgroundColor": r("colors.primary-active"), "textColor": r("colors.on-primary")},
        "button-secondary": {"backgroundColor": r("colors.surface-alt"),
                             "textColor": r("colors.on-surface"), "typography": r("typography.label-lg"),
                             "rounded": btn_r, "padding": r("spacing.button-x"), "height": r("spacing.button-height")},
    }
    if "button-lg" in comps:
        components["button-lg"] = {"backgroundColor": r("colors.primary"), "textColor": r("colors.on-primary"),
                                   "typography": r("typography.label-lg"), "rounded": btn_r,
                                   "padding": r("spacing.button-lg-x"), "height": r("spacing.button-lg-height")}
    if "input" in comps:
        components["input"] = {"backgroundColor": r("colors.surface"), "textColor": r("colors.on-surface"),
                               "typography": r("typography.body-md"), "rounded": r("rounded." + sh["input"]),
                               "padding": r("spacing.input-x"), "height": r("spacing.input-height")}
    if "card" in comps:
        components["card"] = {"backgroundColor": r("colors.surface-alt"), "textColor": r("colors.on-surface"),
                              "typography": r("typography.body-md"), "rounded": r("rounded." + sh["card"]),
                              "padding": r("spacing.card-padding")}
    if "product-card" in comps:
        components["product-card"] = {"backgroundColor": r("colors.surface-alt"), "textColor": r("colors.on-surface"),
                                      "typography": r("typography.body-md"), "rounded": r("rounded." + sh["card"]),
                                      "padding": r("spacing.gap")}
    if "badge" in comps:
        components["badge"] = {"backgroundColor": r("colors.surface"), "textColor": r("colors.tertiary"),
                               "typography": r("typography.label-sm"), "rounded": r("rounded." + sh.get("badge", "sm")),
                               "padding": r("spacing.sm")}
    if "chip" in comps:
        components["chip"] = {"backgroundColor": r("colors.surface"), "textColor": r("colors.on-surface"),
                              "typography": r("typography.label-md"), "rounded": r("rounded." + sh.get("chip", "full")),
                              "padding": r("spacing.md")}
    if "nav-item" in comps:
        components["nav-item"] = {"backgroundColor": r("colors.surface"), "textColor": r("colors.on-surface-muted"),
                                  "typography": r("typography.label-lg"), "rounded": btn_r,
                                  "padding": r("spacing.md"), "height": r("spacing.input-height")}
        components["nav-item-active"] = {"backgroundColor": r("colors.surface-alt"), "textColor": r("colors.on-surface"),
                                         "typography": r("typography.label-lg"), "rounded": btn_r,
                                         "padding": r("spacing.md"), "height": r("spacing.input-height")}
    for row in ("table-row", "list-item"):
        if row in comps:
            components[row] = {"backgroundColor": r("colors.surface-alt"), "textColor": r("colors.on-surface"),
                               "typography": r("typography.body-md"), "padding": r("spacing.md"),
                               "height": r("spacing.row-height")}
    if "code-block" in comps and f.get("mono"):
        components["code-block"] = {"backgroundColor": r("colors.surface-alt"), "textColor": r("colors.on-surface"),
                                    "typography": r("typography.code-md"), "rounded": r("rounded.md"),
                                    "padding": r("spacing.card-padding")}
    if "callout" in comps:
        components["callout"] = {"backgroundColor": r("colors.surface-alt"), "textColor": r("colors.on-surface"),
                                 "typography": r("typography.body-md"), "rounded": r("rounded.md"),
                                 "padding": r("spacing.card-padding")}
    if "tab-bar-item" in comps:
        components["tab-bar-item"] = {"backgroundColor": r("colors.surface"), "textColor": r("colors.on-surface-muted"),
                                      "typography": r("typography.label-sm"), "padding": r("spacing.sm"),
                                      "height": r("spacing.nav-height")}
        components["tab-bar-item-active"] = {"backgroundColor": r("colors.surface-alt"), "textColor": r("colors.on-surface"),
                                             "typography": r("typography.label-sm"), "padding": r("spacing.sm"),
                                             "height": r("spacing.nav-height")}

    colors_out = {k: c[k] for k in COLOR_KEYS}
    colors_out["primary-hover"] = c["primary-hover"]
    colors_out["primary-active"] = c["primary-active"]
    tokens = {"version": "alpha", "name": name}
    if description:
        tokens["description"] = description
    tokens.update({"colors": colors_out, "typography": typo, "rounded": rounded,
                   "spacing": spacing, "components": components})
    return tokens, warnings


def preset_findings(p, type_id):
    """Contrast and size rules every preset and every override must meet. Returns (errors, warnings)."""
    errors, warns = [], []
    c = p["colors"]
    for key in COLOR_KEYS:
        if key not in c:
            errors.append(f"colors.{key} is missing")
        elif not HEX_RE.match(str(c[key])):
            errors.append(f"colors.{key} is not a #RGB or #RRGGBB value: {c[key]}")
    if errors:
        return errors, warns

    def need(fg, bg, minimum, why):
        ratio = contrast(c[fg], c[bg])
        if ratio < minimum:
            errors.append(f"{fg} on {bg} is {ratio:.2f}:1, needs {minimum}:1 ({why})")

    for bg in ("surface", "surface-alt"):
        need("on-surface", bg, 7.0, "body text")
        need("on-surface-muted", bg, 4.5, "secondary text")
        need("secondary", bg, 4.5, "links and supporting text")
        need("tertiary", bg, 4.5, "badges and accents")
        need("neutral", bg, 3.0, "input borders and icons")
        need("error", bg, 4.5, "error text")
        need("success", bg, 4.5, "success text")
    need("on-primary", "primary", 4.5, "button label")
    if not p.get("primary_needs_border"):
        need("primary", "surface", 3.0, "button edge. If the button has a border, add --set primary_needs_border=true")
    s = p["space"]
    f = p["font"]
    if f["base"] < (16 if type_id == "mobile-app" else 14):
        errors.append(f"body size {f['base']}px is below the minimum for this type")
    if type_id == "mobile-app" and (s["button_h"] < 44 or s["input_h"] < 44 or s.get("nav_h", 56) < 44):
        errors.append("mobile touch targets (button_h, input_h, nav_h) must be 44px or more")
    elif s["button_h"] < 32 or s["input_h"] < 32:
        warns.append("controls under 32px high are hard to hit")
    return errors, warns


def yaml_scalar(v):
    if isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, (int, float)):
        return repr(v)
    return json.dumps(v, ensure_ascii=False)


def yaml_dump(tokens):
    lines = ["---"]
    for key, val in tokens.items():
        if isinstance(val, dict):
            lines.append(f"{key}:")
            for k2, v2 in val.items():
                if isinstance(v2, dict):
                    lines.append(f"  {k2}:")
                    for k3, v3 in v2.items():
                        lines.append(f"    {k3}: {yaml_scalar(v3)}")
                else:
                    lines.append(f"  {k2}: {yaml_scalar(v2)}")
        else:
            lines.append(f"{key}: {yaml_scalar(val)}")
    lines.append("---")
    return "\n".join(lines) + "\n"


def cmd_expand(args):
    types = load_types()
    tdata, preset = find_preset(types, args.preset)
    if not preset:
        print(f"error: unknown preset '{args.preset}'. Run: list --type TYPE", file=sys.stderr)
        return 2
    p = json.loads(json.dumps(preset))
    try:
        apply_overrides(p, args.set)
    except ValueError as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 2
    if any(s.startswith("colors.primary=") for s in args.set or []) and not any(
            s.startswith("colors.on-primary=") for s in args.set or []):
        white, ink = "#FFFFFF", "#111111"
        p["colors"]["on-primary"] = white if contrast(p["colors"]["primary"], white) >= contrast(p["colors"]["primary"], ink) else ink
    errors, warns = preset_findings(p, tdata["type"])
    for e in errors:
        print(f"ERROR {e}", file=sys.stderr)
    for w in warns:
        print(f"WARN {w}", file=sys.stderr)
    if errors:
        print("Fix the overrides (pick another color, or let the skill adjust the tone) and run again.", file=sys.stderr)
        return 1
    tokens, _ = build_tokens(tdata, p, args.name, args.description)
    text = yaml_dump(tokens)
    if args.body:
        try:
            body = Path(args.body).read_text(encoding="utf-8").strip("\n")
        except OSError as exc:
            print(f"error: cannot read --body file: {exc}", file=sys.stderr)
            return 2
        text = text + "\n" + body + "\n"
    if args.out:
        out = Path(args.out)
        if out.exists():
            print(f"error: {out} already exists; choose a new name", file=sys.stderr)
            return 2
        out.write_text(text, encoding="utf-8")
        print(f"Wrote {out} ({len(text.splitlines())} lines) from preset {p['id']}.")
    else:
        sys.stdout.write(text)
    return 0


# ----------------------------------------------------------------------------- check-presets


def cmd_check_presets(_args):
    types = load_types()
    problems = 0
    seen_ids = {}

    def bad(where, msg):
        nonlocal problems
        problems += 1
        print(f"ERROR {where}: {msg}")

    for tid, t in types.items():
        for key in ("label", "signals", "guidance", "components", "presets"):
            if key not in t:
                bad(tid, f"missing '{key}'")
        if "presets" not in t or "guidance" not in t or "components" not in t:
            continue
        if len(t["signals"]) < 10:
            bad(tid, "needs at least 10 signal words")
        for key in ("layout", "do", "dont"):
            if key not in t["guidance"]:
                bad(tid, f"guidance.{key} is missing")
        for comp in t["components"]:
            if comp not in COMPONENT_KEYS:
                bad(tid, f"unknown component '{comp}'")
        n = len(t["presets"])
        if not 10 <= n <= 12:
            bad(tid, f"has {n} presets; each type needs 10 to 12")
        primaries, displays = {}, {}
        for p in t["presets"]:
            where = f"{tid}/{p.get('id', '?')}"
            pid = p.get("id", "")
            if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", pid):
                bad(where, "id must be kebab-case")
            if pid in seen_ids:
                bad(where, f"id also used in {seen_ids[pid]}")
            seen_ids[pid] = tid
            for key in ("name", "why", "mood", "best_for", "dials", "colors", "font", "shape", "space",
                        "secondary", "button", "elevation"):
                if key not in p:
                    bad(where, f"missing '{key}'")
            if any(k not in p for k in ("colors", "font", "shape", "space", "dials")):
                continue
            if len(p["mood"]) != 3 or len(p["best_for"]) < 3:
                bad(where, "mood needs 3 words and best_for at least 3 phrases")
            if len(p["dials"]) != 5 or not all(isinstance(d, int) and 1 <= d <= 5 for d in p["dials"]):
                bad(where, "dials must be five integers from 1 to 5")
            if p["secondary"] not in ("fill", "outline"):
                bad(where, "secondary must be 'fill' or 'outline'")
            for key in ("display", "body", "base", "display_px", "lg_px", "md_px", "hw", "tracking",
                        "leading", "head_leading"):
                if key not in p["font"]:
                    bad(where, f"font.{key} is missing")
            for key in ("sm", "md", "lg", "button", "card", "input"):
                if key not in p["shape"]:
                    bad(where, f"shape.{key} is missing")
            for key in ("unit", "button_h", "button_x", "input_h", "input_x", "card_pad", "gap", "section",
                        "margin", "border"):
                if key not in p["space"]:
                    bad(where, f"space.{key} is missing")
            if "mono" in p["font"] and not p["font"]["mono"] and "code-block" in t["components"]:
                bad(where, "type uses code-block but font.mono is empty")
            if not any(w in p["elevation"].lower() for w in ELEVATION_WORDS):
                bad(where, "elevation text should say how depth is made (border, shadow, flat, tonal...)")
            for key in ("button", "card", "input"):
                if p["shape"].get(key) not in RADIUS_NAMES:
                    bad(where, f"shape.{key} must be one of {', '.join(RADIUS_NAMES)}")
            if p["shape"]["sm"] > p["shape"]["md"] or p["shape"]["md"] > p["shape"]["lg"]:
                bad(where, "shape sm <= md <= lg is required")
            if not p["font"]["md_px"] < p["font"]["lg_px"] < p["font"]["display_px"]:
                bad(where, "font md_px < lg_px < display_px is required")
            errs, warns = preset_findings(p, tid)
            for e in errs:
                bad(where, e)
            for w in warns:
                print(f"WARN  {where}: {w}")
            if p["colors"].get("primary", "").upper() in primaries:
                bad(where, f"same primary as {primaries[p['colors']['primary'].upper()]}")
            primaries[p["colors"].get("primary", "").upper()] = pid
            displays.setdefault(p["font"]["display"], []).append(pid)
        for fam, ids in displays.items():
            if len(ids) > 3:
                bad(tid, f"display font '{fam}' is used by {len(ids)} presets: {', '.join(ids)}")
    total = sum(len(t.get("presets", [])) for t in types.values())
    if problems:
        print(f"SUMMARY {problems} problem(s) in {total} presets across {len(types)} types")
        return 1
    print(f"OK {total} presets across {len(types)} types")
    return 0


def main():
    ap = argparse.ArgumentParser(description="designer-chimp preset tool")
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("list")
    s.add_argument("--type")
    s = sub.add_parser("match")
    s.add_argument("--text")
    s.add_argument("--file")
    s.add_argument("--type")
    s.add_argument("--dials")
    s.add_argument("--top", type=int, default=5)
    s = sub.add_parser("show")
    s.add_argument("preset")
    s = sub.add_parser("expand")
    s.add_argument("preset")
    s.add_argument("--name", required=True)
    s.add_argument("--description", default="")
    s.add_argument("--set", action="append", metavar="PATH=VALUE")
    s.add_argument("--out")
    s.add_argument("--body", help="prose file appended after the front matter")
    sub.add_parser("check-presets")
    args = ap.parse_args()
    handler = {"list": cmd_list, "match": cmd_match, "show": cmd_show, "expand": cmd_expand,
               "check-presets": cmd_check_presets}[args.cmd]
    sys.exit(handler(args))


if __name__ == "__main__":
    main()
