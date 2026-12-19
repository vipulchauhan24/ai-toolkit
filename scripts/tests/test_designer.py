"""Tests for designer-chimp: the skill file, its record check, and the stage walked through from inside the skill's own folder.

The walk-through copies nothing by hand: the skill is synced into a temporary plugin by sync_shared.py and every command of the
stage is run from there, as the agent runs it. The look demo is a real server on a free port; each test stops what it starts.

Run: python3 -m unittest scripts/tests/test_designer.py -v
"""
import json
import re
import shutil
import subprocess
import tempfile
import unittest
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SKILL = ROOT / "plugin" / "skills" / "designer-chimp"
KIT = ROOT / "shared" / "kit"


def run(*args, cwd=None):
    return subprocess.run([str(a) for a in args], cwd=cwd, capture_output=True, text=True, timeout=180)


def fill(template, deal, shown):
    """The record, filled from a deal the way the skill fills it."""
    o = next(o for o in deal["options"] if o["n"] == deal["pick"])
    text = template.split("\n\n", 1)[1]  # the note under the title
    rows = {"<kind>": deal["kind"], "<style id>": o["style"], "<palette id>": o["palette"], "<font id>": o["font"], "<radius id>": o["radius"],
            "<comfortable or compact>": o["density"], "<shell id>": o["shell"], "<light or dark>": o["theme"]}
    for placeholder, value in rows.items():
        text = text.replace(placeholder, value)
    text = text.replace("<0 to 4. 0 means none: the look was chosen from the brief>", str(shown))
    text = text.replace("<the person, option N | the brief>", "the person, option %d" % deal["pick"] if shown else "the brief")
    text = text.replace("<One sentence: which way of taking a face from the brief this look uses, and why it suits this product. It must show on the first\nscreen.>", "The product's own hue on the main data element.")
    text = text.replace("<The deal's colour budget line, word for word.>", o["colourBudget"])
    text = text.replace("Sans: <name>. Mono: <name>.", f"Sans: {o['fonts']['sans']}. Mono: {o['fonts']['mono']}.")
    text = text.replace("<The packages from the deal, one per line, such as `@fontsource-variable/figtree`. ui-chimp installs them when the project exists.>", "\n".join(o["fonts"]["packages"]))
    text = text.replace("| <screen> | <pattern id from the deal> |", "\n".join(f"| {k} | {v} |" for k, v in o["patterns"].items()) or "| overview | none |")
    text = text.replace("Seed: <seed>. Sets dealt: <1 + the number of \"another set\" answers>. Option picked: <N> of <M>.", f"Seed: {deal['seed']}. Sets dealt: 1. Option picked: {deal['pick']} of {len(deal['options'])}.")
    return "# Design record: Example\n\n" + text.strip() + "\n"


class Case(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        if shutil.which("node") is None:
            raise unittest.SkipTest("node is missing: set it up first (setup-chimp lists what the skills need)")

    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self._tmp.cleanup)
        self.tmp = Path(self._tmp.name)
        self.plugin = self.tmp / "skills"
        for name in ("designer-chimp",):
            shutil.copytree(SKILL, self.plugin / name)
        self.sync = run("python3", ROOT / "scripts" / "sync_shared.py", "--shared", KIT.parent, "--skills", self.plugin, "--active", "designer-chimp")
        self.assertEqual(self.sync.returncode, 0, self.sync.stdout)
        self.scripts = self.plugin / "designer-chimp" / "scripts"
        self.project = self.tmp / "project"
        self.project.mkdir()
        self.addCleanup(lambda: run("node", self.scripts / "look-demo.mjs", "stop", "--project", self.project))
        self.template = (SKILL / "references" / "design-record-template.md").read_text()

    def deal(self, options=3, pick=None, seed="9", kind="devtools"):
        done = run("node", self.scripts / "deal.mjs", "--kind", kind, "--brief", "a web app for writing agent skills", "--screens", "list,builder", "--options", options,
                   "--seed", seed, "--project", self.project, "--history", self.tmp / "h.json")
        self.assertEqual(done.returncode, 0, done.stderr)
        if pick:
            done = run("node", self.scripts / "deal.mjs", "--pick", pick, "--project", self.project, "--history", self.tmp / "h.json")
            self.assertEqual(done.returncode, 0, done.stderr)
        return json.loads((self.project / ".agent" / "kit" / "deal.json").read_text())

    def record(self, shown=3, text=None):
        deal = json.loads((self.project / ".agent" / "kit" / "deal.json").read_text())
        path = self.project / ".agent" / "DESIGN.md"
        path.write_text(text if text is not None else fill(self.template, deal, shown))
        return path

    def check(self, path=None):
        return run("python3", self.scripts / "check_design.py", path or self.project / ".agent" / "DESIGN.md")


class TheSkill(unittest.TestCase):
    def test_it_passes_the_validator_in_strict_mode_at_version_1(self):
        done = run("python3", ROOT / "scripts" / "skill_validator.py", "--strict", SKILL)
        self.assertEqual(done.returncode, 0, done.stdout)
        self.assertRegex((SKILL / "SKILL.md").read_text(), r'version: "1\.0\.\d+"')

    def test_nothing_of_the_old_skill_is_left(self):
        for old in ("assets/presets", "scripts/design_tokens.py", "references/design-md-spec.md", "references/flavor-guide.md", "references/section-guide.md"):
            self.assertFalse((SKILL / old).exists(), old)

    def test_every_command_and_flag_in_the_instructions_exists(self):
        text = (SKILL / "SKILL.md").read_text()
        found = re.findall(r"(?:node|python3) scripts/([a-z_-]+\.(?:mjs|py))([^\n`]*)", text)
        self.assertGreaterEqual(len(found), 6)
        names = set()
        for script, rest in found:
            names.add(script)
            source = (KIT / "scripts" / script).read_text() if (KIT / "scripts" / script).exists() else (SKILL / "scripts" / script).read_text()
            for flag in re.findall(r"--[a-z][a-z-]*", rest):
                self.assertIn(flag, source, f"{script} has no {flag}")
        self.assertEqual(names, {"deal.mjs", "look-demo.mjs", "check_design.py"})

    def test_the_motion_skills_still_find_the_line_they_read(self):
        template = (SKILL / "references" / "design-record-template.md").read_text()
        self.assertRegex(template, r"## Elevation & Depth[\s\S]*Motion level: calm")
        for skill in ("animate-chimp", "choreograph-chimp", "review-animations-chimp"):
            self.assertIn("Motion level:", (ROOT / "plugin" / "skills" / skill / "SKILL.md").read_text())

    def test_the_description_claims_the_design_record_and_disowns_the_neighbours(self):
        text = (SKILL / "SKILL.md").read_text()
        description = re.search(r"description: >-\n((?:  .*\n)+)", text).group(1)
        self.assertIn("DESIGN.md", description.split("Not for")[0])
        for neighbour in ("ui-chimp", "copywriter-chimp", "animate-chimp"):
            self.assertIn(neighbour, description.split("Not for")[1])

    def test_the_critical_rules_say_the_person_picks_and_nothing_is_left_running(self):
        text = (SKILL / "SKILL.md").read_text()
        for phrase in ("Never pick for the person", "Never leave the demo running", "look-demo.mjs stop", "Do not take screenshots"):
            self.assertIn(phrase, text)


class TheRecord(Case):
    def test_a_record_filled_from_the_deal_passes(self):
        self.deal(pick="2")
        self.record()
        done = self.check()
        self.assertEqual(done.returncode, 0, done.stdout)
        self.assertIn("OK: the record matches the deal", done.stdout)

    def test_the_template_as_it_is_fails_on_its_placeholders(self):
        self.deal(pick="1")
        path = self.record(text=self.template)
        done = self.check(path)
        self.assertEqual(done.returncode, 1)
        self.assertIn("a placeholder is left", done.stdout)

    def test_a_value_that_is_not_what_the_deal_picked_is_named(self):
        deal = self.deal(pick="1")
        path = self.record()
        path.write_text(path.read_text().replace(f"| Palette | {deal['options'][0]['palette']} |", "| Palette | not-the-palette |"))
        done = self.check()
        self.assertEqual(done.returncode, 1)
        self.assertIn("the Look table says Palette is 'not-the-palette'", done.stdout)

    def test_a_deal_with_no_pick_is_named(self):
        self.deal()
        path = self.record(text=fill(self.template, {**json.loads((self.project / ".agent/kit/deal.json").read_text()), "pick": 1}, 3))
        done = self.check(path)
        self.assertEqual(done.returncode, 1)
        self.assertIn("no pick", done.stdout)

    def test_tokens_that_were_edited_are_named(self):
        self.deal(pick="1")
        self.record()
        tokens = self.project / "styles" / "kit" / "tokens.css"
        tokens.write_text(tokens.read_text().replace("--color-primary", "--color-brand", 1))
        done = self.check()
        self.assertEqual(done.returncode, 1)
        self.assertIn("styles/kit/tokens.css is not what `deal.mjs --pick` wrote", done.stdout)

    def test_a_missing_section_and_a_missing_motion_level_are_named(self):
        self.deal(pick="1")
        path = self.record()
        text = path.read_text().replace("## Face", "## Something else").replace("Motion level: calm", "")
        done = self.check(self.record(text=text))
        self.assertEqual(done.returncode, 1)
        self.assertIn("missing section: Face", done.stdout)
        self.assertIn("Motion level: calm", done.stdout)

    def test_looks_shown_must_be_a_number_to_four_and_the_person_must_have_chosen(self):
        self.deal(pick="1")
        original = self.record().read_text()
        done = self.check(self.record(text=original.replace("Looks shown: 3", "Looks shown: 7")))
        self.assertIn("'Looks shown:' must be a number from 0 to 4", done.stdout)
        done = self.check(self.record(text=original.replace("Chosen by: the person", "Chosen by: the brief")))
        self.assertIn("'Chosen by:' must say the person chose", done.stdout)
        done = self.check(self.record(shown=0))
        self.assertEqual(done.returncode, 0, done.stdout)

    def test_every_font_package_must_be_listed(self):
        deal = self.deal(pick="1")
        path = self.record()
        package = deal["options"][0]["fonts"]["packages"][0]
        done = self.check(self.record(text=path.read_text().replace(package, "")))
        self.assertIn(f"Fonts to install does not list {package}", done.stdout)

    def test_a_missing_record_exits_2(self):
        self.assertEqual(self.check(self.tmp / "none.md").returncode, 2)


class TheStage(Case):
    """The stage as the skill's steps say, run from inside the skill."""

    def test_deal_show_pick_stop_record_check(self):
        deal = self.deal(options=3)
        self.assertEqual(len(deal["options"]), 3)
        shown = run("node", self.scripts / "look-demo.mjs", "start", "--project", self.project)
        self.assertEqual(shown.returncode, 0, shown.stderr)
        url = re.search(r"at (http://127\.0\.0\.1:\d+/)", shown.stdout).group(1)
        self.assertEqual(urllib.request.urlopen(url, timeout=10).status, 200)
        # the check refuses while the demo is up
        picked = run("node", self.scripts / "deal.mjs", "--pick", "2", "--project", self.project, "--history", self.tmp / "h.json")
        self.assertEqual(picked.returncode, 0, picked.stderr)
        path = self.record(shown=3)
        up = self.check(path)
        self.assertEqual(up.returncode, 1)
        self.assertIn("a look demo is still recorded as running", up.stdout)
        stopped = run("node", self.scripts / "look-demo.mjs", "stop", "--project", self.project)
        self.assertIn("deleted", stopped.stdout)
        done = self.check(path)
        self.assertEqual(done.returncode, 0, done.stdout)

    def test_with_no_options_there_is_no_demo_and_stop_says_so(self):
        self.deal(options=1, pick="1")
        stopped = run("node", self.scripts / "look-demo.mjs", "stop", "--project", self.project)
        self.assertEqual(stopped.stdout.strip(), "no demo is running")
        self.record(shown=0)
        self.assertEqual(self.check().returncode, 0)

    def test_another_set_replaces_the_demo_and_the_old_one_is_gone(self):
        self.deal(seed="1")
        first = run("node", self.scripts / "look-demo.mjs", "start", "--project", self.project)
        first_url = re.search(r"at (http://\S+/)", first.stdout).group(1)
        self.deal(seed="2")
        second = run("node", self.scripts / "look-demo.mjs", "start", "--project", self.project)
        self.assertNotEqual(first_url, re.search(r"at (http://\S+/)", second.stdout).group(1))
        with self.assertRaises(OSError):
            urllib.request.urlopen(first_url, timeout=3)


class TheInput(unittest.TestCase):
    """The orchestrator's input has the Look options field, and its checker reads it."""

    CHECK = ROOT / "plugin" / "skills" / "orchestrator-chimp" / "scripts" / "check_input.py"
    TEMPLATE = (ROOT / "plugin" / "skills" / "orchestrator-chimp" / "assets" / "project-input-template.md").read_text()

    def check(self, value=None, drop_section=False):
        text = self.TEMPLATE.replace("| Name | | A short name", "| Name | demo | A short name").replace("| Source | | Path", "| Source | brief.md | Path")
        if value is not None:
            text = text.replace("| Look options | 3 |", f"| Look options | {value} |")
        if drop_section:
            text = re.sub(r"## Look\n.*?(?=## Stages)", "", text, flags=re.S)
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "input.md"
            path.write_text(text)
            return run("python3", self.CHECK, path, "--json")

    def test_the_template_has_the_field_with_its_options_and_a_default_of_three(self):
        self.assertRegex(self.TEMPLATE, r"\| Look options \| 3 \| 0 to 4\.")
        self.assertEqual(json.loads(self.check().stdout)["look_options"], 3)

    def test_zero_to_four_are_read(self):
        for n in range(5):
            self.assertEqual(json.loads(self.check(str(n)).stdout)["look_options"], n)

    def test_five_and_words_are_errors(self):
        for bad in ("5", "many", "-1"):
            done = self.check(bad)
            self.assertEqual(done.returncode, 1, bad)
            self.assertIn("Look options must be a whole number from 0 to 4", json.loads(done.stdout)["errors"][0])

    def test_an_older_input_without_the_section_still_works_and_means_three(self):
        done = self.check(drop_section=True)
        self.assertEqual(done.returncode, 0, done.stdout)
        self.assertEqual(json.loads(done.stdout)["look_options"], 3)


if __name__ == "__main__":
    unittest.main()
