# Technical docs checklist

For specs, design docs, architecture, PRDs, proposals, runbooks, and phase, sprint or milestone plans. Go gently: trim the prose around the content, never the content itself. Read it fully before the first edit.

Keep word for word:

- requirement statements and acceptance criteria
- numbers, limits, thresholds and units
- recorded decisions and their reasons
- non-goals, open items ("TBD") and dependencies
- table rows and lists of parallel items
- cross-references such as "see section 4"

Allowed edits are only: delete, swap a padded phrase for a shorter one with the same meaning, and stitch the join.

## Noise to cut

- **Section announcements:** "This section describes...", "In this document we...".
- **Hedge habits and frames:** "It should be noted that", "It is worth mentioning that".
- **Padded phrases:** "in the event that" to "if", "in order to" to "to", "is able to" to "can".
- **Nominalisations:** "perform an analysis of" to "analyze".
- **Filler words and intensifiers:** basically, essentially, very, extremely.
- **Filler transitions and ceremonial closers:** "With that said", "Please feel free to reach out".
- **Restatement in the same section:** a rule or step said twice in different words.

## Bad sentences and their trimmed form

| Category | Before change | After change | Why this is safe |
|---|---|---|---|
| Section announcement | "This section describes the retry policy. Failed jobs are retried up to 5 times." | "Failed jobs are retried up to 5 times." | The first sentence states no requirement. The heading already names the topic. |
| Hedge frame | "It should be noted that the importer must reject files over 20 MB." | "The importer must reject files over 20 MB." | "must" and "20 MB" are kept. |
| Padded phrase | "In the event that the queue is full, the producer will block." | "If the queue is full, the producer will block." | Same condition, same behavior. "will" is untouched. |
| Padded phrase | "The service is able to handle 500 requests per second." | "The service can handle 500 requests per second." | Same capability and same number. |
| Nominalisation | "The team will perform an analysis of the failure rates." | "The team will analyze the failure rates." | Same action, same object. |
| Filler word | "Basically, the worker pulls a job, runs it, and acks it." | "The worker pulls a job, runs it, and acks it." | All three steps stay. |
| Intensifier | "This is an extremely important constraint: the p95 must stay under 200 ms." | "This is an important constraint: the p95 must stay under 200 ms." | The constraint and its number are unchanged. |
| Restatement | "Roll back by setting the flag to off. To roll back, turn the flag off." | "Roll back by setting the flag to off." | The second sentence repeats the first. |
| Filler transition | "With that said, let us now turn to the data model." | (removed) | Announces only. |
| Ceremonial closer | "Please feel free to reach out with any questions." | (removed) | Carries no information. |

## Good sentences: leave unchanged

Do not edit text like this.

| Sentence | Why it stays |
|---|---|
| "The importer MUST reject files over 20 MB." | A requirement, word for word. |
| "Acceptance: `POST /orders` returns 201 for a valid cart." | An acceptance criterion with code. |
| "We chose Postgres because order data is relational. We rejected MongoDB for the same reason." | A recorded decision with its reason. The two sentences name different options. |
| "The service should log failures and must not log request bodies." | "should" and "must not" are different strengths. |
| "Retry after 1 s, 2 s, then 4 s." | Numbers and a sequence. |
| "See section 4 for the rollback steps." | A working cross-reference. |
| "Out of scope: PDF export." | A non-goal. |
| "Note: the timeout applies per attempt, not per job." | "Note:" introduces real content with a negation. |
| "TBD: retention period." | An open item that must stay visible. |
| "| Retries | 5 |" | A table row is never cut. |
