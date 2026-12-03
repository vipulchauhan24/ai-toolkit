"""Tests for the kit's data: shared/kit/ (plan section 6).

Phase 0 holds the ported taste-skill data: the 7 app styles, 5 shells, 25 screen patterns, 13 kinds of product
and the quality-bar ranges. These tests check that every reference points at something that exists, that every
range has a source and names a measure measure.mjs takes, and that the credit file is there.

Phase 1 adds the partner-file checks for components (recipe and matrix page), no raw values in components, and
valid tokens.

Run: python3 -m unittest scripts/tests/test_kit.py -v
"""
import json
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
KIT = ROOT / "shared" / "kit"


def load(path):
    return json.loads((KIT / path).read_text(encoding="utf-8"))


class StylesShellsKinds(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.styles = load("tokens/styles.json")
        cls.kinds = load("kinds.json")
        cls.style_ids = [s["id"] for s in cls.styles["styles"]]
        cls.shell_ids = [s["id"] for s in cls.kinds["shells"]]
        cls.pattern_ids = [p["id"] for p in cls.kinds["patterns"]]

    def test_the_counts_of_the_source(self):
        self.assertEqual(len(self.style_ids), 7)
        self.assertEqual(len(self.shell_ids), 5)
        self.assertEqual(len(self.pattern_ids), 25)
        self.assertEqual(len(self.kinds["kinds"]), 13)

    def test_ids_are_unique(self):
        for ids in (self.style_ids, self.shell_ids, self.pattern_ids):
            self.assertEqual(len(ids), len(set(ids)))

    def test_every_style_has_what_the_deal_needs(self):
        for style in self.styles["styles"]:
            with self.subTest(style=style["id"]):
                self.assertIn(style["theme"], ("light", "dark"))
                self.assertTrue(style["idea"] and style["colourBudget"] and style["signature"])
                self.assertTrue(style["identity"], "two or three ways to take a face from the brief")
                tokens = style["tokens"]
                for key in ("ground", "surface", "text", "muted", "border", "accent", "positive", "negative", "chart", "pills", "radius", "font", "density", "rowHeight", "sidebarWidth", "controlHeight"):
                    self.assertIn(key, tokens)
                self.assertIn(tokens["density"], ("sparse", "medium", "dense"))
                self.assertIn(style["shell"], self.shell_ids)
                for alternative in style.get("shellAlternatives", []):
                    self.assertIn(alternative, self.shell_ids)

    def test_every_colour_in_a_style_is_a_hex_value(self):
        import re
        hexre = re.compile(r"^#[0-9a-fA-F]{6}$")
        for style in self.styles["styles"]:
            t = style["tokens"]
            colours = [t[k] for k in ("ground", "surface", "raised", "border", "rule", "control", "text", "muted", "accent", "positive", "negative", "warning") if k in t]
            colours += t["chart"] + [c for pair in t["pills"].values() for c in pair]
            for colour in colours:
                self.assertRegex(colour, hexre, style["id"])

    def test_the_role_map_names_every_token_field(self):
        mapped = set(self.styles["roleMap"])
        for style in self.styles["styles"]:
            for key in style["tokens"]:
                self.assertTrue(key in mapped or f"{key}.card" in mapped or key == "radius", f"{style['id']}: {key} has no role")

    def test_kinds_point_at_styles_and_patterns_at_kinds(self):
        for name, kind in self.kinds["kinds"].items():
            self.assertTrue(kind["styles"] and kind["screens"], name)
            for style in kind["styles"]:
                self.assertIn(style, self.style_ids, f"kind {name}")
        for pattern in self.kinds["patterns"]:
            self.assertTrue(pattern["blueprint"] and pattern["name"], pattern["id"])
            for kind in pattern.get("kinds", []):
                self.assertIn(kind, self.kinds["kinds"], f"pattern {pattern['id']}")

    def test_every_shell_has_numbers_and_a_phone_version(self):
        for shell in self.kinds["shells"]:
            self.assertTrue(shell["numbers"] and shell["blueprint"] and shell["phone"], shell["id"])

    def test_the_source_is_credited_in_both_files(self):
        for doc in (self.styles, self.kinds):
            self.assertEqual(doc["source"]["commit"], "12af471")
            self.assertEqual(doc["source"]["licence"], "MIT")


class QualityBar(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.bar = load("quality-bar.json")
        listing = subprocess.run(["node", str(KIT / "scripts" / "measure.mjs"), "--list"], capture_output=True, text=True, check=True)
        cls.measures = {line.split("\t")[0] for line in listing.stdout.splitlines()}

    def test_every_range_names_a_measure_that_measure_mjs_takes(self):
        for item in self.bar["ranges"]:
            self.assertIn(item["measure"], self.measures, item["id"])

    def test_every_range_has_a_source_a_basis_and_a_sane_band(self):
        ids = [r["id"] for r in self.bar["ranges"]]
        self.assertEqual(len(ids), len(set(ids)))
        for item in self.bar["ranges"]:
            with self.subTest(range=item["id"]):
                self.assertTrue(item["source"], "each range is marked with its source")
                self.assertIn(item["basis"], self.bar["basisValues"])
                self.assertTrue("min" in item or "max" in item)
                if "min" in item and "max" in item:
                    self.assertLessEqual(item["min"], item["max"])
                if "median" in item:
                    self.assertGreaterEqual(item["median"], item.get("min", item["median"]))
                    self.assertLessEqual(item["median"], item.get("max", item["median"]))
                if "studyRange" in item:
                    low, high = item["studyRange"]
                    self.assertLessEqual(low, high)
                    if "median" in item:
                        self.assertTrue(low <= item["median"] <= high)

    def test_every_range_of_the_study_basis_cites_the_chapter(self):
        for item in self.bar["ranges"]:
            if item["basis"] == "study":
                self.assertIn("T2.1", item["source"], item["id"])

    def test_the_ranges_cover_the_areas_of_the_plan(self):
        areas = {r["area"] for r in self.bar["ranges"]}
        self.assertTrue({"type", "colour", "space", "density", "depth", "alignment", "chrome", "shape"} <= areas)

    def test_the_study_and_its_findings_are_recorded(self):
        self.assertEqual(self.bar["study"]["screens"], 23)
        self.assertEqual(len(self.bar["findings"]), 8)
        self.assertEqual(self.bar["level"], "warn")
        self.assertEqual(self.bar["stage"], "phases-0-to-4")

    def test_the_app_checks_are_recorded_for_check_ui(self):
        checks = self.bar["checks"]["list"]
        self.assertGreaterEqual(len(checks), 20)
        self.assertEqual(len({c["id"] for c in checks}), len(checks))
        for needed in ("heavy-shadow", "rainbow-chart", "placeholder-data", "tiny-text", "sidebar-phone", "no-title"):
            self.assertIn(needed, [c["id"] for c in checks])


class Credits(unittest.TestCase):
    def test_notice_credits_taste_skill_and_names_the_commit(self):
        text = (KIT / "NOTICE.md").read_text(encoding="utf-8")
        for needed in ("taste-skill", "MIT", "Leonxlnx", "12af471", "2.1.5"):
            self.assertIn(needed, text)


if __name__ == "__main__":
    unittest.main()
