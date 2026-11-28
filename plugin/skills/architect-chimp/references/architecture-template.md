# <Project Name> - Architecture

| Field | Value |
| ----- | ----- |
| Status | draft |
| Date | <YYYY-MM-DD> |
| Spec | <path of the source> |
| Cloud provider | <provider, "none", or "proposed: name"> |

## Summary

<Three or four sentences: the shape of the system, where it runs, and the
decision most worth checking.>

## Requirements

<Keep this table only when the source has no FR-n or NFR-n IDs. Otherwise delete
this section.>

| ID | Requirement | Priority | Source |
| -- | ----------- | -------- | ------ |
| FR-001 | <requirement, in the source's words> | <must / should / could> | <where> |

## Components

Kinds: `actor` (a person), `external` (a system you do not own), `app` (code you
write), `store` (data kept on the device or inside the app), `service` (anything
set up in a cloud account or on a host).

| ID | Name | Kind | Responsibility | Requirements |
| -- | ---- | ---- | -------------- | ------------ |
| C1 | <name> | <actor / external / app / store / service> | <what it owns> | <IDs, or - for actor and external> |

## Service choices

<One row for every component of kind service. Write "None" when there are none.>

| Component | Choice | Alternative | Why | Cost driver | Checked |
| --------- | ------ | ----------- | --- | ----------- | ------- |
| C3 | <product> | <the next best option> | <reason, tied to requirement IDs> | <what makes the bill grow> | <documentation URL and date, or unverified> |

## System context

```mermaid
flowchart LR
    C1["<name>"] -->|<what passes>| C2["<name>"]
```

## Deployment

<A diagram of where each part runs, with a subgraph for each network or trust
boundary. Or "Not applicable: reason".>

```mermaid
flowchart TB
    subgraph cloud["<provider and region>"]
        C2["<name>"]
        C3["<name>"]
    end
    C2 --> C3
```

## Data flow

```mermaid
flowchart LR
    C1["<name>"] -->|F1| C2["<name>"]
    C2 -->|F2| C3[("<name>")]
```

## Data flows

| ID | From | To | Data | Personal data | Protection |
| -- | ---- | -- | ---- | ------------- | ---------- |
| F1 | C1 | C2 | <what moves> | <yes / no> | <how it is protected; required when yes> |

## Code architecture

Pattern: <the pattern and one sentence on why it is the simplest that fits>

```text
<folder layout>
```

### Rules

| ID | Rule | How to check |
| -- | ---- | ------------ |
| A1 | <a rule a reviewer can see broken> | <lint rule, test or what to look for> |

## Setup the human does

<Every account, resource and setting a person has to create. One row or more for
each service component. Write "None" when there are no services.>

| ID | Setup | Component | Gives back |
| -- | ----- | --------- | ---------- |
| S1 | <what to create or configure> | C3 | <names of settings or URLs, never a secret value, or "Nothing"> |

## Risks and open questions

| ID | Risk or question | Effect | Proposed answer |
| -- | ---------------- | ------ | --------------- |
| Q-1 | <item, or "None"> | <what it changes> | <what to assume until answered> |
