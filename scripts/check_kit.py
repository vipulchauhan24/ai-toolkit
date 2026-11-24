#!/usr/bin/env python3
"""Check every kit entry and that kit/index.json and kit/SOURCES.md are in step with them.

Usage:
    python3 scripts/check_kit.py [--kit DIR]

Per entry: front matter fields, allowed values, files are .html, .css or .js and exist, proof
file exists, sources (url, date, licence; code only from open licences), shipped-by, required
sections, Changelog, the kit:<id>@<version> marker in every .css and .js file, no
`transition: all`, no layout animation, :hover only inside @media (hover: hover), tokens read
by the css match the tokens listed, a reduced-motion path for motion entries, no network
resources, no TODO left.

Across the kit: ids are unique, index.json lists exactly the entries on disk at their current
version and hash (a change without a version bump fails here), SOURCES.md is current.

ERROR fails the run. WARN is advice. Fix the errors, then run `python3 scripts/build_index.py`
if the index or SOURCES.md is the problem.
Exit 0: no errors. Exit 1: errors found. Exit 2: bad arguments.
Standard library only. Python 3.8 or newer.
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import kit_lib as K  # noqa: E402


def main(argv=None):
    ap = argparse.ArgumentParser(description="Check the kit")
    ap.add_argument("--kit", type=Path, default=K.DEFAULT_KIT, help="kit folder (default: plugin/kit/)")
    args = ap.parse_args(argv)
    kit = args.kit

    entries, errors = K.find_entries(kit)
    warns = []
    errors += K.check_unique_ids(entries)
    invalid = set()
    for en in entries:
        errs, ws = K.validate_entry(en)
        errors += errs
        warns += ws
        if errs:
            invalid.add(en.folder_id)

    index = K.load_index(kit)
    if index is None:
        errors.append("kit/index.json is missing or unreadable: run python3 scripts/build_index.py")
    else:
        recorded = index["entries"]
        on_disk = {en.folder_id: en for en in entries}
        for eid in sorted(set(recorded) - set(on_disk)):
            errors.append("index.json lists '%s' but its folder is gone: run build_index.py" % eid)
        for eid, en in sorted(on_disk.items()):
            if eid in invalid:
                continue
            rec = recorded.get(eid)
            if rec is None:
                errors.append("%s: not in index.json: run build_index.py" % en.label)
                continue
            version = int(en.meta["version"])
            if version != rec["version"]:
                errors.append("%s: entry is v%s but index.json says v%s: run build_index.py"
                              % (en.label, version, rec["version"]))
            elif K.entry_hash(en) != rec["hash"]:
                errors.append("%s: files or Behavior contract changed but the version is still v%s. "
                              "Bump the version and add a Changelog line, or revert. If behavior "
                              "cannot change: build_index.py --accept %s --reason \"...\""
                              % (en.label, version, eid))

    sp = K.sources_path(kit)
    if not invalid and not (index is None):
        want = K.render_sources(entries)
        if not sp.is_file() or sp.read_text(encoding="utf-8") != want:
            errors.append("kit/SOURCES.md is out of date: run build_index.py")

    for line in errors:
        print("ERROR " + line)
    for line in warns:
        print("WARN " + line)
    print("SUMMARY %d entr%s, %d error(s), %d warning(s)"
          % (len(entries), "y" if len(entries) == 1 else "ies", len(errors), len(warns)))
    if errors:
        return 1
    print("OK")
    return 0


if __name__ == "__main__":
    sys.exit(main())
