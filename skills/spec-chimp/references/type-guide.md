# Type guide: which parts of the template to use

Load this in Step 3. It answers three questions: what kind of project is this, how deep should the spec go, and which template sections and rows apply.

Legend used in the tables:

- **Fill**: write it in full from the input.
- **If** (a condition): fill it when the condition holds. Otherwise write `Not applicable: <reason>`.
- **N/A**: write `Not applicable: <reason>` on one line. Keep the heading.

## 1. Classify the project

Match the brief against the signals. A project can match more than one type: tick every block that matches.

| Type | Block in 4.3 | Signals in the brief | Tells it apart from its neighbours |
|---|---|---|---|
| Static website | A | "static site", "SSG", "portfolio", "blog", "docs site", "landing page", "marketing site", "brochure", pages known ahead of time | Every visitor gets the same pre-built page. Nothing is rendered per request or per user. |
| Single-page app | B | "SPA", "dashboard", "admin console", "editor", "internal tool", "signed-in screens", "calls our API" | Runs in the browser, loads once, and gets all its data from an API it does not own the server for. |
| Server-rendered web app | C | "SaaS", "shop", "accounts and a database", "back office", "server-side rendering", per-user pages with their own server and storage | The same project owns the pages, the server logic and the database. |
| API or service | D | "REST", "GraphQL", "webhook", "microservice", "bot", "other systems call it", "endpoint" | Its users are programs. It has no screens of its own. |
| Mobile app | E | "iOS", "Android", "app store", "push notifications", "offline on the phone" | Installed from a store, with device permissions and a store release. |
| Command-line tool | F | "CLI", "command", "flags", "terminal", "script that runs from the shell", "automation tool" | A person or a script runs it and it exits. |
| Library or SDK | G | "package", "SDK", "library", "npm", "PyPI", "plugin for X", "component library", "other developers import it" | Its users write code that imports it. It does not run alone. |
| Data pipeline | H | "ETL", "batch job", "nightly sync", "ingest", "report generation", "feature pipeline", "schedule" | Moves or transforms data on a trigger. Nothing calls it for an answer. |
| Change to an existing system | I | "add a feature to", "migrate", "refactor", "replace", "our current X", a repo or codebase link as the starting point | The product exists. Today's behaviour matters as much as the new behaviour. |

Disambiguation, in order. Ask the user only when the brief does not settle it:

1. Does anything need to be computed per request or per user on a server you own? Yes: web app (C), or API (D) if there are no pages. No: static (A) or SPA (B).
2. Do pages need data after the user signs in or acts? Yes: SPA (B) or web app (C). No: static (A).
3. Is the project a change to something that already exists? Add block I to whichever type the product is. A change to a live site is I plus A, B or C.
4. Several deliverables in one brief (for example an SPA and the API behind it): if one team ships them together, keep one spec and tick both blocks, with a section 4.2 component for each. If they ship separately, tell the user two specs fit better and offer to write the second after the first.
5. Nothing fits (browser extension, desktop app, game, embedded firmware, infrastructure): pick the nearest block for its prompts, write the project's own bullets under it, and say so in the reply. Do not leave the 4.3 blocks all "Not applicable".

## 2. Choose the depth

Decide the tier from what the brief says (team size, lifetime, users affected, regulation). When it is not clear, use **Standard** and say so.

| Tier | When | What the spec contains |
|---|---|---|
| Tiny | A script, one-off tool, prototype, or a library under about a week of work, one builder, no users beyond the author's team | Fill 1.1, 1.4, 1.5, 3.1, the NFR rows that matter, 5.1 and 9.1. Section 2 gets one row. Every other section gets a single `Not applicable: tiny project` line. Delete nothing, since the headings stay. |
| Standard | Most products: a team or one engineer plus an agent, real users, weeks of work | Every section whose table below says Fill, or If with the condition true. Risk register: the top three to five risks. Traceability matrix: only if the user has a tracker with IDs. |
| Large or regulated | More than one team, safety, money, health, personal data at scale, a regulator or auditor, or a contract that cites the spec | Everything in Standard, plus the full risk register, the traceability matrix, 3.5 legal in detail, section 6 in full, and a reviewer from outside the team named in the front matter. |

## 3. Which sections apply

Sections 1, 2, 3.1, 3.2, 3.6, 4.2, 4.4, 5.1, 5.5, 7, 9 and 10 apply to every type. The rest depend on the type.

| Section | Static | SPA | Web app | API | Mobile | CLI | Library | Pipeline | Change |
|---|---|---|---|---|---|---|---|---|---|
| 3.3 User interface | Fill | Fill | Fill | N/A | Fill | If it prints or prompts: list the commands | N/A | N/A | If the change touches screens |
| 3.3 Programmatic interface | N/A | If it consumes an API: name the contract | If it exposes one | Fill | If it calls a backend | N/A | Fill (the public API) | If it exposes outputs as files or tables | If a contract changes |
| 3.3 Software and service integrations | If | If | If | If | If | If | If | Fill | If |
| 3.3 Hardware interfaces | N/A | N/A | N/A | N/A | If sensors, camera or Bluetooth | N/A | N/A | N/A | N/A |
| 3.3 Communications | N/A | N/A | N/A | If protocols are unusual | N/A | N/A | N/A | If queues or streams | N/A |
| 3.4 Data requirements | If content has a schema | If the client keeps data | Fill | Fill | Fill | If it reads or writes files | N/A | Fill | If the data model changes |
| 3.5 Legal and regulatory | If | If | If | If | If | If | If (licence) | If | If |
| 4.1 Current solution | If replacing a site | If replacing a tool | If replacing a system | If replacing a service | If replacing an app | If replacing a script | If replacing a package | If replacing a job | Fill |
| 4.2 Presentation layer | Fill | Fill | Fill | N/A | Fill | N/A | N/A | N/A | If |
| 5.2 Monitoring and alerting | If (uptime, build failures) | If | Fill | Fill | If (crash reporting) | N/A | N/A | Fill | If |
| 5.3 Release and rollout | Fill | Fill | Fill | Fill | Fill (store release) | Fill (published) | Fill (published) | Fill | Fill |
| 5.4 Rollback | Fill | Fill | Fill | Fill | Fill (staged rollout, kill switch) | Fill (yank or deprecate a release) | Fill (yank or deprecate a release) | Fill | Fill |
| 6 Third-party services | If | If | If | If | If | If | If | If | If |
| 6 Regional | If | If | If | If | If | N/A | N/A | If | If |
| 6 Accessibility | Fill | Fill | Fill | N/A | Fill | If (colour-independent output) | N/A | N/A | If |
| 6.1 Risk register | Tier decides | Tier decides | Tier decides | Tier decides | Tier decides | Tier decides | Tier decides | Tier decides | Fill (regression and rollout risks) |
| 8 Work plan | If the user gave dates, a team or estimates; otherwise one question | same | same | same | same | same | same | same | same |

"If" with no condition means: fill it when the brief or a reply gives the facts, or when the project clearly has the thing. Otherwise `Not applicable: <reason>`. Never fill an "If" line with a guess.

Section 4.3: fill the blocks ticked in Step 2. Every other block is one line: `Not applicable: <project type> only`.

## 4. Which non-functional rows apply

Section 3.2 has thirteen rows. Keep every row. Decide the content per type:

| Row | Static | SPA | Web app | API | Mobile | CLI | Library | Pipeline | Change |
|---|---|---|---|---|---|---|---|---|---|
| Performance | Fill (page weight, vitals) | Fill (first load, input latency) | Fill | Fill (latency per operation) | Fill (cold start) | Fill (startup, large input) | Fill (cost per call) | Fill (run duration, freshness) | Fill (no regression: name the baseline) |
| Scalability | If (traffic, build time at 10x content) | If (largest list or dataset) | Fill | Fill | N/A | If (largest input) | If | Fill (volume at 10x) | If |
| Reliability and availability | If | If | Fill | Fill | If | N/A | N/A | Fill (recovery, re-run) | If |
| Security | Fill (third-party scripts, headers, forms) | Fill | Fill | Fill | Fill | Fill (secrets, destructive actions) | Fill (supply chain) | Fill (access, secrets) | Fill |
| Privacy | If personal data | If | If | If | If | If | If | If | If |
| Accessibility | Fill | Fill | Fill | N/A | Fill | If | N/A | N/A | If |
| Usability | Fill | Fill | Fill | N/A | Fill | If (help, errors) | If (API ergonomics) | N/A | If |
| Compatibility | Fill (browsers) | Fill (browsers) | Fill (browsers) | Fill (client versions) | Fill (OS, devices) | Fill (OS, shells) | Fill (runtimes) | Fill (source versions) | Fill (old data, old clients) |
| Maintainability | Fill | Fill | Fill | Fill | Fill | Fill | Fill (high bar) | Fill | Fill (follow existing conventions) |
| Observability | N/A | If | Fill | Fill | If (crash reports) | N/A | N/A | Fill | If |
| Internationalization | If more than one language | If | If | N/A | If | N/A | N/A | N/A | If |
| Compliance | If | If | If | If | If | If | If (licence) | If | If |
| Cost | If a budget is given or paid services are used | same | same | same | same | same | N/A | Fill (compute and storage) | If |

A row marked `If` whose condition fails reads `Not applicable: <reason>` in the Requirement column and in the Target column.

## 5. Questions to ask when the input leaves a gap

A gap is a line in a section that applies to this project, whose answer is not in the input. Lines in Not applicable sections are never gaps. Anything the template lets the builder choose is not a gap: write `planner decides`.

Ask in the order below, highest stakes first. Ask only the ones still open after reading the input. Keep the batch to the questions whose answer changes what gets built.

**Every type**

1. Who is the primary user, and what is the one outcome that makes launch a success (with a number)?
2. Which capabilities are must-have, which should-have, which could-have?
3. What is explicitly out of scope?
4. Which engineering decisions are already fixed (stack, hosting, data store, design system)?
5. Is there personal or sensitive data? If so, what, and where is it stored?
6. Who builds it, who approves, and is there a target date? (One question for the whole work plan.)
7. Who is the author and owner? (Front matter only. Skip when the user is clearly the author and gave a name.)

**By type** (ask only for the blocks that were ticked)

| Block | Ask |
|---|---|
| A Static | Where does the content live and who edits it? Does the content exist yet? What dynamic features are needed (forms, search)? What are the performance targets and hosting target? |
| B SPA | Does the API exist, and where is its contract? How do users sign in? What must work offline? Which browsers? Must any pages be found by search engines? |
| C Web app | What are the entities and the roles? Is it multi-tenant? Payments or email? What happens to data when a user is deleted? |
| D API | Who are the callers and how do they authenticate? What are the latency and rate targets? How is the contract versioned? Are there webhooks? |
| E Mobile | Which platforms and minimum versions? What permissions and what offline behaviour? Which store accounts exist? How are forced upgrades handled? |
| F CLI | Who runs it (people, CI)? What does each command read and change? Which platforms? What is destructive and needs confirmation? |
| G Library | Who imports it and in which runtimes? What is the public API and the compatibility promise? How is it released? |
| H Pipeline | What are the sources, sinks and volumes? What is the freshness target? What happens on bad data and on a re-run? |
| I Change | What does it do today, and what must it do after? What must not change? How is it rolled out and rolled back? |

For each question offer two or three concrete options, or the most common default, so the user can answer in a few words.

## 6. Writing rules for the fill

- **Facts come from three places only**: the user's brief and replies, files in the repo the user pointed to, and the template's own defaults. Nothing else is a source. Do not invent numbers, names, dates, users, competitors, costs or technology.
- **A gap becomes `Undecided (Q-n)`**: write it in the cell that needs the answer and add row Q-n to 9.1 with the options, the decider, a needed-by phase and the "If unanswered" default. A default there is a proposal for the user to approve. It is never written into the body as fact.
- **Requirements**: one behaviour per row. Write each as `When <event>, the system shall <response>.` (also `While`, `If ... then`, `Where`). Write acceptance criteria as `Given <context>, when <action>, then <observable result>`. Numbers in a criterion come from the user. If the user named a behaviour but no number, write the criterion without the number and add `(number: Undecided (Q-n))`.
- **IDs**: G-1.. for goals, FR-001.. for functional requirements, NFR-001.. for non-functional rows, EC-1.. for edge cases, R-1.. for risks, Q-1.. for questions. Number in order of appearance and never reuse an ID. Cross-references (`Traces to`, `Linked requirement`, `Linked goal`) use these IDs.
- **Priorities**: must, should or could, exactly as the user ranked them. Unranked: `Undecided (Q-n)`.
- **Edge cases**: write the ones that follow from stated behaviour (empty input, dependency down, duplicate submit, concurrent edit). Do not pad. Each row needs an expected behaviour, which may be `Undecided (Q-n)`.
- **Risks**: score only risks the input implies. Severity, occurrence and detection difficulty are the user's judgement: if they were not given, score them from the brief and mark the row's Cause cell `(scores proposed)`. Compute RPN as the product.
- **Not applicable lines** always carry a reason that names the project type or the fact, never "n/a" or "not needed".
- **No page text or looks**: headlines, button labels, error message wording, palette and fonts are not written here. Record the facts and the design inputs the user gave.
- **No framework or vendor named unless the user named it.** Write the decision as `planner decides`.
- **Do not copy template example text** such as the sample `Page kinds` row or `p95 under 200 ms at 100 requests per second`. Those are format examples, not defaults.
