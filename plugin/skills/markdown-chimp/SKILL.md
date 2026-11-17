---
name: markdown-chimp
description: >-
  Formats, fixes and writes Markdown files to the Google Markdown style guide:
  ATX headings, one H1, 80-column wrapping, consistent list indentation, fenced
  code with a language, and no trailing whitespace. It edits files in place,
  changes only formatting and never the wording, proves that with a script, and
  lists anything that needs the author's decision. Use when the user says
  "format this markdown", "fix the markdown style", "lint this md file", "clean
  up this markdown", "make this README follow the style guide" or "write this as
  a markdown doc", or when another skill needs a Markdown file written to the
  guide. Not for tightening wording (use trimmer-chimp), reviewing content (use
  reviewer-chimp), converting PDF or Word files, or MDX and other dialects.
license: MIT
compatibility: Needs bash and Python 3.8 or newer (standard library only), on Linux, WSL, macOS, or Git Bash on Windows. Without bash the skill does not run. A missing Python is installed by the bundled script.
metadata:
  author: vipulchauhan24
  version: "0.0.1"
  category: editing
allowed-tools: Bash(bash:*) Bash(python3:*) Bash(cp:*) Bash(git:*) Read Edit Write Glob Grep
---

# Markdown Chimp

Brings Markdown files in line with the Google Markdown style guide, and writes
new ones that follow it from the start. A fix changes whitespace, markers and
code fences only. It never changes a word. Anything that would change wording
or break a link goes into a short list for the author instead.

A script, `check_markdown.py`, finds the problems with line numbers and proves
afterwards that no word changed. The rules table below covers everyday work.
Load the [full style guide](references/google-markdown-style-guide.md) only for
a case the table does not settle.

## When to use

*   The user asks to format, lint, clean up or restyle a `.md` file or a folder
    of them.
*   The user asks for a new Markdown document, such as a README, a spec or
    notes.
*   Another skill hands over a Markdown file it wrote, or text it wants written
    as one, and asks for it to follow the guide.
*   The user asks only to check a file. That is report-only mode: nothing is
    edited.

## When not to use

*   Cutting filler or making text shorter -> use trimmer-chimp.
*   Finding gaps or errors in the content -> use reviewer-chimp.
*   PDF, Word, HTML, reStructuredText and MDX files. Say they are not
    supported.
*   Files that must stay exactly as they are: see the critical rules.

## Inputs

| Input | Required | Notes |
|---|---|---|
| Target | Yes | A `.md` path, several paths, or a folder. For a new document, the content or a description of it. |
| Mode | No | Fix in place (default), check only (the user says "check", "lint" or "audit"), or write a new file. |
| Quiet | No | Set by a calling skill. Nothing is printed unless something failed. |
| Waivers | No | Rules the user turns off, such as "keep my line breaks". A waiver always wins over this skill. |

If the target is missing, ask once. Do not guess a path.

## Critical rules

*   Bash and Python 3.8 or newer are required. Without bash the skill does not
    run: stop, say so, and write nothing. If only Python is missing, run the
    install script once (Step 1). If that fails, stop.
*   Formatting only. After a fix, the sequence of words in the file must be
    identical to the original. The one exception is a language name added to a
    code fence. Step 5 proves it with the script, and a failed check means undo
    and redo.
*   Never rename a heading, change a link target, move text, or reorder
    content. Those can break anchors and links, so they are reported, not
    fixed.
*   Leave these untouched: front matter, text between `<!-- mdformat off -->`
    and `<!-- mdformat on -->`, HTML blocks and comments, math, template tags
    such as `{{ }}` and `{% %}`, the contents of code blocks, and the text
    inside table cells.
*   Never reformat a verbatim copy of someone else's text or a generated file.
    Skip any file named `google-markdown-style-guide.md`, any file whose first
    lines say it is a local copy, and any file containing "DO NOT EDIT" or
    "generated". Say which files were skipped and why.
*   Fix what changes only whitespace, markers or fences. Report what would
    change words or anchors.
*   Nothing is written outside the target files and, when the target is not
    under git, one backup file (Step 3).

## Rules

The rules the script checks, and the judgement rules it cannot. "Fix" means
apply it. "Report" means list it for the author and do not touch it. The last
column is the rule id the script prints.

| Area | Rule | Action | Script id |
|---|---|---|---|
| Whitespace | No trailing whitespace. A line that ended in two spaces to force a break ends in a backslash instead. | Fix | `trailing-whitespace` |
| Headings | ATX style only (`#`). Convert underlined headings. | Fix | `setext-heading` |
| Headings | A space after `#`, and a blank line before and after. | Fix | `heading-space`, `heading-blank-before`, `heading-blank-after` |
| Headings | One H1, first in the file, then H2 or deeper. | Report | `first-heading`, `single-h1` |
| Headings | Unique, descriptive names, even for sub-sections. | Report | `unique-heading` |
| Headings | Title and heading capitalization follows the Google developer style. | Report | none |
| Lists | Bullets use `*`. Convert `-` and `+`. | Fix | `bullet-marker` |
| Lists | A list whose items wrap or nest uses the 4-column text indent: `*` plus 3 spaces, `1.` plus 2 spaces, nested lists indented 4 spaces. | Fix | `list-indent` |
| Lists | A flat list of single-line items may use one space after the marker. | Leave | none |
| Lists | Keep the author's numbering, whether lazy (`1.` throughout) or full. | Leave | none |
| Code | Fence code with triple backticks. Convert indented code blocks. | Fix | `indented-code` |
| Code | Declare the language on every fence. Use the language the content clearly is, and `text` when unsure. | Fix | `fence-language` |
| Code | A code block inside a list is indented to the list text. | Fix | `code-in-list` |
| Code | Inline backticks for code, commands, paths and field names. | Report | none |
| Wrapping | Break lines longer than 80 characters. Never join lines. Links, tables, headings and code blocks are exempt. | Fix | `line-length` |
| Links | Link text says what the target is. Never "here" or "link". | Report | `link-text` |
| Links | In-repo links use a path, not a full URL, and avoid `../`. | Report | `relative-link` |
| Links | Long URLs may move to reference links defined after first use. | Report | none |
| Tables | Use a table only for short, uniform data. A list is easier otherwise. | Report | none |
| Images | Every image has alt text. | Report | `image-alt` |
| HTML | Prefer Markdown to HTML. | Report | `html` |
| Names | Product and tool names keep their original capitalization. | Report | none |

### How to break a long line

*   Break at the last space before column 80. Count characters, not bytes.
*   Continuation lines of a list item indent 4 spaces. Block quote
    continuation lines repeat the `> ` prefix.
*   Never break inside a link, an image, an inline code span, or a template
    tag. A line with a link may run past 80 when the link is the reason. The
    text before and after the link is still wrapped, which is what the script
    checks.
*   Never let a break put `*`, `-`, `+`, `#`, `>`, `|` or a number followed by
    `.` or `)` at the start of the next line. Break earlier or later.
*   Keep a line that ends in a backslash as it is.

### Layout for a new document

```markdown
# Document title

Short introduction of one to three sentences. Write it for a reader who has
never heard of the topic.

## First topic

Content.

## See also

* [Descriptive link text](https://example.com/page)
```

Add a `[TOC]` line after the introduction only when the user asks or the host
is known to support it. GitHub does not.

## Instructions

### Step 1: Check bash and Python

Run both checks before reading or writing anything:

```bash
bash --version
python3 --version
```

*   `bash` not found (for example native Windows without WSL or Git Bash):
    stop. Tell the user the skill needs bash, and write nothing.
*   `python3` not found or older than 3.8: run the installer once, then check
    again.

    ```bash
    bash scripts/install_python.sh
    ```

    If it still fails, stop. Give the user the script's message and the command
    to run in their own terminal.

### Step 2: Decide the mode and collect the files

*   A folder: take every `.md` file under it, except those in `node_modules`,
    `.git`, `vendor`, `dist` and `build`.
*   Apply the skip list from the critical rules to each file.
*   "Check", "lint" or "audit" means report-only mode. A request for a new
    document means write mode.

### Step 3: Lint and snapshot

Run the script on the file as it is:

```bash
python3 scripts/check_markdown.py "<file>"
```

Each line reads `file:line: fix|report: rule-id: message`. The `fix` lines are
your work list. The `report` lines go to the author. The script already applies
the exemptions for code, tables, headings and links.

*   Report-only mode: relay the result and stop. Group the problems by rule,
    keep line numbers, and show at most 30 lines.
*   Write mode: there is no original, so skip the snapshot and go to Step 4.
*   Otherwise copy the file to the scratch directory so Step 5 can compare
    against it:

    ```bash
    cp "<file>" "<scratch dir>/original.md"
    ```

    If the file is not tracked by git, also save a backup next to it as
    `<file>.bak` and tell the user. Check with
    `git ls-files --error-unmatch "<file>"`. A tracked file needs no backup,
    because the git diff is the record.

### Step 4: Apply the fixes

Read the file, then work through the `fix` lines. Use Edit for a few changes
and Write when most of the file changes. Break long lines as described under
"How to break a long line".

In write mode, draft the document straight into this style using the layout
above, and keep the user's wording exactly.

### Step 5: Verify

Run the script again, this time against the snapshot:

```bash
python3 scripts/check_markdown.py "<file>" --original "<scratch dir>/original.md"
```

*   Exit 0: done. No fix-class problem is left and no word changed.
*   Fix lines still listed: apply them and run it again.
*   `CONTENT CHANGED`: a fix altered a word. The script prints where. Restore
    that part from the snapshot, redo it as a plain whitespace change, and run
    it again.

Stop after three rounds. If the script still does not exit 0, restore the file
from the snapshot and report what blocked it.

In write mode, run the script without `--original` and expect exit 0.

### Step 6: Report

Reply with a short summary and nothing else:

```text
Formatted <path>: <n> fixes (<rule>: <count>, <rule>: <count>).
Needs your decision (<n>):
*   line <n>: <rule>, <what is wrong>
```

Take the counts from the Step 3 output and the decision items from its `report`
lines. Show at most 10 decision items and say how many more there are. For a
folder, give one summary line per file and a total.

In quiet mode print nothing when the script exits 0. If it does not, print one
line: `markdown-chimp: <path> not fully formatted: <reason>`.

## Output

The target file is edited in place. A backup `<file>.bak` exists only when the
file was not under git. The chat reply is the summary in Step 6.

## Examples

### Example 1: fix a README

**User says:** "Clean up the markdown in README.md."

**Actions:**

1.  Both checks pass. The script reports 24 problems to fix, including setext
    headings, `-` bullets, an indented code block and eleven long lines, and 2
    to report.
2.  The file is tracked by git, so no backup. Snapshot it to the scratch folder.
3.  Apply the fixes and rerun the script with `--original`. It exits 0 and
    prints "content: unchanged".

**Result:** The README is reformatted in place and the reply reads
"Formatted README.md: 24 fixes (headings: 4, lists: 9, code: 3, wrapping: 8).
Needs your decision (2): line 31: link text is "here"; line 58: two H1
headings."

### Example 2: check only

**User says:** "Lint docs/setup.md, don't change anything."

**Result:** No file is edited. The reply lists each problem with its line number
and rule, grouped by rule.

### Example 3: another skill calls it

**A calling skill says:** "Run markdown-chimp in quiet mode on out/report.md."

**Actions:** Steps 1 to 5 as usual. The script exits 0 on the second run.

**Result:** Nothing is printed. The calling skill gives the final reply.

## Bundled resources

| File | Load when |
|---|---|
| [Check script](scripts/check_markdown.py) | Steps 3 and 5, always |
| [Python installer](scripts/install_python.sh) | Step 1, Python is missing |
| [Google Markdown style guide](references/google-markdown-style-guide.md) | A case comes up that the rules table does not settle, such as nested code blocks in lists or reference-link placement |

## Troubleshooting

**Error:** `bash: command not found`, or the shell is PowerShell or cmd.
**Cause:** The skill needs bash, and this machine has none on the path.
**Solution:** Stop and write nothing. Tell the user to run the skill from WSL or
Git Bash.

**Error:** The script prints `CONTENT CHANGED` with a list of words.
**Cause:** A fix reworded text, dropped a character, or a wrap split a token.
**Solution:** Find the words the script names, restore that paragraph from the
snapshot, and redo it with a plain line break at a space.

**Error:** The script keeps reporting `line-length` on a line that has a link.
**Cause:** The line holds two or more words besides the link, so it can still be
broken before or after the link.
**Solution:** Put the link on its own line and wrap the text around it. A line
that is only a link may stay long.

**Error:** The file is a `.mdx`, `.rst`, `.html` or other dialect.
**Cause:** The guide covers standard Markdown only.
**Solution:** Say it is not supported and stop. Do not guess.

**Error:** The repo has a markdownlint, prettier or editorconfig setting that
disagrees with the guide.
**Cause:** The project follows a different style.
**Solution:** Apply the guide anyway unless the user names another style, and
mention the conflicting config in the reply so the user can decide.

**Error:** No writable scratch directory, or `cp` is not available.
**Cause:** The snapshot cannot be taken.
**Solution:** Stop without editing. Never fix a file without a snapshot to
compare against.
