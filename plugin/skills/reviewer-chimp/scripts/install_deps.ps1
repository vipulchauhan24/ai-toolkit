# Installs what reviewer-chimp needs: Python 3 and the modules pypdf and python-docx.
# For native Windows PowerShell. On Linux and WSL use install_deps.sh instead.
#
# Usage:
#   powershell -ExecutionPolicy Bypass -File install_deps.ps1              install whatever is missing
#   powershell -ExecutionPolicy Bypass -File install_deps.ps1 -DryRun      print the plan, change nothing
#
# Behaviour:
#   - Does nothing and exits 0 when Python 3 and both modules are already usable.
#   - Installs the newest Python 3 from winget (per-user, no admin prompt when possible)
#     only when Python 3.8 or newer is missing. The Microsoft Store "python" stub does not count.
#   - Installs the modules with pip into the user site, not into a venv, so they stay
#     available to every later run.
#
# Exit codes: 0 ready, 1 could not finish (the message says why and what to run).

param([switch]$DryRun)

$ErrorActionPreference = 'Stop'
$MinMinor = 8
$Modules  = @('pypdf', 'python-docx')   # pip names; they import as pypdf and docx

function Say($msg) { Write-Host "install_deps: $msg" }
function Die($msg) { [Console]::Error.WriteLine("install_deps: ERROR: $msg"); exit 1 }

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

# Runs Python and returns only the exit code. Output is shown (or hidden with -Quiet)
# instead of being returned, so it cannot be mistaken for the exit code.
function Invoke-Py($py, [string[]]$pyArgs, [switch]$Quiet) {
    # Text a native program writes to stderr (pip warnings, tracebacks) must not abort the script.
    $ErrorActionPreference = 'Continue'
    $rest = @($py | Select-Object -Skip 1)
    if ($Quiet) { & $py[0] @rest @pyArgs *> $null } else { & $py[0] @rest @pyArgs | Out-Host }
    return [int]$LASTEXITCODE
}

function Test-Modules($py) {
    try { return ((Invoke-Py $py @('-c', 'import pypdf, docx') -Quiet) -eq 0) } catch { return $false }
}

function Get-LatestPythonId {
    # winget has one package id per minor version (Python.Python.3.13, ...). Pick the highest.
    $raw = winget search --id Python.Python. --source winget --accept-source-agreements 2>&1 | Out-String
    $ids = @([regex]::Matches($raw, 'Python\.Python\.3\.(\d+)') |
        ForEach-Object { [int]$_.Groups[1].Value } | Sort-Object -Unique -Descending)
    if ($ids.Count -eq 0) { return $null }
    return "Python.Python.3.$($ids[0])"
}

function Install-Python {
    if (-not (Get-Command winget -ErrorAction SilentlyContinue)) {
        Die "winget is not available, so Python cannot be installed automatically. Install Python 3.$MinMinor or newer from https://www.python.org/downloads/ (tick 'Add python.exe to PATH'), then run this script again."
    }
    $id = Get-LatestPythonId
    if (-not $id) { Die "could not find a Python 3 package in winget. Install Python from https://www.python.org/downloads/ and run this script again." }
    Say "installing $id with winget"
    if ($DryRun) { Say "[dry-run] winget install --id $id -e --scope user --silent"; return }
    winget install --id $id -e --scope user --silent --accept-package-agreements --accept-source-agreements
    if ($LASTEXITCODE -ne 0) {
        Say "per-user install failed, retrying for all users (may show an admin prompt)"
        winget install --id $id -e --silent --accept-package-agreements --accept-source-agreements
        if ($LASTEXITCODE -ne 0) { Die "winget could not install $id. Install Python by hand from https://www.python.org/downloads/ and run this script again." }
    }
    Update-SessionPath
}

function Install-Modules($py) {
    Say "installing $($Modules -join ' ') into the user site (no venv)"
    if ($DryRun) { Say "[dry-run] python -m pip install --user --upgrade $($Modules -join ' ')"; return }
    $code = Invoke-Py $py (@('-m', 'pip', 'install', '--user', '--upgrade') + $Modules)
    if ($code -ne 0) {
        Die "pip could not install $($Modules -join ' '). Run this yourself: py -3 -m pip install --user $($Modules -join ' ')"
    }
}

# ---- main -------------------------------------------------------------------

$py = Find-Python
if ($py -and (Test-Modules $py)) {
    Say "OK: Python and modules already installed, nothing to do"
    exit 0
}

if (-not $py) {
    Install-Python
    if (-not $DryRun) {
        $py = Find-Python
        if (-not $py) { Die "Python was installed but is not usable yet. Open a new PowerShell window and run this script again." }
    }
}

if ($DryRun -and -not $py) {
    Install-Modules @('python')
    Say "dry run finished, nothing was changed"
    exit 0
}

Install-Modules $py

if ($DryRun) { Say "dry run finished, nothing was changed"; exit 0 }

if (-not (Test-Modules $py)) {
    Die "install finished but 'import pypdf, docx' still fails. Run: py -3 -c 'import pypdf, docx' to see why."
}
Say "OK: Python with pypdf and python-docx is ready"
exit 0
