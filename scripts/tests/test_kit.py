"""Tests for the kit scripts. Run: python3 -m unittest discover -s scripts/tests -v

Each test builds a throwaway kit in a temp folder, so the real kit is never touched.
The fixture entry's sources are made up for testing only and never appear in kit/.
"""
import contextlib
import io
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import build_index  # noqa: E402
import check_kit  # noqa: E402
import kit_lib as K  # noqa: E402
import new_kit_entry  # noqa: E402

CSS = """/* kit:fix-lift@1 */
@media (hover: hover) {
  .lift:hover { transform: translateY(-2px); }
}
.lift { transition: transform var(--duration-hover) var(--ease-out); }
@media (prefers-reduced-motion: reduce) { .lift { transition: none; } }
"""

ENTRY = """---
id: fix-lift
version: 1
kind: hover
intensity: calm
needs-js: false
licence: own
browser-support: all current browsers
reduced-motion: removed
proof: proof.png
files:
  - fix-lift.css
  - demo.html
tokens:
  - --duration-hover
  - --ease-out
sources:
  - https://example.com/article | Test Author | 2026-01-02 | CC-BY-4.0 | technique
shipped-by:
  - Example | https://example.com | observed 2026-01-02 | lifts cards on hover
---

# fix-lift

Lifts a card 2px on hover.

## Use when

- Cards that link somewhere.

## Avoid when

- Touch-only screens.

## Behavior contract

- Trigger: pointer hover. Moves 2px up over the hover duration.

## Reduced motion

The transition is removed; the card does not move.

## Changelog

- v1: first version
"""


def make_kit(root, css=CSS, entry=ENTRY):
    kit = Path(root)
    d = kit / "motion" / "fix-lift"
    d.mkdir(parents=True)
    (d / "entry.md").write_text(entry, encoding="utf-8")
    (d / "fix-lift.css").write_text(css, encoding="utf-8")
    (d / "demo.html").write_text("<!doctype html><html><body>demo</body></html>", encoding="utf-8")
    (d / "proof.png").write_bytes(b"\x89PNG fake")
    (kit / "templates").mkdir()
    (kit / "templates" / "entry.md").write_text(
        (K.DEFAULT_KIT / "templates" / "entry.md").read_text(encoding="utf-8"), encoding="utf-8")
    return kit


def run(fn, *args):
    out = io.StringIO()
    with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
        code = fn(list(args))
    return code, out.getvalue()


class KitTests(unittest.TestCase):
    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self._tmp.cleanup)
        self.root = Path(self._tmp.name)

    def kit(self, **kw):
        return make_kit(self.root / "kit", **kw)

    def build(self, kit, *extra):
        return run(build_index.main, "--kit", str(kit), *extra)

    def check(self, kit):
        return run(check_kit.main, "--kit", str(kit))

    def test_valid_entry_passes_after_build(self):
        kit = self.kit()
        self.assertEqual(self.build(kit)[0], 0)
        code, out = self.check(kit)
        self.assertEqual(code, 0, out)
        self.assertIn("OK", out)

    def test_check_fails_without_index(self):
        code, out = self.check(self.kit())
        self.assertEqual(code, 1)
        self.assertIn("index.json is missing", out)

    def test_change_without_bump_is_refused(self):
        kit = self.kit()
        self.build(kit)
        css = kit / "motion/fix-lift/fix-lift.css"
        css.write_text(css.read_text().replace("-2px", "-4px"), encoding="utf-8")
        code, out = self.check(kit)
        self.assertEqual(code, 1)
        self.assertIn("still v1", out)
        code, out = self.build(kit)
        self.assertEqual(code, 1)
        self.assertIn("REFUSED", out)

    def test_bump_with_changelog_passes(self):
        kit = self.kit()
        self.build(kit)
        d = kit / "motion/fix-lift"
        (d / "fix-lift.css").write_text(CSS.replace("@1", "@2").replace("-2px", "-4px"), encoding="utf-8")
        e = (d / "entry.md").read_text().replace("version: 1", "version: 2")
        (d / "entry.md").write_text(e + "- v2 breaking: lift is 4px\n", encoding="utf-8")
        self.assertEqual(self.build(kit)[0], 0)
        self.assertEqual(self.check(kit)[0], 0)
        idx = K.load_index(kit)["entries"]["fix-lift"]
        self.assertEqual(idx["version"], 2)
        self.assertTrue(idx["latest_change"]["breaking"])

    def test_accept_records_reason_without_bump(self):
        kit = self.kit()
        self.build(kit)
        css = kit / "motion/fix-lift/fix-lift.css"
        css.write_text(css.read_text() + "/* a comment */\n", encoding="utf-8")
        self.assertEqual(self.build(kit)[0], 1)
        self.assertEqual(self.build(kit, "--accept", "fix-lift", "--reason", "comment only")[0], 0)
        self.assertEqual(self.check(kit)[0], 0)
        self.assertEqual(K.load_index(kit)["entries"]["fix-lift"]["no_bump"][0]["reason"], "comment only")

    def test_version_going_down_is_refused(self):
        kit = self.kit()
        d = kit / "motion/fix-lift"
        (d / "fix-lift.css").write_text(CSS.replace("@1", "@2"), encoding="utf-8")
        (d / "entry.md").write_text(ENTRY.replace("version: 1", "version: 2").replace(
            "- v1: first version", "- v1: first version\n- v2: second"), encoding="utf-8")
        self.assertEqual(self.build(kit)[0], 0)
        (d / "fix-lift.css").write_text(CSS, encoding="utf-8")
        (d / "entry.md").write_text(ENTRY, encoding="utf-8")
        code, out = self.build(kit)
        self.assertEqual(code, 1)
        self.assertIn("went down", out)

    def assertRule(self, kit, text):
        code, out = self.check(kit)
        self.assertEqual(code, 1, out)
        self.assertIn(text, out)

    def test_transition_all(self):
        css = CSS.replace("transition: transform var(--duration-hover) var(--ease-out)", "transition: all 150ms")
        self.assertRule(self.kit(css=css), "transition: all")

    def test_layout_transition(self):
        css = CSS + ".x { transition: height 200ms; }\n"
        self.assertRule(self.kit(css=css), "'height'")

    def test_layout_keyframes(self):
        css = CSS + "@keyframes grow { from { width: 0; } to { width: 10px; } }\n"
        self.assertRule(self.kit(css=css), "@keyframes grow")

    def test_hover_outside_media(self):
        css = CSS.replace("@media (hover: hover) {", "@media (min-width: 1px) {")
        self.assertRule(self.kit(css=css), "hover: hover")

    def test_undeclared_token(self):
        css = CSS + ".y { color: var(--color-ink); }\n"
        self.assertRule(self.kit(css=css), "--color-ink")

    def test_missing_reduced_motion_guard(self):
        css = CSS.replace("@media (prefers-reduced-motion: reduce) { .lift { transition: none; } }", "")
        self.assertRule(self.kit(css=css), "prefers-reduced-motion")

    def test_stale_marker(self):
        self.assertRule(self.kit(css=CSS.replace("@1", "@3")), "marker")

    def test_network_resource(self):
        css = CSS + "@import url(https://cdn.example.com/x.css);\n"
        self.assertRule(self.kit(css=css), "network")

    def test_code_from_closed_licence(self):
        e = ENTRY.replace("CC-BY-4.0 | technique", "GPL-3.0 | code")
        self.assertRule(self.kit(entry=e), "code may only come from")

    def test_missing_shipped_by(self):
        e = ENTRY.replace("  - Example | https://example.com | observed 2026-01-02 | lifts cards on hover\n", "")
        self.assertRule(self.kit(entry=e), "shipped-by is empty")

    def test_bad_source_date(self):
        self.assertRule(self.kit(entry=ENTRY.replace("2026-01-02 | CC", "2999-01-02 | CC")), "not a real date")

    def test_todo_left(self):
        self.assertRule(self.kit(entry=ENTRY.replace("Lifts a card", "TODO Lifts a card")), "TODO")

    def test_needs_js_mismatch(self):
        self.assertRule(self.kit(entry=ENTRY.replace("needs-js: false", "needs-js: true")), "needs-js")

    def test_non_code_file(self):
        kit = self.kit(entry=ENTRY.replace("  - demo.html", "  - demo.html\n  - extra.ts"))
        (kit / "motion/fix-lift/extra.ts").write_text("x", encoding="utf-8")
        self.assertRule(kit, "not .html, .css or .js")

    def test_missing_proof(self):
        kit = self.kit()
        (kit / "motion/fix-lift/proof.png").unlink()
        self.assertRule(kit, "proof file")

    def test_missing_section(self):
        e = ENTRY.replace("## Avoid when\n\n- Touch-only screens.\n\n", "")
        self.assertRule(self.kit(entry=e), "'## Avoid when' is missing")

    def test_changelog_out_of_step(self):
        self.assertRule(self.kit(entry=ENTRY.replace("version: 1", "version: 2")), "last Changelog line")

    def test_unknown_key(self):
        self.assertRule(self.kit(entry=ENTRY.replace("tokens:", "token:")), "unknown key")

    def test_sources_file_stale(self):
        kit = self.kit()
        self.build(kit)
        (kit / "SOURCES.md").write_text("old", encoding="utf-8")
        self.assertRule(kit, "SOURCES.md is out of date")

    def test_deleted_entry_is_flagged_then_dropped(self):
        kit = self.kit()
        self.build(kit)
        import shutil
        shutil.rmtree(kit / "motion/fix-lift")
        self.assertRule(kit, "folder is gone")
        code, out = self.build(kit)
        self.assertEqual(code, 0)
        self.assertIn("dropped", out)
        self.assertEqual(self.check(kit)[0], 0)

    def test_duplicate_id_across_categories(self):
        kit = self.kit()
        d = kit / "look" / "fix-lift"
        d.mkdir(parents=True)
        (d / "entry.md").write_text(ENTRY, encoding="utf-8")
        self.assertRule(kit, "already used")

    def test_scaffold_creates_entry_that_fails_until_filled(self):
        kit = self.root / "kit2"
        (kit / "templates").mkdir(parents=True)
        (kit / "templates" / "entry.md").write_text(
            (K.DEFAULT_KIT / "templates" / "entry.md").read_text(encoding="utf-8"), encoding="utf-8")
        code, out = run(new_kit_entry.main, "motion", "press-scale", "--kind", "press", "--kit", str(kit))
        self.assertEqual(code, 0, out)
        self.assertTrue((kit / "motion/press-scale/press-scale.css").is_file())
        self.assertEqual(run(new_kit_entry.main, "motion", "press-scale", "--kind", "press", "--kit", str(kit))[0], 1)
        self.assertEqual(run(new_kit_entry.main, "motion", "bad_id", "--kind", "press", "--kit", str(kit))[0], 1)
        self.assertEqual(run(new_kit_entry.main, "motion", "x", "--kind", "hero", "--kit", str(kit))[0], 1)
        code, out = self.check(kit)
        self.assertEqual(code, 1)
        self.assertIn("TODO", out)


if __name__ == "__main__":
    unittest.main()
