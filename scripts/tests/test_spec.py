"""Tests for spec-chimp: the SaaS spec template and its check, and the hand-over of its screens to the screen map.

Run: python3 -m unittest scripts/tests/test_spec.py -v
"""
import re
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SKILL = ROOT / "plugin" / "skills" / "spec-chimp"
CHECK = SKILL / "scripts" / "check_spec.py"
TEMPLATE = (SKILL / "references" / "spec-template.md").read_text()
PLAN_CHECK = ROOT / "plugin" / "skills" / "planner-chimp" / "scripts" / "check_plan.py"

ROWS = {
    "| FR-001 |": "| FR-001 | When a person saves an invoice, the system shall store it. | must | Given a draft, when saved, then it is listed. | G-1 |",
    "| EC-1 |": "| EC-1 | No invoices yet | The list says so | FR-001 |",
    "| Q-1 |": "| Q-1 | None | - | - | - |",
    "| <name> |": "| Invoices | Which invoices are late? | owner | invoice | open one | none yet |",
}


def filled():
    lines = []
    for line in TEMPLATE.splitlines():
        row = next((v for k, v in ROWS.items() if line.startswith(k)), None)
        lines.append(row if row else re.sub(r"<[A-Za-z\"][^<>\n]*>", "stated", line))
    return "\n".join(lines) + "\n"


def check(text):
    with tempfile.TemporaryDirectory() as tmp:
        Path(tmp, "spec.md").write_text(text)
        return subprocess.run([sys.executable, "-B", str(CHECK), "spec.md"], cwd=tmp, capture_output=True, text=True)


class Spec(unittest.TestCase):
    def assert_fails(self, old, new, message):
        text = filled()
        self.assertIn(old, text)
        done = check(text.replace(old, new, 1))
        self.assertEqual(done.returncode, 1, done.stdout)
        self.assertIn(message, done.stdout)

    def test_a_filled_spec_passes(self):
        done = check(filled())
        self.assertEqual(done.returncode, 0, done.stdout)
        self.assertIn("1 screens, 0 open questions", done.stdout)

    def test_the_template_itself_does_not_pass(self):
        self.assertEqual(check(TEMPLATE).returncode, 1)

    def test_a_screen_asks_exactly_one_question(self):
        self.assert_fails("Which invoices are late?", "Which are late? Who owes?", "asks more than one question")
        self.assert_fails("| Which invoices are late? |", "|  |", "needs the one question")

    def test_a_screen_listed_twice_and_no_screen_at_all_fail(self):
        row = ROWS["| <name> |"]
        self.assert_fails(row, row + "\n" + row, "listed twice")
        self.assert_fails(row + "\n", "", "no screen is listed")

    def test_missing_headings_ids_priorities_and_bare_undecided_fail(self):
        self.assert_fails("## 6. Technical choices", "## 6. Tech", "missing heading")
        self.assert_fails("| must |", "| high |", "priority must be")
        self.assert_fails("The list says so", "Undecided", 'bare "Undecided"')
        self.assert_fails("| The list says so | FR-001 |", "| The list says so | FR-009 |", "FR-009 is used but not defined")

    def test_the_planner_reads_the_spec_s_screens(self):
        screen_map = ("# M\n\n| Field | Value |\n| - | - |\n| Product kind | finance |\n\n## Screens\n\n"
                      "| Screen | Route | One question | Kind | Shell | States | Cases |\n| - | - | - | - | - | - | - |\n"
                      "| overview | / | Did the money come in? | overview | app | empty, loading, error, filled | - |\n")
        with tempfile.TemporaryDirectory() as tmp:
            Path(tmp, "spec.md").write_text(filled())
            Path(tmp, "map.md").write_text(screen_map)
            done = subprocess.run([sys.executable, "-B", str(PLAN_CHECK), "--screen-map", "map.md", "--spec", "spec.md"],
                                  cwd=tmp, capture_output=True, text=True)
        self.assertEqual(done.returncode, 1, done.stdout)
        self.assertIn("'Invoices' is not in the map", done.stdout)

    def test_the_skill_is_for_saas_applications_only(self):
        text = (SKILL / "SKILL.md").read_text()
        self.assertIn("SaaS web application", text)
        self.assertIn("SaaS web applications only", text)
        self.assertNotIn("type-guide", text)
        self.assertRegex(text, r'version: "1\.0\.\d+"')


if __name__ == "__main__":
    unittest.main()
