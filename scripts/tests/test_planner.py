"""Tests for planner-chimp: the screen map, the plan and its run order.

Run: python3 -m unittest scripts/tests/test_planner.py -v
"""
import json
import re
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

## 4. Screens

| Screen | One question |
| ------ | ------------ |
| Notes | What have I written? |
"""

MAP = """# Notes - Screen map

| Field | Value |
| ----- | ----- |
| Product kind | workspace |

## Screens

| Screen | Route | One question | Kind | Template | Shell | States | Cases |
| ------ | ----- | ------------ | ---- | -------- | ----- | ------ | ----- |
| notes | / | What have I written? | list | list-table | app | empty, loading, error, filled | - |

## Left out

| Spec screen | Reason |
| ----------- | ------ |
| None | - |
"""

SCREEN_ROWS = [
    "| T-010 | Write the notes contract | contract | agent | - | lib/contracts/notes.ts (new), lib/contracts/notes.sample.ts (new) | types check | - |",
    "| T-011 | Screen: notes | screen | agent | T-010 | app/page.tsx | every state shows | - |",
    "| T-012 | Wire notes to the store | wire-up | agent | T-011 | app/data.ts (new) | saved notes show | - |",
]

ROWS = [
    "| T-001 | Add the note store | logic | agent | - | src/store.py (new) | tests pass | FR-001 |",
    "| T-002 | Add the export command | logic | agent | - | src/export.py (new) | tests pass | FR-002 |",
    "| T-003 | Add the help text | setup | agent | - | src/ | `--help` lists it | - |",
    "| T-004 | Create the hosting project | cloud | human | T-001 | - | URL answers | - |",
]

STEPS = """### T-004: Create the hosting project

- Why: the release needs it
- Steps: create the project
- Give back: Nothing
- Check: the URL answers
"""


def plan(rows=ROWS, steps=STEPS, not_planned="| None | - |", exempt="| None | - |", parallel="yes", screens=SCREEN_ROWS):
    header = ["| Field | Value |", "| -- | -- |"]
    if parallel is not None:
        header += [f"| Parallel | {parallel} |", "| Default branch | main |"]
    return "\n".join([
        "# Notes - Plan", "", *header, "",
        "## Summary", "", "One phase.", "",
        "## Decisions", "", "None", "",
        "## Phases", "",
        "| Phase | Goal | Done when | Depends on |", "| -- | -- | -- | -- |",
        "| P1 | Save notes | a note is listed | - |",
        "| P2 | Show notes | the page lists them | P1 |", "",
        "## Tasks", "", "### P1: Save notes", "",
        "| ID | Task | Type | Owner | Depends on | Touches | Done when | Requirements |",
        "| -- | -- | -- | -- | -- | -- | -- | -- |", *rows, "",
        "### P2: Show notes", "",
        "| ID | Task | Type | Owner | Depends on | Touches | Done when | Requirements |",
        "| -- | -- | -- | -- | -- | -- | -- | -- |", *screens, "",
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
        (self.dir / "screen-map.md").write_text(MAP, encoding="utf-8")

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
                row = f"| T-005 | {task} | logic | agent | - | {files} | tests pass | - |"
                self.assert_fails(plan(ROWS + [row]), "must have Owner human")

    def test_listed_application_code_only_warns(self):
        row = "| T-005 | Show deployment status | logic | agent | - | src/status.py | tests pass | - |"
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


    # ----------------------------------------------------------------------------------- screens in the plan
    def test_every_screen_has_a_screen_task_after_its_contract(self):
        self.assert_fails(plan(screens=SCREEN_ROWS[:1]), "screen notes has no screen task")
        self.assert_fails(plan(screens=SCREEN_ROWS[1:2] ), "has no contract task")
        free = [SCREEN_ROWS[0], SCREEN_ROWS[1].replace("| T-010 |", "| - |")]
        self.assert_fails(plan(screens=free), "must depend on T-010")

    def test_a_screen_is_one_task_with_its_name_from_the_map(self):
        twice = SCREEN_ROWS + [SCREEN_ROWS[1].replace("T-011 | Screen", "T-013 | Screen")]
        self.assert_fails(plan(screens=twice), "already has a task")
        other = [SCREEN_ROWS[0], SCREEN_ROWS[1].replace("Screen: notes", "Build the notes page")]
        self.assert_fails(plan(screens=other), "a screen task reads 'Screen: <name>'")

    def test_wire_up_comes_after_the_screen_and_its_absence_is_a_warning(self):
        early = [*SCREEN_ROWS[:2], SCREEN_ROWS[2].replace("| T-011 |", "| - |")]
        self.assert_fails(plan(screens=early), "must depend on T-011")
        proc = self.check(plan(screens=SCREEN_ROWS[:2]))
        self.assertEqual(proc.returncode, 0, proc.stdout)
        self.assertIn("stays on sample data", proc.stdout)

    def test_a_plan_needs_its_screen_map(self):
        (self.dir / "screen-map.md").unlink()
        self.assert_fails(plan(), "no screen map")

    def test_the_old_task_types_are_refused(self):
        self.assert_fails(plan([ROWS[0].replace("| logic |", "| code |"), *ROWS[1:]]), "type must be one of")


class CheckScreenMap(unittest.TestCase):
    def check(self, text, spec=SPEC):
        with tempfile.TemporaryDirectory() as tmp:
            Path(tmp, "m.md").write_text(text, encoding="utf-8")
            Path(tmp, "spec.md").write_text(spec, encoding="utf-8")
            return subprocess.run([sys.executable, "-B", str(CHECK), "--screen-map", "m.md", "--spec", "spec.md"],
                                  cwd=tmp, capture_output=True, text=True)

    def test_a_good_map_passes(self):
        proc = self.check(MAP)
        self.assertEqual(proc.returncode, 0, proc.stdout)
        self.assertIn("1 screens", proc.stdout)

    def test_each_fault_is_named(self):
        for old, new, message in [
            ("| workspace |", "| saas |", "Product kind"),
            ("| notes | /", "| My Notes | /", "kebab-case"),
            ("| / |", "| notes |", "route starts with /"),
            ("| What have I written? | list", "| Notes | list", "exactly one question"),
            ("| list |", "| table |", "kind 'table'"),
            ("| app |", "| sidebar |", "shell is app or none"),
            ("empty, loading, error, filled", "empty", "always include filled"),
        ]:
            with self.subTest(new=new):
                proc = self.check(MAP.replace(old, new))
                self.assertEqual(proc.returncode, 1, proc.stdout)
                self.assertIn(message, proc.stdout)

    def test_a_template_is_one_of_the_kit_s_and_fits_the_shell(self):
        for old, new, message in [
            ("| list-table |", "| table |", "template 'table' is not one of"),
            ("| list-table |", "| settings |", "template 'settings' is not one of"),
            ("| list-table |", "| sign-in |", "the sign-in template has shell none"),
            ("| list-table | app |", "| list-table | none |", "the list-table template has shell app"),
        ]:
            with self.subTest(new=new):
                proc = self.check(MAP.replace(old, new))
                self.assertEqual(proc.returncode, 1, proc.stdout)
                self.assertIn(message, proc.stdout)
        for new in ("| - | app |", "| sign-in | none |"):
            with self.subTest(new=new):
                proc = self.check(MAP.replace("| list-table | app |", new))
                self.assertEqual(proc.returncode, 0, proc.stdout)

    def test_a_map_without_the_template_column_passes_with_a_warning(self):
        old = MAP.replace(" Template |", "").replace(" -------- |", "").replace(" list-table |", "")
        proc = self.check(old)
        self.assertEqual(proc.returncode, 0, proc.stdout)
        self.assertEqual(proc.stdout.count("no Template column"), 1, proc.stdout)

    def test_the_templates_are_the_kit_s(self):
        source = CHECK.read_text()
        listed = lambda name: re.findall(r'"([a-z0-9-]+)"', re.search("^" + name + r" = \((.*?)\)", source, re.S | re.M).group(1))
        kit = ROOT / "shared" / "kit" / "templates"
        folders = {d.name for d in kit.iterdir() if (d / "contract.ts").is_file()} - {"auth"}
        screens = {re.sub(r"(?<!^)(?=[A-Z])", "-", f.stem).lower() for f in (kit / "auth").glob("*.tsx") if not f.stem.endswith("Layout")}
        self.assertEqual(set(listed("AUTH_TEMPLATES")), screens)
        names = set(listed("TEMPLATES")) | screens
        self.assertEqual(names, folders | screens)
        table = (CHECK.parents[1] / "references" / "screen-templates.md").read_text()
        self.assertEqual(set(re.findall(r"^\| `([a-z0-9-]+)` \|", table, re.M)), names)

    def test_a_screen_of_the_spec_is_mapped_or_left_out_with_a_reason(self):
        spec = SPEC + "| Sign in | Can I get in? |\n"
        proc = self.check(MAP, spec)
        self.assertEqual(proc.returncode, 1, proc.stdout)
        self.assertIn("'Sign in' is not in the map", proc.stdout)
        left = self.check(MAP.replace("| None | - |", "| Sign in | single local user |"), spec)
        self.assertEqual(left.returncode, 0, left.stdout)

    def test_the_kinds_are_the_kit_s(self):
        source = CHECK.read_text()
        data = json.loads((ROOT / "shared" / "kit" / "kinds.json").read_text())
        listed = lambda name: re.findall(r'"([a-z-]+)"', re.search(name + r" = \((.*?)\)", source, re.S).group(1))
        self.assertEqual(listed("PRODUCT_KINDS"), list(data["kinds"]))
        deal = (ROOT / "shared" / "kit" / "scripts" / "deal.mjs").read_text()
        dealt = re.findall(r"'([a-z]+)'", re.search(r"const SCREENS = \[(.*?)\]", deal).group(1))
        self.assertEqual(listed("SCREEN_KINDS")[: len(dealt)], dealt)


if __name__ == "__main__":
    unittest.main()
