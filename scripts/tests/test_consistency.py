"""Tests for scripts/check_consistency.py: retired terms found nowhere, and one owner per job.

The checks run on temporary trees, so they are proved to find what they should; and on the real plugin, where only the rows whose
rewrite is done are enforced and the others are reported as pending.

Run: python3 -m unittest scripts/tests/test_consistency.py -v
"""
import importlib.util
import json
import re
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SCRIPT = ROOT / "scripts" / "check_consistency.py"
spec = importlib.util.spec_from_file_location("check_consistency", SCRIPT)
cc = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cc)

DATA = json.loads((ROOT / "scripts" / "consistency.json").read_text())


def skill(root, name, description):
    folder = root / "plugin" / "skills" / name
    folder.mkdir(parents=True, exist_ok=True)
    (folder / "SKILL.md").write_text(f"---\nname: {name}\ndescription: >-\n  {description}\n---\n\n# {name}\n")


class Tree(unittest.TestCase):
    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self._tmp.cleanup)
        self.root = Path(self._tmp.name)


class Retired(Tree):
    row = {"pattern": "old-skill", "why": "deleted"}

    def test_a_retired_term_is_found_with_its_file_and_line(self):
        (self.root / "README.md").write_text("one\nuse old-skill here\n")
        found = cc.scan_retired(self.root, [self.row])
        self.assertEqual([(f, n) for _, f, n, _ in found], [("README.md", 2)])

    def test_the_places_it_looks_are_the_plugin_and_its_docs(self):
        (self.root / "plugin" / "skills" / "a").mkdir(parents=True)
        (self.root / "plugin" / "skills" / "a" / "SKILL.md").write_text("old-skill\n")
        (self.root / "docs").mkdir()
        (self.root / "docs" / "guide.md").write_text("old-skill\n")
        (self.root / "gallery").mkdir()
        (self.root / "gallery" / "notes.md").write_text("old-skill\n")
        (self.root / ".agent").mkdir()
        (self.root / ".agent" / "plan.md").write_text("old-skill\n")
        found = sorted(f for _, f, _, _ in cc.scan_retired(self.root, [self.row]))
        self.assertEqual(found, ["docs/guide.md", "plugin/skills/a/SKILL.md"])

    def test_an_exception_and_a_case_flag_are_honoured(self):
        (self.root / "plugin" / "skills" / "keeps").mkdir(parents=True)
        (self.root / "plugin" / "skills" / "keeps" / "a.md").write_text("OLD-SKILL\n")
        (self.root / "README.md").write_text("OLD-SKILL\n")
        row = {"pattern": "old-skill", "why": "x", "ignore_case": True, "except": ["plugin/skills/keeps/"]}
        self.assertEqual([f for _, f, _, _ in cc.scan_retired(self.root, [row])], ["README.md"])

    def test_nothing_found_in_a_clean_tree(self):
        (self.root / "README.md").write_text("fine\n")
        self.assertEqual(cc.scan_retired(self.root, [self.row]), [])


class Owners(Tree):
    row = {"job": "writes the specification", "owner": "spec-chimp", "marker": "writes a complete specification"}

    def test_one_owner_who_says_so_is_right(self):
        skill(self.root, "spec-chimp", "Writes a complete specification for a project. Not for plans.")
        skill(self.root, "planner-chimp", "Turns a spec into a build plan.")
        self.assertEqual(cc.check_owners(self.root / "plugin" / "skills", [self.row]), [])

    def test_an_owner_that_does_not_say_it_is_named(self):
        skill(self.root, "spec-chimp", "Does something else.")
        problems = cc.check_owners(self.root / "plugin" / "skills", [self.row])
        self.assertEqual([(s, w) for _, s, w in problems], [("spec-chimp", 'does not say it does "writes the specification"')])

    def test_a_second_skill_that_claims_the_job_is_named(self):
        skill(self.root, "spec-chimp", "Writes a complete specification.")
        skill(self.root, "planner-chimp", "Writes a complete specification and then a plan.")
        problems = cc.check_owners(self.root / "plugin" / "skills", [self.row])
        self.assertEqual([s for _, s, _ in problems], ["planner-chimp"])

    def test_the_not_for_clause_is_what_a_skill_disowns_not_what_it_claims(self):
        skill(self.root, "spec-chimp", "Writes a complete specification.")
        skill(self.root, "planner-chimp", "Builds the plan. Not for writing a complete specification (use spec-chimp).")
        self.assertEqual(cc.check_owners(self.root / "plugin" / "skills", [self.row]), [])

    def test_an_owner_that_is_not_in_the_plugin_is_named(self):
        skill(self.root, "planner-chimp", "Builds the plan.")
        problems = cc.check_owners(self.root / "plugin" / "skills", [self.row])
        self.assertEqual([w for _, _, w in problems], ["is not a skill in the plugin"])


class Real(unittest.TestCase):
    def test_every_row_says_why_and_in_which_milestone_it_becomes_true(self):
        for row in DATA["retired"] + DATA["owners"]:
            self.assertRegex(row["after"], r"^P[23]-M[1-8]$")
            self.assertTrue(row.get("why") or row.get("job"))
            self.assertIsInstance(row["enforced"], bool)

    def test_every_enforced_row_holds_in_the_plugin_today(self):
        self.assertEqual(cc.main([]), 0)

    def test_no_row_waits_for_a_rewrite_any_more(self):
        waiting = [(r.get("pattern") or r["job"]) for r in DATA["retired"] + DATA["owners"] if not r["enforced"]]
        self.assertEqual(waiting, [])

    def test_the_owners_are_skills_of_the_plugin_or_skills_still_to_be_written(self):
        existing = {p.parent.name for p in (ROOT / "plugin" / "skills").glob("*/SKILL.md")}
        for row in DATA["owners"]:
            self.assertTrue(row["owner"] in existing or not row["enforced"], row["owner"])

    def test_one_job_has_one_owner_and_one_owner_may_have_several_jobs_only_once_each(self):
        jobs = [r["job"] for r in DATA["owners"]]
        self.assertEqual(len(jobs), len(set(jobs)))


class Versions(unittest.TestCase):
    def test_the_plugin_has_one_version_everywhere(self):
        version = json.loads((ROOT / "plugin" / ".claude-plugin" / "plugin.json").read_text())["version"]
        self.assertEqual(json.loads((ROOT / ".claude-plugin" / "marketplace.json").read_text())["plugins"][0]["version"], version)
        self.assertIn(f"Version: {version}", (ROOT / "README.md").read_text())

    def test_the_rewritten_skills_are_at_1_0_something(self):
        for name in ("orchestrator", "spec", "planner", "copywriter", "designer", "ui", "coder"):
            with self.subTest(skill=name):
                self.assertRegex((ROOT / "plugin" / "skills" / f"{name}-chimp" / "SKILL.md").read_text(), r'version: "1\.0\.\d+"')


if __name__ == "__main__":
    unittest.main()
