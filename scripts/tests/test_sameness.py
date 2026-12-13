"""Tests for scripts/sameness.py: two deals that share a part, and two shots that look alike, are found.

The shots are drawn here, so no browser is needed.

Run: python3 -m unittest scripts/tests/test_sameness.py -v
"""
import json
import struct
import subprocess
import sys
import tempfile
import unittest
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SCRIPT = ROOT / "scripts" / "sameness.py"
BASELINE = ROOT / "gallery" / "runs" / "2026-12-02-baseline" / "skill-builder" / "editor"

WHITE, INK, BLUE, GREEN = (255, 255, 255), (20, 20, 24), (30, 80, 220), (20, 140, 90)


def draw(path, blocks, ground=WHITE, size=(170, 160), alpha=False, kind=0):
    """A PNG of flat blocks [(left, top, right, bottom, colour)], every row filtered with `kind` (0 none, 1 sub,
    2 up, 3 average, 4 Paeth)."""
    width, height = size
    step = 4 if alpha else 3
    rows = []
    for y in range(height):
        line = bytearray()
        for x in range(width):
            colour = ground
            for left, top, right, bottom, fill in blocks:
                if left <= x < right and top <= y < bottom:
                    colour = fill
            line += bytes(colour) + (b"\xff" if alpha else b"")
        rows.append(line)
    out, above = bytearray(), bytearray(width * step)
    for line in rows:
        out.append(kind)
        for i, value in enumerate(line):
            left = line[i - step] if i >= step else 0
            up, corner = above[i], above[i - step] if i >= step else 0
            guess = left + up - corner
            paeth = min((left, up, corner), key=lambda v: abs(guess - v))
            out.append((value - (0, left, up, (left + up) // 2, paeth)[kind]) & 255)
        above = line

    def chunk(name, body):
        return struct.pack(">I", len(body)) + name + body + struct.pack(">I", zlib.crc32(name + body))

    header = struct.pack(">IIBBBBB", width, height, 8, 6 if alpha else 2, 0, 0, 0)
    path.write_bytes(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", header) + chunk(b"IDAT", zlib.compress(bytes(out))) + chunk(b"IEND", b""))
    return path


SIDEBAR = [(0, 0, 40, 160, INK), (50, 10, 160, 40, BLUE)]
TOP_BAR = [(0, 0, 170, 20, GREEN), (10, 90, 80, 150, GREEN), (90, 90, 160, 150, INK)]


class Case(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.dir = Path(tmp.name)

    def run_it(self, *args):
        return subprocess.run([sys.executable, "-B", str(SCRIPT), *map(str, args)], capture_output=True, text=True, timeout=120)


class Deals(Case):
    def project(self, name, palette="slate", font="plex", shell="sidebar", density="comfortable", radius="soft", pick=1):
        folder = self.dir / name / ".agent" / "kit"
        folder.mkdir(parents=True)
        option = {"n": 1, "palette": palette, "font": font, "shell": shell, "density": density, "radius": radius}
        (folder / "deal.json").write_text(json.dumps({"options": [option], "pick": pick}))
        return self.dir / name

    def test_three_different_deals_pass(self):
        projects = [self.project("a"), self.project("b", "moss", "figtree", "rail"),
                    self.project("c", "clay", "geist", radius="round")]
        done = self.run_it("deals", *projects)
        self.assertEqual(done.returncode, 0, done.stdout)
        self.assertIn("SAMENESS: PASS", done.stdout)

    def test_each_shared_part_is_named(self):
        first = self.project("a")
        for name, other, message in [
            ("b", dict(font="figtree", shell="rail"), "share palette (slate)"),
            ("c", dict(palette="moss", shell="rail"), "share font pairing (plex)"),
            ("d", dict(palette="moss", font="figtree"), "share shell, density and radius (sidebar, comfortable, soft)"),
        ]:
            with self.subTest(message=message):
                done = self.run_it("deals", first, self.project(name, **other))
                self.assertEqual(done.returncode, 1, done.stdout)
                self.assertIn(message, done.stdout)

    def test_a_deal_with_no_pick_and_a_missing_record_exit_2(self):
        for other, message in [(self.project("b", pick=None), "no option is picked"), (self.dir / "none", "not a deal record")]:
            done = self.run_it("deals", self.project(f"a-{other.name}"), other)
            self.assertEqual(done.returncode, 2, done.stdout)
            self.assertIn(message, done.stdout)


class Shots(Case):
    def test_the_same_screen_twice_is_too_alike(self):
        a = draw(self.dir / "a.png", SIDEBAR)
        done = self.run_it("shots", a, draw(self.dir / "b.png", SIDEBAR, alpha=True))
        self.assertEqual(done.returncode, 1, done.stdout)
        self.assertIn("colour overlap 1.00", done.stdout)
        self.assertIn("shape 0 of 256", done.stdout)

    def test_another_layout_in_other_colours_passes(self):
        done = self.run_it("shots", draw(self.dir / "a.png", SIDEBAR), draw(self.dir / "b.png", TOP_BAR, ground=(245, 240, 230)))
        self.assertEqual(done.returncode, 0, done.stdout)

    def test_one_measure_alone_does_not_fail_a_pair(self):
        a = draw(self.dir / "a.png", SIDEBAR)
        # the same shape on another ground: the colours tell them apart
        other_colour = draw(self.dir / "b.png", SIDEBAR, ground=(240, 236, 228))
        done = self.run_it("shots", a, other_colour)
        self.assertEqual(done.returncode, 0, done.stdout)

    def test_every_row_filter_reads_the_same_picture(self):
        plain = draw(self.dir / "a.png", SIDEBAR + TOP_BAR)
        for kind in (1, 2, 3, 4):
            with self.subTest(kind=kind):
                done = self.run_it("shots", plain, draw(self.dir / f"f{kind}.png", SIDEBAR + TOP_BAR, kind=kind))
                self.assertIn("colour overlap 1.00", done.stdout)
                self.assertIn("shape 0 of 256", done.stdout)

    def test_only_the_first_screen_counts(self):
        short = draw(self.dir / "a.png", SIDEBAR, size=(170, 900))
        tall = draw(self.dir / "b.png", SIDEBAR + [(0, 900, 170, 1100, BLUE)], size=(170, 1100))
        self.assertIn("colour overlap 1.00", self.run_it("shots", short, tall).stdout)

    def test_a_browser_s_shots_are_read(self):
        done = self.run_it("shots", BASELINE / "light-1440.png", BASELINE / "dark-1440.png")
        self.assertEqual(done.returncode, 0, done.stdout)

    def test_a_file_that_is_not_a_png_exits_2(self):
        (self.dir / "x.png").write_text("no")
        done = self.run_it("shots", draw(self.dir / "a.png", SIDEBAR), self.dir / "x.png")
        self.assertEqual(done.returncode, 2, done.stdout)
        self.assertIn("not a PNG", done.stdout)


if __name__ == "__main__":
    unittest.main()
