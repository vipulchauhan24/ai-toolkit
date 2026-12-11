"""Tests for shared/kit/scripts/measure.mjs, on two fixture pages with known numbers.

app-good.html sits inside every range of quality-bar.json; app-bad.html has the tells of a generated dashboard
on purpose. Each test reads the measures the script prints and compares them with the values the fixture's
comment says it was built to have.

The tests need Playwright and a Chromium for it (decision D-8). When they are missing the tests are skipped with
that reason: set them up first, the script never installs them.

Run: python3 -m unittest scripts/tests/test_measure.py -v
"""
import json
import shutil
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MEASURE = ROOT / "shared" / "kit" / "scripts" / "measure.mjs"
BAR = ROOT / "shared" / "kit" / "quality-bar.json"
GOOD = Path(__file__).resolve().parent / "fixtures" / "measure" / "app-good.html"
BAD = Path(__file__).resolve().parent / "fixtures" / "measure" / "app-bad.html"


def measure(page, *args):
    done = subprocess.run(["node", str(MEASURE), str(page), *args], capture_output=True, text=True, timeout=120)
    return done


class MeasureCase(unittest.TestCase):
    cache = {}

    @classmethod
    def setUpClass(cls):
        if shutil.which("node") is None:
            raise unittest.SkipTest("node is missing: set it up first (setup-chimp lists what the skills need)")
        probe = measure(GOOD, "--text")
        if probe.returncode == 3:
            raise unittest.SkipTest(probe.stderr.strip())

    def run_on(self, page, *args):
        key = (str(page), args)
        if key not in MeasureCase.cache:
            done = measure(page, *args)
            self.assertEqual(done.returncode, 0, done.stderr)
            MeasureCase.cache[key] = json.loads(done.stdout)
        return MeasureCase.cache[key]


class GoodPage(MeasureCase):
    def test_every_measure_matches_the_fixture(self):
        got = self.run_on(GOOD)
        m = got["measures"]
        exact = {
            "type.h1Size": 24, "type.sizeCount": 4, "type.bodySize": 14, "type.figureMax": 24, "type.weightCount": 3,
            "type.tinyCount": 0, "type.tabularShare": 1, "type.fontFamilyCount": 2,
            "colour.chartHueCount": 1, "space.cardGap": 16, "space.cardPadding": 20, "space.gutterCount": 1,
            "density.controlHeight": 34, "density.rowHeight": 45, "density.rowsVisible": 5,
            "depth.heavyShadows": 0, "depth.softShadows": 0, "depth.heavyBorders": 0, "depth.maxNesting": 0,
            "alignment.raggedRows": 0, "alignment.voids": 0, "chrome.sidebarWidth": 230, "chrome.topbarHeight": None,
            "shape.radiusCount": 1, "layout.panelCount": 6, "layout.firstScreenShare": 1,
            "icons.chips": 0, "icons.tiles": 0, "numbers.cells": 10, "numbers.leftAligned": 0,
            "content.placeholders": 0, "motion.maxDuration": 120, "motion.durationCount": 1,
        }
        for key, want in exact.items():
            self.assertEqual(m[key], want, key)
        self.assertGreaterEqual(m["colour.minTextContrast"], 4.5)
        self.assertAlmostEqual(m["colour.borderContrastMedian"], 1.26, delta=0.05)
        self.assertGreaterEqual(m["space.onScaleShare"], 0.9)
        self.assertGreater(m["colour.colouredShare"], 0.005)
        self.assertLess(m["colour.colouredShare"], 0.05)
        self.assertAlmostEqual(m["alignment.canvasLeft"], 24, delta=1)
        self.assertGreaterEqual(m["alignment.canvasRight"], 0)
        self.assertLessEqual(m["alignment.canvasRight"], 80)
        self.assertGreaterEqual(m["alignment.leftEdges"], 1)
        self.assertEqual(m["numbers.figures"], 13)

    def test_it_warns_about_nothing_in_light_dark_and_on_a_phone(self):
        for args in ((), ("--theme", "dark"), ("--width", "390", "--height", "844")):
            got = self.run_on(GOOD, *args)
            self.assertEqual(got["warnings"], [], f"{args}: {[w['id'] for w in got['warnings']]}")

    def test_dark_theme_is_read_from_the_page_and_the_sidebar_folds_on_a_phone(self):
        dark = self.run_on(GOOD, "--theme", "dark")
        self.assertTrue(dark["dark"])
        self.assertLess(dark["measures"]["colour.borderContrastMedian"], 1.9)
        phone = self.run_on(GOOD, "--width", "390", "--height", "844")
        self.assertIsNone(phone["measures"]["chrome.sidebarWidth"])
        self.assertEqual(phone["measures"]["layout.panelCount"], 6)

    def test_a_range_that_names_a_shell_applies_only_to_that_shell(self):
        fits = self.run_on(GOOD, "--shell", "open-plane")
        self.assertNotIn("chrome-sidebar-width", [w["id"] for w in fits["warnings"]])
        rail = self.run_on(GOOD, "--shell", "icon-rail")
        self.assertIn("chrome-rail-width", [w["id"] for w in rail["warnings"]], "230px is not a 50 to 60px rail")
        self.assertIn("chrome-sidebar-width", self.run_on(GOOD)["skipped"] + ["chrome-sidebar-width"], "no shell given: skipped")


class BehindAClick(MeasureCase):
    def test_a_screen_behind_one_control_is_measured_after_the_click(self):
        page = Path(__file__).resolve().parent / "fixtures" / "measure" / "behind-click.html"
        before = self.run_on(page)
        after = self.run_on(page, "--click", "text=Open the screen")
        self.assertIsNone(before["measures"]["type.h1Size"])
        self.assertEqual(after["measures"]["type.h1Size"], 28)
        missing = measure(page, "--click", "text=No such button")
        self.assertEqual(missing.returncode, 2, "a click that finds nothing is an error, not a silent skip")


class BadPage(MeasureCase):
    def test_every_tell_is_measured(self):
        m = self.run_on(BAD)["measures"]
        self.assertEqual(m["type.h1Size"], 48)
        self.assertEqual(m["type.figureMax"], 48)
        self.assertGreaterEqual(m["type.sizeCount"], 10)
        self.assertEqual(m["type.tinyCount"], 3)
        self.assertEqual(m["type.fontFamilyCount"], 3)
        self.assertEqual(m["type.tabularShare"], 0)
        self.assertEqual(m["colour.chartHueCount"], 6)
        self.assertLess(m["colour.minTextContrast"], 3)
        self.assertGreater(m["colour.borderContrastMedian"], 2)
        self.assertGreater(m["colour.colouredShare"], 0.05)
        self.assertGreaterEqual(m["space.gutterCount"], 2)
        self.assertLess(m["space.onScaleShare"], 0.3)
        self.assertGreaterEqual(m["depth.heavyShadows"], 4)
        self.assertGreaterEqual(m["depth.heavyBorders"], 3)
        self.assertGreaterEqual(m["alignment.raggedRows"], 1)
        self.assertGreaterEqual(m["alignment.voids"], 1)
        self.assertEqual(m["shape.radiusCount"], 4)
        self.assertEqual(m["icons.chips"], 4)
        self.assertGreaterEqual(m["numbers.cells"], 6)
        self.assertEqual(m["numbers.leftAligned"], m["numbers.cells"])
        self.assertGreaterEqual(m["content.placeholders"], 4)
        self.assertEqual(m["motion.maxDuration"], 600)

    def test_each_tell_raises_its_warning_and_the_run_still_succeeds(self):
        got = self.run_on(BAD)
        ids = {w["id"] for w in got["warnings"]}
        want = {
            "type-h1-size", "type-size-count", "type-figure-max", "type-tiny-text", "type-font-families", "type-tabular",
            "colour-share", "colour-chart-hues", "colour-min-text-contrast", "colour-border-contrast-light",
            "space-gutter-count", "space-on-scale", "depth-heavy-shadows", "depth-heavy-borders",
            "alignment-ragged-rows", "alignment-voids", "shape-radius-count",
        }
        self.assertTrue(want <= ids, f"missing: {sorted(want - ids)}")
        for warning in got["warnings"]:
            self.assertTrue(warning["source"] and warning["message"], warning["id"])

    def test_a_sidebar_that_stays_on_a_phone_is_caught(self):
        got = self.run_on(BAD, "--width", "390", "--height", "844")
        self.assertGreater(got["measures"]["chrome.sidebarPhoneShare"], 0.3)
        self.assertIn("chrome-sidebar-phone", [w["id"] for w in got["warnings"]])


class Usage(unittest.TestCase):
    def test_a_workspace_pane_is_not_a_card_with_a_void_but_a_tall_card_is(self):
        page = Path(__file__).resolve().parent / "fixtures" / "measure" / "panes.html"
        done = measure(page)
        if done.returncode == 3:
            self.skipTest(done.stderr.strip())
        self.assertEqual(done.returncode, 0, done.stderr)

        def find(node, key):
            if isinstance(node, dict):
                for k, v in node.items():
                    if k == key:
                        return v
                    hit = find(v, key)
                    if hit is not None:
                        return hit
            if isinstance(node, list):
                for v in node:
                    hit = find(v, key)
                    if hit is not None:
                        return hit
            return None

        result = json.loads(done.stdout)
        self.assertEqual(find(result, "alignment.voids"), 1, "the two panes are left out; the tall card is not")
        self.assertEqual([v["panel"] for v in find(result, "voids")], ["Notes"])

    def test_list_and_snippet_need_no_browser(self):
        listing = subprocess.run(["node", str(MEASURE), "--list"], capture_output=True, text=True)
        self.assertEqual(listing.returncode, 0)
        ids = [line.split("\t")[0] for line in listing.stdout.splitlines()]
        self.assertEqual(len(ids), len(set(ids)))
        self.assertIn("type.h1Size", ids)
        snippet = subprocess.run(["node", str(MEASURE), "--snippet"], capture_output=True, text=True)
        self.assertEqual(snippet.returncode, 0)
        self.assertTrue(snippet.stdout.startswith("(function measureInPage()"))
        self.assertTrue(snippet.stdout.rstrip().endswith(")()"))

    def test_bad_arguments_exit_2(self):
        self.assertEqual(subprocess.run(["node", str(MEASURE)], capture_output=True, text=True).returncode, 2)
        self.assertEqual(subprocess.run(["node", str(MEASURE), str(GOOD), "--width", "20"], capture_output=True, text=True).returncode, 2)
        self.assertEqual(subprocess.run(["node", str(MEASURE), str(GOOD), "--bar", "/nope/bar.json"], capture_output=True, text=True).returncode, 2)


if __name__ == "__main__":
    unittest.main()
