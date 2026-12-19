#!/usr/bin/env bash
# Project checks for the gate test project. The test copies this file to
# .agent/checks.sh in a temporary copy (the repository ignores .agent/).
# Stops at the first check that fails. Prints output only for that check.

cd "${1:-.}" || exit 1
TIER="${CHECKS_TIER:-full}"

check() {
  local name="$1" output
  shift
  if ! output=$("$@" 2>&1); then
    echo "FAILED: $name"
    printf '%s\n' "$output" | tail -n 60
    exit 1
  fi
  echo "ok: $name"
}

check "Type check" npm run --silent typecheck
check "Unit tests" npm run --silent test

if [ "$TIER" = "fast" ]; then
  echo "Fast checks passed (the build was not run)."
  exit 0
fi

check "Build"      npm run --silent build

echo "All checks passed."
