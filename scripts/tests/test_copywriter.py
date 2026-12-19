"""Tests for copywriter-chimp: its templates, and the copy lint run from inside the skill against a screen map.

Run: python3 -m unittest scripts/tests/test_copywriter.py -v
"""
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SKILL = ROOT / "plugin" / "skills" / "copywriter-chimp"
LINT = SKILL / "scripts" / "copy_lint.py"

MAP = """# M

| Field | Value |
| ----- | ----- |
| Product kind | finance |

## Screens

| Screen | Route | One question | Kind | Shell | States | Cases |
| ------ | ----- | ------------ | ---- | ----- | ------ | ----- |
| invoices | / | Which invoices are late? | list | app | empty, loading, error, filled | - |
| profile | /profile | Who am I here? | settings | app | filled | - |
"""


def filled(template, values):
    for old, new in values.items():
        assert old in template, old
        template = template.replace(old, new)
    return template


class Copy(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.dir = Path(tmp.name)
        (self.dir / "map.md").write_text(MAP)
        (self.dir / "copy").mkdir()
        terms = filled((SKILL / "references" / "terms-template.md").read_text(), {
            "<the product's word for a thing>": "invoice", "<words that must not be used for it>": "bill",
            "<what it names, one meaning>": "A request for payment",
            "<names written as they are, such as the product's name, or delete this line>": "Ledgerline"})
        (self.dir / "copy" / "terms.md").write_text(terms)
        self.screen = filled((SKILL / "references" / "screen-copy-template.md").read_text(), {
            "<screen name>": "invoices", "<a noun>": "Invoices", "<verb and object>": "New invoice",
            "| empty | <block> | empty | <what is missing and what to do> |": "| empty | List | empty | No invoices yet. Create your first one. |",
            "| error | <block> | error | <what happened and what to do> |": "| error | List | error | The invoices could not be loaded. Reload the page to try again. |",
            "| filled | <where> | <label, helper, success, toast, confirm, body> | <text> |": "| filled | Total | label | Amount due |"})
        self.profile = "| State | Where | Kind | Text |\n| ----- | ----- | ---- | ---- |\n| all | Page title | title | Profile |\n"

    def lint(self, invoices=None, profile=True):
        (self.dir / "copy" / "invoices.md").write_text(invoices or self.screen)
        if profile:
            (self.dir / "copy" / "profile.md").write_text(self.profile)
        done = subprocess.run([sys.executable, "-B", str(LINT), "copy", "--map", "map.md", "--json"], cwd=self.dir, capture_output=True, text=True)
        self.assertIn(done.returncode, (0, 1), done.stderr)
        return done.returncode, {(Path(f["file"]).name, f["rule"], f["level"]) for f in json.loads(done.stdout)["faults"]}

    def test_the_filled_templates_pass(self):
        code, faults = self.lint()
        self.assertEqual(code, 0, faults)
        self.assertFalse([f for f in faults if f[1].startswith("map-")], faults)

    def test_a_screen_of_the_map_with_no_copy_file_fails(self):
        code, faults = self.lint(profile=False)
        self.assertEqual(code, 1)
        self.assertIn(("map.md", "map-screen", "FAIL"), faults)

    def test_a_state_of_the_map_with_no_words_fails(self):
        without = "\n".join(l for l in self.screen.splitlines() if "| error |" not in l) + "\n"
        code, faults = self.lint(without)
        self.assertEqual(code, 1)
        self.assertIn(("invoices.md", "map-state", "FAIL"), faults)

    def test_a_file_that_is_no_screen_of_the_map_warns(self):
        (self.dir / "copy" / "ghost.md").write_text(self.profile)
        code, faults = self.lint()
        self.assertEqual(code, 0, faults)
        self.assertIn(("ghost.md", "map-screen", "WARN"), faults)

    def test_the_skill_writes_application_copy_only(self):
        text = (SKILL / "SKILL.md").read_text()
        self.assertIn("Not for landing or marketing pages", text)
        self.assertRegex(text, r'version: "1\.0\.\d+"')
        self.assertEqual(sorted(p.name for p in (SKILL / "references").iterdir()), ["app-copy-rules.md", "screen-copy-template.md", "terms-template.md"])
        self.assertEqual([p.name for p in (SKILL / "scripts").glob("*.py")], ["copy_lint.py"])


if __name__ == "__main__":
    unittest.main()
