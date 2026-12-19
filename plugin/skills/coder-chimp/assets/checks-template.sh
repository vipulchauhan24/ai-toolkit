#!/usr/bin/env bash
# Project checks, kept by coder-chimp.
# Run from the project folder:  bash <path to>/.agent/checks.sh
# or name the folder to check:   bash <path to>/.agent/checks.sh <folder>
# Stops at the first check that fails. Prints output only for that check.
#
# Two tiers, chosen by CHECKS_TIER (the finish gate sets it):
#   full  (the default)  every check below. Ends with "All checks passed."
#   fast                 the checks that take seconds: type check, lint, format, unit tests. Leaves out the build and
#                        the end-to-end tests. Ends with "Fast checks passed", never with "All checks passed."

cd "${1:-.}" || exit 1
TIER="${CHECKS_TIER:-full}"

check() {
  local name="$1" output
  shift
  if ! output=$("$@" 2>&1); then
    echo "FAILED: $name"
    printf '%s\n' "$output" | tail -n 40
    exit 1
  fi
  echo "ok: $name"
}

# For a search that must find nothing. It fails when the folder is missing, so a
# build that produced no output cannot pass.
no_match() {
  local pattern="$1" folder="$2"
  [ -d "$folder" ] || { echo "missing folder: $folder"; return 1; }
  grep -rlE -- "$pattern" "$folder"
  [ $? -eq 1 ]
}

# Keep only the checks this project has, in this order, with its own commands.
# Fast: they take seconds and run at every finish.
check "Type check" npm run typecheck
check "Lint"       npm run lint
check "Tests"      npm test

if [ "$TIER" = "fast" ]; then
  echo "Fast checks passed (the build and the end-to-end tests were not run)."
  exit 0
fi

# Full: the build, then what needs it (end-to-end tests, checks of the build output).
check "Build"      npm run build

# Project checks added later that need the build go here, after it. Example:
# check "No Google Fonts" no_match 'fonts\.googleapis|fonts\.gstatic' out
# A check that takes seconds and needs no build goes above the fast/full split instead.

echo "All checks passed."
