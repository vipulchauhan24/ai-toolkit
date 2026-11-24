#!/usr/bin/env python3
"""Rebuild kit/index.json and kit/SOURCES.md from the entries.

Usage:
    python3 scripts/build_index.py [--kit DIR]
    python3 scripts/build_index.py --accept ID --reason "why this change needs no version bump"

It validates every entry first and writes nothing if any entry has an error. Then, per entry:
    new entry                       recorded at its version
    version went up                 recorded (the Changelog line for it is already required)
    same version, same hash         unchanged
    same version, different hash    REFUSED: the code or Behavior contract changed. Bump the
                                    version and add a Changelog line, or revert. Only if the
                                    change cannot alter behavior (a comment, a typo), run again
                                    with --accept ID --reason "..." and the reason is kept in the
                                    index under no_bump.
    version went down               REFUSED
    entry deleted                   dropped from the index, with a WARN

Exit 0: written. Exit 1: refused. Exit 2: bad arguments.
Standard library only. Python 3.8 or newer.
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import kit_lib as K  # noqa: E402


def main(argv=None):
    ap = argparse.ArgumentParser(description="Rebuild the kit index")
    ap.add_argument("--kit", type=Path, default=K.DEFAULT_KIT, help="kit folder (default: plugin/kit/)")
    ap.add_argument("--accept", metavar="ID", help="accept a same-version change for this entry id")
    ap.add_argument("--reason", help="why the --accept change needs no version bump")
    args = ap.parse_args(argv)
    if bool(args.accept) != bool(args.reason):
        ap.error("--accept and --reason go together")

    kit = args.kit
    entries, errors = K.find_entries(kit)
    errors += K.check_unique_ids(entries)
    for en in entries:
        errs, _warns = K.validate_entry(en)
        errors += errs
    if args.accept and args.accept not in [en.folder_id for en in entries]:
        errors.append("--accept: no entry with id '%s'" % args.accept)
    if errors:
        for line in errors:
            print("ERROR " + line)
        print("REFUSED: fix the errors above; nothing was written. Run check_kit.py for the full list.")
        return 1

    old = (K.load_index(kit) or {"entries": {}})["entries"]
    new, refused = {}, []
    for en in entries:
        prev = old.get(en.folder_id)
        rec = K.record_for(en, prev)
        if prev is not None:
            if rec["version"] < prev["version"]:
                refused.append("%s: version went down (%s -> %s)" % (en.label, prev["version"], rec["version"]))
            elif rec["version"] == prev["version"] and rec["hash"] != prev["hash"]:
                if args.accept == en.folder_id:
                    rec["no_bump"].append({"version": rec["version"], "hash": rec["hash"], "reason": args.reason})
                    print("ACCEPTED %s at v%s: %s" % (en.label, rec["version"], args.reason))
                else:
                    refused.append("%s: files or Behavior contract changed but version is still %s. "
                                   "Bump the version and add a Changelog line, or revert, or run "
                                   "--accept %s --reason \"...\" if behavior cannot change."
                                   % (en.label, rec["version"], en.folder_id))
            elif rec["version"] == prev["version"]:
                rec["no_bump"] = list(prev.get("no_bump", []))
        new[en.folder_id] = rec
    if refused:
        for line in refused:
            print("REFUSED " + line)
        return 1

    for gone in sorted(set(old) - set(new)):
        print("WARN %s is no longer in the kit; dropped from the index" % old[gone].get("path", gone))
    K.index_path(kit).write_text(K.render_index(new), encoding="utf-8")
    K.sources_path(kit).write_text(K.render_sources(entries), encoding="utf-8")
    print("OK indexed %d entr%s" % (len(new), "y" if len(new) == 1 else "ies"))
    return 0


if __name__ == "__main__":
    sys.exit(main())
