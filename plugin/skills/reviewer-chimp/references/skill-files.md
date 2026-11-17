# Skill files checklist

For `SKILL.md` files, agent definitions, prompt files and anything else that tells an AI how to behave. The standard is the Agent Skills specification (agentskills.io/specification) and the Anthropic skills guide. Read it fully before writing the first row.

If the skill folder is available, check the claims against it: do linked files exist, does the folder name match `name`.

## What to attack

Skip any category that does not fit.

- **Description that cannot trigger:** it must say what the skill does and when to use it, with phrases a user would really say. Maximum 1024 characters, no angle brackets.
- **Description with no boundary:** no negative trigger, so it fires on neighbouring tasks.
- **Name:** must be lowercase letters, digits and single hyphens, at most 64 characters, equal to the folder name. The words "claude" and "anthropic" are reserved.
- **Vague steps:** "validate", "handle", "make sure" with no command, check or pass condition.
- **Unbounded output:** the deliverable's format, location or size is not stated.
- **Missing error handling:** a step that can fail and does not say what to do when it does.
- **Buried or conflicting rules:** a critical rule low in the file, or two instructions that cannot both be followed.
- **Undeclared needs:** the steps use a tool, module, network or file that `allowed-tools` or `compatibility` never mentions.
- **File links:** links to files that do not exist, chains of references more than one level deep, or reference files with no "load when" condition.
- **Size:** body over about 500 lines or 5,000 tokens with detail that belongs in `references/`.
- **Examples:** none, or only one that is the easy case.
- **Composability:** assumes it is the only skill loaded, or overlaps another skill's triggers without saying who wins.

## Bad sentences and their fixes

| Category | Before change | After change | Why the change |
|---|---|---|---|
| Description: no trigger | `description: Helps with documents.` | `description: Extracts text and tables from PDF files, fills forms and merges files. Use when the user mentions PDFs, forms or document extraction. Not for Word files (use docx).` | **serious** · description: it says neither what it does nor when to load it, so it will not trigger when needed and may trigger when not. |
| Description: no boundary | `description: Reviews code for bugs and style.` | `description: Reviews code for bugs and style. Use for "review this diff" or "check this PR". Not for reviewing documents (use reviewer-chimp).` | **sleeper** · description: with no negative trigger it competes with every other review skill. |
| Description: angle brackets | `description: Use when the user says <review this>.` | `description: Use when the user says "review this".` | **serious** · frontmatter: angle brackets are forbidden because the description is injected into the system prompt. |
| Name mismatch | `name: Code_Review` (folder `code-review`) | `name: code-review` | **serious** · name: uppercase and underscores are invalid, and it must match the folder. |
| Vague step | "Validate the data before proceeding." | "Run `python3 scripts/validate.py --input {file}`. If it exits non-zero, stop and show its output to the user." | **serious** · step: "validate" has no command and no pass condition, so each run will check something different. |
| Unbounded output | "Write a summary." | "Write `summary.md` with the sections Goal, Decisions and Open questions, each at most 5 bullets." | **serious** · output: the format, the file and the length are all left to chance. |
| Missing error handling | "Run the script and use its output." | "Run the script. If it exits with code 2, a Python module is missing: stop and tell the user which one." | **serious** · errors: a failing script leaves the model to improvise, often by quietly skipping the step. |
| Buried rule | Step 9: "Finally, remember not to overwrite the input file." | Move to a "Critical rules" section near the top: "Never overwrite the input file. Write to `<name>.out.md`." | **serious** · structure: a rule met after eight steps is often forgotten, and the file may already be overwritten. |
| Conflicting rules | "Always ask before writing files." and later "Write the report without asking." | "Write the report without asking. Ask only before overwriting a file you did not create." | **serious** · conflict: both cannot be followed, so behaviour will differ between runs. |
| Undeclared tool | "Fetch the page with curl." (no `allowed-tools`, no `compatibility`) | Add `allowed-tools: Bash(curl:*)` and `compatibility: Requires network access`. | **sleeper** · needs: the skill will stall on a permission prompt or fail offline with no warning. |
| Broken link | "See `references/api.md` for error codes." (file does not exist) | Create the file, or remove the sentence. | **serious** · link: the model will look for a file that is not there and may invent the codes. |
| Vague limit | "Use a reasonable amount of context." | "Read at most the first 300 lines of each file." | **sleeper** · step: "reasonable" is not a number, so large files will blow the context. |

## Good sentences: leave unchanged

Do not write rows for text like this.

| Sentence | Why it needs no fix |
|---|---|
| `description: Finds loopholes in .md, .txt, .pdf and .docx files. Use when the user says "poke holes in this" or "find the gaps". Not for code (use code-review).` | What, when and the boundary, in plain words. |
| "Run `python3 scripts/check.py {file}`. Exit code 2 means a module is missing: stop and name it." | Exact command, exact failure, exact reaction. |
| "Keep each reference file under 150 lines. Load only the one that matches the document kind." | A number and a loading rule. |
| "Do not edit the input file." | Short, imperative, checkable. |
| A description of 900 characters packed with trigger phrases | Long is fine up to 1024 when every phrase is a real trigger. |
| A critical rule stated once in "Critical rules" and once in the final checklist | Deliberate repetition of the highest-stakes rule is not drift. |
| "Create the output folder if it does not exist." | Handles the edge case. No need to add a failure branch. |
