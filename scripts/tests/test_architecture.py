"""Tests for the architect-chimp check script.

Run: python3 -m unittest scripts/tests/test_architecture.py -v
"""
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CHECK = ROOT / "plugin" / "skills" / "architect-chimp" / "scripts" / "check_architecture.py"

GOOD = """# Notes - Architecture

## Summary

A web app and a database.

## Requirements

| ID | Requirement | Priority |
| -- | -- | -- |
| FR-001 | Save a note | must |

## Components

| ID | Name | Kind | Responsibility | Requirements |
| -- | -- | -- | -- | -- |
| C1 | User | actor | writes notes | - |
| C2 | Web app | app | pages and API | FR-001 |
| C3 | Database | service | keeps notes | FR-001 |

## Service choices

| Component | Choice | Alternative | Why | Cost driver | Checked |
| -- | -- | -- | -- | -- | -- |
| C3 | Managed Postgres | SQLite file | FR-001 | stored data | unverified |

## System context

```mermaid
flowchart LR
    C1["User (browser)"] -->|notes| C2["Web app"]
```

## Deployment

```mermaid
flowchart TB
    subgraph cloud["Cloud [one region]"]
        direction TB
        C2["Web app"] -.-> C3[("Database")]
    end
```

## Data flow

```mermaid
flowchart LR
    C1["User"] -->|F1| C2["Web app"] -->|F2| C3[("Database")]
```

## Data flows

| ID | From | To | Data | Personal data | Protection |
| -- | -- | -- | -- | -- | -- |
| F1 | C1 | C2 | note text | yes | HTTPS |
| F2 | C2 | C3 | note text | yes | encrypted connection |

## Code architecture

Pattern: feature folders, the simplest fit.

### Rules

| ID | Rule | How to check |
| -- | -- | -- |
| A1 | Pages do not import the database client | lint rule |

## Setup the human does

| ID | Setup | Component | Gives back |
| -- | -- | -- | -- |
| S1 | Create the database | C3 | DATABASE_URL |

## Risks and open questions

None
"""


class CheckArchitecture(unittest.TestCase):
    def check(self, text, *flags):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        (Path(tmp.name) / "a.md").write_text(text, encoding="utf-8")
        return subprocess.run(
            [sys.executable, "-B", str(CHECK), "a.md", *flags], cwd=tmp.name, capture_output=True, text=True
        )

    def assert_fails(self, old, new, message):
        self.assertIn(old, GOOD)
        proc = self.check(GOOD.replace(old, new, 1))
        self.assertEqual(proc.returncode, 1, proc.stdout)
        self.assertIn(message, proc.stdout)

    def test_good_document(self):
        proc = self.check(GOOD)
        self.assertEqual(proc.returncode, 0, proc.stdout)
        self.assertIn("0 errors, 0 warnings", proc.stdout)

    def test_undocumented_diagram_node(self):
        self.assert_fails('-.-> C3[("Database")]', '-.-> C3[("Database")]\n        C3 --> C9["Cache"]', "'C9' is not")

    def test_flow_missing_from_table(self):
        self.assert_fails("| F2 | C2 | C3 | note text | yes | encrypted connection |\n", "", "has no row")

    def test_flow_missing_from_diagram(self):
        self.assert_fails(' -->|F2| C3[("Database")]', "", "has no edge")

    def test_personal_data_needs_protection(self):
        self.assert_fails("| yes | HTTPS |", "| yes | - |", "states no protection")

    def test_price_without_source(self):
        self.assert_fails("stored data", "$15 per month", "price or limit")

    def test_price_with_source_is_allowed(self):
        text = GOOD.replace("stored data | unverified", "$15 per month | https://example.com/pricing 2026-01-02")
        self.assertEqual(self.check(text).returncode, 0)

    def test_service_needs_a_human_setup_item(self):
        self.assert_fails("| S1 | Create the database | C3 |", "| S1 | Create the database | C2 |", "Setup the human does")

    def test_component_needs_a_requirement(self):
        self.assert_fails("keeps notes | FR-001 |", "keeps notes | - |", "names no requirement")

    def test_rule_needs_a_check(self):
        self.assert_fails("| lint rule |", "| - |", "'How to check' is empty")

    def test_diagrams_only(self):
        head = GOOD.split("## Code architecture")[0].replace(
            GOOD[GOOD.index("## Service choices"):GOOD.index("## System context")], "")
        proc = self.check(head, "--diagrams-only")
        self.assertEqual(proc.returncode, 0, proc.stdout)


if __name__ == "__main__":
    unittest.main()
