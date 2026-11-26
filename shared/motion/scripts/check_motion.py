#!/usr/bin/env python3
"""Static checks for motion code in a React, Next.js, Base UI and Tailwind CSS v4 project.

Usage:
    python3 check_motion.py <file-or-folder> [<file-or-folder> ...]
    python3 check_motion.py app components --level calm
    python3 check_motion.py app --globals app/globals.css --approve gsap

Options:
    --level calm|expressive|showpiece   motion level (default expressive); sets the budgets
    --globals PATH                      the CSS file that holds the token block
                                        (default: found in the scanned files, then app/globals.css,
                                        src/app/globals.css, styles/globals.css)
    --approve NAME                      an animation library the user approved (repeatable)
    --waive CODE                        an error the user approved, such as M005 for one long
                                        duration (repeatable); printed as WAIVED, does not fail

Always pass --level from the project's DESIGN.md. The default is expressive.
Scroll-linked effects (M012) are counted across everything scanned: scan one route at a time.

Scans .tsx, .jsx, .ts, .js and .css files; skips node_modules, .next, .git, dist and build.

Codes (rules are in rules.md). Errors fail the run; warnings are findings to confirm.
    M001 error  transition: all / transition-all                          Q5
    M002 error  layout property animated (height only with panel variables)  Q4
    M003 error  ease-in on UI                                             Q10
    M004 error  scale from 0                                              Q8
    M005 error  duration over the level's longest duration                Q13
    M006 warn   curve, duration, scale, travel or delay not from tokens; transition with no ease  Q12
    M007 error  movement with no reduced-motion path                      Q1
    M008 warn   hover transform not gated (CSS files: error)              Q3
    M009 warn   hooks, handlers or element.animate without 'use client'   Q11
    M010 warn   animation library outside the stack (needs approval)      Q12
    M011 warn   token block missing, stale, or for another level          Q12, Q13
    M012 error  more scroll-linked effects than the level allows          Q13
    M013 error  main heading hidden with nothing in CSS to show it        Q7
    M014 warn   bare `transition` class, or will-change                   Q5, Q4
    M015 warn   looping animation with no reduced-motion variant          Q9
    M016 error  view or route transition at a level that does not allow it  Q13
    M017 warn   anchored Base UI popup with a centred or missing origin   Q8
    M018 warn   scroll-driven animation with no @supports fallback        Q15
    M019 error  spring or animate-bounce over the level's bounce budget   Q13
    M020 warn   fading scroll reveal with no focus rule                   Q2

Prints ERROR and WARN lines, then SUMMARY, then OK when there are no errors.
Standard library only. Python 3.8 or newer.
Exit 0: no errors. Exit 1: errors found. Exit 2: bad arguments or nothing to scan.
"""
import argparse
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
# shared/motion/ keeps tokens.css beside scripts/; a skill keeps it in assets/.
TOKENS_CSS = HERE.parent / "tokens.css"
if not TOKENS_CSS.is_file():
    TOKENS_CSS = HERE.parent / "assets" / "tokens.css"

# Keep in step with levels.md (a test compares them).
LEVELS = {
    "calm": {"max_ms": 300, "scroll_linked": 0, "bounce": 0.0, "route": False},
    "expressive": {"max_ms": 600, "scroll_linked": 1, "bounce": 0.2, "route": False},
    "showpiece": {"max_ms": 1000, "scroll_linked": 3, "bounce": 0.3, "route": True},
}

EXTS = {".tsx", ".jsx", ".ts", ".js", ".css"}
SKIP_DIRS = {"node_modules", ".next", ".git", "dist", "build", "out", "coverage"}
MARKER_RE = re.compile(r"/\*\s*motion tokens v(\d+)(?:\s+(calm|expressive|showpiece))?\s*\*/")

LAYOUT_EXACT = {
    "width", "height", "min-width", "max-width", "min-height", "max-height", "top", "left",
    "right", "bottom", "inset", "gap", "flex-basis", "font-size", "line-height", "border-width",
}
LAYOUT_PREFIX = ("margin", "padding", "inset-")

LIBRARIES = (
    "framer-motion", "motion", "motion/react", "gsap", "@gsap/react", "react-spring",
    "animejs", "anime.js", "@formkit/auto-animate", "lottie-react", "lottie-web",
    "tw-animate-css", "react-transition-group", "popmotion", "@use-gesture/react",
    "react-use-gesture", "aos", "lenis",
)
LIB_IMPORT_RE = re.compile(
    r"""(?:from\s+|import\s+|require\(\s*|@import\s+|@plugin\s+)['"]((?:@react-spring/|@motionone/)?[\w@./-]+)['"]"""
)
LIB_CLASS_RE = re.compile(
    r"(?<![\w-])(?:animate-in|animate-out|fade-in-\d+|fade-out-\d+|slide-in-from-[\w-]+|"
    r"slide-out-to-[\w-]+|zoom-in-\d+|zoom-out-\d+)(?![\w-])"
)

CLIENT_TRIGGER_RE = re.compile(
    r"(\buse[A-Z]\w*\s*\(|\bon[A-Z]\w*\s*=\s*\{|\bIntersectionObserver\b|\.animate\s*\(|"
    r"\bwindow\.|\bdocument\.|\blocalStorage\b|\bmatchMedia\b)"
)
MOTION_RE = re.compile(
    r"(?<![\w-])(?:transition|animate-[\w\[]|animation|@keyframes|duration-|starting:)|\.animate\s*\("
)
REDUCED_RE = re.compile(
    r"motion-reduce:|motion-safe:|prefers-reduced-motion|--motion-(?:scale|travel|stagger|delay|blur|opacity)|"
    r"(?<![\w-])animate-(?:rise|rise-in|fade-in)(?![\w-])|(?<![\w-])stagger-item(?![\w-])|(?<![\w-])reveal(?![\w-])"
)
MOVEMENT_RE = re.compile(
    r"(?<![\w-])-?(?:translate|scale|rotate|skew)(?:-[\w\[(./%-]+)?|translate[XYZ]?\(|scale\(|rotate\(|"
    r"(?<![\w-])transform\s*:|\.animate\s*\(|animation-timeline|animate-(?!none|pulse)[\w\[]|"
    r"viewTransition|startViewTransition|<ViewTransition"
)
CENTRING_RE = re.compile(r"(?<![\w-])-?translate-[xy]-1/2(?![\w-])")
PROP_LIST_RE = re.compile(r"transition-\[[^\]]*\]|transition(?:-property)?\s*:[^;}]*|transform=\"[^\"]*\"|transform=\{[^}]*\}")
KEYFRAME_MOVE_RE = re.compile(r"(?<![\w-])(?:transform|translate|scale|rotate)\s*:|translate[XYZ]?\(|scale\(|rotate\(")
TIME_RE = re.compile(r"(\d*\.?\d+)\s*(ms|s)\b")


def load_tokens():
    """Read curves, durations and the version from tokens.css next to this script."""
    curves, durations, version = set(), set(), None
    try:
        text = TOKENS_CSS.read_text(encoding="utf-8")
    except OSError:
        return curves, durations, version
    m = MARKER_RE.search(text)
    if m:
        version = int(m.group(1))
    for c in re.findall(r"cubic-bezier\(([^)]*)\)", text):
        curves.add(norm_curve(c))
    for v, unit in re.findall(r"--motion-duration-[\w-]+:\s*(\d*\.?\d+)(ms|s)", text):
        durations.add(to_ms(v, unit))
    return curves, durations, version


def norm_curve(text):
    return re.sub(r"[\s_]", "", text)


def to_ms(value, unit):
    return round(float(value) * (1000 if unit == "s" else 1))


def strip_comments(text, is_css):
    """Blank out comments but keep line numbers and the marker comment."""
    out, i, n = [], 0, len(text)
    while i < n:
        two = text[i:i + 2]
        if two == "/*":
            j = text.find("*/", i + 2)
            j = n if j < 0 else j + 2
            chunk = text[i:j]
            if MARKER_RE.search(chunk):
                out.append(chunk)
            else:
                out.append(re.sub(r"[^\n]", " ", chunk))
            i = j
        elif two == "//" and not is_css and (i == 0 or text[i - 1] in " \t\n;{}(,"):
            j = text.find("\n", i)
            j = n if j < 0 else j
            out.append(" " * (j - i))
            i = j
        else:
            out.append(text[i])
            i += 1
    return "".join(out)


class Report:
    def __init__(self):
        self.errors, self.warnings = [], []

    def error(self, path, no, code, msg):
        self.errors.append(f"ERROR {path}:{no} [{code}] {msg}")

    def warn(self, path, no, code, msg):
        self.warnings.append(f"WARN  {path}:{no} [{code}] {msg}")


def collect(paths):
    files, seen = [], set()
    for p in paths:
        p = Path(p)
        if p.is_file():
            if p.suffix in EXTS:
                files.append(p)
        elif p.is_dir():
            for f in sorted(p.rglob("*")):
                if f.is_file() and f.suffix in EXTS and not (set(f.parts) & SKIP_DIRS):
                    files.append(f)
    unique = []
    for f in files:
        key = f.resolve()
        if key not in seen:
            seen.add(key)
            unique.append(f)
    return unique


def is_layout(name):
    name = name.strip().lower()
    return name in LAYOUT_EXACT or name.startswith(LAYOUT_PREFIX)


def value_times(value, longhand):
    """Durations in a transition or animation value. Longhand: all times. Shorthand: first time
    of each comma-separated part (the second is the delay)."""
    times = []
    for part in value.split(","):
        found = TIME_RE.findall(part)
        if not found:
            continue
        if "infinite" in part:
            continue
        if longhand:
            times.extend(to_ms(v, u) for v, u in found)
        else:
            times.append(to_ms(*found[0]))
    return times


def jsx_tag(text, start):
    """Return the text of an opening tag from `start` to its closing '>' (brace and quote aware)."""
    depth, quote, i, n = 0, None, start, len(text)
    while i < n:
        ch = text[i]
        if quote:
            if ch == quote:
                quote = None
        elif ch in "\"'`":
            quote = ch
        elif ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
        elif ch == ">" and depth <= 0 and text[i - 1] != "=":
            break
        i += 1
    return text[start:i]


def css_hover_findings(text):
    """Yield (line, selector) for :hover rules that set a transform outside a hover media query."""
    stack = []  # frames: [header, body_chars, start_line]
    buf = []
    line = 1
    block_start_line = 1
    for ch in text:
        if ch == "{":
            header = "".join(buf).strip()
            if stack:
                stack[-1][1].append("\x00")
            stack.append([header, [], line])
            buf = []
        elif ch == "}":
            if stack:
                header, body, start = stack.pop()
                tail = "".join(buf)
                body_text = "".join(body) + tail
                norm = header.replace(" ", "").lower()
                gated = any("hover:hover" in f[0].replace(" ", "").lower() for f in stack) or "hover:hover" in norm
                if ":hover" in norm and not norm.startswith("@") and not gated:
                    if re.search(r"(?<![\w-])(?:transform|scale|translate|rotate)\s*:", body_text):
                        yield start, header
            buf = []
        elif ch == ";":
            if stack:
                stack[-1][1].append("".join(buf) + ";")
            buf = []
        else:
            buf.append(ch)
        if ch == "\n":
            line += 1


def check_file(path, text, level, tokens, approved, rep, state):
    is_css = path.suffix == ".css"
    clean = strip_comments(text, is_css)
    lines = clean.splitlines()
    cfg = LEVELS[level]
    curves, token_durations, _ = tokens
    name = str(path)

    has_motion = False
    first_motion = None
    first_movement = None
    has_reduced = bool(REDUCED_RE.search(clean))
    has_panel_height = bool(re.search(r"--(?:accordion|collapsible)-panel-height|panel-height", clean))
    base_ui = "@base-ui" in clean
    anchored_popup = bool(re.search(r"\b(?:Popover|Tooltip|Menu|Select|Combobox)\b", clean)) and base_ui
    in_keyframes_depth = None
    depth = 0

    marker = MARKER_RE.search(text)
    if marker:
        state["markers"].append((name, int(marker.group(1)), marker.group(2) or "expressive"))

    for no, line in enumerate(lines, 1):
        if not line.strip():
            continue
        if MOTION_RE.search(line) and not re.match(r"\s*--[\w-]+\s*:", line):
            has_motion = True
            first_motion = first_motion or no
        is_define = bool(re.match(r"\s*--[\w-]+\s*:", line))
        if not is_define and first_movement is None:
            probe = CENTRING_RE.sub("", PROP_LIST_RE.sub("", line))
            if MOVEMENT_RE.search(probe) or (in_keyframes_depth is not None and KEYFRAME_MOVE_RE.search(probe)):
                first_movement = no

        # keyframes state (CSS)
        if is_css:
            if in_keyframes_depth is None and re.search(r"@keyframes\b", line):
                in_keyframes_depth = depth
            if in_keyframes_depth is not None:
                for m in re.finditer(r"(?:^|[{;])\s*([\w-]+)\s*:", line):
                    if is_layout(m.group(1)) and not (m.group(1) == "height" and has_panel_height):
                        rep.error(name, no, "M002", f"@keyframes animates '{m.group(1)}'; animate transform and opacity instead (Q4)")
            depth += line.count("{") - line.count("}")
            if in_keyframes_depth is not None and depth <= in_keyframes_depth and "}" in line:
                in_keyframes_depth = None

        # M001
        if re.search(r"(?<![\w-])transition-all(?![\w-])|transition(?:-property)?\s*:\s*['\"]?[^;'\"]*\ball\b", line):
            rep.error(name, no, "M001", "transition on 'all'; name the properties (transition-transform, transition-opacity, transition-colors) (Q5)")

        # M002 transitions and arbitrary Tailwind transition properties
        for m in re.finditer(r"transition-\[([^\]]+)\]", line):
            for prop in re.split(r"[,_]", m.group(1)):
                if is_layout(prop) and not (prop.strip() == "height" and has_panel_height):
                    rep.error(name, no, "M002", f"transition on layout property '{prop.strip()}' (Q4)")
        for m in re.finditer(r"transition(?:-property)?\s*:\s*['\"]?([^;'\"}]+)", line):
            for part in m.group(1).split(","):
                words = part.split()
                if words and is_layout(words[0]) and not (words[0] == "height" and has_panel_height):
                    rep.error(name, no, "M002", f"transition on layout property '{words[0]}'; height animates only for disclosures with the Base UI panel height variables (Q4)")
        if ".animate(" in line:
            window = " ".join(lines[no - 1:no + 7])
            for m in re.finditer(r"[{,\s]((?:width|height|top|left|right|bottom|margin\w*|padding\w*))\s*:", window):
                if not (m.group(1) == "height" and has_panel_height):
                    rep.error(name, no, "M002", f"element.animate keyframe uses layout property '{m.group(1)}' (Q4)")
                    break

        # M003
        if re.search(r"(?<![\w-])ease-in(?![\w-])", line):
            rep.error(name, no, "M003", "ease-in on UI feels late; use ease-out-strong to enter or leave, ease-in-out-strong to move (Q10)")

        # M004
        if re.search(r"(?<![\w-])scale-0(?![\w.\-])|scale-\[0\]|scale\(\s*0\s*\)|(?<![\w-])scale\s*:\s*0\s*[;\"'}]", line):
            rep.error(name, no, "M004", "starts from scale 0; start at --motion-scale-popup-from with opacity 0 (Q8)")

        # M005 and M006: durations
        durations = []
        for m in re.finditer(r"(?<![\w-])duration-(\d+)(?![\w-])", line):
            durations.append(int(m.group(1)))
        for m in re.finditer(r"duration-\[(\d*\.?\d+)(ms|s)\]", line):
            durations.append(to_ms(m.group(1), m.group(2)))
        for m in re.finditer(r"(?<![\w-])((?:transition|animation)-duration)\s*:\s*([^;}\"']+)", line):
            window = " ".join(lines[max(0, no - 4):no + 3])
            if m.group(1) == "animation-duration" and "infinite" in window:
                continue
            durations.extend(value_times(m.group(2), True))
        for m in re.finditer(r"(?<![\w-])(transition|animation)\s*:\s*['\"]?([^;}\"'`]+)", line):
            durations.extend(value_times(m.group(2), False))
        if re.search(r"--motion-duration-[\w-]+\s*:", line):
            for m in re.finditer(r"--motion-duration-[\w-]+\s*:\s*(\d*\.?\d+)(ms|s)", line):
                durations.append(to_ms(m.group(1), m.group(2)))
        near_animate = any(".animate(" in l for l in lines[max(0, no - 4):no])
        if near_animate:
            for m in re.finditer(r"\bduration\s*:\s*(\d+)\b", line):
                durations.append(int(m.group(1)))
        for ms in durations:
            if ms > cfg["max_ms"]:
                rep.error(name, no, "M005", f"{ms}ms is over the {level} level's longest duration ({cfg['max_ms']}ms) (Q13)")
            elif ms > 1 and token_durations and not is_define and (ms not in token_durations or re.search(r"(?<![\w-])duration-\d", line)):
                rep.warn(name, no, "M006", f"{ms}ms written as a number; use duration-(--motion-duration-...) so a level change reaches it (Q12)")

        # M006: raw scale, translate and delay values; transition with no easing
        for m in re.finditer(r"(?<![\w-])(-?(?:scale|translate-x|translate-y|translate|delay))-\[([^\]]+)\]", line):
            if "--motion-" in m.group(2):
                continue
            rep.warn(name, no, "M006", f"raw value '{m.group(0)}'; use a --motion-* token, for example {m.group(1)}-(--motion-...) (Q12)")
        if not is_css and re.search(r"(?<![\w-])transition-(?:transform|opacity|colors|shadow|\[)", line) and not re.search(r"(?<![\w-])ease-", " ".join(lines[max(0, no - 4):no + 3])):
            rep.warn(name, no, "M006", "transition with no ease-* class uses Tailwind's default curve; add ease-out-strong, ease-in-out-strong, ease-drawer or ease-hover (Q12)")

        # M006: transition list names `transform` but the element uses the individual properties
        window_after = " ".join(lines[no - 1:no + 5])
        for m in re.finditer(r"transition-\[([^\]]*)\]", line):
            props = [x.strip() for x in m.group(1).split(",")]
            if "transform" in props and "translate" not in props and re.search(r"(?<![\w-])-?translate-[xyz]?-?[\w(\[]", window_after):
                rep.warn(name, no, "M006", "transition-[transform,…] does not cover Tailwind v4's `translate-*`, which sets the `translate` property; list `translate` (Q12)")
            if "transform" in props and "scale" not in props and re.search(r"(?<![\w-])-?scale-[\w(\[]", window_after):
                rep.warn(name, no, "M006", "transition-[transform,…] does not cover Tailwind v4's `scale-*`, which sets the `scale` property; list `scale` (Q12)")

        # M006: curves and built-in easings
        for m in re.finditer(r"cubic-bezier\(([^)]*)\)", line):
            if not is_define and curves and norm_curve(m.group(1)) not in curves:
                rep.warn(name, no, "M006", f"cubic-bezier({m.group(1).strip()}) is not a token curve; use ease-out-strong, ease-in-out-strong or ease-drawer")
        if re.search(r"(?<![\w-])ease-(?:out|in-out)(?![\w-])", line):
            rep.warn(name, no, "M006", "built-in ease-out and ease-in-out are weaker than the tokens; use ease-out-strong or ease-in-out-strong")

        # M008
        if not is_css:
            for tok in re.split(r"[\s\"'`]+", line):
                if "hover:" not in tok or "hover:hover" in tok:
                    continue
                if not re.search(r"(?:^|:)(?:group-|peer-)?hover:", tok):
                    continue
                utility = tok.split(":")[-1]
                if re.match(r"^-?(?:scale|translate|rotate|skew)(?:-|$)", utility):
                    rep.warn(name, no, "M008", f"'{tok}' relies on Tailwind's own hover gate (not yet confirmed on touch); use [@media(hover:hover)_and_(pointer:fine)]:hover:... until the browser check passes (Q3)")

        # M010
        for m in LIB_IMPORT_RE.finditer(line):
            lib = m.group(1)
            if lib in LIBRARIES and lib not in approved:
                rep.warn(name, no, "M010", f"'{lib}' is outside the stack; needs approval (rules.md Q12). Pass --approve {lib} once approved")
        if LIB_CLASS_RE.search(line) and "tw-animate-css" not in approved:
            rep.warn(name, no, "M010", "tw-animate-css classes (animate-in, fade-in-*, slide-in-from-*); use the tokens and Base UI data attributes (rules.md Q12)")

        # M012 state
        if re.search(r"(?<!supports-\[)(?<![\w(-])animation-timeline\s*:|ScrollTimeline|ViewTimeline", line):
            state["scroll_linked"].append((name, no))

        # M014
        if not is_css and re.search(r"[\"'`]", line) and re.search(r"(?:^|[\s\"'`:])transition(?=[\s\"'`]|$)", line):
            rep.warn(name, no, "M014", "bare 'transition' lists many properties; use transition-transform, transition-opacity or transition-colors (Q5)")
        if re.search(r"will-change-(?!auto)[\w\[]+|will-change\s*:", line):
            rep.warn(name, no, "M014", "will-change is a last resort for a measured problem, and costs memory (Q4)")

        # M015
        loop = re.search(
            r"(?<![\w-])animate-(spin|ping|pulse|bounce)(?![\w-])|animation[\w-]*\s*:[^;]*\binfinite\b|"
            r"animate-\[[^\]]*infinite|\biterations\s*:\s*Infinity", line)
        if loop and not re.match(r"\s*--[\w-]+\s*:", line):
            toks = [t for t in re.split(r"[\s\"'`]+", line) if "animate-" in t]
            only_safe = bool(toks) and all("motion-safe:" in t for t in toks)
            reduced_file = bool(re.search(r"motion-reduce:|prefers-reduced-motion", clean))
            if not only_safe and not reduced_file:
                rep.warn(name, no, "M015", "looping animation with no reduced-motion variant; decoration: motion-reduce:animate-none. A loading indicator: motion-reduce: swap to a static or opacity-only form, never to nothing. Pause it off screen (Q9)")
        if re.search(r"(?<![\w-])animate-bounce(?![\w-])", line) and cfg["bounce"] == 0:
            rep.error(name, no, "M019", f"bounce is not allowed at the {level} level (Q13)")
        for m in re.finditer(r"\bbounce\s*:\s*(\d*\.?\d+)", line):
            if float(m.group(1)) > cfg["bounce"]:
                rep.error(name, no, "M019", f"spring bounce {m.group(1)} is over the {level} level's {cfg['bounce']} (Q13)")

        # M017
        if anchored_popup and re.search(r"(?<![\w-])origin-center(?![\w-])|transform-origin\s*:\s*center|transformOrigin\s*:\s*['\"]center", line):
            rep.warn(name, no, "M017", "centred origin on an anchored popup; use transform-origin: var(--transform-origin) (Q8)")

    if anchored_popup and has_motion and "Positioner" in clean and not re.search(r"transform-origin|origin-\(|origin-\[|transformOrigin", clean):
        state["pending_origin"].append(name)
    if is_css and re.search(r"transform-origin\s*:\s*var\(--transform-origin\)", clean):
        state["origin_in_css"] = True

    # M018: scroll-driven animation needs a fallback
    if re.search(r"animation-timeline\s*:", clean) and not re.search(r"@supports|supports-\[", clean):
        no = next(i for i, l in enumerate(lines, 1) if "animation-timeline" in l)
        rep.warn(name, no, "M018", "scroll-driven animation with no @supports (animation-timeline: scroll()) or supports-[...] fallback; content must end visible without it (Q15)")

    # M020: a fading scroll reveal must let go of focused content
    if (is_css and re.search(r"animation\s*:\s*[\w-]*(?:rise|fade|reveal)[\w-]*[^;]*;", clean)
            and re.search(r"(?<![\w(-])animation-timeline\s*:\s*view\(", clean)
            and not re.search(r":focus-visible|:focus-within", clean)):
        no = next(i for i, l in enumerate(lines, 1) if re.search(r"animation-timeline\s*:\s*view", l))
        rep.warn(name, no, "M020", "a scroll reveal that fades can leave a keyboard-focused control part transparent; add .reveal:has(:focus-visible) { animation: none; } (Q2)")

    # M016: route and view transitions
    if not cfg["route"]:
        for no, line in enumerate(lines, 1):
            if re.search(r"<ViewTransition|startViewTransition|view-transition-name|viewTransitionName|@view-transition|transitionTypes", line):
                rep.error(name, no, "M016", f"view or route transitions are not allowed at the {level} level (Q13)")
                break

    # M013: JSX opening tags of h1
    if not is_css:
        for m in re.finditer(r"<h1\b", clean):
            tag = jsx_tag(clean, m.end())
            no = clean.count("\n", 0, m.start()) + 1
            tag_nostart = re.sub(r"starting:opacity-0", "", tag)
            hidden = re.search(r"(?<![\w-])(?:opacity-0|invisible)(?![\w-])|opacity\s*:\s*0(?![.\d])|visibility\s*:\s*['\"]?hidden", tag_nostart)
            css_anim = re.search(r"animate-(?!none|spin|ping|pulse|bounce)[\w\[]|(?<![\w-])animation", tag)
            if hidden and not css_anim:
                rep.error(name, no, "M013", "the main heading starts hidden with no CSS animation to show it; it must be visible in the server HTML (Q7)")
            elif hidden and re.search(r"motion-reduce:animate-none|motion-reduce:\[?animation", tag):
                rep.error(name, no, "M013", "the main heading starts hidden and motion-reduce turns its animation off, so it stays invisible; give the reduced branch a visible state (Q7, Q1)")

    # M007
    if first_movement and has_motion and not has_reduced and not marker:
        rep.error(name, first_movement, "M007", "movement (translate, scale, rotate, keyframes, spring, scroll-driven) with no reduced-motion path; add motion-reduce: classes or a prefers-reduced-motion block, or build it from the --motion-* tokens. Slides in percent, springs, scroll-driven animation and view transitions need an explicit branch (Q1)")

    # M009
    if path.suffix in (".tsx", ".jsx"):
        head = [l.strip() for l in text.splitlines() if l.strip() and not l.strip().startswith(("//", "/*", "*"))][:5]
        has_directive = any(re.match(r"""^['"]use client['"];?$""", l) for l in head)
        if not has_directive:
            for no, line in enumerate(lines, 1):
                if re.match(r"\s*import\b", line):
                    continue
                m = CLIENT_TRIGGER_RE.search(line)
                if m:
                    rep.warn(name, no, "M009", f"'{m.group(1).strip()}' needs 'use client' at the top of this file unless a client file is its only importer; keep the directive on the smallest file that needs it (Q11)")
                    break

    # M008 in CSS
    if is_css:
        for start, header in css_hover_findings(clean):
            rep.error(name, start, "M008", f"'{header}' sets a transform on hover outside @media (hover: hover) and (pointer: fine) (Q3)")

    state["motion"] = state["motion"] or has_motion
    state["token_refs"] = state["token_refs"] or bool(
        re.search(r"--motion-|ease-(?:out-strong|in-out-strong|drawer|spring|hover)", clean)
    )


def main(argv=None):
    ap = argparse.ArgumentParser(description="Static motion checks.")
    ap.add_argument("paths", nargs="+")
    ap.add_argument("--level", choices=sorted(LEVELS), default="expressive")
    ap.add_argument("--globals", dest="globals_path")
    ap.add_argument("--approve", action="append", default=[])
    ap.add_argument("--waive", action="append", default=[], metavar="CODE",
                    help="an error code the user approved (for example M005); listed as WAIVED, does not fail the run")
    try:
        args = ap.parse_args(argv)
    except SystemExit as exc:
        return 2 if exc.code else 0

    files = collect(args.paths)
    if not files:
        print("ERROR: no .tsx, .jsx, .ts, .js or .css files found to scan", file=sys.stderr)
        return 2

    tokens = load_tokens()
    current = tokens[2]
    rep = Report()
    state = {"markers": [], "scroll_linked": [], "motion": False, "token_refs": False,
             "pending_origin": [], "origin_in_css": False}
    approved = set(args.approve)

    for f in files:
        try:
            text = f.read_text(encoding="utf-8")
        except (OSError, UnicodeDecodeError) as exc:
            rep.error(str(f), 1, "M000", f"cannot read: {exc}")
            continue
        check_file(f, text, args.level, tokens, approved, rep, state)

    if not state["origin_in_css"]:
        for name in state["pending_origin"]:
            rep.warn(name, 1, "M017", "anchored Base UI popup with no transform-origin: var(--transform-origin) in this file or a scanned CSS file (Q8)")

    # M012
    allowed = LEVELS[args.level]["scroll_linked"]
    if len(state["scroll_linked"]) > allowed:
        name, no = state["scroll_linked"][-1]
        rep.error(name, no, "M012", f"{len(state['scroll_linked'])} scroll-linked effects; the {args.level} level allows {allowed} (Q13)")

    # M011
    markers = list(state["markers"])
    if not markers:
        candidates = [args.globals_path] if args.globals_path else [
            "app/globals.css", "src/app/globals.css", "styles/globals.css", "app/global.css"
        ]
        for c in candidates:
            if c and Path(c).is_file():
                m = MARKER_RE.search(Path(c).read_text(encoding="utf-8", errors="replace"))
                if m:
                    markers.append((c, int(m.group(1)), m.group(2) or "expressive"))
                    break
    if state["motion"] or state["token_refs"]:
        if not markers:
            rep.warn(args.globals_path or str(files[0]), 1, "M011", "no motion token block found (/* motion tokens vN */); copy the tokens.css that ships with the motion skills into app/globals.css (Q12)")
        else:
            for name, version, mlevel in markers:
                if current is not None and version < current:
                    rep.warn(name, 1, "M011", f"token block is v{version}, current is v{current}; update it from tokens.css (Q12)")
                if mlevel != args.level:
                    rep.warn(name, 1, "M011", f"token block is for the {mlevel} level but the check ran at {args.level}; reinstall the tokens for the level in DESIGN.md (Q13)")

    waived = [e for e in rep.errors if re.search(r"\[(" + "|".join(map(re.escape, args.waive)) + r")\]", e)] if args.waive else []
    errors = [e for e in rep.errors if e not in waived]
    for line in errors + [w.replace("ERROR", "WAIVED", 1) for w in waived] + rep.warnings:
        print(line)
    print(
        f"SUMMARY: {len(errors)} errors, {len(rep.warnings)} warnings, {len(waived)} waived | "
        f"level {args.level} | {len(files)} files scanned"
    )
    if errors:
        return 1
    print("OK: motion checks pass")
    return 0


if __name__ == "__main__":
    sys.exit(main())
