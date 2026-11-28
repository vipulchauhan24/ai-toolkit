#!/usr/bin/env python3
"""Read-only git checks for branch mode. It never changes the repository.

Usage:
    python3 git_state.py info [--path DIR] [--json]
    python3 git_state.py ready --base main [--branches B ...] [--path DIR]
    python3 git_state.py merge-order --base main --branches B [B ...] [--path DIR]

info         is this a git repository, does it have a commit, which is the default branch,
             which branch is checked out, is the working tree clean, ahead or behind upstream.
ready        may the next wave start: the main folder is on the base branch, it is clean, it is
             not behind its upstream (as of the last fetch), and every given branch is merged.
merge-order  a suggested order to merge the branches of one wave, and which pairs change the
             same files and may conflict.

A branch counts as merged when its tip is in the base branch, or all its commits are already
in the base (rebase or cherry-pick). A squash merge cannot be seen; then ask the user.

Standard library only. Python 3.8 or newer. Needs git.
Exit 0: ready / ok. Exit 1: not ready, or not a repository. Exit 2: bad arguments or no git.
"""
import argparse
import json
import shutil
import subprocess
import sys


def git(path, *args):
    proc = subprocess.run(["git", "-C", path, *args], capture_output=True, text=True)
    return proc.returncode, proc.stdout.strip()


def info(path):
    code, top = git(path, "rev-parse", "--show-toplevel")
    if code:
        return {"git": False}
    has_commit = git(path, "rev-parse", "--verify", "--quiet", "HEAD")[0] == 0
    current = git(path, "symbolic-ref", "--quiet", "--short", "HEAD")[1] or "(detached)"
    default = ""
    code, ref = git(path, "symbolic-ref", "--quiet", "--short", "refs/remotes/origin/HEAD")
    if code == 0 and ref.startswith("origin/"):
        default = ref[len("origin/"):]
    if not default:
        branches = git(path, "branch", "--format=%(refname:short)")[1].split()
        configured = git(path, "config", "--get", "init.defaultBranch")[1]
        for name in (configured, "main", "master"):
            if name and name in branches:
                default = name
                break
    dirty = [l for l in git(path, "status", "--porcelain")[1].splitlines() if l.strip()]
    upstream, ahead, behind = "", 0, 0
    if default:
        code, upstream = git(path, "rev-parse", "--abbrev-ref", f"{default}@{{upstream}}")
        if code == 0:
            counts = git(path, "rev-list", "--left-right", "--count", f"{default}...{upstream}")[1].split()
            if len(counts) == 2:
                ahead, behind = int(counts[0]), int(counts[1])
        else:
            upstream = ""
    return {"git": True, "top": top, "has_commit": has_commit, "default": default, "current": current,
            "clean": not dirty, "changes": dirty[:20], "upstream": upstream, "ahead": ahead, "behind": behind}


def merged(path, base, branch):
    if git(path, "rev-parse", "--verify", "--quiet", branch)[0]:
        return "missing"
    if git(path, "merge-base", "--is-ancestor", branch, base)[0] == 0:
        return "merged"
    cherry = git(path, "cherry", base, branch)[1].splitlines()
    if cherry and all(l.startswith("-") for l in cherry):
        return "merged"
    return "not merged"


def changed_files(path, base, branch):
    return set(git(path, "diff", "--name-only", f"{base}...{branch}")[1].splitlines())


def main():
    ap = argparse.ArgumentParser(description="Read-only git checks for orchestrator-chimp.")
    ap.add_argument("command", choices=("info", "ready", "merge-order"))
    ap.add_argument("--path", default=".")
    ap.add_argument("--base")
    ap.add_argument("--branches", nargs="*", default=[])
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args()
    if not shutil.which("git"):
        print("ERROR: git is not installed")
        sys.exit(2)

    state = info(args.path)
    if args.command == "info":
        if args.json:
            print(json.dumps(state, indent=2))
        elif not state["git"]:
            print("NOT A GIT REPOSITORY: branch mode is not possible here")
        else:
            for key in ("top", "has_commit", "default", "current", "clean", "upstream", "ahead", "behind"):
                print(f"{key}: {state[key]}")
            if not state["has_commit"]:
                print("NO COMMIT YET: branch mode needs a first commit")
        sys.exit(0 if state["git"] and state["has_commit"] else 1)

    if not state["git"] or not state["has_commit"]:
        print("NOT READY: not a git repository with a commit")
        sys.exit(1)
    if not args.base:
        ap.error(f"{args.command} needs --base")

    if args.command == "ready":
        problems = []
        if state["current"] != args.base:
            problems.append(f"the main folder is on {state['current']}, not {args.base}: run `git switch {args.base}`")
        if not state["clean"]:
            problems.append("the main folder has uncommitted changes: " + "; ".join(state["changes"][:5]))
        if state["default"] == args.base and state["behind"]:
            problems.append(f"{args.base} is {state['behind']} commits behind {state['upstream']}: run `git pull`")
        for b in args.branches:
            status = merged(args.path, args.base, b)
            if status != "merged":
                problems.append(f"{b} is {status} into {args.base} (if you squash-merged it, say so)")
        for p in problems:
            print(f"NOT READY: {p}")
        if not problems:
            note = f" (compared with {state['upstream']} as of your last fetch)" if state["upstream"] else " (no upstream)"
            print(f"READY: {args.base} is checked out, clean and up to date{note}")
        sys.exit(1 if problems else 0)

    # merge-order
    files = {b: changed_files(args.path, args.base, b) for b in args.branches}
    overlaps = {}
    for i, a in enumerate(args.branches):
        for b in args.branches[i + 1:]:
            both = files[a] & files[b]
            if both:
                overlaps[(a, b)] = sorted(both)
    touched = {b: sum(1 for pair in overlaps if b in pair) for b in args.branches}
    order = sorted(args.branches, key=lambda b: (touched[b] == 0, -touched[b], len(files[b]), b))
    order = [b for b in order if touched[b]] + sorted(b for b in args.branches if not touched[b])
    for n, b in enumerate(order, 1):
        empty = " (no changes)" if not files[b] else ""
        print(f"{n}. {b}: {len(files[b])} files{empty}")
    for (a, b), both in overlaps.items():
        first, second = (a, b) if order.index(a) < order.index(b) else (b, a)
        print(f"MAY CONFLICT: {a} and {b} both change {', '.join(both[:5])}. Merge {first}, then update "
              f"{second} from {args.base} before merging it")
    if not overlaps:
        print("No two branches change the same file; any order works")
    sys.exit(0)


if __name__ == "__main__":
    main()
