"""Tests for shared/copy/copy_lint.py: the application copy checks.

Each rule is tested by one planted string that must trip it, and a set of clean strings that must trip nothing. A test also
holds the rules the code reports and the rules app-copy-rules.md describes together.

Run: python3 -m unittest scripts/tests/test_copy_lint.py -v
"""
import importlib.util
import json
import re
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
LINT = ROOT / "shared" / "copy" / "copy_lint.py"
RULES_DOC = ROOT / "shared" / "copy" / "app-copy-rules.md"

spec = importlib.util.spec_from_file_location("copy_lint", LINT)
copy_lint = importlib.util.module_from_spec(spec)
spec.loader.exec_module(copy_lint)

TERMS = "| Term | Instead of | Means |\n| ---- | ---------- | ----- |\n| draft | document, file | A skill being written |\n\nkeep: Skill Builder\n"

# a screen that is right: every kind of string a screen of this product has
BASE = [
    ("all", "Page title", "title", "Create"),
    ("all", "Primary action", "button", "New skill"),
    ("empty", "Drafts", "empty", "No drafts yet. Start a skill above."),
    ("error", "Drafts", "error", "Your drafts could not be read from this browser. Reload the page and try again."),
]


def table(rows):
    return "| State | Where | Kind | Text |\n| ----- | ----- | ---- | ---- |\n" + "".join(f"| {s} | {w} | {k} | {t} |\n" for s, w, k, t in rows)


class Case(unittest.TestCase):
    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self._tmp.cleanup)
        self.dir = Path(self._tmp.name)
        (self.dir / "terms.md").write_text(TERMS)

    def lint(self, extra=(), base=BASE, terms=True, raw=None):
        path = self.dir / "screen.md"
        path.write_text(raw if raw is not None else table(list(base) + [("all", "Under test", k, t) for k, t in extra]))
        if not terms:
            (self.dir / "terms.md").unlink()
        done = subprocess.run(["python3", str(LINT), str(path), "--json"], capture_output=True, text=True, timeout=60)
        self.assertIn(done.returncode, (0, 1), done.stderr)
        return done.returncode, json.loads(done.stdout)["faults"]

    def rules(self, kind, text, **kw):
        _, faults = self.lint([(kind, text)], **kw)
        return {f["rule"]: f["level"] for f in faults if f["where"] == "Under test"}


class Clean(Case):
    def test_a_screen_with_nothing_wrong_has_no_finding(self):
        code, faults = self.lint()
        self.assertEqual((code, faults), (0, []))

    def test_good_strings_of_every_kind_trip_nothing(self):
        good = [
            ("button", "Save changes"), ("button", "Delete draft"), ("button", "Cancel"), ("button", "New skill"), ("button", "Export as zip"),
            ("link", "Read the install steps"), ("label", "Skill name"), ("placeholder", "my-skill"), ("title", "Editor"), ("title", "Skill Builder"),
            ("helper", "Lowercase letters, numbers and hyphens. Up to 64 characters."), ("success", "Draft saved."), ("toast", "Draft deleted. Undo."),
            ("tooltip", "Copy the skill name"), ("body", "Clearing site data deletes your drafts."), ("confirm", "Delete this draft? It cannot be restored."),
            ("loading", "Loading drafts"),
            ("error", "The draft could not be saved because this browser's storage is full. Free up space and try again."),
        ]
        for kind, text in good:
            self.assertEqual(self.rules(kind, text), {}, f"{kind}: {text}")


class EachRule(Case):
    planted = [
        ("placeholder-text", "body", "Lorem ipsum dolor sit amet."),
        ("placeholder-text", "label", "John Doe"),
        ("emoji", "body", "Your draft is saved 🎉"),
        ("greeting", "title", "Welcome back, Alex"),
        ("interjection", "error", "Oops, the drafts could not be read. Reload the page and try again."),
        ("exclamation", "body", "Your draft is saved!"),
        ("model-phrase", "body", "Unlock your skills and leverage the editor."),
        ("soft-model-phrase", "body", "A robust editor for your skills."),
        ("filler", "body", "Simply open the editor to write a skill."),
        ("em-dash", "body", "Your draft is saved — in this browser."),
        ("not-just", "body", "Not just a form but a guide to every step."),
        ("all-caps", "body", "This is IMPORTANT to read before you go on."),
        ("title-case", "button", "Create A New Skill"),
        ("punctuation", "button", "Save draft."),
        ("punctuation", "body", "Your draft was saved to this browser"),
        ("length", "button", "Create a brand new skill from scratch"),
        ("generic-button", "button", "Submit"),
        ("generic-button", "link", "Click here"),
        ("weak-button", "button", "Confirm"),
        ("button-verb", "button", "Skills overview"),
        ("button-object", "button", "Delete"),
        ("error-vague", "error", "Something went wrong."),
        ("error-short", "error", "Saving failed. Retry."),
        ("error-no-next-step", "error", "The draft could not be saved to this browser."),
        ("blame", "error", "You entered a name that is too long. Shorten it and try again."),
        ("empty-vague", "empty", "No data."),
        ("empty-no-next-step", "empty", "There are no drafts in this browser."),
        ("loading-text", "loading", "Please wait."),
        ("term-synonym", "body", "Open a document to edit it."),
        ("generic-noun", "body", "Select an item to continue."),
        ("empty-text", "body", ""),
    ]

    def test_each_planted_string_trips_its_rule(self):
        for rule, kind, text in self.planted:
            with self.subTest(rule=rule, text=text):
                self.assertIn(rule, self.rules(kind, text))

    def test_the_level_of_each_rule_is_the_one_the_rules_file_gives(self):
        fails = {"placeholder-text", "emoji", "greeting", "interjection", "model-phrase", "all-caps", "generic-button", "error-vague", "empty-vague", "term-synonym", "empty-text"}
        for rule, kind, text in self.planted:
            if rule in ("exclamation", "length", "punctuation"):
                continue
            found = self.rules(kind, text)
            self.assertEqual(found[rule], "FAIL" if rule in fails else "WARN", rule)

    def test_an_exclamation_fails_in_a_title_a_button_and_an_error_and_warns_elsewhere(self):
        self.assertEqual(self.rules("button", "Save now!")["exclamation"], "FAIL")
        self.assertEqual(self.rules("title", "Overview!")["exclamation"], "FAIL")
        self.assertEqual(self.rules("body", "Your draft is saved!")["exclamation"], "WARN")

    def test_length_warns_over_the_limit_of_a_kind_and_fails_well_over(self):
        self.assertEqual(self.rules("button", "Create a new skill now")["length"], "WARN")
        self.assertEqual(self.rules("button", "Create a brand new skill from scratch")["length"], "FAIL")

    def test_a_name_in_the_keep_line_is_written_as_it_is(self):
        self.assertEqual(self.rules("title", "Skill Builder"), {})
        self.assertIn("title-case", self.rules("title", "Skill Builder And Other Things"))

    def test_a_banned_synonym_is_found_in_any_plural(self):
        self.assertIn("term-synonym", self.rules("body", "Your documents are listed here."))
        found = self.rules("body", "Open a draft to edit it.")
        self.assertNotIn("term-synonym", found)

    def test_a_noun_the_terms_file_defines_is_not_generic(self):
        defined = "| Term | Instead of | Means |\n| ---- | ---------- | ----- |\n| item | thing | An entry of the queue |\n"
        (self.dir / "terms.md").write_text(defined)
        self.assertNotIn("generic-noun", self.rules("body", "Select an item to continue."))


class FileLevel(Case):
    def test_a_screen_with_no_title_fails(self):
        _, faults = self.lint(base=[r for r in BASE if r[2] != "title"])
        self.assertEqual([(f["rule"], f["level"]) for f in faults], [("no-title", "FAIL")])

    def test_a_screen_with_no_empty_or_error_state_warns_for_each(self):
        _, faults = self.lint(base=[("all", "Page title", "title", "Overview")])
        self.assertEqual(sorted(f["rule"] for f in faults), ["no-empty-state", "no-error-state"])

    def test_no_terms_file_warns_and_skips_the_term_checks(self):
        _, faults = self.lint([("body", "Open a document to edit it.")], terms=False)
        rules = {f["rule"] for f in faults}
        self.assertIn("no-terms", rules)
        self.assertNotIn("term-synonym", rules)

    def test_a_bad_kind_a_bad_state_a_short_row_and_no_table_are_format_faults(self):
        for raw in (table(BASE) + "| all | Where | colour | text |\n", table(BASE) + "| sometimes | Where | body | text |\n", table(BASE) + "| all | body | only three |\n", "just words\n"):
            code, faults = self.lint(raw=raw)
            self.assertEqual(code, 1)
            self.assertIn("format", {f["rule"] for f in faults}, raw[-60:])


class Usage(Case):
    def test_a_folder_is_searched_and_terms_md_is_not_a_screen(self):
        (self.dir / "screen.md").write_text(table(BASE))
        done = subprocess.run(["python3", str(LINT), str(self.dir), "--json"], capture_output=True, text=True, timeout=60)
        result = json.loads(done.stdout)
        self.assertEqual((done.returncode, result["faults"], len(result["files"])), (0, [], 1))

    def test_the_text_output_names_the_file_line_and_string_and_ends_with_a_verdict(self):
        (self.dir / "screen.md").write_text(table(BASE + [("all", "Under test", "button", "Submit")]))
        done = subprocess.run(["python3", str(LINT), str(self.dir / "screen.md")], capture_output=True, text=True, timeout=60)
        self.assertEqual(done.returncode, 1)
        self.assertIn('FAIL generic-button: screen.md:7 Under test "Submit"', done.stdout)
        self.assertIn("Instead: A verb and its object", done.stdout)
        self.assertEqual(done.stdout.strip().splitlines()[-2:], ["SUMMARY 1 FAIL, 0 WARN (1 files)", "FAIL"])

    def test_every_finding_says_what_to_do_instead(self):
        for rule, kind, text in EachRule.planted:
            _, faults = self.lint([(kind, text)])
            for f in faults:
                self.assertTrue(f["how"], f["rule"])

    def test_bad_arguments_and_missing_files_exit_2(self):
        self.assertEqual(subprocess.run(["python3", str(LINT)], capture_output=True, text=True).returncode, 2)
        self.assertEqual(subprocess.run(["python3", str(LINT), str(self.dir / "none.md")], capture_output=True, text=True).returncode, 2)
        empty = self.dir / "empty"
        empty.mkdir()
        self.assertEqual(subprocess.run(["python3", str(LINT), str(empty)], capture_output=True, text=True).returncode, 2)


class Rules(unittest.TestCase):
    def test_the_rules_the_code_reports_are_the_rules_the_file_describes(self):
        doc = re.findall(r"^\| `([a-z-]+)` \|", RULES_DOC.read_text(), flags=re.M)
        self.assertEqual(sorted(doc), sorted(copy_lint.RULES))
        self.assertEqual(len(doc), len(set(doc)), "a rule is described twice")

    def test_every_rule_the_code_adds_is_in_the_list(self):
        source = LINT.read_text()
        used = set(re.findall(r'add\("([a-z-]+)"', source)) | set(re.findall(r'\("([a-z-]+)", "(?:FAIL|WARN)"', source)) | set(re.findall(r'"rule": "([a-z-]+)"', source))
        self.assertTrue(used <= set(copy_lint.RULES), used - set(copy_lint.RULES))

    def test_every_rule_has_a_planted_string_in_these_tests(self):
        covered = {rule for rule, _, _ in EachRule.planted} | {"exclamation", "no-title", "no-empty-state", "no-error-state", "no-terms", "format", "map-screen", "map-state"}  # the map rules: test_copywriter.py
        self.assertEqual(set(copy_lint.RULES) - covered, set())


if __name__ == "__main__":
    unittest.main()
