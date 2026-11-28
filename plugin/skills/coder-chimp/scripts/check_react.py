#!/usr/bin/env python3
"""Flag likely breaks of the React rules in changed files, for a person or agent to look at.

Usage:
    python3 check_react.py <file> [<file> ...] [--root <project folder>] [--strict]

Every finding names a rule in references/react/. These are heuristics: read each one in
context, then fix it or keep it with a reason. To keep one, put this comment on the line or
the line above:  coder-chimp: allow <rule-id> <reason>

Checks:
    async-parallel                    two awaits in a row where the second does not use the first
    server-auth-actions               a 'use server' export with no auth or session check
    server-no-shared-module-state     a module-level let that a server file assigns inside a function
                                      (server files: 'use server', App Router app/, pages/api/, server/, api/)
    server-after-nonblocking          headers() or cookies() inside after() in a Server Component
    bundle-defer-third-party          next/dynamic with ssr: false in a file without 'use client'
    bundle-barrel-imports             named imports from a large barrel library Next.js does not optimize
    client-passive-event-listeners    touch or wheel listeners without passive
    client-localstorage-schema        JSON.parse of storage outside a try block
    rerender-no-inline-components     a component defined inside another function
    rerender-lazy-state-init          useState called with a function call instead of an initializer
    rerender-derived-state-no-effect  an effect that only sets state
    rendering-conditional-render      {x.length && ...} or {count && ...}, which can render 0
    rendering-script-defer-async      a <script src> without async, defer or type="module"
    js-tosorted-immutable             .sort() on an array that may be props or state
    js-hoist-regexp                   new RegExp in a component without useMemo
    advanced-effect-event-deps        a useEffectEvent function in a dependency array

Standard library only. Python 3.8 or newer.
Exit 0: done (1 with --strict and findings). Exit 2: bad arguments or unreadable file.
"""
import argparse
import json
import re
import sys
from pathlib import Path

EXTENSIONS = (".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs")
ALLOW_RE = re.compile(r"coder-chimp:\s*allow\s+([\w-]+)\s+\S")
AUTH_RE = re.compile(r"\b(auth|session|verify\w*|current\w*user|get\w*user|require\w*|permission\w*|authori[sz]\w*|can\w+|role)\b", re.I)
# Barrel libraries that Next.js does not optimize by default.
NOT_DEFAULT = ("lodash", "@radix-ui/react-icons", "@phosphor-icons/react", "react-feather")
# Libraries Next.js optimizes by default, which other bundlers do not.
NEXT_DEFAULT = ("lucide-react", "@mui/material", "@mui/icons-material", "date-fns", "lodash-es", "ramda",
                "antd", "react-bootstrap", "@headlessui/react", "@tabler/icons-react", "react-icons", "rxjs", "recharts")


def directive(text, name):
    head = re.sub(r"^\s*(//[^\n]*|/\*.*?\*/)\s*", "", text, flags=re.S)
    return re.match(rf"""\s*['"]use {name}['"]""", head) is not None


def strip_strings(line):
    return re.sub(r"(['\"`])(?:\\.|(?!\1).)*\1", '""', line)


def uses_next(root):
    pkg = Path(root) / "package.json"
    try:
        data = json.loads(pkg.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None
    deps = {**data.get("dependencies", {}), **data.get("devDependencies", {})}
    return "next" in deps


def check(path, text, is_next):
    lines = text.splitlines()
    out = []
    use_client, use_server = directive(text, "client"), directive(text, "server")
    posix = path.as_posix()
    app_router = is_next and re.search(r"(^|/)app/", posix) is not None
    server_file = use_server or app_router or re.search(r"(^|/)(pages/api|server|api)/", posix) is not None
    jsx_file = path.suffix in (".jsx", ".tsx")

    def add(no, rule, msg):
        here = lines[no - 1] if 0 < no <= len(lines) else ""
        above = lines[no - 2] if no > 1 else ""
        for m in ALLOW_RE.finditer(here + " " + above):
            if m.group(1) == rule:
                return
        out.append((no, rule, msg))

    # async-parallel: consecutive awaits that do not depend on each other
    prev = None
    for no, line in enumerate(lines, 1):
        m = re.match(r"\s*(?:const|let|var)\s+(\w+|\{[^}]*\}|\[[^\]]*\])\s*=\s*await\s+(.+)", line)
        if m and prev:
            names = re.findall(r"\w+", prev[1])
            if not any(re.search(rf"\b{re.escape(n)}\b", m.group(2)) for n in names):
                add(no, "async-parallel", "this await does not use the one before it; start both, then await together")
        prev = (no, m.group(1)) if m else (prev if not line.strip() else None)

    # server-auth-actions
    if use_server:
        starts = [(no, m.group(1)) for no, l in enumerate(lines, 1)
                  for m in [re.match(r"\s*export\s+(?:default\s+)?async\s+function\s+(\w+)", l)] if m]
        for i, (no, name) in enumerate(starts):
            end = starts[i + 1][0] - 1 if i + 1 < len(starts) else len(lines)
            if not AUTH_RE.search("\n".join(lines[no:end])):
                add(no, "server-auth-actions", f"Server Action {name} has no visible auth or session check")

    if not use_client:
        # server-no-shared-module-state
        for no, line in enumerate(lines, 1):
            m = re.match(r"let\s+(\w+)", line) if server_file else None
            if m and re.search(rf"^\s+{re.escape(m.group(1))}\s*(=(?!=)|\+\+|--|\+=)", text, re.M):
                add(no, "server-no-shared-module-state", f"module-level `{m.group(1)}` is assigned inside a function; on a server this is shared by all requests")
        # bundle-defer-third-party
        if app_router and re.search(r"\bdynamic\s*\(", text):
            for no, line in enumerate(lines, 1):
                if re.search(r"\bssr\s*:\s*false\b", line):
                    add(no, "bundle-defer-third-party", "ssr: false is rejected in Server Components; move this dynamic() into a 'use client' file")
        # server-after-nonblocking
        if app_router and not use_server and not re.search(r"(^|/)route\.[jt]sx?$", posix):
            for m in re.finditer(r"\bafter\s*\(", text):
                block = text[m.end():m.end() + 600]
                hit = re.search(r"\b(headers|cookies)\s*\(\s*\)", block)
                if hit:
                    add(text[:m.start()].count("\n") + 1, "server-after-nonblocking",
                        f"{hit.group(1)}() inside after() throws in a Server Component; read it before after()")

    # bundle-barrel-imports
    libs = NOT_DEFAULT if is_next else NOT_DEFAULT + NEXT_DEFAULT
    for no, line in enumerate(lines, 1):
        m = re.match(r"""\s*import\s*\{[^}]*\}\s*from\s*['"]([^'"]+)['"]""", line)
        if m and m.group(1) in libs:
            where = "Next.js does not optimize it by default" if is_next else "this project is not on Next.js"
            add(no, "bundle-barrel-imports", f"named import from barrel library {m.group(1)}; {where}")

    for no, line in enumerate(lines, 1):
        plain = strip_strings(line)
        # client-passive-event-listeners
        m = re.search(r"""addEventListener\(\s*['"](touchstart|touchmove|wheel|mousewheel)['"]""", line)
        if m:
            call = " ".join(lines[no - 1:no + 2])
            if "passive" not in call:
                add(no, "client-passive-event-listeners", f"{m.group(1)} listener without {{ passive: true }} (fine if it calls preventDefault)")
        # client-localstorage-schema
        if re.search(r"JSON\.parse\(\s*(window\.)?(local|session)Storage\.getItem", line):
            if not any(re.search(r"\btry\s*\{", l) for l in lines[max(0, no - 6):no]):
                add(no, "client-localstorage-schema", "storage reads and JSON.parse can throw; wrap them in try/catch")
        # rerender-lazy-state-init
        m = re.search(r"\buseState(?:<[^>]*>)?\(\s*(new\s+\w+|(?!Boolean\b|String\b|Number\b|Symbol\b)[A-Za-z_$][\w$.]*)\s*\(", plain)
        if m:
            add(no, "rerender-lazy-state-init", f"useState({m.group(1)}(...)) runs on every render; pass () => ... instead")
        # rendering-conditional-render
        if jsx_file and re.search(r"\{\s*[\w.?!\[\]]*(\.length|[cC]ount|[tT]otal|[nN]um\w*)\s*&&", plain):
            add(no, "rendering-conditional-render", "a number before && renders 0; use a comparison or a ternary")
        # js-tosorted-immutable
        m = re.search(r"(?<![\])\w])\b([a-z]\w*(?:\.\w+)*)\.sort\(", plain)
        if jsx_file and m:
            add(no, "js-tosorted-immutable", f"{m.group(1)}.sort() mutates the array; use toSorted() or sort a copy")
        # js-hoist-regexp
        if jsx_file and "new RegExp(" in plain and line.startswith((" ", "\t")):
            if not any("useMemo" in l for l in lines[max(0, no - 3):no]):
                add(no, "js-hoist-regexp", "new RegExp on every render; hoist it or wrap it in useMemo")

    # rendering-script-defer-async
    for m in re.finditer(r"<script\b([^>]*)>", text):
        attrs = m.group(1)
        if "src=" in attrs and not re.search(r"\b(async|defer)\b|type=['\"{]+module", attrs):
            add(text[:m.start()].count("\n") + 1, "rendering-script-defer-async", "<script src> without async or defer blocks parsing")

    # rerender-derived-state-no-effect
    for m in re.finditer(r"useEffect\(\s*\(\)\s*=>\s*\{\s*(set[A-Z]\w*)\([^;{}]*\)\s*;?\s*\}\s*,", text):
        add(text[:m.start()].count("\n") + 1, "rerender-derived-state-no-effect",
            f"this effect only calls {m.group(1)}; compute the value during render instead")

    # advanced-effect-event-deps
    events = set(re.findall(r"(?:const|let)\s+(\w+)\s*=\s*useEffectEvent\(", text))
    if events:
        for m in re.finditer(r"\}\s*,\s*\[([^\]]*)\]\s*\)", text):
            listed = set(re.findall(r"\w+", m.group(1))) & events
            for name in sorted(listed):
                add(text[:m.start()].count("\n") + 1, "advanced-effect-event-deps",
                    f"{name} comes from useEffectEvent; remove it from the dependency array")

    # rerender-no-inline-components
    if jsx_file:
        for no, line in enumerate(lines, 1):
            m = re.match(r"(\s+)(?:const|let|function)\s+([A-Z][a-z]\w*)\s*(?:=\s*(?:\([^)]*\)|\w+)\s*=>|=\s*function\b|=\s*(?:React\.)?memo\(|\()", line)
            if m:
                add(no, "rerender-no-inline-components", f"{m.group(2)} is defined inside another function and remounts on every render")

    return sorted(set(out))


def main():
    ap = argparse.ArgumentParser(description="Heuristic check of React rules in changed files.")
    ap.add_argument("files", nargs="+")
    ap.add_argument("--root", default=".", help="project folder with package.json")
    ap.add_argument("--strict", action="store_true", help="exit 1 when there are findings")
    args = ap.parse_args()

    is_next = uses_next(args.root)
    total, checked = 0, 0
    for name in args.files:
        path = Path(name)
        if path.suffix not in EXTENSIONS:
            continue
        try:
            text = path.read_text(encoding="utf-8")
        except (OSError, UnicodeDecodeError) as exc:
            print(f"ERROR: cannot read {name}: {exc}")
            sys.exit(2)
        checked += 1
        for no, rule, msg in check(path, text, bool(is_next)):
            print(f"WARN  {name}:{no}: {rule}: {msg}")
            total += 1
    stack = "Next.js" if is_next else ("no Next.js" if is_next is False else "no package.json found")
    print(f"SUMMARY: {total} findings in {checked} files ({stack})")
    sys.exit(1 if args.strict and total else 0)


if __name__ == "__main__":
    main()
