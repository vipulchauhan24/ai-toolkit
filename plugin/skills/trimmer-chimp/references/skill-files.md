# Skill files checklist

For `SKILL.md` files, agent definitions, prompt files and anything else that tells an AI how to behave. Here trimming can change behavior, not only wording, so cut only what is clearly filler. Read it fully before the first edit.

Never touch:

- the front matter (the description is trigger text and has a length limit)
- emphasis and priority words such as CRITICAL, IMPORTANT, "never", "always", "must"
- a critical rule that is repeated on purpose (once near the top and once in a checklist)
- short imperatives that forbid a behavior ("Do not continue.")
- examples, quoted user phrases, commands, file names, exit codes and expected output
- performance notes that steer the model ("Take your time", "Do not skip validation")

Allowed edits are only: delete, swap a padded phrase for a shorter one with the same meaning, and stitch the join. Trim body prose only.

## Noise to cut

- **Section announcements:** "In this section we will describe...".
- **Throat-clearing and hedge frames:** "Before we begin, it is worth mentioning that...".
- **Politeness padding:** "Please make sure that you" before an instruction that is already imperative.
- **Padded phrases:** "in order to" to "to", "due to the fact that" to "because".
- **Filler words:** basically, essentially, simply, just, when they add nothing.
- **Restatement inside one step:** the same instruction said twice in different words.
- **Ceremonial closers:** "Thank you for using this skill."

## Bad sentences and their trimmed form

| Category | Before change | After change | Why this is safe |
|---|---|---|---|
| Politeness padding | "Please make sure that you always read the whole file before starting." | "Always read the whole file before starting." | "always" and the instruction are kept. |
| Section announcement | "This section explains how to classify the document. Decide whether it is a spec, a skill file or an article." | "Decide whether it is a spec, a skill file or an article." | The first sentence states no instruction. |
| Padded phrase | "In order to extract the text, run the script." | "To extract the text, run the script." | Same purpose, same action. |
| Hedge frame | "It is important to note that the script exits with code 2 when a module is missing." | "The script exits with code 2 when a module is missing." | The exit code and its cause are kept. |
| Filler word | "The script will then basically write the output to the scratch directory." | "The script will then write the output to the scratch directory." | Same action and same place. |
| Padded phrase | "Due to the fact that the file may be large, read it in chunks." | "Because the file may be large, read it in chunks." | Same reason, same instruction. |
| Throat-clearing | "Before we begin, it is worth mentioning that the skill needs Python." | "The skill needs Python." | The requirement stays. |
| Restatement | "Write the report to `out.md`. The report should be saved in the file `out.md`." | "Write the report to `out.md`." | The second sentence repeats the first and keeps no new detail. |
| Ceremonial closer | "Thank you for using this skill." | (removed) | Carries no instruction. |

## Good sentences: leave unchanged

Do not edit text like this.

| Sentence | Why it stays |
|---|---|
| `description: Finds loopholes in .md files. Use when the user says "poke holes in this". Not for code (use code-review).` | Front matter. Never edited. |
| "CRITICAL: never overwrite the input file." | Emphasis steers behavior. |
| "Never overwrite the input file." (repeated in the final checklist) | A deliberate repeat of the highest-stakes rule. |
| "If the script fails, stop. Do not continue." | The second sentence forbids a behavior the first does not. |
| "You may skip this step for pasted text." | "may" grants permission. |
| "Ask once if the path is missing; do not guess." | Two different instructions. |
| "Take your time and do not skip validation steps." | A performance note that steers the model. |
| "**User says:** \"Poke holes in docs/spec.md.\"" | An example with a quoted request. |
| "Expected: one line starting `OK:`." | Expected output. |
| "Be really careful not to overwrite the input." | Emphasis in an instruction affects compliance. |
