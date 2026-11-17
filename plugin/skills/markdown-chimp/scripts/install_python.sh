#!/usr/bin/env bash
# Installs Python 3 for the skill that bundles this script. For Linux and WSL.
# On native Windows, run it from WSL or Git Bash (the skill needs bash anyway).
#
# Usage:
#   bash install_python.sh              install Python 3 if it is missing or too old
#   bash install_python.sh --dry-run    print what would be done, change nothing
#
# Behaviour:
#   - Does nothing and exits 0 when python3 (3.8 or newer) already works.
#   - Otherwise installs python3 with the system package manager, which gives the newest
#     Python 3 that package manager offers. (Distros pin a version: Ubuntu LTS and Debian
#     stable ship an older release than python.org. That is fine: this skill needs only 3.8+.)
#   - Installs Python only. The skill uses just the standard library, so no pip packages.
#
# Exit codes: 0 Python is ready, 1 it could not be installed (the message says why and what to run).

set -u

MIN_MAJOR=3
MIN_MINOR=8
DRY_RUN=0
[ "${1:-}" = "--dry-run" ] && DRY_RUN=1

say() { printf 'install_python: %s\n' "$*"; }
die() { printf 'install_python: ERROR: %s\n' "$*" >&2; exit 1; }
run() { if [ "$DRY_RUN" -eq 1 ]; then say "[dry-run] $*"; return 0; fi; "$@"; }

python_ok() {
  command -v python3 >/dev/null 2>&1 &&
    python3 -c "import sys; sys.exit(0 if sys.version_info >= ($MIN_MAJOR, $MIN_MINOR) else 1)" 2>/dev/null
}

# Run a command as root: directly if root, else sudo (non-interactive when there is no terminal).
as_root() {
  if [ "$(id -u)" -eq 0 ]; then
    run "$@"
  elif command -v sudo >/dev/null 2>&1; then
    if [ -t 0 ]; then run sudo "$@"; else run sudo -n "$@"; fi
  else
    die "root access is needed to install Python and sudo is not available. Run this script as root: bash $0"
  fi
}

if python_ok; then
  say "OK: $(python3 --version 2>&1) already installed, nothing to do"
  exit 0
fi

say "python3 (>= $MIN_MAJOR.$MIN_MINOR) not found, installing with the system package manager"
if   command -v apt-get >/dev/null 2>&1; then
  as_root apt-get update -y && as_root apt-get install -y python3
elif command -v dnf     >/dev/null 2>&1; then as_root dnf install -y python3
elif command -v yum     >/dev/null 2>&1; then as_root yum install -y python3
elif command -v pacman  >/dev/null 2>&1; then as_root pacman -S --noconfirm python
elif command -v zypper  >/dev/null 2>&1; then as_root zypper --non-interactive install python3
elif command -v apk     >/dev/null 2>&1; then as_root apk add python3
elif command -v brew    >/dev/null 2>&1; then run brew install python
else
  die "no supported package manager found (apt, dnf, yum, pacman, zypper, apk, brew). Install Python $MIN_MAJOR.$MIN_MINOR or newer by hand, then run this script again."
fi || die "the package manager failed. If it asked for a password, run this in your own terminal: bash $0"

if [ "$DRY_RUN" -eq 1 ]; then
  say "dry run finished, nothing was changed"
  exit 0
fi

python_ok || die "python3 is still not usable after the install (the package may be older than $MIN_MAJOR.$MIN_MINOR). Open a new terminal and run this script again, or install a newer Python by hand."
say "OK: $(python3 --version 2>&1) is ready"
exit 0
