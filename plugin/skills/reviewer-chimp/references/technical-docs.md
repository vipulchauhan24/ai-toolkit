# Technical docs checklist

For specs, design docs, architecture, PRDs, proposals, runbooks, and phase, sprint or milestone plans. Read it fully before writing the first row.

The examples are illustrative. In a real review, never copy their numbers or names into an After cell. Use `[AUTHOR: ...]` for anything the document does not state.

## What to attack

Skip any category that does not fit the document. Do not pad.

- **Unstated assumptions:** traffic shape, data size, ordering, clock behaviour, a dependency's uptime.
- **Scale cliffs:** the first component that falls over at 10x and 100x, using the document's own figures. If it gives none, the missing baseline is the hole.
- **Partial failure and consistency:** slow rather than down, write succeeded but ack lost, retry lands twice, half a batch commits, dual writes.
- **Rollback and migration:** can it be undone after a day live, and what state exists then that did not before.
- **Operations:** how on-call learns it is broken and what they can do about it. Metrics, alerts, runbooks, kill switches.
- **Security and abuse:** who can call this, how often, with what input.
- **Cost, privacy and retention:** resources at projected scale, personal data, how long it is kept.
- **Contradictions:** a budget in one section that the design in another cannot meet, numbers that do not add up.
- **Ambiguity that forks the build:** a sentence two engineers would implement differently. Always in scope.
- **Missing why:** a decision with no sign that anything else was considered.
- **Testing and done:** how anyone other than the author would know it works.
- **Product gaps (PRDs, proposals):** no user problem, no measurable success metric, no non-goals, no owner.
- **Phase plans:** a phase with no checkable done condition, dependencies that are missing or contradict the content, a phase that is not a working slice, an order that builds the top before the foundation.

## Bad sentences and their fixes

| Category | Before change | After change | Why the change |
|---|---|---|---|
| Unstated assumption | "The importer reads each file into memory and processes it." | "The importer reads each file into memory, so it assumes files stay under [AUTHOR: maximum file size]. Larger uploads are rejected at upload with an error shown to the user." | **serious** · assumption: memory use grows with file size and no limit is given, so one large upload can take down the worker. |
| Scale cliff | "The feed is rebuilt on every request so it is always fresh." | "The feed is rebuilt on every request, one query per followed account. At [AUTHOR: expected follows per user] follows a request takes [AUTHOR: measured latency]. Above [AUTHOR: limit] it is served from a cache refreshed every [AUTHOR: interval]." | **serious** · scale: cost per request grows with follows and the document gives no baseline or point where it breaks. |
| Partial failure | "The order service writes the order to the database and then publishes an OrderCreated event." | "The order service writes the order and the event to an outbox table in one transaction. A relay publishes from the outbox and retries until acknowledged. Consumers skip event ids they have already applied." | **fatal** · partial failure: if the write succeeds and the publish fails, the customer has paid and nothing ships, and nothing detects it. |
| Rollback | "We will migrate all tenants on Saturday night." | "We will migrate tenants in batches of [AUTHOR: batch size] starting Saturday night. The old service stays writable until [AUTHOR: date]. Records created in the new service in that period are copied back by [AUTHOR: mechanism] if we roll back." | **fatal** · rollback: once the new service creates invoices, switching the old one back on loses or duplicates them. |
| Operations | "Failures are logged." | "Failures are logged with job id and error. An alert goes to [AUTHOR: channel] when more than [AUTHOR: count] jobs fail in [AUTHOR: window], and links to the runbook." | **serious** · operations: a log nobody is paged on means failures are found by customers. |
| Security | "The endpoint is internal, so it needs no authentication." | "The endpoint is reachable only from [AUTHOR: network or service]. It still requires a service token and returns 401 without one." | **serious** · security: "internal" describes the network, not a control; any compromised internal host can call it. |
| Ambiguity | "Old records are cleaned up periodically." | "Records older than [AUTHOR: retention period] are deleted by a nightly job, which logs the number deleted." | **sleeper** · ambiguity: "old" and "periodically" let two engineers build two retention policies. |
| Contradiction | Section 2: "p95 latency must stay under 200 ms." Section 5: "The API calls three services in sequence, each with a 1 s timeout." | Section 5: "The API calls the three services in parallel, each with a [AUTHOR: timeout under 200 ms] timeout." | **fatal** · contradiction: the worst case in section 5 is 3 s, so the budget in section 2 cannot be met. |
| Missing why | "We chose MongoDB for storage." | "We chose MongoDB because order documents are read whole and never joined. We rejected [AUTHOR: alternative] because [AUTHOR: reason]." | **sleeper** · missing why: the reader cannot tell whether the choice was weighed or defaulted to. |
| Testing and done | "We will test thoroughly before launch." | "Before launch we run [AUTHOR: load test] at [AUTHOR: peak rate], then roll out to [AUTHOR: percent] of traffic for [AUTHOR: duration]. We stop if the error rate passes [AUTHOR: threshold]." | **serious** · testing: nobody else could check whether "thoroughly" was met. |
| Product gap | "Success: users love the new dashboard." | "Success: weekly active users of the dashboard rise from [AUTHOR: baseline] to [AUTHOR: target] within [AUTHOR: period]." | **sleeper** · product: a goal nobody can measure after launch cannot be judged met or missed. |
| Phase: done | "Phase 2 is complete when the API is done." | "Phase 2 is complete when [AUTHOR: named endpoints] pass [AUTHOR: named tests] and an order created in the UI appears in the list view." | **serious** · phase: "done" cannot be checked by anyone but the author. |
| Phase: dependency | "Phase 3 can start any time after Phase 1." (Phase 3 requires login, which Phase 2 builds.) | "Phase 3 starts after Phase 2, because it uses the session tokens Phase 2 issues." | **serious** · phase: the stated order contradicts what Phase 3 needs, so it would start on a missing foundation. |

## Good sentences: leave unchanged

Do not write rows for text like this. Each is precise, bounded and checkable.

| Sentence | Why it needs no fix |
|---|---|
| "Uploads are limited to 20 MB. Larger files are rejected with HTTP 413 before they are read into memory." | States the limit and what happens beyond it. |
| "The consumer is idempotent: it stores each event id and skips any event it has already applied." | Closes the retry and duplicate case in one sentence. |
| "Rollback: set `billing_v2` to off. Invoices created while it was on are copied back by `scripts/backfill_invoices.py`, which is safe to run twice." | Names the way back, the data left behind and how it is handled. |
| "Retries use exponential backoff from 1 s, capped at 60 s, up to 5 attempts. After the fifth the job moves to the dead-letter queue and alerts `#oncall`." | Every number and the end state are given. |
| "Phase 2 is done when `POST /orders` returns 201 for a valid cart and the order appears at `/orders` within 2 s, verified by `tests/orders/create.test.ts`." | A stranger can check it. |
| "p95 latency is 180 ms, measured on staging with 200 concurrent clients and the production-sized dataset." | The number has its conditions. |
| "PDF export is not supported in this release. See Non-goals." | Explicit scoping out. Not a hole. |
| "The thing that does the processing of the orders is the order processor service." | Wordy but unambiguous. Style is trimmer-chimp's job. |
