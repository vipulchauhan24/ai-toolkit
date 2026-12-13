"""Tests for shared/kit/scripts/deal.mjs, the dealer of a product's look.

Every run uses a temporary project, a temporary history file and a temporary HOME, so nothing is written to the
real home folder.

Run: python3 -m unittest scripts/tests/test_deal.py -v
"""
import json
import os
import re
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DEAL = ROOT / "shared" / "kit" / "scripts" / "deal.mjs"
KIT = ROOT / "shared" / "kit"


class DealCase(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.tmp = Path(tmp.name)
        self.project = self.tmp / "project"
        self.project.mkdir()
        self.history = self.tmp / "history.json"
        self.home = self.tmp / "home"
        self.home.mkdir()

    def deal(self, *args, project=None):
        env = {**os.environ, "HOME": str(self.home), "USERPROFILE": str(self.home)}
        return subprocess.run(
            ["node", str(DEAL), *args, "--project", str(project or self.project), "--history", str(self.history)],
            capture_output=True, text=True, env=env, timeout=60,
        )

    def dealt(self, *args, **kw):
        done = self.deal(*args, **kw)
        self.assertEqual(done.returncode, 0, done.stderr)
        return json.loads(((kw.get("project") or self.project) / ".agent" / "kit" / "deal.json").read_text())

    def pick(self, n, **kw):
        done = self.deal("--pick", str(n), **kw)
        self.assertEqual(done.returncode, 0, done.stderr)
        return done


class Dealing(DealCase):
    def test_the_same_seed_and_history_deal_the_same_options(self):
        first = self.dealt("--kind", "devtools", "--seed", "11")["options"]
        second = self.dealt("--kind", "devtools", "--seed", "11")["options"]
        self.assertEqual(first, second)
        self.assertNotEqual(first, self.dealt("--kind", "devtools", "--seed", "12")["options"])

    def test_three_options_differ_in_palette_fonts_and_style(self):
        options = self.dealt("--kind", "analytics", "--seed", "5")["options"]
        self.assertEqual(len(options), 3)
        for key in ("palette", "font", "style"):
            self.assertEqual(len({o[key] for o in options}), 3, f"{key} should differ across the options")

    def test_a_kind_with_two_styles_still_gets_three_different_palettes(self):
        options = self.dealt("--kind", "report", "--seed", "3")["options"]
        self.assertEqual(len({o["style"] for o in options}), 2)
        self.assertEqual(len({o["palette"] for o in options}), 3)

    def test_each_option_fits_the_kind(self):
        kinds = json.loads((KIT / "kinds.json").read_text())["kinds"]
        palettes = {p["id"]: p for p in json.loads((KIT / "tokens" / "palettes.json").read_text())["palettes"]}
        for kind in ("finance", "markets", "workspace", "builder"):
            for option in self.dealt("--kind", kind, "--seed", "9")["options"]:
                self.assertIn(option["style"], kinds[kind]["styles"], kind)
                self.assertIn(kind, palettes[option["palette"]]["suits"], kind)

    def test_a_theme_can_be_asked_for(self):
        for option in self.dealt("--kind", "markets", "--theme", "dark", "--seed", "2")["options"]:
            self.assertEqual(option["theme"], "dark")
        for option in self.dealt("--kind", "finance", "--theme", "light", "--seed", "2")["options"]:
            self.assertEqual(option["theme"], "light")

    def test_every_option_carries_what_a_screen_needs(self):
        deal = self.dealt("--kind", "devtools", "--screens", "overview,list,settings", "--brief", "A queue monitor", "--seed", "4")
        self.assertEqual(deal["brief"], "A queue monitor")
        for option in deal["options"]:
            self.assertIn(option["radius"], ("sharp", "soft", "round"))
            self.assertIn(option["density"], ("comfortable", "compact"))
            self.assertIn(option["primary"], ("ink", "accent"))
            self.assertEqual(set(option["patterns"]), {"overview", "list", "settings"})
            self.assertTrue(option["face"] and option["signature"] and option["colourBudget"])
            self.assertEqual(len(option["fonts"]["packages"]), 2)

    def test_bad_arguments_exit_2_and_say_what_is_valid(self):
        no_kind = self.deal()
        self.assertEqual(no_kind.returncode, 2)
        unknown = self.deal("--kind", "spaceship")
        self.assertEqual(unknown.returncode, 2)
        self.assertIn("finance", unknown.stderr)
        self.assertEqual(self.deal("--kind", "finance", "--options", "9").returncode, 2)
        self.assertEqual(self.deal("--kind", "finance", "--theme", "blue").returncode, 2)
        bad_screen = self.deal("--kind", "finance", "--screens", "overview,lobby")
        self.assertEqual(bad_screen.returncode, 2)
        self.assertIn("lobby", bad_screen.stderr)

    def test_lists(self):
        for what, needle in (("kinds", "devtools"), ("styles", "framed-sheet"), ("palettes", "sheet-blue"), ("fonts", "Geist"), ("radius", "soft")):
            done = self.deal("--list", what)
            self.assertEqual(done.returncode, 0, what)
            self.assertIn(needle, done.stdout)
        self.assertEqual(self.deal("--list", "colours").returncode, 2)


class Frames(DealCase):
    """Shell, density and radius together are what the sameness test compares, so history avoids the three at once."""

    def test_products_in_a_row_do_not_get_the_same_frame(self):
        for trial in range(25):
            self.history.unlink(missing_ok=True)
            frames = []
            for i, kind in enumerate(("finance", "devtools", "smb-admin")):
                project = self.tmp / f"{trial}-{kind}"
                project.mkdir()
                option = self.dealt("--kind", kind, "--seed", str(trial * 10 + i + 1), project=project)["options"][0]
                self.pick(1, project=project)
                frames.append((option["shell"], option["density"], option["radius"]))
            with self.subTest(trial=trial):
                self.assertEqual(len(set(frames)), 3, frames)


class Picking(DealCase):
    def test_a_pick_writes_the_token_block_and_both_histories(self):
        deal = self.dealt("--kind", "devtools", "--brief", "Secret product name", "--seed", "21")
        self.pick(2)
        tokens = (self.project / "styles" / "kit" / "tokens.css").read_text()
        option = deal["options"][1]
        self.assertIn(f"palette {option['palette']}", tokens)
        self.assertIn("@theme static {", tokens)
        self.assertIn(':root[data-theme="dark"] {', tokens)
        for role in ("page", "surface", "text", "accent", "primary", "success-soft-text", "chart-1", "grid"):
            self.assertEqual(len(re.findall(rf"--color-{role}: #[0-9a-f]{{6}};", tokens)), 2, f"{role}: light and dark")
        self.assertIn("--font-sans:", tokens)
        self.assertIn("--radius-panel:", tokens)
        record = {"kind", "style", "palette", "font", "radius", "density", "shell", "at"}
        for history in (self.project / ".agent" / "kit" / "history.json", self.history):
            deals = json.loads(history.read_text())["deals"]
            self.assertEqual(len(deals), 1)
            self.assertEqual(set(deals[0]), record, "the history holds part ids only")
            self.assertNotIn("Secret", history.read_text(), "no brief and no name in the history")
        self.assertEqual(json.loads((self.project / ".agent" / "kit" / "deal.json").read_text())["pick"], 2)
        self.assertFalse(any(self.home.iterdir()), "the real home folder is never written when --history is given")

    def test_a_compact_option_repeats_the_compact_sizes_under_root(self):
        deal = self.dealt("--kind", "markets", "--theme", "dark", "--seed", "6")
        n = next(o["n"] for o in deal["options"] if o["density"] == "compact")
        self.pick(n)
        tokens = (self.project / "styles" / "kit" / "tokens.css").read_text()
        self.assertEqual(tokens.count("--control-h-md:"), 1)
        self.assertGreater(tokens.index("--control-h-md:"), tokens.index(':root[data-theme="dark"]'), "the compact block comes last")
        self.assertIn("--control-h-md: 1.875rem;", tokens)

    def test_a_comfortable_option_adds_no_density_block(self):
        deal = self.dealt("--kind", "finance", "--theme", "light", "--seed", "6")
        n = next(o["n"] for o in deal["options"] if o["density"] == "comfortable")
        self.pick(n)
        self.assertNotIn("--control-h-md", (self.project / "styles" / "kit" / "tokens.css").read_text())

    def test_nothing_to_pick_or_a_bad_number_exits_2(self):
        self.assertEqual(self.deal("--pick", "1").returncode, 2)
        self.dealt("--kind", "finance", "--seed", "1")
        self.assertEqual(self.deal("--pick", "7").returncode, 2)
        self.assertFalse((self.project / "styles").exists(), "a failed pick writes nothing")

    def test_a_look_that_was_picked_is_dealt_last_next_time(self):
        picked = {"palette": set(), "font": set(), "style": set()}
        deal = self.dealt("--kind", "devtools", "--seed", "1")
        for key in picked:
            picked[key].add(deal["options"][0][key])
        self.pick(1)
        for seed in range(2, 8):
            option = self.dealt("--kind", "devtools", "--options", "1", "--seed", str(seed))["options"][0]
            for key in picked:
                self.assertNotIn(option[key], picked[key], f"seed {seed}: {key} was dealt again at once")

    def test_two_products_in_a_row_do_not_share_a_palette_or_a_font(self):
        seen = set()
        for number, project_name in enumerate(("finance-app", "dev-app", "clinic-app"), start=1):
            project = self.tmp / project_name
            project.mkdir()
            kind = ("finance", "devtools", "smb-admin")[number - 1]
            self.dealt("--kind", kind, "--options", "3", "--seed", str(number), project=project)
            deal = json.loads((project / ".agent" / "kit" / "deal.json").read_text())
            self.pick(1, project=project)
            option = deal["options"][0]
            self.assertNotIn((option["palette"], option["font"]), seen)
            seen.add((option["palette"], option["font"]))
        self.assertEqual(len(json.loads(self.history.read_text())["deals"]), 3)
        self.assertEqual(len({d["palette"] for d in json.loads(self.history.read_text())["deals"]}), 3)


if __name__ == "__main__":
    unittest.main()
