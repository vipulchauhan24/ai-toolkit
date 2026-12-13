"""Tests for scripts/gallery.py: the page pairs the latest run with the baseline and reads the ratings.

Run: python3 -m unittest scripts/tests/test_gallery.py -v
"""
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SCRIPT = ROOT / "scripts" / "gallery.py"

TABLE = """| App | Screen | Hierarchy | Finish | Clarity | Distinctiveness | Note |
| --- | ------ | --------- | ------ | ------- | --------------- | ---- |
"""


class Gallery(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.dir = Path(tmp.name)

    def screen(self, run, app, screen, *shots, record=None):
        folder = self.dir / "runs" / run / app / screen
        folder.mkdir(parents=True)
        for name in shots:
            (folder / name).write_bytes(b"png")
        if record:
            (folder / "result.json").write_text(json.dumps(record))

    def rate(self, *runs):
        text = "# Ratings\n\n" + "\n".join(f"## Run `{run}`\n\n{TABLE}{rows}\n" for run, rows in runs)
        (self.dir / "ratings.md").write_text(text)

    def build(self):
        done = subprocess.run([sys.executable, "-B", str(SCRIPT), "--gallery", str(self.dir)], capture_output=True, text=True, timeout=60)
        self.assertEqual(done.returncode, 0, done.stdout + done.stderr)
        return (self.dir / "index.html").read_text()

    def test_the_latest_run_stands_beside_the_baseline(self):
        self.screen("2026-01-01-baseline", "skill-builder", "editor", "light-1440.png")
        self.screen("2026-02-01", "skill-builder", "editor", "editor-filled-light-1440.png")
        self.screen("2026-03-01", "skill-builder", "editor", "editor-filled-light-1440.png", "editor-empty-light-1440.png")
        page = self.build()
        self.assertIn("runs/2026-01-01-baseline/skill-builder/editor/light-1440.png", page)
        self.assertIn("runs/2026-03-01/skill-builder/editor/editor-filled-light-1440.png", page)
        self.assertNotIn("runs/2026-02-01/", page)
        self.assertNotIn("editor-empty", page)

    def test_a_screen_the_baseline_never_built_says_so(self):
        self.screen("2026-01-01-baseline", "skill-builder", "editor", "light-1440.png")
        self.screen("2026-02-01", "ledgerline", "sign-in", "light-1440.png")
        page = self.build()
        self.assertIn("ledgerline / sign-in", page)
        self.assertIn("Not built in this run", page)

    def test_a_screen_is_good_only_when_all_four_ratings_are_8_or_more(self):
        self.screen("2026-02-01", "ledgerline", "sign-in", "light-1440.png")
        self.screen("2026-02-01", "ledgerline", "overview", "light-1440.png")
        self.screen("2026-02-01", "skill-builder", "editor", "light-1440.png", record={"app": "A", "screen": "editor workspace"})
        self.rate(("2026-02-01", "| B | Sign in | 8 | 9 | 8 | 8 | |\n| B | Overview | 9 | 9 | 9 | 7 | |\n| A | Editor workspace | 8 | 8 | 8 | 8 | |"))
        page = self.build()
        self.assertIn("2 of 26 benchmark screens", page)
        self.assertIn("Rated: hierarchy 9, finish 9, clarity 9, distinctiveness 7", page)

    def test_empty_ratings_are_not_rated(self):
        self.screen("2026-02-01", "ledgerline", "sign-in", "light-1440.png")
        self.rate(("2026-02-01", "| B | Sign in | | | | | |"))
        self.assertIn("Not rated", self.build())

    def test_the_sameness_screens_stand_side_by_side(self):
        for name in ("finance", "devtool", "clinic"):
            self.screen("2026-02-01", "sameness", name, "light-1440.png")
        page = self.build()
        self.assertIn("same product", page)
        self.assertNotIn("sameness / finance", page)
        self.assertEqual(page.count("<img"), 3)

    def test_names_are_escaped(self):
        self.screen("2026-02-01", "ledgerline", "a&b", "light-1440.png")
        page = self.build()
        self.assertIn("a&amp;b", page)
        self.assertIn("a%26b/light-1440.png", page)

    def test_no_run_exits_2(self):
        done = subprocess.run([sys.executable, "-B", str(SCRIPT), "--gallery", str(self.dir)], capture_output=True, text=True, timeout=60)
        self.assertEqual(done.returncode, 2, done.stdout)


if __name__ == "__main__":
    unittest.main()
