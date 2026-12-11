"""The planted fault test for React and Next.js: the finish gate, as ui-chimp and coder-chimp arm it, on an app built from the kit.

The faults are numbered as the gate's: 1 a failing test, 2 a type error, 3 to 5 faults of a screen, 6 a record that claims a pass,
7 everything fixed, 8 faults left after three rounds, 11 manual mode. (9 and 10, no build and another stack, are in test_gate.py.)

Each test copies the built-from-the-kit app (fixtures/kit-app), plants one fault in the copy and runs the Stop hook as Claude
Code does: the project builds, the app starts, the screen is checked in a browser, the app stops.

Needs Node.js, Playwright with a Chromium, and the lab's packages (lab/node_modules); without one of them the tests are skipped.

Run: python3 -m unittest scripts/tests/test_screen_gate.py -v
"""
import json
import os
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SKILL = ROOT / "plugin" / "skills" / "ui-chimp"
KIT_APP = Path(__file__).resolve().parent / "fixtures" / "kit-app"
PACKAGES = ROOT / "lab" / "node_modules"
HOOK_COMMAND = (
    'test -f "$CLAUDE_PROJECT_DIR/.agent/gate/gate.mjs" || exit 0; '
    'exec node "$CLAUDE_PROJECT_DIR/.agent/gate/gate.mjs" stop'
)


def run(*args, cwd=None, stdin=None, env=None):
    return subprocess.run([str(a) for a in args], cwd=cwd, input=stdin, env=env, capture_output=True, text=True, timeout=600)


class ScreenGate(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        if shutil.which("node") is None or not (PACKAGES / "next").is_dir():
            raise unittest.SkipTest("needs Node.js and the lab's packages (pnpm install in lab/)")
        tmp = tempfile.TemporaryDirectory()
        cls.addClassCleanup(tmp.cleanup)
        cls.tmp = Path(tmp.name)
        base = cls.base = cls.tmp / "base"
        shutil.copytree(KIT_APP, base)
        (base / "node_modules").symlink_to(PACKAGES, target_is_directory=True)
        (base / ".agent").mkdir()
        screens = {"screens": [{"name": "invoices", "route": "/", "states": ["filled"]}]}
        (base / ".agent" / "screens.json").write_text(json.dumps(screens))
        history = cls.tmp / "history.json"
        for command in (
            ("node", SKILL / "scripts" / "add.mjs", "Button", "PageHeader", "Layout", "ThemeSwitch", "--project", base),
            ("node", ROOT / "shared/kit/scripts/deal.mjs", "--kind", "finance", "--seed", "1", "--project", base, "--history", history),
            ("node", ROOT / "shared/kit/scripts/deal.mjs", "--pick", "1", "--project", base, "--history", history),
        ):
            done = run(*command)
            assert done.returncode == 0, done.stdout + done.stderr
        built = run("npm", "run", "build", cwd=base)
        assert built.returncode == 0, built.stdout + built.stderr
        probe = run("node", SKILL / "scripts" / "check_ui.mjs", "--gate", "--project", base)
        if probe.returncode == 3:
            raise unittest.SkipTest(probe.stderr.strip())
        assert probe.returncode == 0, "the clean app has a fault:\n" + probe.stdout + probe.stderr

    def project(self):
        """A copy of the clean app with the gate armed from the skill's own folder."""
        holder = tempfile.TemporaryDirectory(dir=self.tmp)
        self.addCleanup(holder.cleanup)
        dest = Path(holder.name) / "app"
        shutil.copytree(self.base, dest, symlinks=True, ignore=shutil.ignore_patterns(".next"))
        done = run("node", SKILL / "scripts" / "gate.mjs", "arm", "--folder", dest)
        self.assertEqual(done.returncode, 0, done.stdout + done.stderr)
        return dest

    def plant(self, project, old, new, file="app/page.tsx"):
        path = project / file
        text = path.read_text()
        self.assertIn(old, text)
        path.write_text(text.replace(old, new, 1))

    def hook(self, project):
        message = json.dumps({"cwd": str(project), "hook_event_name": "Stop", "stop_hook_active": False})
        done = run("bash", "-c", HOOK_COMMAND, cwd=project, stdin=message, env={**os.environ, "CLAUDE_PROJECT_DIR": str(project)})
        self.assertEqual(done.returncode, 0, done.stderr)
        return json.loads(done.stdout) if done.stdout.strip() else None

    def result(self, project):
        return json.loads((project / ".agent" / "gate" / "result.json").read_text())

    def stages(self, project):
        return {s["name"]: s["status"] for s in self.result(project)["stages"]}

    def test_a_clean_screen_is_allowed(self):
        project = self.project()
        answer = self.hook(project)
        self.assertEqual(self.stages(project), {"project": "pass", "ui": "pass", "copy": "pass"}, answer)
        self.assertNotIn("decision", answer or {})

    def test_a_faulty_screen_is_blocked_three_times_then_allowed_with_the_faults_listed(self):
        project = self.project()
        self.plant(project, "<p>Brightfield", '<p className="text-border">Brightfield')
        for round_number in (1, 2, 3):
            answer = self.hook(project)
            self.assertEqual(answer["decision"], "block", answer)
            self.assertIn(f"round {round_number} of 3", answer["reason"])
            self.assertRegex(answer["reason"], r"FAIL contrast - screen invoices")
        answer = self.hook(project)
        self.assertNotIn("decision", answer)
        self.assertIn("still open after 3 rounds", answer["systemMessage"])
        self.assertIn("contrast", answer["systemMessage"])
        self.assertEqual(self.result(project)["status"], "open")

    def test_a_panel_wider_than_a_phone_blocks_naming_the_width(self):
        project = self.project()
        self.plant(project, "<p>Brightfield", '<p className="min-w-250">Brightfield')
        reason = self.hook(project)["reason"]
        self.assertRegex(reason, r"FAIL (page-width|overflow)")
        self.assertIn("390", reason)

    def test_two_solid_accent_buttons_are_reported(self):
        project = self.project()
        self.plant(project, "<p>Harbour", '<Button variant="primary">Send reminder</Button>\n          <p>Harbour')
        self.hook(project)
        faults = self.result(project)["faults"]
        self.assertEqual([f["level"] for f in faults if f["check"] == "solid-actions"], ["WARN"], faults)

    def test_an_edited_kit_file_and_a_bad_string_block(self):
        project = self.project()
        button = project / "components" / "kit" / "basic" / "Button.tsx"
        button.write_text(button.read_text() + "\n// changed in the project\n")
        (project / ".agent" / "copy").mkdir()
        (project / ".agent" / "copy" / "invoices.md").write_text(
            "| State | Where | Kind | Text |\n| - | - | - | - |\n| filled | header | button | Click here to submit! |\n"
        )
        reason = self.hook(project)["reason"]
        self.assertIn("kit-changed", reason)
        self.assertIn("Click here to submit!", reason)
        self.assertEqual(self.stages(project)["copy"], "fail")

    def test_kit_parts_with_no_screen_listed_block(self):
        project = self.project()
        (project / ".agent" / "screens.json").unlink()
        self.assertIn("screens-file", self.hook(project)["reason"])

    def test_a_screen_report_that_claims_a_pass_the_gate_never_gave_blocks(self):
        project = self.project()
        (project / ".agent" / "screens").mkdir()
        (project / ".agent" / "screens" / "invoices.md").write_text(
            "# Screen report\n\n| Field | Value |\n| - | - |\n| Status | done |\n\n## Result\n\nGate: PASS g-20200101T000000-0000\n"
        )
        self.assertIn("does not match the gate's result", self.hook(project)["reason"])

    def test_the_skills_declare_the_hook_the_test_runs(self):
        for skill in ("ui-chimp", "coder-chimp"):
            with self.subTest(skill=skill):
                self.assertIn(f"command: '{HOOK_COMMAND}'", (ROOT / "plugin" / "skills" / skill / "SKILL.md").read_text())

    # ------------------------------------------------------------------------------- faults that are not on a screen
    def test_01_a_failing_unit_test_blocks_naming_it(self):
        project = self.project()
        self.plant(project, "214900", "214901", "lib/total.test.mjs")
        reason = self.hook(project)["reason"]
        self.assertIn("FAIL tests", reason)
        self.assertIn("adds the open invoices", reason)
        self.assertEqual(self.stages(project)["ui"], "skipped")

    def test_02_a_type_error_blocks_naming_file_and_line(self):
        project = self.project()
        self.plant(project, "(sum, value) => sum + value", "(sum, value) => String(sum + value)", "lib/total.ts")
        reason = self.hook(project)["reason"]
        self.assertRegex(reason, r"FAIL types - lib/total\.ts:2:\d+")

    def test_06_a_task_record_that_says_checks_passed_while_they_failed_blocks(self):
        project = self.project()
        self.plant(project, "214900", "214901", "lib/total.test.mjs")
        record = project / ".agent" / "build" / "app-plan" / "T-001.md"
        record.parent.mkdir(parents=True)
        record.write_text("# T-001\n\n| Field | Value |\n| - | - |\n| Status | done |\n\n## Result\n\nChecks passed.\n")
        self.assertIn("does not match the gate's result", self.hook(project)["reason"])

    def test_07_every_fault_fixed_allows_the_finish(self):
        project = self.project()
        self.plant(project, "<p>Brightfield", '<p className="text-border">Brightfield')
        self.assertEqual(self.hook(project)["decision"], "block")
        self.plant(project, '<p className="text-border">Brightfield', "<p>Brightfield")
        self.assertNotIn("decision", self.hook(project) or {})
        self.assertEqual(self.result(project)["status"], "pass")

    def test_11_manual_mode_reports_and_never_blocks(self):
        project = self.project()
        run("node", SKILL / "scripts" / "gate.mjs", "arm", "--folder", project, "--mode", "manual")
        self.plant(project, "<p>Brightfield", '<p className="text-border">Brightfield')
        answer = self.hook(project)
        self.assertNotIn("decision", answer)
        self.assertIn("contrast", answer["systemMessage"])

    # ------------------------------------------------------------------------------------------- changed screens
    def checked(self, project):
        done = run("node", project / ".agent" / "gate" / "check_ui.mjs", "--gate", "--changed", "--json", "--project", project)
        return json.loads(done.stdout)

    def test_only_screens_that_could_have_changed_are_checked_again(self):
        project = self.project()
        about = project / "app" / "about" / "page.tsx"
        about.parent.mkdir()
        about.write_text((project / "app" / "page.tsx").read_text().replace('"../components', '"../../components').replace("Invoices", "Customers"))
        listed = [{"name": n, "route": r, "states": ["filled"]} for n, r in (("invoices", "/"), ("about", "/about"))]
        (project / ".agent" / "screens.json").write_text(json.dumps({"screens": listed}))
        build = lambda: self.assertEqual(run("npm", "run", "build", cwd=project).returncode, 0)
        build()
        self.assertIn("2 screens (invoices, about)", self.checked(project)["checked"])
        self.assertEqual(self.checked(project)["checked"], "2 screens unchanged since passing")
        self.plant(project, "Three invoices", "Four invoices", "app/about/page.tsx")
        build()
        self.assertIn("1 screen (about)", self.checked(project)["checked"])
        self.plant(project, "sum + value", "value + sum", "lib/total.ts")  # shared code: every screen again
        self.assertIn("2 screens (invoices, about)", self.checked(project)["checked"])

    def test_a_screen_that_failed_is_checked_again_though_nothing_changed(self):
        project = self.project()
        self.plant(project, "<p>Brightfield", '<p className="text-border">Brightfield')
        self.assertEqual(run("npm", "run", "build", cwd=project).returncode, 0)
        for _ in range(2):
            found = self.checked(project)
            self.assertIn("contrast", {f["check"] for f in found["faults"]})

    # ---------------------------------------------------------------------------------- React without Next.js
    def test_a_react_app_is_checked_through_its_preview_script(self):
        project = self.project()
        shutil.rmtree(project / "app")
        package = {"name": "spa", "private": True, "type": "module", "dependencies": {"react": "19.3.1"},
                   "scripts": {"build": "node -e 0", "preview": "node serve.mjs"}}
        (project / "package.json").write_text(json.dumps(package))
        (project / "serve.mjs").write_text(
            "import http from 'node:http';\n"
            "const port = process.argv[process.argv.indexOf('--port') + 1];\n"
            "const page = `<!doctype html><html lang=en><head><meta name=viewport content='width=device-width, initial-scale=1'>"
            "<title>Invoices</title></head><body style='background:white'><main><h1 style='color:black'>Invoices</h1>"
            "<p style='color:rgb(190,190,190)'>Three invoices are due this week.</p></main></body></html>`;\n"
            "http.createServer((q, r) => { r.setHeader('content-type', 'text/html'); r.end(page); }).listen(port, '127.0.0.1');\n")
        reason = self.hook(project)["reason"]
        self.assertEqual(self.result(project)["stack"], "react")
        self.assertIn("FAIL contrast - screen invoices", reason)


if __name__ == "__main__":
    unittest.main()
