# Benchmark brief: Ledgerline (app B)

| Field | Value |
| ----- | ----- |
| App | B, a fictional B2B SaaS, 17 screens |
| Fiction | Ledgerline, its customers, people and figures are invented for this benchmark. Nothing here is a real company. |
| Kind of product | analytics and billing for small subscription businesses (taste-skill kinds `analytics`, `finance`, `smb-admin`) |
| Used for | The benchmark of plan section 2.1. The plugin builds these 17 screens end to end; you rate each from 1 to 10 |
| Written | 2026-12-03, in Phase 0 |

## Product

Ledgerline connects to a business's payment processor and shows what came in, what is owed and who is slipping:
revenue, invoices, customers and churn, in one place, for businesses that bill by subscription or by invoice. It
also sends reminders and keeps the invoice history. It is for teams of 2 to 40: a founder, an operations lead, an
accountant. It is not a payment processor and never holds money.

## People and access

*   **Owner**: sees everything, including billing and the danger zone. **Admin**: everything but billing and
    deleting the workspace. **Member**: reads reports and works on records. **Viewer**: reads only.
*   Email and password sign-in, with an optional two-step code. No social sign-in.
*   Used daily by one person (a glance at the overview, then the payments table) and weekly by others (invoices,
    reports). Mostly on a laptop at 1280 to 1440 wide; read on a phone for the overview and notifications.
*   One account holds one workspace in the benchmark. The workspace is "Harbour Studio Ltd", a design studio with
    a team of six and about 140 customers.

## Data (the same facts on every screen)

*   Workspace: Harbour Studio Ltd, plan Growth, 8 seats, billed monthly, renews on the 28th.
*   Revenue this month so far: $48,210, against $45,090 the month before at the same day. MRR $41,600. 27 open
    invoices worth $93,150, of which 4 are overdue ($11,420). Average days to pay: 18, down from 20.
*   Customers include Harbour & Pine, Northgate Dental, Quill Print Works, Tamsin Rowe Studio and Fenwick Cycles.
    Invoice numbers run INV-4806 to INV-4821. Currencies are USD. Dates are in 2026.
*   Team: Imani Okafor (owner), Joaquín Reyes (admin), Priya Raman, Tomasz Wiśniewski, Elin Sørensen, Marcus Bell.
*   Integrations: one payment processor, the accounting package, an email provider, a chat tool.
*   Small numbers stay small: the activity of one record is 6 to 12 events, not 200.
*   Totals are computed from the rows; a figure that appears twice is one value.

## The 17 screens

The 17 names are those of the plan, in its order. Roles and the danger zone are screens of their own.

| # | Screen | Its one question | Template (plan 6.6) | States to build |
| - | ------ | ---------------- | ------------------- | --------------- |
| 1 | Sign in | Can I get in? | Sign in (100) | empty, a wrong password, locked for too many tries, loading |
| 2 | Sign up | Can I start? | Sign up (100) | empty, an email already in use, a weak password |
| 3 | Reset password | Can I get back in? | Reset (100) | the request, "check your email", an expired link |
| 4 | Two-step code | Is it you? | Two-step code (100) | six digits, a wrong code, a resend wait |
| 5 | Onboarding checklist | What is left before this is useful? | Onboarding checklist (101) | nothing done, 3 of 5 done, all done |
| 6 | Overview dashboard | Did the money come in, and who is late? | Overview dashboard (89) | a new account with 3 invoices, the busy account above, loading, a failed chart |
| 7 | Payments table | Which payments need me, and can I act on many at once? | List and table (90) | filtered to nothing, a page of rows, bulk selection with its action bar, loading, a failed load |
| 8 | Payment record | What happened to this payment, and what do I do next? | Record detail with activity (91) | a paid invoice, an overdue one, a refunded one |
| 9 | Command palette | Where do I want to go, or what do I want to do? | Search results and command palette (103) | empty (recent and actions), results, no results |
| 10 | Notifications | What needs my attention? | Notifications and activity (104) | none, unread and read, grouped by day |
| 11 | Settings: profile | Who am I here? | Settings: general and profile (93) | saved, an unsaved change, a failed save |
| 12 | Settings: members and invites | Who has access? | Members, invites and roles (94) | members, pending invites, an invite that bounced, the last owner cannot be removed |
| 13 | Settings: roles | What can each role do? | Members, invites and roles (94) | the four roles with what each may do, a role in use that cannot be deleted |
| 14 | Settings: billing and invoices | What do we pay, and when is the next bill? | Billing, plan and invoices (95) | the plan card, usage near its limit, past invoices, a failed card |
| 15 | Settings: API keys | Which keys exist, and which can I revoke? | API keys and tokens (96) | none, three keys with last-used times, a new key shown once |
| 16 | Settings: integrations | What is connected, and is it healthy? | Integrations (97) | connected, disconnected, an error to reconnect |
| 17 | Settings: danger zone | What can I not undo? | Danger zone (99) | the actions, a confirmation that names what will be lost |

## Copy and tone

Plain and exact. Names the trade's own things: invoices, payments, customers, reminders, payouts. Errors say what
happened and what to do. No exclamation marks. One name for one thing (an "invoice" is never also a "bill").

## Constraints that change the screens

*   Charts: revenue by day against the previous period; open invoices by age (0 to 30, 31 to 60, over 60 days); one
    share chart at most. Revenue is the main data element on the overview.
*   The overview, the table and the record all show the same invoice figures.
*   No landing page and no marketing site in this brief.

## How the benchmark uses this brief

Give the brief to the orchestrator as a project input, the stack being Next.js with Tailwind and Base UI. Build the
17 screens. Take the shots at 1440 and 390 in light and dark, run `measure.mjs`, and rate each in `gallery/ratings.md`.
