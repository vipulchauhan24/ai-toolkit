# Sameness brief 1: finance operations

| Field | Value |
| ----- | ----- |
| Used for | The sameness test of plan section 2.3. Three briefs in different fields go through the deal one after another, with history on. The three overview screens are built and shot at 1440, then compared |
| Fiction | Tallyfield and everything in it is invented. Nothing here is a real company |
| Field | finance operations |
| Kind of product | `finance` (taste-skill) |
| Written | 2026-12-03, in Phase 0 |

## Product

Tallyfield is a month-end close tool for the finance team of a mid-sized company. It lists every close task (bank
reconciliations, accruals, payroll journals, intercompany), who owns it, what it waits on and whether the numbers
tie, so the controller can see on day 3 whether the close will land on day 5.

## People

*   **Controller** (reads the overview every morning of the close, and approves). **Accountants** (own tasks, attach
    support, mark done). **Auditors** (read only, once a quarter).
*   Used on a laptop, in long sessions, during the first five working days of each month.

## The overview screen (the one compared)

*   Its one question: will the close finish on time, and what is blocking it?
*   Shows: close progress for the month (38 of 61 tasks done on day 3), tasks by status, the 5 oldest blocked
    tasks with their owners, reconciliations that do not tie (amount and difference), and the days left.
*   The most frequent job: open a blocked task and chase its owner.

## Data

*   Month: November 2026, working day 3 of 5. Entities: Fernhill Holdings, Fernhill Trading, Fernhill Services.
*   People: Dilnoza Karimova (controller), Henrik Aalto, Siobhan Mulcahy, Rafael Quintero, Wei Lin Tan.
*   Blocked: "Bank rec, Trading current account" waits on the bank file (3 days old); "Accrued bonuses" waits on
    People data; "Intercompany, Services to Trading" is out of balance by $4,180.00.
*   Currency USD; totals computed from the rows.

## Other screens in this brief (not built for the sameness test)

Task list, task detail with its support files, reconciliation view, close calendar, settings.

## Tone

Exact and unhurried. A controller trusts a screen where every figure ties.
