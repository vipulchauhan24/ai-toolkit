# <Project Name> - Spec

| Field | Value |
| ----- | ----- |
| Status | <draft / in review / approved / superseded> |
| Version and date | <v1, YYYY-MM-DD> |
| Authors | <names> |
| Team | <team> |
| Reviewers | <names or roles, including one reviewer from outside the team> |
| Created / last updated | <YYYY-MM-DD / YYYY-MM-DD> |
| Tracker link | <epic, ticket or task board> |
| Spec type(s) | <static site / SPA / server-rendered web app / API or service / mobile app / CLI / library or SDK / data pipeline / change to an existing system / other> |

<!--
SPEC TEMPLATE
=============
Copy this file into your project, replace every <placeholder>, and delete every HTML comment
(including this one) before sharing.

Sources: "A practical guide to writing technical specs" (Stack Overflow Blog, 2020) and
"How to write a software requirements specification (SRS) document" (Perforce).

HOW TO USE
1. One template covers every kind of project. Sections 1-3 and 5-10 apply to all of them.
   Section 4.3 holds the parts that differ by project type: keep the subsections that match the
   "Spec type(s)" row, and write "Not applicable: <reason>" under the others.
2. Do not delete a heading. Either answer it, or write one of:
   - "Not applicable: <reason>"  the question does not apply to this project.
   - "Undecided"                 the decision is open. Add a row to 9.1 Open questions.
   A missing section reads as an oversight, not a decision.
3. Write requirements as testable statements. Give each one an ID (FR-001, NFR-001) so tests,
   tasks and code can point back to it. Use numbers, names and links instead of adjectives
   ("p95 under 200 ms at 100 requests per second", not "fast").
4. Two phrasings keep requirements unambiguous:
   - EARS:   "When <event>, the system shall <response>."  Also: "While <state>, ...",
             "If <unwanted condition>, then ...", "Where <feature is included>, ...".
   - Gherkin: "Given <context>, when <action>, then <observable result>."
5. Mark each engineering decision `fixed` (do not change), `preferred` (change only with a stated
   reason) or `planner decides` (the builder chooses). An unmarked decision counts as `planner decides`.
6. Keep targets and results apart. A figure in the goals or the quality bar is a target. Call a figure
   a result only when it was measured, and give its source and date.
7. State the facts and decisions only. Final user-facing wording (headlines, labels, error messages)
   and visual choices (palette, fonts) are produced from these facts, not written here.
8. Tailor the spec to the project. A small script or one-off tool can fill 1, 3.1, 3.2, 5 and 9, and
   answer every other section with one "Not applicable" line.
9. Keep it current. Update the spec when the design, schedule or scope changes during the build, and
   record the change in the change history (10.5).
-->

## 1. Introduction

### 1.1 Summary

<Two to four sentences: the user-facing problem, the proposed solution, and who it is for. A reader should be able to stop here and know what the project is.>

### 1.2 Purpose and audience of this document

- Purpose: <why this spec exists: to get approval, to guide a build, to hand over, to meet a regulation>
- Intended readers and how each uses it: <product owner and analyst: define and approve requirements / engineers: build from it / testers: derive test cases / project manager: track scope / stakeholders: approve behaviour / support and operations: prepare to run it>

### 1.3 Background and context

- Why the problem matters: <effect on users, the company or the system, with evidence such as numbers, tickets or quotes>
- Origin of the problem and why now: <what triggered the work, and the cost of waiting>
- Past attempts: <what was tried before and why it fell short, or "None">
- How it fits the wider plan: <roadmap item, objectives, technical strategy>

### 1.4 Goals

| ID | Goal | Kind | Measure of success |
| -- | ---- | ---- | ------------------ |
| G-1 | <user story: "As a <user>, I want <capability> so that <benefit>", or a technical goal> | <product / technical> | <number, timeframe and baseline, or how it will be measured> |

### 1.5 Non-goals

- <Requirement or area deliberately excluded, and why. This is the only list of exclusions.>

### 1.6 Future goals

- <Requirement planned for later, and what in this design must not block it, or "None">

### 1.7 Assumptions and dependencies

| Item | Kind | Owner | Needed by | If it fails |
| ---- | ---- | ----- | --------- | ----------- |
| <condition, resource, third-party service, reused component, API key, account, another team's decision> | <assumption / dependency> | <name or team> | <date or phase> | <effect on the design or schedule> |

### 1.8 Glossary

| Term | Meaning |
| ---- | ------- |
| <term, acronym or abbreviation> | <definition as used in this spec> |

## 2. Users and needs

| User or consuming system | Role and context | Needs and problems solved | Priority |
| ------------------------ | ---------------- | ------------------------- | -------- |
| <primary user, secondary user, purchaser, operator, calling system> | <who they are, skill level, device or environment> | <what they must be able to do> | <1 = serve first> |

- Platforms and environments they use: <browsers, devices, OS, runtimes, networks, with minimum versions>
- References and inspiration: <product, repo or document to learn from, what is taken from it, and which source wins on a conflict> (<link>)

## 3. Requirements

### 3.1 Functional requirements

Priority describes importance, not build order. Order of work is decided in section 8.

| ID | Requirement | Priority | Acceptance criteria | Traces to |
| -- | ----------- | -------- | ------------------- | --------- |
| FR-001 | <"When <event>, the system shall <response>."> | <must / should / could> | <"Given <context>, when <action>, then <result>", with real numbers> | <goal ID, user, test ID> |

### 3.2 Non-functional requirements

Answer every row. Use "Not applicable: <reason>" for a quality that does not matter here.

| ID | Quality | Requirement | Target and load | How it is measured |
| -- | ------- | ----------- | --------------- | ------------------ |
| NFR-001 | Performance | <response time, throughput, page or startup budget> | <e.g. p95 under 200 ms at 100 requests per second> | <tool, environment> |
| NFR-002 | Scalability | <growth the design must absorb> | <users, data size at launch and at 10x> | <load test or estimate> |
| NFR-003 | Reliability and availability | <uptime, recovery time, acceptable data loss, backups> | <numbers> | <monitor> |
| NFR-004 | Security | <authentication, roles and permissions, untrusted inputs, abuse limits, secrets handling> | <rules> | <review, test> |
| NFR-005 | Privacy | <personal data handled, consent, deletion requests> | <rules> | <review> |
| NFR-006 | Accessibility | <standard to meet, such as WCAG 2.2 AA> | <standard and level> | <tool, manual check> |
| NFR-007 | Usability | <task completion targets, supported input methods> | <numbers> | <test> |
| NFR-008 | Compatibility | <supported OS, browser, runtime or device versions> | <list with minimums> | <matrix> |
| NFR-009 | Maintainability | <code standards, test coverage, documentation, upgrade path> | <numbers> | <check> |
| NFR-010 | Observability | <logs, metrics, traces, health checks needed> | <list> | <review> |
| NFR-011 | Internationalization | <languages, locales, formats, text direction> | <list, or "English only"> | <test> |
| NFR-012 | Compliance | <regulations and standards that bind the project> | <list> | <audit> |
| NFR-013 | Cost | <ceiling for build and for running> | <amount per period> | <billing report> |

### 3.3 External interfaces

- User interface: <screens, pages, views or commands in order; link to wireframes, designs or the design system; light, dark or both; or "Not applicable: no user interface">
- Programmatic interface: <API, SDK, events or file formats, with a link to the contract or "to be designed">
  - Versioning and compatibility promise: <approach>
- Software and service integrations: <each system, direction of data, owner, behaviour when it is down>
- Hardware interfaces: <devices, sensors, peripherals, or "Not applicable">
- Communications: <protocols, ports, message formats, network assumptions, or "Not applicable">
- How users get help or report problems: <channel>

### 3.4 Data requirements

- Where data comes from: <files / database / external API / user input / manual entry>
- Entities and fields: <name, key fields, relationships, which are required, and rules that must always hold such as uniqueness, ownership and state transitions>
- Behaviour when input violates the rules: <fail / skip / reject with an error / quarantine>
- Personal or sensitive data stored or processed: <each field, or "None">
- Where data is stored and how long it is kept: <storage, retention period and deletion process>
- Volume at launch and expected growth: <numbers>
- Does the real data or content exist today? <yes / no; each missing item, its owner, the date it is due, and whether launch waits for it>
- Migration from an existing system: <what moves, how it is verified, how it is reversed, or "Not applicable: new system">

### 3.5 Legal and regulatory requirements

- <Law, regulation, licence, contract term or standard, what it requires of this project, and who confirmed it; or "Not applicable: <reason>">

### 3.6 Edge cases and failure behaviour

| ID | Condition or input | Expected behaviour | Linked requirement |
| -- | ------------------ | ------------------ | ------------------ |
| EC-1 | <empty input, huge input, duplicate request, concurrent edit, dependency down, slow network, partial failure> | <what happens, what the user or caller sees, what is logged> | <FR or NFR ID> |

## 4. Solution

### 4.1 Current solution

- How things work today: <description with links to code, screens or docs; or "Not applicable: greenfield">
- Pros: <what works and must be kept>
- Cons: <what fails or hurts>

### 4.2 Proposed solution

- Overview: <how the design meets the goals; include an architecture or flow diagram, or a link to one>
- Components and responsibilities: <each component, what it owns, and how components communicate>
- External components affected and dependencies: <list>
- Data model and schema changes: <definitions of new and changed models, validation methods>
- Business logic: <API changes, pseudocode or flowcharts for the hard parts, error states, failure scenarios and what triggers them, known limitations>
- Presentation layer: <UX and UI changes, wireframes with descriptions, UI states (loading, empty, error, success), mobile and desktop concerns, link to design work; or "Not applicable: no user interface">
- Scalability, limits and recovery: <how it grows, where it breaks first, how it recovers from failure>
- Handling of future goals: <what in the design leaves room for 1.6>
- Engineering decisions already made: <architecture, data model, key libraries, or "None">, each marked fixed / preferred / planner decides
- Stack: <languages, frameworks, runtime and platforms>, each marked fixed / preferred / planner decides
- Coding pattern: <layered, hexagonal, mvc, mvvm, or "planner decides">, marked fixed / preferred / planner decides
- Existing code or systems to build on: <repo or system and link, or "greenfield">
- Constraints: <mandated tools, services, versions, licences, budget, hardware>
- Pros: <what this design does well>
- Cons: <what it costs or gives up>

### 4.3 Project-type details

Keep the subsections that match the "Spec type(s)" row at the top. Write "Not applicable: <reason>" under the rest.

#### A. Static website (pages generated ahead of time)

- Page kinds: <one row each: kind, URL pattern, number of pages at launch and growth, data source, layout used>
- URL rules and redirects: <trailing slash policy, whether URLs may change, redirects from old URLs>
- Content source and schema: <files in the repo / headless CMS / data files / API read at build time; required fields per content type; what happens when content is invalid>
- Authoring workflow and preview: <who writes content, how a draft is previewed>
- Build: <data fetched at build time and what happens when a source is down, build time and output size budgets, what triggers a rebuild, longest acceptable delay between an edit and the live page>
- Dynamic features without an application server: <forms, search, comments, gated areas, and the mechanism for each>
- Discoverability: <sitemap, robots rules, canonical URLs, structured data, share images, feeds, language alternates>
- Performance budgets: <Core Web Vitals targets at the 75th percentile on a mid-range phone, JavaScript per page, largest page weight>
- Hosting and delivery: <host or CDN, domain, DNS, canonical host, HTTPS, cache lifetimes, security headers, how a stale cache is cleared, error pages>
- Look inputs: <design system, brand colours, logo, reference screenshots, theme handling and how a flash of the wrong theme is avoided>

#### B. Single-page application

- Routes: <one row each: pattern, screen, who may open it, deep-linkable yes or no>
- Navigation and history: <navigation model, what gets its own history entry, unknown and forbidden routes>
- Client state: <server data, interface state, URL state, form drafts, persisted preferences, each with storage and lifetime>
- Data loading: <loading, empty and error states, retries, staleness limits, optimistic updates, large lists, real-time updates>
- Session: <sign-in method, where the credential is kept, expiry behaviour mid-task, sign-out across tabs, route guards>
- Offline behaviour: <none / read-only cache / full offline with sync, conflict rules>
- Loading and updates: <first-load JavaScript budget, code splitting, browser support matrix, how users get a new version, behaviour when an open tab is older than the API, crash handling>
- Public pages that must be found by search engines: <list and how they are served, or "Not applicable: sign-in only">
- Hosting: <every unknown path serves the app shell, caching of hashed assets versus the entry page, per-environment configuration, cross-origin and security headers>

#### C. Server-rendered web application

- Routes and rendering: <one row each: pattern, purpose, access, rendered ahead / on request / in the browser, data needed>
- Accounts and access: <who signs in, sign-up and recovery, session lifetime, roles and ownership rules, organisations or multi-tenancy, admin tools>
- Server behaviour: <each action that changes data with its validation and results, background jobs and retries, outgoing email or push, file uploads, payments, third-party calls, concurrent edits, caching and invalidation>
- Behaviour during slow actions: <what the user sees, and whether the action is safe to repeat>

#### D. API or backend service

- Consumers and contract: <each caller, contract format and source of truth, resource and operation list with who may call each, which operations are idempotent>
- Request and response rules: <naming, formats, validation, error shape, retryable versus permanent errors, pagination, filtering, sorting>
- Limits and versioning: <rate limits and quotas per caller, what counts as breaking, deprecation notice period>
- Behaviour under load and failure: <latency targets per operation kind, concurrency and ordering guarantees, timeouts and retries, long-running work and how callers learn the result, behaviour per dependency outage>
- Caller security: <authentication method, scopes, per-record access, tenancy, key rotation, audit trail>
- Events and webhooks: <each event sent or consumed, payload contract, retry and signing rules, handling of duplicates and malformed messages, or "None">

#### E. Mobile app

- Platforms and devices: <OS minimums, native or cross-platform, device matrix, orientation>
- Screens and journeys: <screens with how each is reached, navigation model, first-run experience, deep links>
- Capabilities and permissions: <each permission, why, when asked, what happens if denied; hardware used; push notifications; background work>
- Data on the device: <what is stored, encryption, lifetime, offline behaviour, sync and conflict rules, poor-connectivity behaviour>
- Budgets: <cold start, install size, memory, battery, network use>
- Store release: <accounts and owners, listing and privacy declarations, beta channel, staged rollout, forced upgrade rule, crash reporting, in-app purchases>

#### F. Command-line tool

- Commands: <one row each: command and arguments, flags and defaults, what it reads, what it writes or changes, output, exit codes>
- Conventions: <flag style, global flags, the full exit code list>
- Input, output and configuration: <input sources, output formats and the default for scripts, what goes to standard output versus standard error, colour and progress rules, config file locations and environment variables with their order of precedence, where secrets come from>
- Side effects and safety: <files and systems touched per command, destructive actions with their confirmation and the skip flag, dry run, repeat-run behaviour, concurrent copies, cancellation cleanup>
- Platforms: <operating systems, architectures, shells, behaviour without a terminal, install prerequisites, startup time target>
- Help: <built-in help, shell completion, update checks and telemetry>

#### G. Library or SDK

- Public API: <one row per item: name, inputs and types, result, errors, sync or async, stability>
- Everything not listed is private: <how that is enforced>
- Behaviour contract: <error model, thread-safety and concurrency promises, side effects, behaviour on invalid input, configuration and defaults, extension points>
- Packaging: <supported runtimes and versions, module formats, shipped type definitions, dependency policy, size and load-time budgets, licence>
- Versioning and releases: <scheme, what counts as breaking, deprecation process, supported release lines, changelog owner, who releases and from where, signing and provenance>
- Documentation: <quick start, API reference, guides, runnable examples, issue and support channel>

#### H. Data pipeline or batch job

- Sources and sinks: <one row each: system, kind, access method, volume per run, schema or contract link, how changes are detected; consumers and what they need>
- Transformations: <each rule in order with an example input and output, business definitions such as keys, deduplication, time zones and rounding, behaviour on schema changes at the source>
- Schedule and latency: <trigger, cadence, freshness target, ordering with other jobs, run duration budget and overrun behaviour>
- Correctness: <re-run and idempotency behaviour, backfill method, data quality checks with their failure actions, late or out-of-order data, retry and alert rules, comparison against a system being replaced>
- Operations: <orchestration tool, compute and storage budget, access control, lineage and catalog, run history retention, change process>

#### I. Change to an existing system

- Current versus desired behaviour: <what the system does today in this area, and what it must do after the change, as observable behaviour>
- Affected and protected areas: <modules, services, tables, screens touched, with links; behaviour and contracts that must not change; other teams affected and whether they agreed>
- Compatibility: <old clients, data and configuration that must keep working and for how long; behaviour while old and new versions run together>
- Migration: <existing data that moves, verification, duration, reversal>
- Temporary scaffolding: <flags and old code paths, and the date to remove them>

### 4.4 Alternatives considered

| Alternative | Summary | Pros | Cons | Why rejected | Fallback path if the proposal fails |
| ----------- | ------- | ---- | ---- | ------------ | ----------------------------------- |
| <option> | <one or two sentences> | <list> | <list> | <reason> | <migration path to this option> |

## 5. Delivery plan

### 5.1 Test plan

- Levels and scope: <unit, integration, contract, end-to-end, load, accessibility, security, QA by hand; and what each covers>
- How user requirements are verified: <map each must-have to a test or check, using the IDs in 3.1 and 3.2>
- Test data and environments: <sources, anonymisation, environments>
- Exit criteria: <what must pass before release>

### 5.2 Monitoring and alerting

- Logs, metrics, health checks and traces: <what is captured and where it is kept>
- Alerts: <condition, threshold, who is notified, expected response>

### 5.3 Release and rollout

- Delivery type: <deployed (service, app, site, job) / published (library, SDK, CLI, plugin) / not delivered (local script or one-off tool; answer the rest of this section "Not applicable: not delivered")>
- How it ships: <deploy target, package registry, app store or distribution method; environments and where secrets are stored>
- Branch or version that maps to production: <branch name or release process>
- Checks that must pass before release: <build, lint, tests, review>
- Rollout approach: <flag-gated / staged percentage / all at once; who sees it first>
- How users are told about the change: <channel, timing, owner>
- Success check after release: <metric or behaviour to confirm, and how long to wait>

### 5.4 Rollback plan

- How to turn it off or undo it: <steps, time taken, who may do it>
- Specific risks and mitigations: <list>
- Data written while the new version was live: <what happens to it on rollback>
- How other systems stay unaffected: <approach>

### 5.5 Operations and support

- Ownership after launch: <team or person, and the backup if they are unavailable>
- Day-to-day operations: <routine tasks, on-call expectations, runbook link>
- Recovery after failure: <how data and service are restored, and how operating cost is kept low>
- User support: <guidance for common problems, channel, expected load, how support load is minimised>
- Documentation that ships: <README, API reference, user guide, operator guide>

## 6. Further considerations

- Impact on other teams: <added work or changed behaviour for others, and whether they have agreed>
- Third-party services: <build in-house instead? security and privacy risks, cost, scalability, future lock-in>
- Cost analysis: <build cost, rollout cost, daily running cost>
- Security: <threats considered, mitigations, effects on other systems>
- Privacy: <legal compliance, data protection, personalisation trade-offs>
- Regional: <internationalisation, localisation, latency, legal differences, availability, cross-region data transfer, or "Not applicable: single region">
- Accessibility: <how accessible the solution is and which tools will evaluate it, or "Not applicable: no user interface">
- Risks taken: <which risks are accepted, which are irreversible, and why the benefit justifies them>

### 6.1 Risk register

Score each failure mode from 1 (low) to 10 (high). Risk priority number (RPN) = severity x occurrence x detection difficulty. Mitigate the highest RPN first.

| ID | Failure mode | Cause | Effect | Severity | Occurrence | Detection difficulty | RPN | Mitigation | Owner |
| -- | ------------ | ----- | ------ | -------- | ---------- | -------------------- | --- | ---------- | ----- |
| R-1 | <how it fails> | <why> | <impact on users or systems> | <1-10> | <1-10> | <1-10> | <product> | <action> | <name> |

## 7. Success evaluation

- Impact to check after launch: <security, performance, cost, effect on other components and services>

| Metric | Baseline | Target | Tool and method | When measured | Linked goal |
| ------ | -------- | ------ | --------------- | ------------- | ----------- |
| <what is captured> | <current value, or how it will be set> | <number> | <tool, event or query> | <date or interval> | <G-ID> |

## 8. Work plan

### 8.1 Prioritisation

| Order | Work item | Priority | Depends on | Estimate | Linked requirements |
| ----- | --------- | -------- | ---------- | -------- | ------------------- |
| 1 | <specific, measurable, time-bound task> | <urgency and impact> | <item or dependency from 1.7> | <time> | <FR and NFR IDs> |

### 8.2 Milestones

| Milestone | Date | Evidence it was reached |
| --------- | ---- | ----------------------- |
| <checkpoint> | <YYYY-MM-DD> | <metric or deliverable> |

### 8.3 Team and approvals

- Who builds it: <an agent alone / one engineer plus an agent / a team, and how many people>
- Approver for each phase or release: <name or role>
- Target date and flexibility: <date, and whether the date or the scope gives way if they conflict>

### 8.4 Future work

- <Task deferred to later, and the trigger for picking it up>

## 9. Deliberation

### 9.1 Open questions and to-be-determined items

Every "Undecided" above belongs here.

| ID | Question | Options | Decider | Needed by | If unanswered |
| -- | -------- | ------- | ------- | --------- | ------------- |
| Q-1 | <decision still to be made> | <the options> | <name or role> | <date or phase> | <"ask me first", or the default that may be assumed> |

### 9.2 Discussion and decisions

| Date | Topic | Decision or outcome | Decided by |
| ---- | ----- | ------------------- | ---------- |
| <YYYY-MM-DD> | <point debated> | <what was decided, and why> | <name> |

If the team cannot agree, the spec owner makes the final call and records it here.

## 10. End matter

### 10.1 Related work

- <Similar effort by another team or project, and what can be shared, or "None">

### 10.2 References

- <Document, resource or prior art relied on> (<link>)

### 10.3 Acknowledgments

- <Contributors to recognise>

### 10.4 Review log and checklist

Review twice: first as an independent reviewer looking for unclear parts, then as the builder asking whether this spec alone is enough to build from.

- [ ] Every goal in 1.4 has a measure of success, and every must-have has acceptance criteria
- [ ] Every requirement is testable and has a unique ID
- [ ] Non-goals are stated, and nothing in the design contradicts them
- [ ] Every "Undecided" has a row in 9.1
- [ ] Failure, empty and slow cases are defined for every external dependency
- [ ] Security, privacy, accessibility and cost were considered, or marked "Not applicable" with a reason
- [ ] Rollout, rollback and monitoring are defined
- [ ] A reviewer from outside the team has read it
- [ ] The design was prototyped if any part of it is unproven

| Reviewer | Date | Pass (1 or 2) | Outcome |
| -------- | ---- | ------------- | ------- |
| <name> | <YYYY-MM-DD> | <1 / 2> | <approved / changes requested, with link to comments> |

### 10.5 Change history

| Version | Date | Author | Change |
| ------- | ---- | ------ | ------ |
| <v1> | <YYYY-MM-DD> | <name> | <initial draft> |

### 10.6 Appendices

- Use cases and diagrams: <links or embedded>
- Traceability matrix: <table or link mapping goal -> requirement -> design component -> test -> task, using the IDs in this spec>
- Supporting data and screenshots: <links>
