#!/usr/bin/env python3
"""Check the design record, .agent/DESIGN.md, against the deal that it records.

Usage:
    python3 check_design.py <.agent/DESIGN.md> [--project <folder>]

The project folder is the one that holds .agent/ (default: the folder above the record's .agent/).

Checks (errors fail the run):
    - the record has its sections: Look, Face, Colour budget, Typography (with Fonts to install), Elevation & Depth, Patterns, Tokens, Deal
    - no placeholder is left: a <...> or an empty cell
    - the Look table says what the deal says: kind, style, palette, fonts, radius, density, shell, starts in
    - "Motion level:" names calm, expressive or showpiece (three skills read it)
    - the deal has a pick, and styles/kit/tokens.css is what `deal.mjs --pick` wrote (its hash is in deal.json)
    - no demo is left: .agent/kit/demo.json is gone, its server is not running and its folder is deleted
    - "Looks shown" is a number from 0 to 4 and, when it is above 0, "Chosen by" names the person

Standard library only. Python 3.8 or newer.
Exit 0: no errors. Exit 1: errors found. Exit 2: bad arguments or unreadable file.
"""
import argparse
import hashlib
import json
import os
import re
import sys
from pathlib import Path

SECTIONS = ("Look", "Face", "Colour budget", "Typography", "Fonts to install", "Elevation & Depth", "Patterns", "Tokens", "Deal")
LEVELS = ("calm", "expressive", "showpiece")


def sha(text):
    return hashlib.sha256(text.replace("\r\n", "\n").encode()).hexdigest()[:20]


def alive(pid):
    try:
        os.kill(pid, 0)
        return True
    except (OSError, TypeError):
        return False


def main():
    ap = argparse.ArgumentParser(description="Check the design record against its deal.")
    ap.add_argument("record")
    ap.add_argument("--project")
    args = ap.parse_args()
    record = Path(args.record)
    if not record.is_file():
        print(f"check_design: {record} does not exist", file=sys.stderr)
        return 2
    project = Path(args.project) if args.project else record.resolve().parent.parent
    text = record.read_text(encoding="utf-8")
    errors = []

    headings = {m.group(2).strip() for m in re.finditer(r"^(#{2,3}) (.+)$", text, flags=re.M)}
    for section in SECTIONS:
        if section not in headings:
            errors.append(f"missing section: {section}")
    if re.search(r"<[^<>\n]{2,}>", re.sub(r"`[^`\n]*`", "", text)):
        errors.append("a placeholder is left: a <...> in the record")

    table = {}
    look = re.search(r"^## Look\s*\n(.*?)(?=^## )", text, flags=re.M | re.S)
    for line in (look.group(1) if look else "").splitlines():
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) == 2 and cells[0] not in ("Part", "") and not set(cells[0]) <= {"-", " "}:
            table[cells[0]] = cells[1]
            if not cells[1]:
                errors.append(f"the Look table has an empty value for {cells[0]}")

    deal_file = project / ".agent" / "kit" / "deal.json"
    deal = None
    if deal_file.is_file():
        try:
            deal = json.loads(deal_file.read_text(encoding="utf-8"))
        except ValueError:
            errors.append(f"{deal_file} is not valid JSON")
    else:
        errors.append(f"no deal: {deal_file} does not exist")
    if deal is not None:
        option = next((o for o in deal.get("options", []) if o.get("n") == deal.get("pick")), None)
        if option is None:
            errors.append("the deal has no pick: run `deal.mjs --pick <n>`")
        else:
            expected = {"Kind": deal.get("kind"), "Style": option["style"], "Palette": option["palette"], "Fonts": option["font"], "Radius": option["radius"],
                        "Density": option["density"], "Shell": option["shell"], "Starts in": option["theme"]}
            for key, want in expected.items():
                if key in table and table[key] != want:
                    errors.append(f"the Look table says {key} is {table[key]!r} but the deal's pick says {want!r}")
                elif key not in table:
                    errors.append(f"the Look table has no row for {key}")
            for package in option["fonts"]["packages"]:
                if package not in text:
                    errors.append(f"Fonts to install does not list {package}")
        tokens = project / "styles" / "kit" / "tokens.css"
        if not tokens.is_file():
            errors.append("styles/kit/tokens.css does not exist: run `deal.mjs --pick <n>`")
        elif deal.get("tokensHash") != sha(tokens.read_text(encoding="utf-8")):
            errors.append("styles/kit/tokens.css is not what `deal.mjs --pick` wrote: it was edited, or another option was picked since")

    level = re.search(r"^Motion level:\s*(\S+)", text, flags=re.M)
    if not level or level.group(1).lower() not in LEVELS:
        errors.append("the record needs a line 'Motion level: calm' (or expressive, showpiece) under Elevation & Depth")

    shown = re.search(r"Looks shown:\s*(\d+)", text)
    if not shown or int(shown.group(1)) > 4:
        errors.append("'Looks shown:' must be a number from 0 to 4")
    elif int(shown.group(1)) > 0 and not re.search(r"Chosen by:\s*the person", text, flags=re.I):
        errors.append("looks were shown, so 'Chosen by:' must say the person chose")

    state = project / ".agent" / "kit" / "demo.json"
    if state.is_file():
        info = {}
        try:
            info = json.loads(state.read_text(encoding="utf-8"))
        except ValueError:
            pass
        errors.append("a look demo is still recorded as running: run `node scripts/look-demo.mjs stop --project .`" + (" (its server is alive)" if alive(info.get("pid")) else ""))
        if info.get("dir") and Path(info["dir"]).exists():
            errors.append(f"the demo's temporary folder still exists: {info['dir']}")

    for error in errors:
        print(f"ERROR: {error}")
    print("OK: the record matches the deal" if not errors else f"SUMMARY: {len(errors)} errors")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
