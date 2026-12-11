---
name: setup-chimp
description: >-
  Checks which tools the other ai-toolkit skills need (Python, python-docx,
  pypdf, bash, git, poppler, Node.js, npm, Playwright and Chromium) and gives install commands for the
  user's operating system, without installing anything itself. Use when a skill
  stops because a tool or module is missing, or the user says "python3 not
  found", "No module named docx", "how do I install python-docx", "set up the
  tools for these skills" or "what do I need to install". Not for installing
  software on the user's behalf, and not for adding a project's own npm or pip
  dependencies.
license: MIT
compatibility: Linux, WSL, macOS or Windows. Runs read-only checks and needs none of the tools it checks for. No network needed.
metadata:
  author: vipulchauhan24
  version: "0.0.7"
  category: setup
allowed-tools: Read
---

# Setup Chimp

Finds out what is missing and tells the user how to install it. The user runs every command; this skill only checks and explains.

## When to use

- Another skill stopped and named a missing tool or module.
- The user asks what these skills need, or how to install one of those tools.
- A tool was just installed and is still not found.

## When not to use

- A project's own dependencies (`package.json`, `requirements.txt`) -> plain chat.
- A failure that is not about a missing or too old tool -> use the troubleshooting section of the skill that failed.

## Critical rules

- Never install, upgrade or remove anything, even if the user asks. Give the command and let them run it.
- Never run a command containing `install`, `sudo`, or a downloaded script, and never edit shell startup files or `PATH`.
- Run only the checks in Step 2.
- Give commands for the user's operating system only. If it cannot be determined, ask.
- Ask for only what is missing and needed. Do not push optional tools.

## Instructions

### Step 1: Decide what is needed

If a skill or error message named the tool, check only that one. If the user named a skill, check its rows. Otherwise check every row.

| Tool | Needed by | Minimum |
|---|---|---|
| Python | animate-chimp, coder-chimp, choreograph-chimp, orchestrator-chimp, review-animations-chimp, copywriter-chimp, designer-chimp, ui-chimp, markdown-chimp, planner-chimp, reviewer-chimp, spec-chimp, trimmer-chimp; resume-chimp for `.docx` | 3.8 |
| python-docx | reviewer-chimp and resume-chimp, `.docx` input only | any |
| pypdf | reviewer-chimp, `.pdf` input only | any |
| bash | markdown-chimp, ui-chimp, coder-chimp, orchestrator-chimp (on Windows: WSL or Git Bash) | any |
| git | review-animations-chimp when reviewing a diff; parallel branches in planner-chimp and orchestrator-chimp; markdown-chimp uses it to skip backups of tracked files | any |
| curl and unzip | coder-chimp, only for tasks that download fonts or other free assets | any |
| poppler | Optional. Only if reading a PDF in resume-chimp fails and the message names poppler or `pdftoppm` | any |
| Node.js and npm | designer-chimp, ui-chimp, coder-chimp and orchestrator-chimp run their scripts with it; planner-chimp uses `npm view` | 22 |
| Playwright with Chromium | ui-chimp, coder-chimp and orchestrator-chimp, to check screens in a browser | any current |

### Step 2: Check

Find the operating system from the session's environment details. On Linux, read `/etc/os-release` for the distribution. WSL counts as Linux.

Run the checks that apply, one at a time:

```bash
python3 --version
python3 -c "import docx"
python3 -c "import pypdf"
bash --version
git --version
curl --version
unzip -v
pdftoppm -v
node --version
npm --version
npm ls -g --depth=0 playwright
```

On native Windows (not WSL), use `py -3` in place of `python3`.

A tool is missing if the command is not found, or an import raises `ModuleNotFoundError`. It is too old if the version is below the minimum. If a check cannot run or is denied, give the user the command and ask for its output.

### Step 3: Give instructions

For each missing or old tool, give the command for the user's system from the tables below, each in its own code block. Order them: Python first, then its modules, then the rest. Say which need administrator rights (`sudo`, or a Windows prompt).

System tools:

| Tool | Ubuntu, Debian, WSL | Fedora | macOS (Homebrew) | Windows (winget) |
|---|---|---|---|---|
| Python | `sudo apt update && sudo apt install python3` | `sudo dnf install python3` | `brew install python` | `winget install --id Python.Python.3.14` |
| git (includes Git Bash on Windows) | `sudo apt install git` | `sudo dnf install git` | `brew install git` | `winget install --id Git.Git` |
| curl and unzip | `sudo apt install curl unzip` | `sudo dnf install curl unzip` | Included with macOS | See below |
| poppler | `sudo apt install poppler-utils` | `sudo dnf install poppler-utils` | `brew install poppler` | `winget install --id oschwartz10612.Poppler` |
| Node.js and npm | See below | See below | `brew install node` | `winget install --id OpenJS.NodeJS.LTS` |

- **Node.js on Linux and WSL:** distribution packages can be old. Send the user to <https://nodejs.org/en/download>, which gives current commands for a version manager. npm comes with Node.js.
- **curl and unzip on Windows:** Windows 10 and newer include `curl`, and Git Bash includes `unzip`.
- **Homebrew or winget missing:** point to <https://brew.sh>, or to the installers at <https://www.python.org/downloads/>, <https://git-scm.com/downloads> and <https://nodejs.org/en/download>.
- **Other systems:** name the package and let the user use their package manager.
- **Playwright and Chromium**, after Node.js, as two commands: `npm install -g playwright`, then `npx playwright install chromium`.
  On Linux and WSL the browser also needs system libraries: `sudo npx playwright install-deps chromium`. Whether Chromium itself is
  there is only known when a screen check runs: it says "Chromium could not start" if not.

Python modules:

| System | python-docx | pypdf |
|---|---|---|
| Ubuntu, Debian, WSL | `sudo apt install python3-docx` | `sudo apt install python3-pypdf` |
| Fedora | `sudo dnf install python3-docx` | `sudo dnf install python3-pypdf` |
| Windows | `py -3 -m pip install python-docx` | `py -3 -m pip install pypdf` |
| macOS and others | virtual environment, below | virtual environment, below |

A virtual environment works where pip refuses to install system-wide. The user runs these in the terminal they will start Claude Code from:

```bash
python3 -m venv ~/.venvs/ai-toolkit
```

```bash
source ~/.venvs/ai-toolkit/bin/activate
```

```bash
python3 -m pip install python-docx pypdf
```

They must activate it before starting Claude Code each time, so that `python3` points to it. Include only the modules that are missing. Do not suggest `--break-system-packages`.

### Step 4: Verify

Ask the user to say when they are done, and to open a new terminal and restart Claude Code if a new tool was installed. Then rerun only the checks that failed.

- [ ] Each previously failing check now succeeds and meets the minimum.

If one still fails, go to [Troubleshooting](#troubleshooting). When all pass, say so and offer to resume the task that stopped.

## Output

```text
Missing: <tool> (needed by <skill>)

<command in its own code block>

Tell me when it has finished and I will check again.
```

If nothing is missing, say which tools were checked and their versions, in one or two lines.

## Examples

### Example 1: a missing module

**User says:** "No module named docx. How do I fix that?" (on Ubuntu)

**Actions:**
1. Run `python3 --version` and `python3 -c "import docx"`.
2. Give `sudo apt install python3-docx` and wait.
3. When the user is done, rerun the import.

**Result:** The user installs the module themselves and the earlier task resumes.

### Example 2: full check

**User says:** "What do I need to install for these skills?"

**Actions:**
1. Run every check in Step 2.
2. List only what is missing, with commands; mark poppler and Node.js as optional.

**Result:** A short list of commands, or confirmation that everything required is present.

## Troubleshooting

**Error:** `error: externally-managed-environment`
**Cause:** The system's Python does not allow pip to install into it.
**Solution:** Use the distribution package (`python3-docx`, `python3-pypdf`) or the virtual environment in Step 3.

**Error:** The tool was installed but is still not found.
**Cause:** The shell started before the install, or the tool's folder is not on `PATH`. Version managers such as nvm often load only in interactive shells.
**Solution:** Ask the user to open a new terminal and restart Claude Code. If it persists, ask for the output of `which <tool>` (Windows: `where <tool>`) from their own terminal.

**Error:** The module installed but the import still fails.
**Cause:** It went into a different Python from the one the skills run.
**Solution:** Compare `python3 -c "import sys; print(sys.executable)"` with the interpreter used to install, and install with `python3 -m pip` inside the same environment.

**Error:** On Windows, `python3` opens the Microsoft Store or prints nothing.
**Cause:** A Windows alias stands in for a real install.
**Solution:** Use `py -3`. If that is missing too, install Python with the command in Step 3.
