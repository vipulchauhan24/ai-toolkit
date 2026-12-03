"""Tests for shared/kit/scripts/check_ui.mjs, on fixture pages with one planted fault each.

Each page in fixtures/check-ui/ has a single fault (or none, for clean.html). The test runs the check at a desktop
and a phone width and compares what it names with what was planted: the element, the number, the width.

Needs Playwright and a Chromium (decision D-8). Skipped with that reason when they are missing.

Run: python3 -m unittest scripts/tests/test_check_ui.py -v
"""
import json
import shutil
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CHECK = ROOT / "shared" / "kit" / "scripts" / "check_ui.mjs"
PAGES = Path(__file__).resolve().parent / "fixtures" / "check-ui"


def run(page, *args):
    return subprocess.run(["node", str(CHECK), str(PAGES / f"{page}.html"), *args], capture_output=True, text=True, timeout=120)


class CheckUi(unittest.TestCase):
    cache = {}

    @classmethod
    def setUpClass(cls):
        if shutil.which("node") is None:
            raise unittest.SkipTest("node is missing: set it up first (setup-chimp lists what the skills need)")
        probe = run("clean", "--widths", "1440", "--themes", "light")
        if probe.returncode == 3:
            raise unittest.SkipTest(probe.stderr.strip())

    def found(self, page, widths="1440,390", themes="light"):
        key = (page, widths, themes)
        if key not in CheckUi.cache:
            done = run(page, "--widths", widths, "--themes", themes, "--json")
            self.assertIn(done.returncode, (0, 1), done.stderr)
            CheckUi.cache[key] = (done.returncode, json.loads(done.stdout))
        return CheckUi.cache[key]

    def faults(self, page, check, **kw):
        return [f for f in self.found(page, **kw)[1]["faults"] if f["check"] == check]


class Planted(CheckUi):
    def test_a_clean_page_passes_at_five_widths_in_light_and_dark(self):
        code, result = self.found("clean", widths="1440,1024,768,390,320", themes="light,dark")
        self.assertEqual((code, result["faults"]), (0, []))
        self.assertGreaterEqual(result["stops"], 4, "the keyboard pass visited the controls")

    def test_a_panel_600px_wider_than_a_phone_names_the_element_and_the_width(self):
        found = self.faults("wide-panel", "overflow")
        self.assertTrue(found)
        phone = [f for f in found if f["at"] == ["390 light"]]
        self.assertEqual(len(phone), 1)
        self.assertIn("Revenue", phone[0]["where"])
        self.assertIn("990px wide on a 390px screen", phone[0]["what"])
        self.assertEqual(self.found("wide-panel")[0], 1)

    def test_text_at_2_to_1_names_the_button_and_the_ratio(self):
        (fault,) = self.faults("low-contrast", "contrast")
        self.assertIn("Save changes", fault["where"])
        self.assertIn("2.1:1", fault["what"])
        self.assertIn("needs 4.5:1", fault["what"])
        self.assertEqual(sorted(fault["at"]), ["1440 light", "390 light"], "found at both widths, listed once")

    def test_a_control_that_shows_no_focus_ring_is_named(self):
        (fault,) = self.faults("no-focus-ring", "focus-ring")
        self.assertIn("Save changes", fault["where"])

    def test_a_small_control_fails_on_a_touch_screen_only(self):
        found = self.faults("small-targets", "tap-size")
        self.assertEqual(len(found), 2)
        for fault in found:
            self.assertEqual(fault["at"], ["390 light"], "44px is asked of touch screens, not of a desktop")
        self.assertTrue(any("52x28" in f["what"] for f in found))

    def test_a_control_with_no_name_is_named(self):
        wheres = [f["where"] for f in self.faults("no-label", "label")]
        self.assertEqual(len(wheres), 3, wheres)
        self.assertTrue(any(w.startswith("button") for w in wheres))
        placeholder = [f for f in self.faults("no-label", "label") if "placeholder" in f["what"]]
        self.assertEqual(len(placeholder), 1, "a placeholder is not a name")

    def test_controls_on_top_of_each_other_and_colliding_text_are_found(self):
        (fault,) = self.faults("overlap", "overlap")
        self.assertIn("Cancel", fault["what"])
        self.assertGreaterEqual(len(self.faults("overlap", "collide")), 1)

    def test_a_page_with_no_main_no_h1_and_no_lang_says_so(self):
        whats = " | ".join(f["what"] for f in self.faults("no-landmarks", "landmarks"))
        for needle in ("no <main>", "no <h1>", "no lang"):
            self.assertIn(needle, whats)

    def test_three_blocks_of_text_under_11px_fail(self):
        (fault,) = self.faults("tiny-text", "tiny-text")
        self.assertEqual(fault["level"], "FAIL")
        self.assertIn("3 text blocks are under 11px", fault["what"])

    def test_an_error_in_the_console_is_a_fault(self):
        (fault,) = self.faults("console-error", "console")
        self.assertIn("planted failure", fault["what"])

    def test_keyboard_order_that_jumps_up_the_page_is_a_warning_not_a_failure(self):
        code, result = self.found("tab-order")
        (fault,) = self.faults("tab-order", "tab-order")
        self.assertEqual(fault["level"], "WARN")
        self.assertEqual(code, 0, "a WARN never fails the run")

    def test_every_fault_says_how_to_fix_it(self):
        for page in ("wide-panel", "low-contrast", "no-focus-ring", "no-label", "overlap", "tiny-text"):
            for fault in self.found(page)[1]["faults"]:
                self.assertTrue(fault["how"], f"{page}: {fault['check']}")
                self.assertTrue(fault["where"] and fault["what"])


class Usage(unittest.TestCase):
    def test_text_output_ends_with_a_summary_and_a_verdict(self):
        done = run("low-contrast", "--widths", "1440", "--themes", "light")
        self.assertEqual(done.returncode, 1)
        lines = done.stdout.strip().splitlines()
        self.assertTrue(lines[-2].startswith("SUMMARY 1 FAIL, 0 WARN"))
        self.assertEqual(lines[-1], "FAIL")
        passed = run("clean", "--widths", "1440", "--themes", "light")
        self.assertEqual((passed.returncode, passed.stdout.strip().splitlines()[-1]), (0, "PASS"))

    def test_bad_arguments_and_missing_pages_exit_2(self):
        self.assertEqual(subprocess.run(["node", str(CHECK)], capture_output=True, text=True).returncode, 2)
        self.assertEqual(run("clean", "--widths", "20").returncode, 2)
        self.assertEqual(run("clean", "--themes", "sepia").returncode, 2)
        self.assertEqual(run("no-such-page", "--widths", "1440", "--themes", "light").returncode, 2)


if __name__ == "__main__":
    unittest.main()
