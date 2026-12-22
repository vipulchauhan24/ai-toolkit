#!/usr/bin/env python3
"""Copy the shared files into the skills that use them, so every skill is self-contained.

Edit files in shared/ only, then run this script. A copy in a skill is never edited by hand.

Usage:
    python3 scripts/sync_shared.py          # write the copies
    python3 scripts/sync_shared.py --check  # write nothing; fail if anything is off

What each skill gets is declared once, below: SETS names a group of files (where it comes from, where it lands in a
skill), and SKILLS says which sets a skill takes and which files it owns itself. A skill is only synced once it is listed in
ACTIVE: a skill that is waiting to be rewritten is left alone.

A problem is a copy that differs or is missing (--check only), or a left-over file: one in an active skill's references/,
scripts/ or assets/ that is neither a copy nor listed as the skill's own. Left-over files are reported, never deleted.

Exit 0: all in step. Exit 1: problems found.
"""
import argparse
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

# A set: source (under shared/; a trailing / is a folder, copied whole) -> where it lands inside the skill.
SETS = {
    "motion": {
        "motion/rules.md": "references/rules.md",
        "motion/tokens.md": "references/tokens.md",
        "motion/levels.md": "references/levels.md",
        "motion/NOTICE.md": "references/NOTICE.md",
        "motion/scripts/check_motion.py": "scripts/check_motion.py",
        "motion/tokens.css": "assets/tokens.css",
    },
    # the finish gate: arms a build, counts rounds, answers the Stop hook
    "gate": {
        "gate/gate.mjs": "scripts/gate.mjs",
        "gate/stacks.mjs": "scripts/stacks.mjs",
    },
    # the app copy checks and the rules they count
    "copylint": {
        "copy/copy_lint.py": "scripts/copy_lint.py",
        "copy/app-copy-rules.md": "references/app-copy-rules.md",
    },
    # the browser checks of a screen, and the bar they set it against
    "checks": {
        "kit/scripts/check_ui.mjs": "scripts/check_ui.mjs",
        "kit/scripts/measure.mjs": "scripts/measure.mjs",
        "kit/scripts/lib/judge.mjs": "scripts/lib/judge.mjs",
        "kit/scripts/lib/integrity.mjs": "scripts/lib/integrity.mjs",
        "kit/scripts/lib/screens.mjs": "scripts/lib/screens.mjs",
        "kit/scripts/lib/changed.mjs": "scripts/lib/changed.mjs",
        "kit/quality-bar.json": "assets/quality-bar.json",
    },
    # putting kit parts into a project: the copier, and the parts it copies
    "parts": {
        "kit/scripts/add.mjs": "scripts/add.mjs",
        "kit/scripts/lib/integrity.mjs": "scripts/lib/integrity.mjs",
        "kit/packages.json": "assets/kit/packages.json",
        "kit/scripts/icons.mjs": "scripts/icons.mjs",
        "kit/icons/index.json": "assets/kit/icons/index.json",
        "kit/components/": "assets/kit/components/",
        "kit/templates/": "assets/kit/templates/",
        "kit/tokens/": "assets/kit/tokens/",
    },
    # the screen templates alone, for the skill that writes a screen's data contract from one
    "templates": {
        "kit/templates/": "assets/kit/templates/",
    },
    # dealing a look: the dealer and the data it deals from
    "deal": {
        "kit/scripts/deal.mjs": "scripts/deal.mjs",
        "kit/scripts/lib/palette.mjs": "scripts/lib/palette.mjs",
        "kit/scripts/lib/colour.mjs": "scripts/lib/colour.mjs",
        "kit/kinds.json": "assets/kit/kinds.json",
        "kit/tokens/": "assets/kit/tokens/",
    },
    # the specimen screen, and what puts a dealt look on it
    "specimen": {
        "kit/scripts/specimen.mjs": "scripts/specimen.mjs",
        "kit/specimen/": "assets/specimen/",
    },
    # showing the dealt looks to a person in a browser, then cleaning up
    "demo": {
        "kit/scripts/look-demo.mjs": "scripts/look-demo.mjs",
    },
    # what an agent reads to build a screen
    "guides": {
        "kit/steps.md": "references/steps.md",
        "kit/critique.md": "references/critique.md",
        "kit/quality-bar.md": "references/quality-bar.md",
        "kit/app-rules.md": "references/app-rules.md",
        "kit/recipes/": "references/recipes/",
    },
}

# skill -> (the sets it takes, the files or folders it owns itself)
SKILLS = {
    "animate-chimp": (("motion",), ("references/recipes/",)),
    "choreograph-chimp": (("motion",), ("references/patterns.md",)),
    "review-animations-chimp": (("motion",), ("references/report-format.md",)),
    # waiting to be rewritten; each joins ACTIVE in its own milestone
    "orchestrator-chimp": (("gate", "copylint", "checks"), (
        "assets/project-input-template.md", "assets/change-request-template.md", "references/change-round.md", "scripts/changes.py",
        "references/branch-mode.md", "references/feedback-template.md", "references/stages.md",
        "references/state-template.md", "scripts/check_input.py", "scripts/git_state.py",
    )),
    "coder-chimp": (("gate", "copylint", "checks", "templates"), (
        "assets/checks-template.sh", "assets/contract-template.ts", "references/NOTICE.md", "references/auto-mode.md",
        "references/record-template.md", "scripts/check_react.py", "scripts/task_status.py",
        *(f"references/react/{name}.md" for name in ("advanced", "async", "bundle", "client", "js", "rendering", "rerender", "server")),
    )),
    "copywriter-chimp": (("copylint",), ("references/terms-template.md", "references/screen-copy-template.md")),
    "designer-chimp": (("deal", "specimen", "demo"), ("references/deal-guide.md", "references/design-record-template.md", "scripts/check_design.py")),
    "ui-chimp": (("parts", "checks", "gate", "copylint", "guides"), ("references/screen-report-template.md",)),
}

ACTIVE = ("animate-chimp", "choreograph-chimp", "review-animations-chimp", "designer-chimp", "ui-chimp", "copywriter-chimp", "coder-chimp", "orchestrator-chimp")

SKIP = {"__pycache__", "node_modules"}


def expand(shared, sets):
    """The copies a skill takes: {path inside the skill: source file}. A folder is expanded to the files in it."""
    plan = {}
    for name in sets:
        for source, target in SETS[name].items():
            src = shared / source
            if source.endswith("/"):
                if not src.is_dir():
                    raise FileNotFoundError(f"shared/{source} is not a folder")
                for path in sorted(src.rglob("*")):
                    if path.is_file() and not any(part in SKIP or part.startswith(".") for part in path.relative_to(src).parts):
                        plan[target + path.relative_to(src).as_posix()] = path
            else:
                if not src.is_file():
                    raise FileNotFoundError(f"shared/{source} does not exist")
                plan[target] = src
    return plan


def left_over(skill_dir, plan, own):
    found = []
    for folder in ("references", "scripts", "assets"):
        for path in sorted((skill_dir / folder).rglob("*")):
            rel = path.relative_to(skill_dir).as_posix()
            if not path.is_file() or "__pycache__" in rel or rel in plan:
                continue
            if not any(rel == o or (o.endswith("/") and rel.startswith(o)) for o in own):
                found.append(rel)
    return found


def sync(shared, skills_dir, active, check):
    """Writes (or, with check, compares) the copies. Returns (problems, files written or in step)."""
    problems = []
    count = 0
    for skill in active:
        sets, own = SKILLS[skill]
        skill_dir = skills_dir / skill
        try:
            plan = expand(shared, sets)
        except FileNotFoundError as error:
            problems.append(f"{skill}: {error}")
            continue
        for target, source in plan.items():
            data = source.read_bytes()
            dest = skill_dir / target
            current = dest.read_bytes() if dest.is_file() else None
            count += 1
            if current == data:
                continue
            if check:
                problems.append(f"{skill}/{target}: {'missing' if current is None else 'differs'}")
            else:
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_bytes(data)
                print(f"wrote {skill}/{target}")
        problems += [f"{skill}/{rel}: left over" for rel in left_over(skill_dir, plan, own)]
    return problems, count


def main(argv=None):
    ap = argparse.ArgumentParser(description="Copy the shared files into the skills that use them.")
    ap.add_argument("--check", action="store_true", help="write nothing; fail if a copy is off")
    ap.add_argument("--shared", type=Path, default=ROOT / "shared", help="the shared folder (for tests)")
    ap.add_argument("--skills", type=Path, default=ROOT / "plugin" / "skills", help="the skills folder (for tests)")
    ap.add_argument("--active", default=",".join(ACTIVE), help="comma-separated skills to sync, or 'all' (for tests)")
    args = ap.parse_args(argv)

    active = list(SKILLS) if args.active == "all" else [s for s in args.active.split(",") if s]
    unknown = [s for s in active if s not in SKILLS]
    if unknown:
        print(f"ERROR: not a skill in SKILLS: {', '.join(unknown)}")
        return 1
    problems, count = sync(args.shared, args.skills, active, args.check)
    for problem in problems:
        print(f"ERROR: {problem}")
    if problems:
        return 1
    print(f"OK: {count} copies in {len(active)} skills are in step")
    return 0


if __name__ == "__main__":
    sys.exit(main())
