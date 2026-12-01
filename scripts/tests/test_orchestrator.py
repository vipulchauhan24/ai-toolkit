"""Tests for the orchestrator-chimp scripts and the improver-chimp feedback collector.

Run: python3 -m unittest scripts/tests/test_orchestrator.py -v
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SKILL = ROOT / "plugin" / "skills" / "orchestrator-chimp"
TEMPLATE = SKILL / "assets" / "project-input-template.md"
COLLECT = ROOT / ".claude" / "skills" / "improver-chimp" / "scripts" / "collect_feedback.py"
GIT_ENV = {**os.environ, "GIT_AUTHOR_NAME": "t", "GIT_AUTHOR_EMAIL": "t@example.com",
           "GIT_COMMITTER_NAME": "t", "GIT_COMMITTER_EMAIL": "t@example.com", "GIT_CONFIG_GLOBAL": os.devnull}


def run(*args, cwd):
    return subprocess.run([sys.executable, "-B", *map(str, args)], cwd=cwd, capture_output=True, text=True, env=GIT_ENV)


class CheckInput(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.dir = Path(tmp.name)

    def check(self, *edits):
        text = TEMPLATE.read_text(encoding="utf-8")
        text = text.replace("| Name | |", "| Name | shop |").replace("| Source | |", "| Source | brief.md |")
        for old, new in edits:
            self.assertIn(old, text)
            text = text.replace(old, new)
        (self.dir / "in.md").write_text(text, encoding="utf-8")
        proc = run(SKILL / "scripts" / "check_input.py", "in.md", "--json", cwd=self.dir)
        return proc.returncode, json.loads(proc.stdout)

    def test_blank_template_needs_name_and_source(self):
        shutil.copy(TEMPLATE, self.dir / "in.md")
        proc = run(SKILL / "scripts" / "check_input.py", "in.md", cwd=self.dir)
        self.assertEqual(proc.returncode, 1)
        self.assertIn("Name is empty", proc.stdout)

    def test_filled_template_uses_standard_profile(self):
        code, data = self.check()
        self.assertEqual(code, 0, data["errors"])
        self.assertNotIn("Architecture", data["stages"])
        self.assertIn("Build", data["stages"])
        self.assertIn("Motion", data["stages"])
        self.assertFalse(data["parallel"])

    def test_quick_profile_needs_tasks(self):
        code, data = self.check(("| Profile | standard |", "| Profile | quick |"))
        self.assertEqual(code, 1)
        self.assertTrue(any("Quick tasks" in e for e in data["errors"]))
        code, data = self.check(("| Profile | standard |", "| Profile | quick |"),
                                ("| T-001 | | | |", "| T-001 | Add a footer | src/footer.tsx | it shows |"))
        self.assertEqual(code, 0, data["errors"])
        self.assertEqual(data["quick_tasks"][0]["task"], "Add a footer")

    def test_parallel_needs_a_plan(self):
        code, data = self.check(("| Profile | standard |", "| Profile | quick |"),
                                ("| T-001 | | | |", "| T-001 | Add a footer | | |"),
                                ("| Parallel branches | no |", "| Parallel branches | yes |"))
        self.assertEqual(code, 1)
        self.assertTrue(any("Parallel branches needs the Plan stage" in e for e in data["errors"]))

    def test_custom_stages_must_fit_together(self):
        code, data = self.check(("| Profile | standard |", "| Profile | custom |"),
                                ("| Plan | yes |", "| Plan | no |"))
        self.assertEqual(code, 1)
        self.assertTrue(any("Plan review needs the Plan stage" in e for e in data["errors"]))

    def test_design_and_copy_come_before_plan(self):
        stages = self.check()[1]["stages"]
        self.assertLess(stages.index("Design"), stages.index("Plan"))
        self.assertLess(stages.index("Copy"), stages.index("Plan"))

    def test_run_mode(self):
        code, data = self.check()
        self.assertEqual(data["run_mode"], "auto")
        code, data = self.check(("| Run mode | auto |", "| Run mode | manual |"))
        self.assertEqual((code, data["run_mode"]), (0, "manual"))
        code, data = self.check(("| Run mode | auto |", "| Run mode | fast |"))
        self.assertEqual(code, 1)

    def test_bad_values(self):
        code, data = self.check(("| Max agents at once | 2 |", "| Max agents at once | 9 |"))
        self.assertEqual(code, 1)


@unittest.skipUnless(shutil.which("git"), "git is not installed")
class GitState(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.dir = Path(tmp.name)

    def git(self, *args):
        subprocess.run(["git", *args], cwd=self.dir, check=True, capture_output=True, env=GIT_ENV)

    def state(self, *args):
        return run(SKILL / "scripts" / "git_state.py", *args, "--path", self.dir, cwd=self.dir)

    def repo(self):
        self.git("init", "-q", "-b", "main")
        (self.dir / "a.txt").write_text("a\n", encoding="utf-8")
        self.git("add", "-A")
        self.git("commit", "-q", "-m", "first")

    def branch(self, name, file):
        self.git("switch", "-q", "-c", name, "main")
        (self.dir / file).write_text(name + "\n", encoding="utf-8")
        self.git("add", "-A")
        self.git("commit", "-q", "-m", name)
        self.git("switch", "-q", "main")

    def test_not_a_repository(self):
        proc = self.state("info")
        self.assertEqual(proc.returncode, 1)
        self.assertIn("NOT A GIT REPOSITORY", proc.stdout)

    def test_info_finds_the_default_branch(self):
        self.repo()
        data = json.loads(self.state("info", "--json").stdout)
        self.assertEqual(data["default"], "main")
        self.assertTrue(data["clean"])

    def test_ready_waits_for_merge_and_clean_tree(self):
        self.repo()
        self.branch("coder/T-001", "b.txt")
        proc = self.state("ready", "--base", "main", "--branches", "coder/T-001")
        self.assertEqual(proc.returncode, 1)
        self.assertIn("not merged", proc.stdout)
        self.git("merge", "-q", "--no-edit", "coder/T-001")
        self.assertEqual(self.state("ready", "--base", "main", "--branches", "coder/T-001").returncode, 0)
        (self.dir / "a.txt").write_text("changed\n", encoding="utf-8")
        proc = self.state("ready", "--base", "main")
        self.assertIn("uncommitted changes", proc.stdout)

    def test_ready_needs_the_base_branch_checked_out(self):
        self.repo()
        self.git("switch", "-q", "-c", "other")
        self.assertIn("not main", self.state("ready", "--base", "main").stdout)

    def test_merge_order_reports_shared_files(self):
        self.repo()
        self.branch("coder/T-002", "shared.txt")
        self.branch("coder/T-003", "shared.txt")
        self.branch("coder/T-004", "c.txt")
        proc = self.state("merge-order", "--base", "main", "--branches", "coder/T-002", "coder/T-003", "coder/T-004")
        self.assertIn("MAY CONFLICT: coder/T-002 and coder/T-003", proc.stdout)
        lines = [l for l in proc.stdout.splitlines() if l[:2] in ("1.", "2.", "3.")]
        self.assertTrue(lines[-1].startswith("3. coder/T-004"))


class CollectFeedback(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.dir = Path(tmp.name)

    def write(self, name, text):
        (self.dir / name).write_text(text, encoding="utf-8")

    def test_orchestrator_template_is_valid_feedback(self):
        template = (SKILL / "references" / "feedback-template.md").read_text(encoding="utf-8")
        filled = template.replace(
            "| Kind | failed / wrong output / check misfired / user correction / rule broken / plan conflict / token use |",
            "| Kind | check misfired |").replace("| Severity | high / medium / low |", "| Severity | medium |")
        self.write("2026-11-28-coder-chimp-sort.md", filled)
        proc = run(COLLECT, ".", "--json", cwd=self.dir)
        self.assertEqual(proc.returncode, 0, proc.stdout)
        data = json.loads(proc.stdout)
        self.assertEqual(data["groups"]["coder-chimp"][0]["kind"], "check misfired")

    def test_token_use_is_accepted(self):
        self.write("2026-11-28-orchestrator-chimp-tokens.md",
                   "# Feedback: token use\n\n| Field | Value |\n| -- | -- |\n| Skill | orchestrator-chimp |\n"
                   "| Skill version | unknown |\n| Plugin version | unknown |\n| Date | 2026-11-28 |\n"
                   "| Stage | Retrospective |\n| Kind | token use |\n| Severity | low |\n\n"
                   "## What went wrong\n\nHelpers re-read the plan.\n")
        proc = run(COLLECT, ".", "--json", cwd=self.dir)
        self.assertEqual(proc.returncode, 0, proc.stdout)
        data = json.loads(proc.stdout)
        self.assertEqual(data["groups"]["orchestrator-chimp"][0]["kind"], "token use")

    def test_invalid_and_handled(self):
        self.write("bad.md", "# Notes\n\nnothing\n")
        proc = run(COLLECT, ".", cwd=self.dir)
        self.assertEqual(proc.returncode, 1)
        self.assertIn("INVALID", proc.stdout)
        good = ("# Feedback: x\n\n| Field | Value |\n| -- | -- |\n| Skill | spec-chimp |\n| Skill version | unknown |\n"
                "| Plugin version | unknown |\n| Date | 2026-11-28 |\n| Stage | Spec |\n| Kind | failed |\n| Severity | high |\n\n"
                "## What went wrong\n\nIt stopped.\n")
        (self.dir / "bad.md").unlink()
        self.write("2026-11-28-spec-chimp-stop.md", good)
        ledger = self.dir / "handled.md"
        ledger.write_text("- `2026-11-28-spec-chimp-stop` (2026-11-29)\n", encoding="utf-8")
        proc = run(COLLECT, ".", "--handled", ledger, cwd=self.dir)
        self.assertIn("0 open", proc.stdout)
        self.assertIn("1 already handled", proc.stdout)


if __name__ == "__main__":
    unittest.main()
