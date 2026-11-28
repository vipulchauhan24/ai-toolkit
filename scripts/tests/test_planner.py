"""Tests for the planner-chimp check script.

Run: python3 -m unittest scripts/tests/test_planner.py -v
"""
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CHECK = ROOT / "plugin" / "skills" / "planner-chimp" / "scripts" / "check_plan.py"

SPEC = """# Notes - Spec

## 3. Requirements

| ID | Requirement | Priority |
| -- | ----------- | -------- |
| FR-001 | The system shall save a note. | must |
| FR-002 | The system shall export notes. | could |
"""

ROWS = [
    "| T-001 | Add the note store | code | agent | - | src/store.py (new) | tests pass | FR-001 |",
    "| T-002 | Add the export command | code | agent | - | src/export.py (new) | tests pass | FR-002 |",
    "| T-003 | Add the help text | docs | agent | - | src/ | `--help` lists it | - |",
    "| T-004 | Create the hosting project | cloud | human | T-001 | - | URL answers | - |",
]

STEPS = """### T-004: Create the hosting project

- Why: the release needs it
- Steps: create the project
- Give back: Nothing
- Check: the URL answers
"""


def plan(rows=ROWS, steps=STEPS, not_planned="| None | - |", exempt="| None | - |", parallel="yes"):
    header = ["| Field | Value |", "| -- | -- |"]
    if parallel is not None:
        header += [f"| Parallel | {parallel} |", "| Default branch | main |"]
    return "\n".join([
        "# Notes - Plan", "", *header, "",
        "## Summary", "", "One phase.", "",
        "## Decisions", "", "None", "",
        "## Phases", "",
        "| Phase | Goal | Done when | Depends on |", "| -- | -- | -- | -- |",
        "| P1 | Save notes | a note is listed | - |", "",
        "## Tasks", "", "### P1: Save notes", "",
        "| ID | Task | Type | Owner | Depends on | Touches | Done when | Requirements |",
        "| -- | -- | -- | -- | -- | -- | -- | -- |", *rows, "",
        "## Human steps", "", steps,
        "## Not planned", "", "| Requirement | Reason |", "| -- | -- |", not_planned, "",
        "## Not deployment work", "", "| Task | Reason |", "| -- | -- |", exempt, "",
        "## Open questions", "", "None", "",
        "## Run order", "",
    ])


class CheckPlan(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.dir = Path(tmp.name)
        (self.dir / "spec.md").write_text(SPEC, encoding="utf-8")

    def check(self, text, *flags):
        (self.dir / "plan.md").write_text(text, encoding="utf-8")
        return self.rerun(*(flags or ("--write-order",)))

    def rerun(self, *flags):
        return subprocess.run(
            [sys.executable, "-B", str(CHECK), "plan.md", "--spec", "spec.md", *flags],
            cwd=self.dir, capture_output=True, text=True,
        )

    def assert_fails(self, text, message):
        proc = self.check(text)
        self.assertEqual(proc.returncode, 1, proc.stdout)
        self.assertIn(message, proc.stdout)

    def test_good_plan_gets_a_run_order(self):
        proc = self.check(plan())
        self.assertEqual(proc.returncode, 0, proc.stdout)
        written = (self.dir / "plan.md").read_text(encoding="utf-8")
        # T-003 touches the folder the others write in, so it waits for them.
        self.assertIn("| 1 | P1 | T-001, T-002 | - |", written)
        self.assertIn("| 2 | P1 | T-003 | T-004 |", written)
        self.assertEqual(self.rerun().returncode, 0)

    def test_sequential_plan_runs_one_agent_task_per_wave(self):
        proc = self.check(plan(parallel="no"))
        self.assertEqual(proc.returncode, 0, proc.stdout)
        written = (self.dir / "plan.md").read_text(encoding="utf-8")
        self.assertIn("| 1 | P1 | T-001 | - |", written)
        self.assertIn("| 2 | P1 | T-002 | T-004 |", written)
        self.assertIn("one agent task at a time", written)

    def test_parallel_plan_names_the_default_branch(self):
        self.check(plan())
        self.assertIn("made from\n`main`", (self.dir / "plan.md").read_text(encoding="utf-8"))

    def test_shared_files_never_run_alongside_another_task(self):
        rows = [ROWS[0].replace("src/store.py (new)", "package.json"), *ROWS[1:]]
        self.check(plan(rows))
        written = (self.dir / "plan.md").read_text(encoding="utf-8")
        self.assertIn("| 1 | P1 | T-001 | - |", written)
        self.assertIn("| 2 | P1 | T-002 | T-004 |", written)

    def test_parallel_row_is_required(self):
        proc = self.check(plan(parallel=None))
        self.assertEqual(proc.returncode, 1)
        self.assertIn("Parallel", proc.stdout)

    def test_run_order_must_be_written(self):
        proc = self.check(plan(), "--spec", "spec.md")
        self.assertEqual(proc.returncode, 1)
        self.assertIn("Run order", proc.stdout)

    def test_agent_cannot_own_cloud_work(self):
        rows = [ROWS[0], ROWS[1], ROWS[2], ROWS[3].replace("| human |", "| agent |")]
        self.assert_fails(plan(rows, steps="None\n"), "cloud work must have Owner human")

    def test_deployment_hidden_in_a_code_task_is_caught(self):
        for task, files in [
            ("Deploy the app", "src/a.py"),
            ("Add the build", "Dockerfile"),
            ("Set up CI", "src/a.py"),
            ("Add the checks", ".github/workflows/ci.yml"),
            ("Provision the database", "src/db.py"),
        ]:
            with self.subTest(task=task):
                row = f"| T-005 | {task} | code | agent | - | {files} | tests pass | - |"
                self.assert_fails(plan(ROWS + [row]), "must have Owner human")

    def test_listed_application_code_only_warns(self):
        row = "| T-005 | Show deployment status | code | agent | - | src/status.py | tests pass | - |"
        proc = self.check(plan(ROWS + [row], exempt="| T-005 | a page, no environment changes |"))
        self.assertEqual(proc.returncode, 0, proc.stdout)
        self.assertIn("WARN", proc.stdout)

    def test_human_task_needs_steps(self):
        self.assert_fails(plan(steps="None\n"), "needs a '### T-004: ...' subsection")

    def test_every_requirement_is_covered(self):
        self.assert_fails(plan([ROWS[0], ROWS[2], ROWS[3]]), "FR-002 has no task")

    def test_must_requirement_cannot_be_skipped(self):
        self.assert_fails(plan(ROWS[1:3], steps="None\n", not_planned="| FR-001 | later |"), "must requirement")

    def test_dependency_loop(self):
        rows = [ROWS[0].replace("| agent | - |", "| agent | T-002 |"),
                ROWS[1].replace("| agent | - |", "| agent | T-001 |")]
        self.assert_fails(plan(rows, steps="None\n"), "can never start")


if __name__ == "__main__":
    unittest.main()
