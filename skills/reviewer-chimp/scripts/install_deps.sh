#!/usr/bin/env bash
# Installs what reviewer-chimp needs: Python 3 and the modules pypdf and python-docx.
# For Linux and WSL. On native Windows use install_deps.ps1 instead.
#
# Usage:
#   bash install_deps.sh              install whatever is missing
#   bash install_deps.sh --dry-run    print what would be done, change nothing
#
# Behaviour:
#   - Does nothing and exits 0 when python3 and both modules are already usable.
#   - Installs python3 and pip with the system package manager only when python3
#     is missing or older than 3.8 (that gives the newest Python the distro ships).
#   - Installs the modules with pip into the user site (~/.local), not into a venv,
#     so they stay available to every later run. No sudo is needed for this step.
#
# Exit codes: 0 ready, 1 could not finish (the message says why and what to run).

set -u

MIN_MAJOR=3
MIN_MINOR=8
MODULES="pypdf python-docx"   # pip names; they import as pypdf and docx
DRY_RUN=0
[ "${1:-}" = "--dry-run" ] && DRY_RUN=1

say()  { printf 'install_deps: %s\n' "$*"; }
die()  { printf 'install_deps: ERROR: %s\n' "$*" >&2; exit 1; }
run()  { if [ "$DRY_RUN" -eq 1 ]; then say "[dry-run] $*"; return 0; fi; "$@"; }

python_ok() {
  command -v python3 >/dev/null 2>&1 &&
    python3 -c "import sys; sys.exit(0 if sys.version_info >= ($MIN_MAJOR, $MIN_MINOR) else 1)" 2>/dev/null
}

modules_ok() {
  python3 -c "import pypdf, docx" >/dev/null 2>&1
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

install_python() {
  say "python3 (>= $MIN_MAJOR.$MIN_MINOR) not found, installing with the system package manager"
  if   command -v apt-get >/dev/null 2>&1; then
    as_root apt-get update -y && as_root apt-get install -y python3 python3-pip
  elif command -v dnf     >/dev/null 2>&1; then as_root dnf install -y python3 python3-pip
  elif command -v yum     >/dev/null 2>&1; then as_root yum install -y python3 python3-pip
  elif command -v pacman  >/dev/null 2>&1; then as_root pacman -S --noconfirm python python-pip
  elif command -v zypper  >/dev/null 2>&1; then as_root zypper --non-interactive install python3 python3-pip
  elif command -v apk     >/dev/null 2>&1; then as_root apk add python3 py3-pip
  elif command -v brew    >/dev/null 2>&1; then run brew install python
  else
    die "no supported package manager found (apt, dnf, yum, pacman, zypper, apk, brew). Install Python 3.$MIN_MINOR or newer by hand, then run this script again."
  fi || die "the package manager failed. If it asked for a password, run this in your own terminal: bash $0"
}

ensure_pip() {
  python3 -m pip --version >/dev/null 2>&1 && return 0
  say "pip not found, trying ensurepip"
  run python3 -m ensurepip --user >/dev/null 2>&1 && return 0
  if command -v apt-get >/dev/null 2>&1; then
    as_root apt-get install -y python3-pip && return 0
  fi
  die "pip is not available for python3. Install your distro's python3-pip package and run this script again."
}

install_modules() {
  say "installing $MODULES into the user site (no venv)"
  # shellcheck disable=SC2086
  if run python3 -m pip install --user --upgrade $MODULES; then
    return 0
  fi
  # Debian, Ubuntu and others mark the system Python as externally managed (PEP 668).
  # --user keeps the install out of the distro's own package directories.
  say "plain pip install was refused, retrying with --break-system-packages (user site only)"
  # shellcheck disable=SC2086
  run python3 -m pip install --user --upgrade --break-system-packages $MODULES \
    || die "pip could not install $MODULES. Run this yourself: python3 -m pip install --user --break-system-packages $MODULES"
}

# ---- main -------------------------------------------------------------------

if python_ok && modules_ok; then
  say "OK: python3 and modules already installed, nothing to do"
  exit 0
fi

if ! python_ok; then
  install_python
  if [ "$DRY_RUN" -eq 0 ]; then
    python_ok || die "python3 still not usable after install. Open a new terminal and run this script again."
  fi
fi

ensure_pip
install_modules

if [ "$DRY_RUN" -eq 1 ]; then
  say "dry run finished, nothing was changed"
  exit 0
fi

modules_ok || die "install finished but 'import pypdf, docx' still fails. Run: python3 -c 'import pypdf, docx' to see why."
say "OK: python3 $(python3 -c 'import platform; print(platform.python_version())') with pypdf and python-docx is ready"
exit 0
