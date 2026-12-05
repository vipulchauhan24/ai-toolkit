"""Tests for scripts/sync_shared.py: the shared files are copied into the skills that use them, and a copy works where it lands.

The copies are made into a temporary plugin with every skill present, so the sets of the skills that are still to be written are
tested too. The scripts are then run from inside the skill that holds them: a script that needs a file the set leaves out fails here.

Run: python3 -m unittest scripts/tests/test_sync_shared.py -v
"""
import importlib.util
import json
import re
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SHARED = ROOT / "shared"
spec = importlib.util.spec_from_file_location("sync_shared", ROOT / "scripts" / "sync_shared.py")
sync = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sync)


def run(*args, cwd=None):
    return subprocess.run([str(a) for a in args], cwd=cwd, capture_output=True, text=True, timeout=240)


class Case(unittest.TestCase):
    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self._tmp.cleanup)
        self.skills = Path(self._tmp.name) / "skills"
        for name in sync.SKILLS:
            (self.skills / name).mkdir(parents=True)

    def main(self, *flags):
        return run("python3", ROOT / "scripts" / "sync_shared.py", "--shared", SHARED, "--skills", self.skills, "--active", "all", *flags)


class Copies(Case):
    def test_the_real_plugin_is_in_step_for_the_skills_that_are_active(self):
        done = run("python3", ROOT / "scripts" / "sync_shared.py", "--check")
        self.assertEqual(done.returncode, 0, done.stdout)

    def test_every_set_names_files_that_exist_in_shared(self):
        for name, files in sync.SETS.items():
            for source in files:
                path = SHARED / source
                self.assertTrue(path.is_dir() if source.endswith("/") else path.is_file(), f"{name}: shared/{source}")

    def test_every_skill_takes_sets_that_exist_and_active_skills_are_skills(self):
        for skill, (sets, _) in sync.SKILLS.items():
            for s in sets:
                self.assertIn(s, sync.SETS, f"{skill} takes {s}")
        self.assertTrue(set(sync.ACTIVE) <= set(sync.SKILLS))

    def test_writing_then_checking_is_clean_and_each_skill_gets_what_the_plan_gives_it(self):
        self.assertEqual(self.main().returncode, 0)
        done = self.main("--check")
        self.assertEqual(done.returncode, 0, done.stdout)
        gets = lambda skill: {p.relative_to(self.skills / skill).as_posix() for p in (self.skills / skill).rglob("*") if p.is_file()}
        self.assertTrue({"scripts/gate.mjs", "scripts/stacks.mjs", "scripts/copy_lint.py", "scripts/check_ui.mjs", "scripts/measure.mjs", "assets/quality-bar.json"} <= gets("orchestrator-chimp"))
        self.assertTrue({"scripts/copy_lint.py", "references/app-copy-rules.md"} <= gets("copywriter-chimp"))
        self.assertTrue({"scripts/deal.mjs", "scripts/lib/palette.mjs", "assets/kit/kinds.json", "assets/specimen/specimen.html", "scripts/specimen.mjs"} <= gets("designer-chimp"))
        ui = gets("ui-chimp")
        self.assertTrue({"scripts/add.mjs", "assets/kit/components/basic/Button.tsx", "assets/kit/packages.json", "references/steps.md", "references/critique.md", "references/recipes/index.md", "scripts/check_ui.mjs"} <= ui)
        self.assertNotIn("scripts/deal.mjs", ui)

    def test_a_copy_that_differs_or_is_missing_is_named_and_not_repaired_by_check(self):
        self.main()
        (self.skills / "coder-chimp" / "scripts" / "gate.mjs").write_text("changed")
        (self.skills / "coder-chimp" / "scripts" / "stacks.mjs").unlink()
        done = self.main("--check")
        self.assertEqual(done.returncode, 1)
        self.assertIn("coder-chimp/scripts/gate.mjs: differs", done.stdout)
        self.assertIn("coder-chimp/scripts/stacks.mjs: missing", done.stdout)
        self.assertEqual((self.skills / "coder-chimp" / "scripts" / "gate.mjs").read_text(), "changed")
        self.assertEqual(self.main().returncode, 0)
        self.assertEqual(self.main("--check").returncode, 0)

    def test_a_file_in_a_skill_that_is_not_a_copy_and_not_its_own_is_reported_and_kept(self):
        self.main()
        stray = self.skills / "designer-chimp" / "scripts" / "old.py"
        stray.write_text("x")
        done = self.main("--check")
        self.assertEqual(done.returncode, 1)
        self.assertIn("designer-chimp/scripts/old.py: left over", done.stdout)
        self.assertTrue(stray.exists())

    def test_a_skill_that_is_not_active_is_left_alone(self):
        (self.skills / "ui-chimp" / "scripts").mkdir()
        (self.skills / "ui-chimp" / "scripts" / "mine.py").write_text("x")
        done = run("python3", ROOT / "scripts" / "sync_shared.py", "--shared", SHARED, "--skills", self.skills, "--active", "copywriter-chimp")
        self.assertEqual(done.returncode, 0)
        self.assertEqual(sorted(p.name for p in (self.skills / "ui-chimp" / "scripts").iterdir()), ["mine.py"])

    def test_an_unknown_skill_and_a_missing_source_are_errors(self):
        self.assertEqual(run("python3", ROOT / "scripts" / "sync_shared.py", "--active", "no-such-chimp").returncode, 1)
        empty = Path(self._tmp.name) / "empty-shared"
        empty.mkdir()
        done = run("python3", ROOT / "scripts" / "sync_shared.py", "--shared", empty, "--skills", self.skills, "--active", "copywriter-chimp")
        self.assertEqual(done.returncode, 1)
        self.assertIn("does not exist", done.stdout)


class ACopyWorksWhereItLands(Case):
    """Each script is run from inside the skill that holds it, with only what the skill holds."""

    def setUp(self):
        super().setUp()
        self.assertEqual(self.main().returncode, 0)
        self.work = Path(self._tmp.name) / "work"
        self.work.mkdir()

    def test_every_relative_import_of_every_copied_script_is_in_the_same_skill(self):
        for skill in sync.SKILLS:
            for script in (self.skills / skill / "scripts").rglob("*.mjs"):
                text = script.read_text()
                for spec_ in re.findall(r"""(?:import|export)\s[^'"]*?from\s*["'](\.[^"']+)["']|import\s*["'](\.[^"']+)["']""", text):
                    target = (script.parent / (spec_[0] or spec_[1])).resolve()
                    self.assertTrue(target.is_file(), f"{skill}/{script.relative_to(self.skills / skill)} imports {spec_}")

    def test_designer_deals_a_look_and_puts_it_on_the_specimen(self):
        scripts = self.skills / "designer-chimp" / "scripts"
        kinds = json.loads((SHARED / "kit" / "kinds.json").read_text())["kinds"]
        project = self.work / "p"
        project.mkdir()
        history = self.work / "h.json"
        self.assertEqual(run("node", scripts / "deal.mjs", "--kind", next(iter(kinds)), "--seed", "5", "--project", project, "--history", history).returncode, 0)
        done = run("node", scripts / "deal.mjs", "--pick", "1", "--project", project, "--history", history)
        self.assertEqual(done.returncode, 0, done.stderr)
        done = run("node", scripts / "specimen.mjs", "--tokens", project / "styles" / "kit" / "tokens.css", "--out", self.work / "out")
        self.assertEqual(done.returncode, 0, done.stderr)
        self.assertTrue((self.work / "out" / "look.css").is_file())

    def test_ui_chimp_adds_a_part_and_checks_the_project_with_no_browser(self):
        scripts = self.skills / "ui-chimp" / "scripts"
        project = self.work / "p"
        project.mkdir()
        done = run("node", scripts / "add.mjs", "AppShell", "StatusPill", "--project", project, "--json")
        self.assertEqual(done.returncode, 0, done.stderr)
        self.assertIn("pnpm add" if (project / "pnpm-lock.yaml").exists() else "npm install", json.loads(done.stdout)["install"])
        self.assertTrue((project / "components" / "kit" / "structure" / "AppShell.tsx").is_file())
        check = run("node", scripts / "check_ui.mjs", "--project", project, "--json")
        faults = {f["check"] for f in json.loads(check.stdout)["faults"]}
        self.assertEqual(faults, {"tokens"}, "the parts are unchanged; only the dealt tokens are missing")

    def test_the_copy_lint_runs_from_a_skill_and_finds_its_rules_file(self):
        scripts = self.skills / "copywriter-chimp" / "scripts"
        screen = self.work / "screen.md"
        screen.write_text("| State | Where | Kind | Text |\n| ----- | ----- | ---- | ---- |\n| all | Page title | title | Create |\n| all | Action | button | Submit |\n")
        done = run("python3", scripts / "copy_lint.py", screen)
        self.assertEqual(done.returncode, 1)
        self.assertIn("Instead: A verb and its object", done.stdout)

    def test_the_gate_and_its_stack_reader_run_from_a_skill(self):
        scripts = self.skills / "coder-chimp" / "scripts"
        project = self.work / "p"
        project.mkdir()
        (project / "package.json").write_text(json.dumps({"dependencies": {"next": "16.0.0", "react": "19.0.0"}}))
        done = run("node", scripts / "gate.mjs", "status", "--project", project)
        self.assertIn(done.returncode, (0, 1, 2), done.stderr)
        self.assertNotIn("Cannot find module", done.stderr)

    def test_the_browser_check_starts_from_a_skill_without_missing_a_file(self):
        scripts = self.skills / "ui-chimp" / "scripts"
        page = self.work / "page.html"
        page.write_text('<!doctype html><html lang="en"><head><meta charset="utf-8"><title>x</title></head><body><main><h1>Overview</h1></main></body></html>')
        done = run("node", scripts / "check_ui.mjs", page, "--widths", "1440", "--themes", "light", "--screen", "--no-speed")
        self.assertNotIn("Cannot find module", done.stderr + done.stdout)
        self.assertIn(done.returncode, (0, 1, 3), done.stderr)


if __name__ == "__main__":
    unittest.main()
