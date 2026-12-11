"""Tests for shared/kit/scripts/icons.mjs and shared/kit/icons/index.json: the curated app marks and file types.

No network is used: `fetch` reads its sources from a cache folder that each test fills with small stand-ins, keyed by
URL the way icons.mjs keys them.

Run: python3 -m unittest scripts/tests/test_icons.py -v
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
ICONS = KIT / "scripts" / "icons.mjs"
INDEX = json.loads((KIT / "icons" / "index.json").read_text(encoding="utf-8"))
CDN = "https://cdn.jsdelivr.net/"


def node(*args):
    return subprocess.run(["node", str(ICONS), *map(str, args)], capture_output=True, text=True, timeout=60)


def cache_name(url):
    return re.sub(r"[^a-z0-9.@-]+", "_", url.removeprefix("https://"), flags=re.I)


class Index(unittest.TestCase):
    def test_every_entry_names_a_set_the_script_knows_and_ids_are_unique(self):
        ids = [e["id"] for e in INDEX["apps"] + INDEX["files"]]
        self.assertEqual(len(ids), len(set(ids)))
        for entry in INDEX["apps"] + INDEX["files"]:
            self.assertRegex(entry["icon"], r"^(logos|si|file):[a-z0-9._-]+$")
            self.assertIn(entry["icon"].split(":")[0], INDEX["sets"])

    def test_every_set_is_pinned_and_licensed(self):
        for name, s in INDEX["sets"].items():
            self.assertTrue(s["version"], name)
            self.assertIn(s["licence"], ("CC0-1.0", "MIT"))

    def test_file_types_cover_the_common_extensions(self):
        exts = {x for f in INDEX["files"] for x in f["ext"]}
        for ext in ("pdf", "docx", "xlsx", "json", "ts", "md", "png", "zip"):
            self.assertIn(ext, exts)

    def test_the_data_carries_no_notes(self):
        self.assertEqual(set(INDEX), {"version", "sets", "apps", "files", "boxes"})
        for entry in INDEX["apps"]:
            self.assertEqual(set(entry) - {"id", "name", "icon", "tags"}, set())


class Commands(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        if shutil.which("node") is None:
            raise unittest.SkipTest("node is missing: set it up first (setup-chimp lists what the skills need)")

    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self._tmp.cleanup)
        self.tmp = Path(self._tmp.name)
        self.cache = self.tmp / "cache"
        self.out = self.tmp / "project" / "public" / "icons"
        self.cache.mkdir()

    def seed(self, url, text):
        (self.cache / cache_name(url)).write_text(text, encoding="utf-8")

    def seed_slack_docs_pdf(self):
        sets = INDEX["sets"]
        self.seed(f"{CDN}gh/gilbarbara/logos@{sets['logos']['version']}/logos/slack-icon.svg", '<?xml version="1.0"?><svg viewBox="0 0 256 256"><title>x</title><script>alert(1)</script><path d="M0 0h256v256H0z" fill="#e01e5a"/></svg>')
        self.seed(f"{CDN}npm/simple-icons@{sets['si']['version']}/icons/googledocs.svg", '<svg role="img" viewBox="0 0 24 24"><path d="M3 0h18v24H3z"/></svg>')
        self.seed(f"{CDN}npm/simple-icons@{sets['si']['version']}/data/simple-icons.json", json.dumps([{"title": "Google Docs", "hex": "4285F4"}]))
        self.seed(f"{CDN}npm/@iconify-json/vscode-icons@{sets['file']['version']}/icons.json", json.dumps({"width": 32, "height": 32, "icons": {"file-type-pdf2": {"body": '<path d="M4 2h24v28H4z" fill="#c00"/>'}}}))

    def entry(self, ident):
        return next(e for e in INDEX["apps"] + INDEX["files"] if e["id"] == ident)

    def test_find_and_list_need_no_network(self):
        found = node("find", "google", "drive", "--json")
        self.assertEqual(found.returncode, 0, found.stderr)
        self.assertIn("google-drive", [e["id"] for e in json.loads(found.stdout)])
        files = node("list", "--files", "--json")
        self.assertEqual(len(json.loads(files.stdout)), len(INDEX["files"]))

    def test_fetch_writes_each_mark_with_its_colours_and_the_credits(self):
        self.assertEqual(self.entry("slack")["icon"], "logos:slack-icon")
        self.assertEqual(self.entry("google-docs")["icon"], "si:googledocs")
        self.assertEqual(self.entry("pdf")["icon"], "file:pdf2")
        self.seed_slack_docs_pdf()
        done = node("fetch", "slack", "google-docs", "--ext", "pdf", "--out", self.out, "--cache", self.cache, "--json")
        self.assertEqual(done.returncode, 0, done.stderr + done.stdout)
        slack = (self.out / "slack.svg").read_text()
        self.assertIn('fill="#e01e5a"', slack, "a colour mark keeps its own colours")
        self.assertNotIn("<script", slack)
        self.assertNotIn("<title", slack)
        self.assertIn('fill="#4285F4"', (self.out / "google-docs.svg").read_text(), "a one-colour mark is painted in its brand hex")
        self.assertIn("<path", (self.out / "pdf.svg").read_text())
        credits = json.loads((self.out / "credits.json").read_text())["icons"]
        self.assertEqual([c["file"] for c in credits], ["google-docs.svg", "pdf.svg", "slack.svg"])
        self.assertEqual({c["file"]: c["licence"] for c in credits}["pdf.svg"], "MIT")
        self.assertTrue(all(c["trademark"] for c in credits if c["file"] != "pdf.svg"))

    def test_a_mark_with_a_measured_box_is_cropped_to_it(self):
        self.seed_slack_docs_pdf()
        box = INDEX["boxes"].get("si:googledocs")
        self.assertIsNotNone(box)
        node("fetch", "google-docs", "--out", self.out, "--cache", self.cache)
        view = re.search(r'viewBox="([^"]+)"', (self.out / "google-docs.svg").read_text()).group(1).split()
        self.assertNotEqual(view, ["0", "0", "24", "24"], "cut to the drawing, not the square box")
        self.assertAlmostEqual(float(view[3]), box[3] * 1.04, places=2)

    def test_fetching_again_keeps_the_credits_of_earlier_marks(self):
        self.seed_slack_docs_pdf()
        node("fetch", "slack", "--out", self.out, "--cache", self.cache)
        node("fetch", "pdf", "--out", self.out, "--cache", self.cache)
        credits = json.loads((self.out / "credits.json").read_text())["icons"]
        self.assertEqual(sorted(c["file"] for c in credits), ["pdf.svg", "slack.svg"])

    def test_an_unknown_id_or_extension_exits_2_and_suggests_find(self):
        done = node("fetch", "not-a-product", "--out", self.out, "--cache", self.cache)
        self.assertEqual(done.returncode, 2)
        self.assertIn("icons.mjs find", done.stderr)
        self.assertEqual(node("fetch", "--ext", "zzz", "--out", self.out, "--cache", self.cache).returncode, 2)

    def test_a_source_that_cannot_be_read_fails_that_mark_only(self):
        self.seed_slack_docs_pdf()
        (self.cache / cache_name(f"{CDN}npm/@iconify-json/vscode-icons@{INDEX['sets']['file']['version']}/icons.json")).write_text("{}")
        done = node("fetch", "slack", "pdf", "--out", self.out, "--cache", self.cache, "--json")
        self.assertEqual(done.returncode, 1)
        self.assertTrue((self.out / "slack.svg").is_file())
        self.assertFalse((self.out / "pdf.svg").exists())

    def test_the_cache_may_not_sit_inside_the_output(self):
        done = node("fetch", "slack", "--out", self.out, "--cache", self.out / "cache")
        self.assertEqual(done.returncode, 2)
        self.assertIn("cache", done.stderr)


if __name__ == "__main__":
    unittest.main()
