# Installs the latest Python 3 for trimmer-chimp. For native Windows PowerShell.
# On Linux and WSL use install_python.sh instead.
#
# Usage:
#   powershell -ExecutionPolicy Bypass -File install_python.ps1              install Python 3 if missing
#   powershell -ExecutionPolicy Bypass -File install_python.ps1 -DryRun      print the plan, change nothing
#
# Behaviour:
#   - Does nothing and exits 0 when Python 3.8 or newer already works. The Microsoft Store
#     "python" stub does not count.
#   - Otherwise installs the newest Python 3 that winget offers (it has one package per minor
#     version, and the highest one is chosen). Per-user first, so no admin prompt when possible.
#   - Installs Python only. The skill uses just the standard library, so no pip packages.
#
# Exit codes: 0 Python is ready, 1 it could not be installed (the message says why and what to run).

param([switch]$DryRun)

$ErrorActionPreference = 'Stop'
$MinMinor = 8

function Say($msg) { Write-Host "install_python: $msg" }
function Die($msg) { [Console]::Error.WriteLine("install_python: ERROR: $msg"); exit 1 }

function Update-SessionPath {
    $machine = [Environment]::GetEnvironmentVariable('Path', 'Machine')
    $user    = [Environment]::GetEnvironmentVariable('Path', 'User')
    $env:Path = "$machine;$user"
}

# Returns the command (as an array) for a working Python >= 3.8, or $null.
# Skips the Microsoft Store stub, which exists but prints "Python was not found".
function Find-Python {
    $candidates = @(
        @('py', '-3'),
        @('python'),
        @('python3')
    )
    foreach ($c in $candidates) {
        if (-not (Get-Command $c[0] -ErrorAction SilentlyContinue)) { continue }
        try {
            $rest = @($c | Select-Object -Skip 1)
            $out = & $c[0] @rest --version 2>&1 | Out-String
        } catch { continue }
        if ($out -match '^Python 3\.(\d+)' -and [int]$Matches[1] -ge $MinMinor) { return $c }
    }
    # A fresh per-user install may not be on PATH yet in this session.
    $found = Get-ChildItem "$env:LOCALAPPDATA\Programs\Python\Python3*\python.exe" -ErrorAction SilentlyContinue |
        Sort-Object FullName -Descending | Select-Object -First 1
    if ($found) { return @($found.FullName) }
    return $null
}

function Get-Version($py) {
    $ErrorActionPreference = 'Continue'
    $rest = @($py | Select-Object -Skip 1)
    return ((& $py[0] @rest --version 2>&1 | Out-String).Trim())
}

function Get-LatestPythonId {
    # winget has one package id per minor version (Python.Python.3.13, ...). Pick the highest.
    $raw = winget search --id Python.Python. --source winget --accept-source-agreements 2>&1 | Out-String
    $ids = @([regex]::Matches($raw, 'Python\.Python\.3\.(\d+)') |
        ForEach-Object { [int]$_.Groups[1].Value } | Sort-Object -Unique -Descending)
    if ($ids.Count -eq 0) { return $null }
    return "Python.Python.3.$($ids[0])"
}

# ---- main -------------------------------------------------------------------

$py = Find-Python
if ($py) {
    Say "OK: $(Get-Version $py) already installed, nothing to do"
    exit 0
}

if (-not (Get-Command winget -ErrorAction SilentlyContinue)) {
    Die "winget is not available, so Python cannot be installed automatically. Install Python 3.$MinMinor or newer from https://www.python.org/downloads/ (tick 'Add python.exe to PATH'), then run this script again."
}
$id = Get-LatestPythonId
if (-not $id) { Die "could not find a Python 3 package in winget. Install Python from https://www.python.org/downloads/ and run this script again." }

Say "installing $id with winget"
if ($DryRun) {
    Say "[dry-run] winget install --id $id -e --scope user --silent"
    Say "dry run finished, nothing was changed"
    exit 0
}

winget install --id $id -e --scope user --silent --accept-package-agreements --accept-source-agreements
if ($LASTEXITCODE -ne 0) {
    Say "per-user install failed, retrying for all users (may show an admin prompt)"
    winget install --id $id -e --silent --accept-package-agreements --accept-source-agreements
    if ($LASTEXITCODE -ne 0) { Die "winget could not install $id. Install Python by hand from https://www.python.org/downloads/ and run this script again." }
}

Update-SessionPath
$py = Find-Python
if (-not $py) { Die "Python was installed but is not usable yet. Open a new PowerShell window and run this script again." }
Say "OK: $(Get-Version $py) is ready"
exit 0
