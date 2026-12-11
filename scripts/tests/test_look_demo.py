"""Tests for shared/kit/scripts/look-demo.mjs: the demo that shows the dealt looks in a person's browser, and cleans up after itself.

The server is started for real on a free port of this machine. Every test stops what it starts, and a last check makes sure no demo
folder is left in the temporary folder. The browser test needs Playwright and a Chromium (decision D-8) and is skipped without them.

Run: python3 -m unittest scripts/tests/test_look_demo.py -v
"""
import json
import os
import re
import shutil
import subprocess
import tempfile
import time
import unittest
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
KIT = ROOT / "shared" / "kit"
DEMO = KIT / "scripts" / "look-demo.mjs"
DEAL = KIT / "scripts" / "deal.mjs"
PREFIX = "ai-toolkit-look-demo-"


def node(*args):
    return subprocess.run(["node", *map(str, args)], capture_output=True, text=True, timeout=120)


def get(url):
    try:
        with urllib.request.urlopen(url, timeout=10) as r:
            return r.status, r.read().decode()
    except urllib.error.HTTPError as e:
        return e.code, ""


def alive(pid):
    try:
        os.kill(pid, 0)
        return True
    except OSError:
        return False


class Case(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        if shutil.which("node") is None:
            raise unittest.SkipTest("node is missing: set it up first (setup-chimp lists what the skills need)")

    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.tmp = Path(self._tmp.name)
        self.project = self.tmp / "project"
        self.project.mkdir()
        self.addCleanup(self._tmp.cleanup)
        self.addCleanup(lambda: node(DEMO, "stop", "--project", self.project))

    def deal(self, options=3, seed="4"):
        kind = next(iter(json.loads((KIT / "kinds.json").read_text())["kinds"]))
        done = node(DEAL, "--kind", kind, "--options", options, "--seed", seed, "--project", self.project, "--history", self.tmp / "h.json")
        self.assertEqual(done.returncode, 0, done.stderr)
        return json.loads((self.project / ".agent" / "kit" / "deal.json").read_text())

    def start(self, *extra):
        done = node(DEMO, "start", "--project", self.project, *extra)
        self.assertEqual(done.returncode, 0, done.stderr)
        state = json.loads((self.project / ".agent" / "kit" / "demo.json").read_text())
        return f"http://127.0.0.1:{state['port']}/", state


class Serving(Case):
    def test_it_prints_an_address_and_serves_a_page_with_one_tab_per_look(self):
        deal = self.deal(options=4)
        url, _ = self.start()
        status, page = get(url)
        self.assertEqual(status, 200)
        self.assertIn("Choose a look", page)
        self.assertEqual(len(json.loads(re.search(r"const OPTIONS = (\[.*?\]);", page).group(1))), 4)
        for option in deal["options"]:
            status, specimen = get(f"{url}specimen-{option['n']}.html")
            self.assertEqual(status, 200)
            self.assertIn(f'href="look-{option["n"]}.css"', specimen)
            self.assertIn(f'data-theme="{"dark" if option["theme"] == "dark" else "light"}"', specimen)

    def test_each_look_is_plain_css_with_its_fonts_loaded_from_a_cdn_and_no_install(self):
        deal = self.deal()
        url, _ = self.start()
        for option in deal["options"]:
            _, css = get(f"{url}look-{option['n']}.css")
            self.assertNotIn("@theme", css)
            self.assertIn("--color-primary", css)
            for package in option["fonts"]["packages"]:
                self.assertIn(f'@import url("https://cdn.jsdelivr.net/npm/{package}/index.css");', css)
            self.assertTrue(css.index("@import") < css.index(":root"), "an @import must come first")
        self.assertFalse((self.project / "node_modules").exists() or (self.project / "package.json").exists())

    def test_nothing_is_written_in_the_project_but_the_state_file(self):
        self.deal()
        before = {p.relative_to(self.project) for p in self.project.rglob("*") if p.is_file()}
        self.start()
        after = {p.relative_to(self.project) for p in self.project.rglob("*") if p.is_file()}
        self.assertEqual(after - before, {Path(".agent/kit/demo.json")})

    def test_the_folder_is_in_the_temporary_folder_and_marked(self):
        self.deal()
        _, state = self.start()
        folder = Path(state["dir"])
        self.assertTrue(folder.name.startswith(PREFIX))
        self.assertEqual(folder.parent, Path(tempfile.gettempdir()).resolve())
        self.assertTrue((folder / ".look-demo").is_file())

    def test_a_request_that_leaves_the_folder_or_asks_for_the_marker_is_refused(self):
        self.deal()
        url, _ = self.start()
        for path in ("../../../../etc/passwd", "..%2f..%2f..%2fetc%2fpasswd", ".look-demo", "nothing.html"):
            req = urllib.request.Request(url + path)
            try:
                urllib.request.urlopen(req, timeout=10)
                status = 200
            except urllib.error.HTTPError as e:
                status = e.code
                e.close()
            self.assertEqual(status, 404, path)

    def test_it_listens_on_this_machine_only(self):
        self.deal()
        _, state = self.start()
        listening = subprocess.run(["ss", "-ltn"], capture_output=True, text=True).stdout
        if listening:
            self.assertRegex(listening, rf"127\.0\.0\.1:{state['port']}\b")
            self.assertNotRegex(listening, rf"(0\.0\.0\.0|\*|\[::\]):{state['port']}\b")


class Stopping(Case):
    def test_stop_ends_the_server_and_deletes_the_folder_and_the_state(self):
        self.deal()
        url, state = self.start()
        self.assertTrue(alive(state["pid"]))
        done = node(DEMO, "stop", "--project", self.project)
        self.assertEqual(done.returncode, 0)
        self.assertIn("deleted", done.stdout)
        self.assertFalse(alive(state["pid"]))
        self.assertFalse(Path(state["dir"]).exists())
        self.assertFalse((self.project / ".agent" / "kit" / "demo.json").exists())
        with self.assertRaises(OSError):
            urllib.request.urlopen(url, timeout=3)

    def test_stop_with_nothing_running_is_fine_and_twice_is_fine(self):
        self.assertEqual(node(DEMO, "stop", "--project", self.project).stdout.strip(), "no demo is running")
        self.deal()
        self.start()
        self.assertEqual(node(DEMO, "stop", "--project", self.project).returncode, 0)
        self.assertEqual(node(DEMO, "stop", "--project", self.project).stdout.strip(), "no demo is running")

    def test_starting_again_stops_the_old_demo_first(self):
        self.deal()
        _, first = self.start()
        _, second = self.start()
        self.assertFalse(alive(first["pid"]))
        self.assertFalse(Path(first["dir"]).exists())
        self.assertTrue(alive(second["pid"]))
        self.assertNotEqual(first["dir"], second["dir"])

    def test_the_server_deletes_its_own_folder_and_exits_when_idle(self):
        self.deal()
        _, state = self.start("--idle-minutes", "0.01", "--tick", "200")
        for _ in range(60):
            if not alive(state["pid"]):
                break
            time.sleep(0.2)
        self.assertFalse(alive(state["pid"]), "the server stopped by itself")
        self.assertFalse(Path(state["dir"]).exists())
        self.assertFalse((self.project / ".agent" / "kit" / "demo.json").exists())

    def test_a_request_keeps_the_server_from_going_idle(self):
        self.deal()
        url, state = self.start("--idle-minutes", "0.03", "--tick", "200")  # 1.8 seconds
        for _ in range(8):
            time.sleep(0.5)
            self.assertEqual(get(url)[0], 200)
        self.assertTrue(alive(state["pid"]))

    def test_stop_never_deletes_a_folder_that_is_not_a_demo_folder(self):
        self.deal()
        precious = self.tmp / "precious"
        precious.mkdir()
        (precious / "file.txt").write_text("keep")
        lookalike = Path(tempfile.gettempdir()) / f"{PREFIX}not-made-by-us"
        lookalike.mkdir(exist_ok=True)
        self.addCleanup(lambda: shutil.rmtree(lookalike, ignore_errors=True))
        for target in (precious, lookalike, self.project):
            state = self.project / ".agent" / "kit" / "demo.json"
            state.write_text(json.dumps({"pid": 999999, "port": 1, "dir": str(target)}))
            node(DEMO, "stop", "--project", self.project)
            self.assertTrue(target.exists(), f"{target} was deleted")
        self.assertEqual((precious / "file.txt").read_text(), "keep")

    def test_no_demo_folder_is_left_behind_by_these_tests(self):
        self.deal()
        _, state = self.start()
        node(DEMO, "stop", "--project", self.project)
        left = [p for p in Path(tempfile.gettempdir()).glob(f"{PREFIX}*") if (p / ".look-demo").exists() and p.name == Path(state["dir"]).name]
        self.assertEqual(left, [])


class Usage(Case):
    def test_start_without_a_deal_exits_2_and_says_what_to_run(self):
        done = node(DEMO, "start", "--project", self.project)
        self.assertEqual(done.returncode, 2)
        self.assertIn("run deal.mjs first", done.stderr)

    def test_bad_commands_and_idle_times_exit_2(self):
        self.assertEqual(node(DEMO).returncode, 2)
        self.assertEqual(node(DEMO, "launch").returncode, 2)
        self.deal()
        self.assertEqual(node(DEMO, "start", "--project", self.project, "--idle-minutes", "0").returncode, 2)

    def test_status_says_whether_it_is_running(self):
        self.assertEqual(node(DEMO, "status", "--project", self.project).stdout.strip(), "not running")
        self.deal()
        url, _ = self.start()
        self.assertEqual(node(DEMO, "status", "--project", self.project).stdout.strip(), f"running at {url}")


class InABrowser(Case):
    def test_the_page_switches_looks_themes_and_widths_and_says_what_to_tell_claude(self):
        deal = self.deal(options=3)
        url, _ = self.start()
        probe = node(KIT / "scripts" / "measure.mjs", "--list")
        script = f"""
import {{ resolvePlaywright }} from {json.dumps((KIT / 'scripts' / 'measure.mjs').as_uri())};
const pw = resolvePlaywright();
if (!pw) {{ console.log('NO_PLAYWRIGHT'); process.exit(0); }}
const browser = await pw.chromium.launch();
const page = await browser.newPage({{ viewport: {{ width: 1440, height: 900 }} }});
await page.goto({json.dumps(url)});
const frame = page.locator('#frame');
await page.waitForFunction(() => document.getElementById('frame').contentDocument?.querySelector('h1'));
const out = {{}};
out.first = await frame.getAttribute('src');
out.say1 = await page.locator('#say').textContent();
await page.getByRole('button', {{ name: /^Option 2/ }}).click();
out.second = await frame.getAttribute('src');
out.say2 = await page.locator('#say').textContent();
await page.getByRole('button', {{ name: 'Dark' }}).click();
await page.waitForTimeout(200);
out.theme = await frame.evaluate(f => f.contentDocument.documentElement.dataset.theme);
await page.getByRole('button', {{ name: 'Phone' }}).click();
out.width = await frame.evaluate(f => f.style.width);
out.primary = await frame.evaluate(f => getComputedStyle(f.contentDocument.documentElement).getPropertyValue('--color-primary').trim());
console.log(JSON.stringify(out));
await browser.close();
"""
        done = subprocess.run(["node", "--input-type=module", "-e", script], capture_output=True, text=True, timeout=120)
        if "NO_PLAYWRIGHT" in done.stdout or probe.returncode != 0:
            self.skipTest("Playwright is not installed here")
        self.assertEqual(done.returncode, 0, done.stderr)
        out = json.loads(done.stdout.strip().splitlines()[-1])
        self.assertEqual(out["first"], "specimen-1.html")
        self.assertIn('"I pick option 1"', out["say1"])
        self.assertEqual(out["second"], "specimen-2.html")
        self.assertIn('"I pick option 2"', out["say2"])
        self.assertEqual(out["theme"], "dark")
        self.assertEqual(out["width"], "390px")
        self.assertRegex(out["primary"], r"^#[0-9a-fA-F]{3,8}$")


if __name__ == "__main__":
    unittest.main()
