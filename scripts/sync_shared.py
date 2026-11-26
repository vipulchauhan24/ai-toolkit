#!/usr/bin/env python3
"""Copy the shared motion files into each motion skill, so every skill is self-contained.

Edit files in shared/motion/ only, then run this script.

Usage:
    python3 scripts/sync_shared.py          # write the copies
    python3 scripts/sync_shared.py --check  # write nothing; fail if anything is off

A problem is a copy that differs or is missing (--check only), or a left-over file:
one in a motion skill's references/, scripts/ or assets/ that is neither a copy nor
listed in SKILLS below. Left-over files are reported, never deleted.

Exit 0: all in step. Exit 1: problems found.
"""
import argparse
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "shared" / "motion"
SKILLS_DIR = ROOT / "plugin" / "skills"

# source path under shared/motion/ -> path inside each motion skill
COPIES = {
    "rules.md": "references/rules.md",
    "tokens.md": "references/tokens.md",
    "levels.md": "references/levels.md",
    "NOTICE.md": "references/NOTICE.md",
    "scripts/check_motion.py": "scripts/check_motion.py",
    "tokens.css": "assets/tokens.css",
}

# motion skill -> the files or folders it owns itself
SKILLS = {
    "animate-chimp": ("references/recipes/",),
    "choreograph-chimp": ("references/patterns.md",),
    "review-animations-chimp": ("references/report-format.md",),
}


def left_over(skill_dir, own):
    found = []
    for folder in ("references", "scripts", "assets"):
        for path in sorted((skill_dir / folder).rglob("*")):
            rel = path.relative_to(skill_dir).as_posix()
            if not path.is_file() or "__pycache__" in rel or rel in COPIES.values():
                continue
            if not any(rel == o or (o.endswith("/") and rel.startswith(o)) for o in own):
                found.append(rel)
    return found


def main(argv=None):
    ap = argparse.ArgumentParser(description="Copy shared motion files into the motion skills.")
    ap.add_argument("--check", action="store_true", help="write nothing; fail if a copy is off")
    args = ap.parse_args(argv)

    problems = []
    for skill, own in SKILLS.items():
        skill_dir = SKILLS_DIR / skill
        for source, target in COPIES.items():
            data = (SOURCE / source).read_bytes()
            dest = skill_dir / target
            current = dest.read_bytes() if dest.is_file() else None
            if current == data:
                continue
            if args.check:
                state = "missing" if current is None else "differs"
                problems.append(f"{skill}/{target}: {state}")
            else:
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_bytes(data)
                print(f"wrote {skill}/{target}")
        problems += [f"{skill}/{rel}: left over" for rel in left_over(skill_dir, own)]

    for problem in problems:
        print(f"ERROR: {problem}")
    if problems:
        return 1
    print("OK: motion copies are in step")
    return 0


if __name__ == "__main__":
    sys.exit(main())
