#!/usr/bin/env bash
# Project checks, kept by coder-chimp.
# Run from the project folder:  bash <path to>/.agent/checks.sh
# or name the folder to check:   bash <path to>/.agent/checks.sh <folder>
# Stops at the first check that fails. Prints output only for that check.

cd "${1:-.}" || exit 1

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
check "Type check" npm run typecheck
check "Lint"       npm run lint
check "Tests"      npm test
check "Build"      npm run build

# Project checks added later go here, after the build they depend on. Example:
# check "No Google Fonts" no_match 'fonts\.googleapis|fonts\.gstatic' out

echo "All checks passed."
