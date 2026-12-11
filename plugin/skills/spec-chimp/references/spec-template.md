# <Product name> - Spec

| Field | Value |
| ----- | ----- |
| Status | <draft / in review / approved> |
| Version and date | <v1, YYYY-MM-DD> |
| Source | <the brief, notes or repository this was written from> |

## 1. Introduction

### 1.1 Summary

<Two to four sentences: the problem, the product, who it is for.>

### 1.2 Goals

| ID | Goal | Measure of success |
| -- | ---- | ------------------ |
| G-1 | <what a user or the business can do> | <a number, with its baseline, or how it will be measured> |

### 1.3 Non-goals

- <what is deliberately left out, and why. This is the only list of exclusions>

### 1.4 Assumptions and dependencies

| Item | Owner | If it fails |
| ---- | ----- | ----------- |
| <service, account, key, decision or data the build relies on, or "None"> | <who> | <effect> |

### 1.5 Terms

| Term | Meaning |
| ---- | ------- |
| <the product's own word for a thing> | <what it means, one meaning only> |

## 2. Users and access

| Role | Who they are | What they must be able to do | Priority |
| ---- | ------------ | ---------------------------- | -------- |
| <role> | <who, how often, on what device> | <their jobs> | <1 = serve first> |

- Accounts: <sign-up, sign-in, recovery, two-step, session length>
- Workspaces and tenancy: <one account per person or shared workspaces; what a member of one may never see of another>
- Permissions: <which role may do which action; ownership rules>

## 3. Requirements

### 3.1 Functional requirements

| ID | Requirement | Priority | Acceptance criteria | Traces to |
| -- | ----------- | -------- | ------------------- | --------- |
| FR-001 | <"When <event>, the system shall <response>."> | <must / should / could> | <"Given <context>, when <action>, then <result>", with real numbers> | <goal or role> |

### 3.2 Non-functional requirements

| ID | Quality | Requirement | Target | How it is measured |
| -- | ------- | ----------- | ------ | ------------------ |
| NFR-001 | Performance | <page load and action response> | <numbers> | <tool> |
| NFR-002 | Security | <authentication, access checks, untrusted input, abuse limits, secrets> | <rules> | <test or review> |
| NFR-003 | Privacy | <personal data, consent, deletion> | <rules> | <review> |
| NFR-004 | Accessibility | <standard> | <level> | <tool and manual check> |
| NFR-005 | Compatibility | <browsers and screen widths> | <list with minimums> | <matrix> |
| NFR-006 | Reliability | <uptime, backups, acceptable loss> | <numbers> | <monitor> |
| NFR-007 | Scale | <users and data at launch and at ten times> | <numbers> | <estimate or load test> |
| NFR-008 | Languages | <languages, locales, currency and date formats> | <list> | <test> |

### 3.3 Edge cases and failures

| ID | Condition | Expected behaviour | Requirement |
| -- | --------- | ------------------ | ----------- |
| EC-1 | <empty account, huge list, two people editing, a service down, an expired session> | <what happens and what the user sees> | <FR or NFR ID> |

## 4. Screens

Every screen of the application. A screen answers one question.

| Screen | One question | Who | Data it shows | Actions | Cases to show |
| ------ | ------------ | --- | ------------- | ------- | ------------- |
| <name> | <the question a person brings to it> | <roles> | <entities from 5.1> | <what can be done> | <situations that change it: nothing yet, a failed load, an overdue one> |

## 5. Data

### 5.1 Entities

| Entity | Key fields | Rules that always hold | Personal data |
| ------ | ---------- | ---------------------- | ------------- |
| <entity> | <fields and relations> | <uniqueness, ownership, state changes> | <fields, or "None"> |

### 5.2 Realistic values

- <the real-looking facts that sample data uses on every screen: names, amounts, counts, dates. From the source only; one value
  for one fact>

### 5.3 Sources and retention

- Where data comes from: <user input, imports, external services>
- Retention and deletion: <how long, and what deleting removes>

## 6. Technical choices

Each choice is marked `fixed` (do not change), `preferred` (change only with a reason) or `planner decides`.

| Choice | Value | Mark |
| ------ | ----- | ---- |
| Web framework | <framework and version> | <fixed / preferred / planner decides> |
| Data store | <database> | <mark> |
| Sign-in | <method or library> | <mark> |
| API style | <server actions, REST, other> | <mark> |
| Hosting | <where it runs> | <mark> |
| Integrations | <each outside service, direction of data, behaviour when it is down, or "None"> | <mark> |
| Existing code | <repository to build on, or "greenfield"> | <mark> |

## 7. Delivery

- Tests: <what must be covered, and what must pass before release>
- Release: <how it ships, environments, who releases>
- Rollback: <how a bad release is undone, and what happens to data written meanwhile>
- Monitoring: <what is watched and who is told>

## 8. Risks

| ID | Risk | Effect | Mitigation |
| -- | ---- | ------ | ---------- |
| R-1 | <what could go wrong, or "None stated"> | <effect> | <action> |

## 9. Open questions

| ID | Question | Options | Decider | If unanswered |
| -- | -------- | ------- | ------- | ------------- |
| Q-1 | <a decision still to be made, or "None"> | <options> | <who> | <the default that may be assumed, or "ask me first"> |

## 10. Change history

| Version | Date | Change |
| ------- | ---- | ------ |
| <v1> | <YYYY-MM-DD> | <initial draft> |
