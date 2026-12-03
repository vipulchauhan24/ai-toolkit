# Sameness brief 2: a developer tool

| Field | Value |
| ----- | ----- |
| Used for | The sameness test of plan section 2.3 (see `sameness-finance.md`) |
| Fiction | Relaywatch and everything in it is invented. Nothing here is a real company |
| Field | a developer tool |
| Kind of product | `devtools` (taste-skill) |
| Written | 2026-12-03, in Phase 0 |

## Product

Relaywatch watches background job queues for backend teams: how many jobs are waiting, how long they wait, which
fail and why, and which deploy changed it. It connects to a team's queue servers, keeps 30 days of history, and
pages the on-call person through the team's existing channel.

## People

*   **On-call engineer** (opens it when paged, wants the cause in under a minute). **Backend developers** (look at
    one queue after a change). **Engineering manager** (reads the weekly summary).
*   Used on a laptop beside a terminal; sometimes on a phone at night.

## The overview screen (the one compared)

*   Its one question: which queue is unhealthy, and what changed?
*   Shows: the 8 queues with depth, p95 wait and failure rate, the one in trouble first; the current deploy with its
    commit and time; the last 24 hours of failures as one chart, with the deploy marked; the three most common
    errors with counts and the first seen time.
*   The most frequent job: open the failing queue's latest failed job and retry it.

## Data

*   Team: Brightcove Labs (invented), environment production, region eu-west-1.
*   Queues: `emails`, `webhooks`, `thumbnails`, `exports`, `billing-sync`, `search-index`, `notifications`, `cleanup`.
*   `webhooks`: depth 14,210 (normally under 300), p95 wait 6 min 40 s, failure rate 7.8%. Deploy `a3f09c1` at 23:28
    ("Batch webhook retries") is the likely cause.
*   Errors: `ETIMEDOUT calling callbacks.relay.test` (1,903 times, first seen 23:31); `422 invalid signature` (212);
    `JobExpired after 3 retries` (96).
*   Mono for job IDs and commit hashes.

## Other screens in this brief (not built for the sameness test)

Queue detail, job detail with its payload and retries, deploy history, alert rules, API tokens.

## Tone

Terse. The reader is tired and wants facts, not reassurance.
