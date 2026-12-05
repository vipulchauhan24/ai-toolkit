"""Tests for the specimen: shared/kit/specimen/ (one screen of the kit's key parts, as plain markup) and
shared/kit/scripts/specimen.mjs (puts a dealt look on it).

The page is exported from the lab (`pnpm specimen` in lab/). test_lab.py checks that the committed files match the lab as it
is now; these tests check the page itself and what specimen.mjs does with a look. They need Node.js 22 or newer, and the
browser tests need Playwright and a Chromium (decision D-8): without them those tests are skipped.

Run: python3 -m unittest scripts/tests/test_specimen.py -v
"""
import json
import re
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
KIT = ROOT / "shared" / "kit"
SPECIMEN = KIT / "specimen"
SCRIPT = KIT / "scripts" / "specimen.mjs"
CHECK = KIT / "scripts" / "check_ui.mjs"
DEAL = KIT / "scripts" / "deal.mjs"


def node(*args):
    return subprocess.run(["node", *map(str, args)], capture_output=True, text=True, timeout=240)


class Case(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        if shutil.which("node") is None:
            raise unittest.SkipTest("node is missing: set it up first (setup-chimp lists what the skills need)")

    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self._tmp.cleanup)
        self.tmp = Path(self._tmp.name)

    def deal(self, name, seed, pick):
        """A project with a look dealt and picked: returns its tokens file."""
        project = self.tmp / name
        project.mkdir()
        kind = next(iter(json.loads((KIT / "kinds.json").read_text())["kinds"]))
        history = self.tmp / f"{name}-history.json"
        self.assertEqual(node(DEAL, "--kind", kind, "--seed", seed, "--project", project, "--history", history).returncode, 0)
        self.assertEqual(node(DEAL, "--pick", pick, "--project", project, "--history", history).returncode, 0)
        return project / "styles" / "kit" / "tokens.css"

    def check(self, page, *args):
        done = node(CHECK, page, "--json", *args)
        if done.returncode == 3:
            raise unittest.SkipTest(done.stderr.strip())
        self.assertIn(done.returncode, (0, 1), done.stderr)
        return json.loads(done.stdout)["faults"]


class Page(Case):
    html = (SPECIMEN / "specimen.html").read_text()
    css = (SPECIMEN / "specimen.css").read_text()

    def test_it_is_plain_markup_with_one_stylesheet(self):
        self.assertNotIn("<script", self.html)
        self.assertNotIn("next-route-announcer", self.html)
        self.assertEqual(re.findall(r'<link[^>]*rel="stylesheet"[^>]*>', self.html), ['<link rel="stylesheet" href="specimen.css">'])
        self.assertEqual(self.html.count("<main"), 1)
        self.assertEqual(self.html.count("<h1"), 1)
        self.assertIn('<html lang="en" data-theme="light">', self.html)

    def test_the_stylesheet_carries_the_kits_default_look_and_no_font_files_of_the_lab(self):
        self.assertIn("--color-primary", self.css)
        self.assertIn("--radius-panel", self.css)
        self.assertNotIn("@font-face", self.css)
        self.assertNotIn("/_next/", self.css)

    def test_it_shows_the_parts_a_look_is_judged_by(self):
        shown = set(re.findall(r'data-kit="([A-Za-z]+)"', self.html))
        for part in ("AppShell", "Sidebar", "PageHeader", "SectionHeader", "Tabs", "Button", "StatusPill", "Badge", "Tag", "TextInput", "Select", "Checkbox", "Switch", "Progress", "Avatar", "IdentityTile"):
            self.assertIn(part, shown, part)

    def test_it_is_a_screen_with_real_looking_data_and_no_placeholders(self):
        for placeholder in ("Lorem", "John Doe", "Acme", "example.com"):
            self.assertNotIn(placeholder, self.html)

    def test_it_passes_the_screen_check_in_light_and_dark_at_five_widths(self):
        faults = self.check(SPECIMEN / "specimen.html", "--screen", "--widths", "1440,1024,768,390,320", "--themes", "light,dark")
        self.assertEqual(faults, [])


class Look(Case):
    def test_a_dealt_look_becomes_plain_css_after_the_specimens_own(self):
        tokens = self.deal("a", "11", "1")
        done = node(SCRIPT, "--tokens", tokens, "--out", self.tmp / "out")
        self.assertEqual(done.returncode, 0, done.stderr)
        look = (self.tmp / "out" / "look.css").read_text()
        self.assertNotIn("@theme", look)
        self.assertRegex(look, r":root \{\s*--color-")
        primary = re.search(r"--color-primary:\s*([^;]+);", tokens.read_text()).group(1)
        self.assertIn(f"--color-primary: {primary};", look)
        html = (self.tmp / "out" / "specimen.html").read_text()
        self.assertLess(html.index('href="specimen.css"'), html.index('href="look.css"'))
        self.assertEqual((self.tmp / "out" / "specimen.css").read_text(), (SPECIMEN / "specimen.css").read_text())

    def test_two_looks_make_two_different_pages_that_each_pass_the_check_in_both_themes(self):
        pages = []
        for name, seed, pick in (("a", "11", "1"), ("b", "11", "2")):
            tokens = self.deal(name, seed, pick)
            self.assertEqual(node(SCRIPT, "--tokens", tokens, "--out", self.tmp / f"out-{name}").returncode, 0)
            pages.append(self.tmp / f"out-{name}" / "specimen.html")
            faults = self.check(pages[-1], "--screen", "--widths", "1440,390", "--themes", "light,dark")
            self.assertEqual(faults, [], name)
        self.assertNotEqual((pages[0].parent / "look.css").read_text(), (pages[1].parent / "look.css").read_text())

    def test_the_dark_theme_of_a_look_is_chosen_with_a_flag(self):
        tokens = self.deal("a", "11", "1")
        self.assertEqual(node(SCRIPT, "--tokens", tokens, "--out", self.tmp / "out", "--theme", "dark").returncode, 0)
        self.assertIn('data-theme="dark"', (self.tmp / "out" / "specimen.html").read_text())

    def test_extra_css_for_the_dealt_typefaces_is_appended(self):
        tokens = self.deal("a", "11", "1")
        fonts = self.tmp / "fonts.css"
        fonts.write_text('@font-face { font-family: "Dealt Sans"; src: url("dealt.woff2"); }\n')
        self.assertEqual(node(SCRIPT, "--tokens", tokens, "--out", self.tmp / "out", "--css", fonts).returncode, 0)
        self.assertIn('font-family: "Dealt Sans"', (self.tmp / "out" / "look.css").read_text())

    def test_a_file_that_is_not_a_dealt_look_is_refused(self):
        plain = self.tmp / "plain.css"
        plain.write_text("body { color: red; }\n")
        done = node(SCRIPT, "--tokens", plain, "--out", self.tmp / "out")
        self.assertEqual(done.returncode, 2)
        self.assertIn("not a dealt look", done.stderr)
        self.assertFalse((self.tmp / "out").exists(), "a refused look writes nothing")

    def test_bad_arguments_exit_2(self):
        self.assertEqual(node(SCRIPT).returncode, 2)
        self.assertEqual(node(SCRIPT, "--tokens", self.tmp / "none.css", "--out", self.tmp / "out").returncode, 2)
        tokens = self.deal("a", "11", "1")
        self.assertEqual(node(SCRIPT, "--tokens", tokens, "--out", self.tmp / "out", "--theme", "sepia").returncode, 2)


if __name__ == "__main__":
    unittest.main()
