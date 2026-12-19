"""The planted fault test for the finish gate (plan section 2.2).

Each test copies a small test project, plants one fault in the copy, arms the gate and runs the hook exactly
as Claude Code runs it: the command from the skill frontmatter, started by a shell, with Claude Code's JSON
message on its input and an answer on its output.

Faults 1, 2, 6 to 11 need no browser and are tested here. Faults 3, 4 and 5 are faults of a screen and need a browser:
they are in test_screen_gate.py.

The Node.js test project needs its dependencies once. If they are missing the first test run installs them
with `npm ci` in scripts/tests/fixtures/node-app (the lockfile is committed).

Run: python3 -m unittest scripts/tests/test_gate.py -v
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
GATE = ROOT / "shared" / "gate" / "gate.mjs"
STACKS = ROOT / "shared" / "gate" / "stacks.mjs"
FIXTURES = Path(__file__).resolve().parent / "fixtures"
NODE_APP = FIXTURES / "node-app"
PYTHON_APP = FIXTURES / "python-app"

# The command that goes in the frontmatter of the skills that build, character for character.
HOOK_COMMAND = (
    'test -f "$CLAUDE_PROJECT_DIR/.agent/gate/gate.mjs" || exit 0; '
    'exec node "$CLAUDE_PROJECT_DIR/.agent/gate/gate.mjs" stop'
)


def node(*args, cwd=None, stdin=None):
    return subprocess.run(["node", *map(str, args)], cwd=cwd, input=stdin, capture_output=True, text=True, timeout=240)


def install_dependencies(folder):
    if (folder / "node_modules").is_dir():
        return
    print(f"\ninstalling the test project's dependencies in {folder} (once)", file=sys.stderr)
    done = subprocess.run(
        ["npm", "ci", "--ignore-scripts", "--no-audit", "--no-fund"], cwd=folder, capture_output=True, text=True, timeout=600
    )
    if done.returncode != 0:
        raise RuntimeError(f"npm ci failed in {folder}:\n{done.stdout}\n{done.stderr}")


class GateCase(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        for tool in ("node", "bash", "npm"):
            if shutil.which(tool) is None:
                raise unittest.SkipTest(f"{tool} is missing: set it up first (setup-chimp lists what the skills need)")
        install_dependencies(NODE_APP)

    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.tmp = Path(tmp.name)

    # ---------------------------------------------------------------------------------------- projects
    def project(self, fixture=NODE_APP, arm=True, mode="auto", rounds=3, checks=True):
        """A temporary copy of a test project, with the gate armed unless told not to."""
        dest = self.tmp / "project"
        shutil.copytree(fixture, dest, ignore=shutil.ignore_patterns("node_modules", "dist"))
        if (fixture / "node_modules").is_dir():
            (dest / "node_modules").symlink_to(fixture / "node_modules", target_is_directory=True)
        (dest / ".agent").mkdir()
        if checks and (dest / "checks.sh").exists():
            shutil.copy(dest / "checks.sh", dest / ".agent" / "checks.sh")
        if arm:
            done = node(GATE, "arm", "--folder", dest, "--mode", mode, "--rounds", rounds)
            self.assertEqual(done.returncode, 0, done.stdout + done.stderr)
        return dest

    def hook(self, project, cwd=None, active=False):
        """Runs the Stop hook as Claude Code does. Returns (exit code, the answer as JSON or None, raw stdout)."""
        message = {
            "session_id": "test-session",
            "transcript_path": str(self.tmp / "transcript.jsonl"),
            "cwd": str(cwd or project),
            "hook_event_name": "Stop",
            "stop_hook_active": active,
            "last_assistant_message": "Done.",
            "background_tasks": [],
            "session_crons": [],
        }
        env = {**os.environ, "CLAUDE_PROJECT_DIR": str(project)}
        done = subprocess.run(
            ["sh", "-c", HOOK_COMMAND], cwd=cwd or project, env=env, input=json.dumps(message), capture_output=True, text=True, timeout=300
        )
        out = done.stdout.strip()
        return done.returncode, (json.loads(out) if out else None), out

    def result(self, project):
        return json.loads((project / ".agent" / "gate" / "result.json").read_text())

    def build(self, project):
        return json.loads((project / ".agent" / "gate" / "build.json").read_text())

    # ------------------------------------------------------------------------------------ planted faults
    def plant_failing_test(self, project):
        path = project / "src" / "index.test.ts"
        path.write_text(path.read_text().replace("toBe(350)", "toBe(351)"))

    def plant_type_error(self, project):
        path = project / "src" / "index.ts"
        path.write_text(path.read_text().replace("let sum = 0;", 'let sum: number = "zero";'))

    def fix(self, project):
        (project / "src" / "index.test.ts").write_text((NODE_APP / "src" / "index.test.ts").read_text())
        (project / "src" / "index.ts").write_text((NODE_APP / "src" / "index.ts").read_text())

    def write_record(self, project, text, name="T-001.md"):
        folder = project / ".agent" / "build" / "plan"
        folder.mkdir(parents=True, exist_ok=True)
        (folder / name).write_text(text)

    RECORD = "# T-001: Add the total\n\n| Field | Value |\n| ----- | ----- |\n| Status | done |\n\n## Result\n\n{result}\n"


class Tiers(GateCase):
    """The fast tier leaves out the build, the end-to-end tests and the screens. The full tier, which is the default, runs
    everything. A fast run is never taken for a full one."""

    def plant_build_only_fault(self, project):
        """The build config finds no file to build: `tsc --noEmit` (the type check) is fine, `tsc -p tsconfig.build.json` fails."""
        path = project / "tsconfig.build.json"
        path.write_text(path.read_text().replace('"exclude"', '"include": ["nothing/**/*"],\n  "exclude"'))

    def test_a_fault_only_the_build_sees_is_missed_by_a_fast_run_and_found_by_a_full_run(self):
        project = self.project()
        self.plant_build_only_fault(project)
        fast = node(GATE, "run", "--fast", "--folder", project)
        self.assertEqual(fast.returncode, 0, fast.stdout)
        self.assertIn("GATE: PASS (fast tier", fast.stdout)
        self.assertEqual(self.result(project)["tier"], "fast")
        self.assertEqual(self.build(project)["history"][-1]["tier"], "fast")
        full = node(GATE, "run", "--full", "--folder", project)
        self.assertEqual(full.returncode, 1, full.stdout)
        self.assertIn("GATE: FAIL", full.stdout)
        self.assertNotIn("fast tier", full.stdout.splitlines()[-1])
        self.assertEqual(self.result(project)["tier"], "full")

    def test_a_plain_run_is_full_and_the_checks_script_is_told_the_tier(self):
        project = self.project()
        self.plant_build_only_fault(project)
        done = node(GATE, "run", "--folder", project)
        self.assertEqual(done.returncode, 1, "with no tier set the build is checked")
        self.assertEqual(self.result(project)["tier"], "full")

    def test_reset_with_a_tier_sets_what_the_hook_runs_and_a_plain_reset_is_full(self):
        project = self.project()
        self.plant_build_only_fault(project)
        self.assertIn("fast tier", node(GATE, "reset", "--tier", "fast", "--folder", project).stdout)
        self.assertEqual(self.build(project)["tier"], "fast")
        code, answer, _ = self.hook(project)
        self.assertEqual(code, 0)
        self.assertNotIn("decision", answer, "the build is not checked in the fast tier")
        self.assertIn("fast tier", answer["systemMessage"])
        self.assertEqual(self.result(project)["tier"], "fast")
        node(GATE, "reset", "--folder", project)
        self.assertNotIn("tier", self.build(project))
        _, answer, _ = self.hook(project)
        self.assertEqual(answer["decision"], "block", "a reset without a tier is the full tier")
        self.assertEqual(self.result(project)["tier"], "full")

    def test_a_record_that_says_all_checks_passed_cannot_quote_a_fast_run(self):
        project = self.project()
        node(GATE, "run", "--fast", "--folder", project)
        run_id = self.result(project)["runId"]
        time.sleep(0.05)
        self.write_record(project, self.RECORD.format(result=f"Gate: PASS {run_id}. All checks passed."))
        _, answer, _ = self.hook(project)
        self.assertEqual(answer["decision"], "block")
        self.assertIn("fast tier", answer["reason"])
        self.assertIn("T-001", answer["reason"])

    def test_a_record_may_quote_a_fast_run_when_it_does_not_claim_more(self):
        project = self.project()
        node(GATE, "run", "--fast", "--folder", project)
        run_id = self.result(project)["runId"]
        time.sleep(0.05)
        self.write_record(project, self.RECORD.format(result=f"Gate: PASS {run_id}"))
        self.assertEqual(self.hook(project)[1], None)

    def test_without_checks_sh_the_fast_tier_runs_the_package_scripts_but_the_build(self):
        project = self.project(checks=False)
        self.plant_build_only_fault(project)
        fast = node(GATE, "run", "--fast", "--folder", project)
        self.assertEqual(fast.returncode, 0, fast.stdout)
        command = self.result(project)["stages"][0]["command"]
        self.assertIn("typecheck", command)
        self.assertNotIn("build", command)
        self.assertEqual(node(GATE, "run", "--full", "--folder", project).returncode, 1)

    def test_a_checks_script_from_before_the_tiers_is_named_in_a_fast_run(self):
        project = self.project()
        script = project / ".agent" / "checks.sh"
        script.write_text(script.read_text().replace("CHECKS_TIER", "TIER_NOT_READ"))
        done = node(GATE, "run", "--fast", "--folder", project)
        self.assertIn("does not read CHECKS_TIER", done.stdout)
        self.assertTrue(self.result(project)["stages"][0]["untiered"])

    def test_a_bad_tier_is_a_usage_error(self):
        project = self.project()
        self.assertEqual(node(GATE, "run", "--fast", "--full", "--folder", project).returncode, 2)
        self.assertEqual(node(GATE, "reset", "--tier", "sideways", "--folder", project).returncode, 2)


class ChecksTemplate(unittest.TestCase):
    """The checks script that coder-chimp keeps for a project, from its template: CHECKS_TIER picks what it runs."""

    TEMPLATE = ROOT / "plugin" / "skills" / "coder-chimp" / "assets" / "checks-template.sh"

    @classmethod
    def setUpClass(cls):
        for tool in ("node", "bash", "npm"):
            if shutil.which(tool) is None:
                raise unittest.SkipTest(f"{tool} is missing: set it up first (setup-chimp lists what the skills need)")

    def run_template(self, **env):
        with tempfile.TemporaryDirectory() as folder:
            project = Path(folder)
            nothing = 'node -e ""'
            scripts = {"typecheck": nothing, "lint": nothing, "test": nothing, "build": "node -e \"require('fs').writeFileSync('built', '1')\""}
            (project / "package.json").write_text(json.dumps({"name": "t", "private": True, "scripts": scripts}))
            shutil.copy(self.TEMPLATE, project / "checks.sh")
            done = subprocess.run(["bash", "checks.sh"], cwd=project, env={**os.environ, **env}, capture_output=True, text=True, timeout=120)
            return done, (project / "built").exists()

    def test_the_default_is_the_full_tier_and_builds(self):
        done, built = self.run_template()
        self.assertEqual(done.returncode, 0, done.stdout + done.stderr)
        self.assertTrue(built)
        self.assertTrue(done.stdout.strip().endswith("All checks passed."))

    def test_the_fast_tier_does_not_build_and_never_says_all_checks_passed(self):
        done, built = self.run_template(CHECKS_TIER="fast")
        self.assertEqual(done.returncode, 0, done.stdout + done.stderr)
        self.assertFalse(built)
        self.assertIn("Fast checks passed", done.stdout)
        self.assertNotIn("All checks passed", done.stdout)


class PlantedFaults(GateCase):
    def test_01_failing_test_blocks_naming_the_test(self):
        project = self.project()
        self.plant_failing_test(project)
        code, answer, _ = self.hook(project)
        self.assertEqual(code, 0)
        self.assertEqual(answer["decision"], "block")
        self.assertIn("adds two prices", answer["reason"])
        self.assertIn("src/index.test.ts", answer["reason"])
        self.assertIn("350", answer["reason"], "the reason should say what was expected and received")

    def test_02_type_error_blocks_naming_file_and_line(self):
        project = self.project()
        self.plant_type_error(project)
        code, answer, _ = self.hook(project)
        self.assertEqual(code, 0)
        self.assertEqual(answer["decision"], "block")
        self.assertIn("src/index.ts:3:7", answer["reason"])
        self.assertIn("TS2322", answer["reason"])

    def test_06_record_saying_checks_passed_while_they_failed_blocks(self):
        project = self.project()
        self.plant_failing_test(project)
        time.sleep(0.05)  # the record is newer than the arming
        self.write_record(project, self.RECORD.format(result="Checks passed on 2026-12-03, run by coder-chimp."))
        _, answer, _ = self.hook(project)
        self.assertEqual(answer["decision"], "block")
        self.assertIn("T-001", answer["reason"])
        self.assertIn("does not match the gate's result", answer["reason"])
        self.assertIn("adds two prices", answer["reason"], "the real fault is listed beside the record")

    def test_06b_record_quoting_a_gate_run_that_does_not_exist_blocks(self):
        project = self.project()
        time.sleep(0.05)
        self.write_record(project, self.RECORD.format(result="Gate: PASS g-20260101T000000-dead"))
        _, answer, _ = self.hook(project)
        self.assertEqual(answer["decision"], "block", "the checks pass but the record quotes a run the gate never made")
        self.assertIn("does not match the gate's result", answer["reason"])

    def test_06c_record_quoting_the_real_result_is_accepted_and_old_records_are_left_alone(self):
        project = self.project()
        old = project / ".agent" / "build" / "plan"
        old.mkdir(parents=True)
        (old / "T-000.md").write_text(self.RECORD.format(result="Checks passed long ago."))
        os.utime(old / "T-000.md", (0, 0))  # written before the build was armed
        self.assertEqual(node(GATE, "run", "--folder", project).returncode, 0)
        run_id = self.result(project)["runId"]
        self.write_record(project, self.RECORD.format(result=f"Gate: PASS {run_id}"))
        self.assertEqual(self.hook(project)[1], None, "a record that quotes a passing run is consistent")

    def test_07_every_fault_fixed_allows_the_finish(self):
        project = self.project()
        self.plant_failing_test(project)
        self.plant_type_error(project)
        self.assertEqual(self.hook(project)[1]["decision"], "block")
        self.fix(project)
        code, answer, out = self.hook(project, active=True)
        self.assertEqual((code, answer, out), (0, None, ""), "a passing run says nothing and allows")
        self.assertEqual(self.result(project)["status"], "pass")
        self.assertEqual(self.build(project)["roundsUsed"], 0, "a pass gives the next task a fresh round budget")

    def test_08_faults_left_after_three_rounds_allow_the_finish_and_list_them(self):
        project = self.project()
        self.plant_failing_test(project)
        for round_no in (1, 2, 3):
            _, answer, _ = self.hook(project, active=round_no > 1)
            self.assertEqual(answer["decision"], "block", f"round {round_no}")
            self.assertIn(f"round {round_no} of 3", answer["reason"])
        code, answer, _ = self.hook(project, active=True)
        self.assertEqual(code, 0)
        self.assertNotIn("decision", answer, "round 4 allows")
        self.assertIn("still open after 3 rounds", answer["systemMessage"])
        self.assertIn("adds two prices", answer["systemMessage"])
        self.assertEqual(self.result(project)["status"], "open")
        self.assertNotIn("decision", self.hook(project, active=True)[1], "an open build keeps allowing: never a trap")

    def test_08b_reset_gives_a_new_task_a_fresh_round_budget(self):
        project = self.project(rounds=1)
        self.plant_failing_test(project)
        self.assertEqual(self.hook(project)[1]["decision"], "block")
        self.assertNotIn("decision", self.hook(project)[1])
        self.assertEqual(node(GATE, "reset", "--folder", project).returncode, 0)
        self.assertEqual(self.hook(project)[1]["decision"], "block")

    def test_09_a_folder_with_no_build_armed_is_allowed_and_left_untouched(self):
        project = self.project(arm=False)
        self.plant_failing_test(project)
        before = sorted(p.relative_to(project).as_posix() for p in project.rglob("*") if "node_modules" not in p.parts)
        code, answer, out = self.hook(project)
        self.assertEqual((code, answer, out), (0, None, ""))
        after = sorted(p.relative_to(project).as_posix() for p in project.rglob("*") if "node_modules" not in p.parts)
        self.assertEqual(before, after, "nothing is written")
        self.assertFalse((project / ".agent" / "gate").exists())

    def test_09b_an_empty_folder_and_a_broken_build_file_are_allowed(self):
        empty = self.tmp / "empty"
        empty.mkdir()
        self.assertEqual(self.hook(empty), (0, None, ""))
        project = self.project()
        (project / ".agent" / "gate" / "build.json").write_text("{not json")
        self.assertEqual(self.hook(project), (0, None, ""), "a broken marker never traps the agent")

    def test_10_a_python_project_with_a_build_armed_is_allowed_saying_the_stack_is_not_covered(self):
        project = self.project(fixture=PYTHON_APP)
        code, answer, _ = self.hook(project)
        self.assertEqual(code, 0)
        self.assertNotIn("decision", answer)
        self.assertIn("not covered", answer["systemMessage"])
        self.assertEqual(self.result(project)["status"], "not-covered")
        self.assertEqual(self.result(project)["stages"], [], "its check script must not run")

    def test_11_manual_mode_reports_the_faults_and_never_blocks(self):
        project = self.project(mode="manual")
        self.plant_failing_test(project)
        for _ in range(5):
            code, answer, _ = self.hook(project)
            self.assertEqual(code, 0)
            self.assertNotIn("decision", answer)
            self.assertIn("manual mode", answer["systemMessage"])
            self.assertIn("adds two prices", answer["systemMessage"])
        self.assertEqual(self.build(project)["roundsUsed"], 0)


class MoreGateBehaviour(GateCase):
    def test_the_user_can_close_the_build_with_their_words(self):
        project = self.project()
        self.plant_failing_test(project)
        self.assertEqual(self.hook(project)[1]["decision"], "block")
        refused = node(GATE, "close", "--folder", project, "--words", " ")
        self.assertEqual(refused.returncode, 2, "the user's words are required")
        closed = node(GATE, "close", "--folder", project, "--words", "Ship it as it is")
        self.assertEqual(closed.returncode, 0, closed.stderr)
        self.assertEqual(self.hook(project), (0, None, ""))
        self.assertEqual(self.build(project)["closed"]["words"], "Ship it as it is")

    def test_without_checks_sh_the_package_scripts_run_in_order(self):
        project = self.project(checks=False)
        self.plant_failing_test(project)
        _, answer, _ = self.hook(project)
        self.assertEqual(answer["decision"], "block")
        self.assertIn("adds two prices", answer["reason"])
        stage = self.result(project)["stages"][0]
        self.assertIn("npm run typecheck", stage["command"])

    def test_the_hook_finds_the_build_from_a_folder_below_it(self):
        project = self.project()
        self.plant_failing_test(project)
        below = project / "src"
        _, answer, _ = self.hook(project, cwd=below)
        self.assertEqual(answer["decision"], "block")

    def test_a_react_project_with_no_screen_yet_has_nothing_for_the_screen_checks(self):
        project = self.tmp / "react-app"
        (project / ".agent").mkdir(parents=True)
        (project / "package.json").write_text(json.dumps({"name": "x", "dependencies": {"next": "16.4.6", "react": "19.3.1"}}))
        (project / ".agent" / "checks.sh").write_text('#!/usr/bin/env bash\necho "All checks passed."\n')
        self.assertEqual(node(GATE, "arm", "--folder", project).returncode, 0)
        code, answer, _ = self.hook(project)
        self.assertEqual(code, 0)
        self.assertNotIn("decision", answer)
        self.assertIn("check_ui.mjs is not beside the gate", answer["systemMessage"])
        stages = {s["name"]: s["status"] for s in self.result(project)["stages"]}
        self.assertEqual(stages, {"project": "pass", "ui": "unavailable", "copy": "unavailable"})
        # as a skill ships it, the checks are beside it, and a project with no kit and no screen has nothing to fail
        shipped = ROOT / "plugin" / "skills" / "ui-chimp" / "scripts" / "gate.mjs"
        self.assertEqual(node(shipped, "arm", "--folder", project, "--new").returncode, 0)
        code, answer, _ = self.hook(project)
        self.assertIsNone(answer)
        stages = {s["name"]: s["status"] for s in self.result(project)["stages"]}
        self.assertEqual(stages, {"project": "pass", "ui": "pass", "copy": "pass"})

    def test_arm_copies_the_gate_beside_the_build_and_run_by_hand_blocks_nothing(self):
        project = self.project()
        names = sorted(p.name for p in (project / ".agent" / "gate").iterdir())
        self.assertEqual(names, ["build.json", "gate.mjs", "stacks.mjs"])
        self.plant_failing_test(project)
        done = node(project / ".agent" / "gate" / "gate.mjs", "run", "--folder", project)
        self.assertEqual(done.returncode, 1)
        self.assertIn("GATE: FAIL 1", done.stdout)
        self.assertEqual(self.build(project)["roundsUsed"], 0, "a run by hand counts no round")

    def test_the_command_in_the_docs_is_the_command_the_test_runs(self):
        header = GATE.read_text()
        self.assertIn(HOOK_COMMAND.replace("'", ""), header.replace("'", ""))


class Stacks(unittest.TestCase):
    def detect(self, files):
        with tempfile.TemporaryDirectory() as tmp:
            for name, text in files.items():
                (Path(tmp) / name).write_text(text)
            done = node(STACKS, tmp)
            self.assertEqual(done.returncode, 0, done.stderr)
            return json.loads(done.stdout)

    def test_the_covered_stacks(self):
        self.assertEqual(self.detect({"package.json": '{"dependencies": {"next": "1", "react": "1"}}'})["stack"], "next")
        self.assertEqual(self.detect({"package.json": '{"devDependencies": {"react": "1"}}'})["stack"], "react")
        node_only = self.detect({"package.json": '{"scripts": {"test": "x", "build": "y"}}', "pnpm-lock.yaml": ""})
        self.assertEqual((node_only["stack"], node_only["ui"], node_only["packageManager"]), ("node", False, "pnpm"))
        self.assertEqual(node_only["scripts"], ["test", "build"])

    def test_everything_else_is_not_covered(self):
        for files in (
            {"pyproject.toml": ""},
            {},
            {"package.json": '{"dependencies": {"vue": "1"}}'},
            {"package.json": '{"dependencies": {"svelte": "1"}}'},
        ):
            answer = self.detect(files)
            self.assertEqual((answer["stack"], answer["covered"]), ("none", False), files)


if __name__ == "__main__":
    unittest.main()
