#!/usr/bin/env python3
"""Create the skeleton of a new kit entry.

Usage:
    python3 scripts/new_kit_entry.py CATEGORY ID --kind KIND [--kit DIR]

Example:
    python3 scripts/new_kit_entry.py motion hover-lift --kind hover

Writes kit/<category>/<id>/ with entry.md (from kit/templates/entry.md), <id>.css carrying the
version marker, and a demo.html. It refuses to touch a folder that already exists. Every TODO
in entry.md must be replaced and a proof file recorded before check_kit.py passes.
Exit 0: created. Exit 1: refused. Exit 2: bad arguments.
Standard library only. Python 3.8 or newer.
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import kit_lib as K  # noqa: E402


def main(argv=None):
    ap = argparse.ArgumentParser(description="Scaffold a kit entry")
    ap.add_argument("category", choices=sorted(K.KINDS))
    ap.add_argument("id", help="kebab-case id, unique across the kit")
    ap.add_argument("--kind", required=True)
    ap.add_argument("--kit", type=Path, default=K.DEFAULT_KIT)
    args = ap.parse_args(argv)

    if not K.KIT_ID.match(args.id):
        print("ERROR id must be kebab-case (a-z, 0-9, hyphens)")
        return 1
    if args.kind not in K.KINDS[args.category]:
        print("ERROR kind '%s' is not valid for %s (use one of: %s)"
              % (args.kind, args.category, ", ".join(K.KINDS[args.category])))
        return 1
    entries, _ = K.find_entries(args.kit)
    if any(en.folder_id == args.id for en in entries):
        print("ERROR id '%s' is already used in the kit" % args.id)
        return 1
    template = args.kit / "templates" / "entry.md"
    if not template.is_file():
        print("ERROR template not found: %s" % template)
        return 1
    target = args.kit / args.category / args.id
    if target.exists():
        print("ERROR %s already exists; nothing was changed" % target)
        return 1

    target.mkdir(parents=True)
    text = template.read_text(encoding="utf-8").replace("{{id}}", args.id).replace("{{kind}}", args.kind)
    (target / "entry.md").write_text(text, encoding="utf-8")
    (target / (args.id + ".css")).write_text(
        "/* %s */\n/* Write the effect here. Read durations and easing from tokens, e.g. var(--duration-hover). */\n"
        % K.marker(args.id, 1), encoding="utf-8")
    (target / "demo.html").write_text(
        "<!doctype html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n"
        "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n"
        "<title>%s demo</title>\n<link rel=\"stylesheet\" href=\"%s.css\">\n</head>\n<body>\n"
        "<!-- Minimal page that shows the effect. Record it working as the proof file. -->\n</body>\n</html>\n"
        % (args.id, args.id), encoding="utf-8")
    print("Created %s" % target)
    print("Next: fill entry.md, write the effect, record proof.png, then run check_kit.py and build_index.py.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
