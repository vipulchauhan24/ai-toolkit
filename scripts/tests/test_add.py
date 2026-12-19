"""Tests for shared/kit/scripts/add.mjs and for the project checks of check_ui.mjs (--project): the kit's files copied
into a project unchanged, and the proof that they stay so.

No browser is needed: add.mjs and `check_ui.mjs --project` read files only. They need Node.js 22 or newer.

Run: python3 -m unittest scripts/tests/test_add.py -v
"""
import hashlib
import json
import re
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
KIT = ROOT / "shared" / "kit"
ADD = KIT / "scripts" / "add.mjs"
CHECK = KIT / "scripts" / "check_ui.mjs"
DEAL = KIT / "scripts" / "deal.mjs"
INTEGRITY = KIT / "scripts" / "lib" / "integrity.mjs"


def sha(text):
    return hashlib.sha256(text.replace("\r\n", "\n").encode()).hexdigest()[:20]


def node(*args, **kw):
    return subprocess.run(["node", *map(str, args)], capture_output=True, text=True, timeout=120, **kw)


def add(project, *parts, kit=None):
    flags = ["--project", str(project), "--json"]
    if kit:
        flags += ["--kit", str(kit)]
    return node(ADD, *parts, *flags)


def needs_node(cls):
    if shutil.which("node") is None:
        raise unittest.SkipTest("node is missing: set it up first (setup-chimp lists what the skills need)")


class Case(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        needs_node(cls)

    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self._tmp.cleanup)
        self.project = Path(self._tmp.name) / "project"
        self.project.mkdir()

    def run_add(self, *parts, **kw):
        done = add(self.project, *parts, **kw)
        self.assertIn(done.returncode, (0, 1), done.stderr)
        return done.returncode, json.loads(done.stdout)

    def statuses(self, result):
        return {f["path"]: f["status"] for f in result["files"]}


class Parts(Case):
    def test_list_names_every_component_file_outside_lib(self):
        done = node(ADD, "--list", "--json")
        self.assertEqual(done.returncode, 0, done.stderr)
        listed = {f"{p['group']}/{p['name']}" for p in json.loads(done.stdout)}
        on_disk = {f"{p.parent.name}/{p.stem}" for p in (KIT / "components").glob("*/*.tsx") if p.parent.name != "lib"}
        on_disk |= {f"templates/{p.name}" for p in (KIT / "templates").iterdir() if p.is_dir()}
        self.assertEqual(listed, on_disk)
        self.assertGreaterEqual(len(listed), 52)

    def test_a_part_is_found_by_any_spelling(self):
        files = []
        for spelling in ("AppShell", "app-shell", "appshell", "structure/AppShell", "STRUCTURE/app-shell"):
            _, result = self.run_add(spelling, "--dry-run")
            files.append(sorted(self.statuses(result)))
        self.assertTrue(all(f == files[0] for f in files), files)

    def test_a_component_that_a_file_exports_is_a_part_too(self):
        for asked, file in (
            ("StatusPill", "components/kit/basic/Badge.tsx"),
            ("Grid", "components/kit/structure/Layout.tsx"),
            ("container", "components/kit/structure/Layout.tsx"),
            ("AvatarGroup", "components/kit/basic/Avatar.tsx"),
            ("Spinner", "components/kit/basic/Skeleton.tsx"),
            ("Meter", "components/kit/basic/Progress.tsx"),
            ("DateRangePicker", "components/kit/basic/DatePicker.tsx"),
            ("TopBarSearch", "components/kit/structure/TopBar.tsx"),
        ):
            _, result = self.run_add(asked, "--dry-run", "--no-tokens")
            self.assertIn(file, self.statuses(result), asked)

    def test_the_list_says_what_a_file_also_exports_and_no_name_is_claimed_twice(self):
        listed = json.loads(node(ADD, "--list", "--json").stdout)
        badge = next(p for p in listed if p["name"] == "Badge")
        self.assertIn("StatusPill", badge["also"])
        text = node(ADD, "--list").stdout
        self.assertIn("Badge (also StatusPill)", text)
        claimed = [n.lower() for p in listed for n in [p["name"], *p["also"]]]
        self.assertEqual(len(claimed), len(set(claimed)), "a name that two files answer to cannot be added by name")

    def test_an_unknown_part_exits_2_and_suggests_names(self):
        done = add(self.project, "Buton")
        self.assertEqual(done.returncode, 2)
        self.assertIn("no part called", done.stderr)
        done = add(self.project, "Pane")
        self.assertEqual(done.returncode, 2)
        self.assertRegex(done.stderr, r"did you mean .*Panes")

    def test_no_part_and_no_project_folder_exit_2(self):
        self.assertEqual(node(ADD).returncode, 2)
        self.assertEqual(add(self.project / "nowhere", "Button").returncode, 2)

    def test_two_spellings_of_one_part_are_added_once(self):
        _, result = self.run_add("Button", "button", "--dry-run")
        self.assertEqual(result["parts"], ["basic/Button"])


class Copy(Case):
    def test_a_part_arrives_with_what_it_imports_and_unchanged(self):
        code, result = self.run_add("Button")
        self.assertEqual(code, 0)
        files = self.statuses(result)
        for rel in ("components/kit/basic/Button.tsx", "components/kit/lib/cx.ts", "components/kit/lib/variants.ts"):
            self.assertEqual(files.get(rel), "new", rel)
            self.assertEqual((self.project / rel).read_text(), (KIT / rel.replace("components/kit/", "components/")).read_text(), rel)
        self.assertFalse((self.project / "components/kit/structure").exists(), "nothing else came along")

    def test_the_token_files_arrive_and_the_dealt_look_is_left_to_the_deal(self):
        self.run_add("Button")
        copied = sorted(p.name for p in (self.project / "styles" / "kit").glob("*.css"))
        self.assertEqual(copied, sorted(p.name for p in (KIT / "tokens").glob("*.css")))
        self.assertNotIn("tokens.css", copied)

    def test_the_manifest_records_the_hash_of_every_file_copied(self):
        self.run_add("TextInput")
        manifest = json.loads((self.project / "components/kit/kit.json").read_text())["files"]
        self.assertIn("components/kit/basic/TextInput.tsx", manifest)
        for rel, want in manifest.items():
            self.assertEqual(sha((self.project / rel).read_text()), want, rel)
        self.assertEqual(list(manifest), sorted(manifest))

    def test_every_relative_import_of_every_part_resolves_in_the_project(self):
        every = [p for p in (KIT / "components").glob("*/*.tsx") if p.parent.name != "lib"]
        self.run_add(*[f"{p.parent.name}/{p.stem}" for p in every], "--no-tokens")
        copied = list((self.project / "components" / "kit").rglob("*.ts*"))
        self.assertGreater(len(copied), len(every))
        for file in copied:
            text = re.sub(r"/\*.*?\*/|//[^\n]*", "", file.read_text(), flags=re.S)
            specs = re.findall(r"""(?:import|export)\s+(?:type\s+)?(?:[^'"]*?\sfrom\s*)?["'](\.[^"']*)["']""", text)
            specs += re.findall(r"""\bimport\(\s*["'](\.[^"']*)["']\s*\)""", text)
            for spec in specs:
                base = (file.parent / spec).resolve()
                found = any(Path(str(base) + ext).is_file() for ext in ("", ".ts", ".tsx")) or (base / "index.ts").is_file()
                self.assertTrue(found, f"{file.relative_to(self.project)} imports {spec}")

    def test_a_chart_arrives_with_its_frame_its_theme_and_the_echarts_setup_it_loads_later(self):
        code, result = self.run_add("LineChart", "--no-tokens")
        self.assertEqual(code, 0)
        files = self.statuses(result)
        for rel in ("charts/LineChart.tsx", "charts/Chart.tsx", "charts/echarts-theme.ts", "charts/echarts-setup.ts", "lib/styles.ts"):
            self.assertEqual(files.get(f"components/kit/{rel}"), "new", rel)
        self.assertIn("echarts@6.1.0", result["install"])

    def test_a_table_arrives_with_the_parts_it_draws_with_and_tanstack_table(self):
        code, result = self.run_add("DataTable", "--no-tokens")
        self.assertEqual(code, 0)
        files = self.statuses(result)
        for rel in ("data/DataTable.tsx", "basic/Menu.tsx", "basic/Skeleton.tsx", "structure/BulkActionBar.tsx"):
            self.assertEqual(files.get(f"components/kit/{rel}"), "new", rel)
        self.assertIn("@tanstack/react-table@9.3.1", result["install"])

    def test_a_template_lands_as_the_projects_own_code_with_its_imports_pointed_at_the_kit(self):
        code, result = self.run_add("overview-dashboard", "--no-tokens")
        self.assertEqual(code, 0)
        files = self.statuses(result)
        screens = self.project / "components" / "screens"
        for rel in ("overview-dashboard/OverviewDashboard.tsx", "overview-dashboard/contract.ts", "overview-dashboard/sample.ts", "screen-state.ts"):
            self.assertEqual(files.get(f"components/screens/{rel}"), "new", rel)
        text = (screens / "overview-dashboard" / "OverviewDashboard.tsx").read_text()
        self.assertIn('from "../../kit/data/FiguresGrid"', text)
        self.assertNotIn("../../components/", text)
        manifest = json.loads((self.project / "components/kit/kit.json").read_text())["files"]
        self.assertFalse(any(k.startswith("components/screens/") for k in manifest), "a screen is edited freely")
        self.assertIn("components/kit/charts/LineChart.tsx", manifest, "the parts it uses come as parts")
        self.assertIn("echarts@6.1.0", result["install"])

    def test_a_settings_template_brings_the_settings_frame_beside_it(self):
        code, result = self.run_add("settings-members", "--no-tokens")
        self.assertEqual(code, 0)
        files = self.statuses(result)
        self.assertEqual(files.get("components/screens/settings/SettingsLayout.tsx"), "new")
        self.assertEqual(files.get("components/screens/settings-members/SettingsMembers.tsx"), "new")
        self.assertIn('from "../settings/SettingsLayout"', (self.project / "components/screens/settings-members/SettingsMembers.tsx").read_text())
        self.assertIn('from "../../kit/structure/PageHeader"', (self.project / "components/screens/settings/SettingsLayout.tsx").read_text())
        _, again = self.run_add("settings-billing", "--no-tokens")
        self.assertEqual(self.statuses(again).get("components/screens/settings/SettingsLayout.tsx"), "same", "one frame for every settings screen")

    def test_every_import_of_every_template_resolves_in_the_project(self):
        every = [p.name for p in (KIT / "templates").iterdir() if p.is_dir()]
        self.run_add(*every, "--no-tokens")
        for file in (self.project / "components" / "screens").rglob("*.ts*"):
            text = re.sub(r"/\*.*?\*/|//[^\n]*", "", file.read_text(), flags=re.S)
            for spec in re.findall(r"""from\s+["'](\.[^"']*)["']""", text):
                base = (file.parent / spec).resolve()
                found = any(Path(str(base) + ext).is_file() for ext in ("", ".ts", ".tsx"))
                self.assertTrue(found, f"{file.relative_to(self.project)} imports {spec}")

    def test_a_template_the_project_changed_is_kept_unless_forced_and_to_moves_it(self):
        self.run_add("list-table", "--no-tokens")
        mine = self.project / "components/screens/list-table/sample.ts"
        mine.write_text("// our own data\n")
        code, result = self.run_add("list-table", "--no-tokens")
        self.assertEqual(code, 0, "keeping the project's own screen is not an error")
        self.assertEqual(self.statuses(result)["components/screens/list-table/sample.ts"], "kept")
        self.assertEqual(mine.read_text(), "// our own data\n")
        _, result = self.run_add("list-table", "--no-tokens", "--force")
        self.assertEqual(self.statuses(result)["components/screens/list-table/sample.ts"], "replaced")
        _, result = self.run_add("record-detail", "--no-tokens", "--to", "app/customers/_screen")
        self.assertEqual(self.statuses(result)["app/customers/_screen/RecordDetail.tsx"], "new")
        self.assertIn('from "../../../components/kit/structure/PageHeader"', (self.project / "app/customers/_screen/RecordDetail.tsx").read_text())
        self.assertTrue((self.project / "app/customers/screen-state.ts").is_file())
        done = add(self.project, "record-detail", "list-table", "--to", "x")
        self.assertEqual(done.returncode, 2, "--to takes one template")

    def test_the_packages_to_install_come_with_the_versions_the_kit_was_written_for(self):
        _, result = self.run_add("Button")
        self.assertEqual(result["install"], "npm install @base-ui/react@1.9.0")
        _, result = self.run_add("Dialog")  # this project has no package.json, so it is asked for all of them
        self.assertEqual(result["install"], "npm install @base-ui/react@1.9.0 lucide-react@1.87.0")
        _, result = self.run_add("DatePicker")
        for name in ("react-day-picker@9.14.0", "date-fns@4.4.0"):
            self.assertIn(name, result["install"])

    def test_the_install_line_is_for_the_projects_own_package_manager(self):
        for marker, verb in (("pnpm-lock.yaml", "pnpm add"), ("yarn.lock", "yarn add"), ("bun.lock", "bun add"), ("package-lock.json", "npm install"), (None, "npm install")):
            project = Path(self._tmp.name) / f"pm-{marker}"
            project.mkdir()
            if marker:
                (project / marker).write_text("")
            done = add(project, "Button", "--dry-run")
            self.assertEqual(json.loads(done.stdout)["install"], f"{verb} @base-ui/react@1.9.0", marker)
        project = Path(self._tmp.name) / "pm-field"
        project.mkdir()
        (project / "package.json").write_text(json.dumps({"packageManager": "pnpm@12.0.0"}))
        self.assertTrue(json.loads(add(project, "Button", "--dry-run").stdout)["install"].startswith("pnpm add "))

    def test_a_package_the_project_already_has_is_not_listed_again(self):
        (self.project / "package.json").write_text(json.dumps({"dependencies": {"@base-ui/react": "1.9.0"}, "devDependencies": {"lucide-react": "1.87.0"}}))
        _, result = self.run_add("Dialog")
        self.assertIsNone(result["install"])

    def test_the_versions_the_kit_names_are_the_versions_the_lab_runs(self):
        named = json.loads((KIT / "packages.json").read_text())["packages"]
        lab = json.loads((ROOT / "lab" / "package.json").read_text())["dependencies"]
        for name, version in named.items():
            self.assertEqual(lab.get(name), version, f"{name}: packages.json and lab/package.json differ")

    def test_adding_again_changes_nothing(self):
        self.run_add("Dialog")
        before = {p: p.read_bytes() for p in self.project.rglob("*") if p.is_file()}
        code, result = self.run_add("Dialog")
        self.assertEqual(code, 0)
        self.assertEqual({s for s in self.statuses(result).values()}, {"same"})
        self.assertEqual(before, {p: p.read_bytes() for p in self.project.rglob("*") if p.is_file()})

    def test_a_kit_file_the_project_edited_is_refused_and_left_alone(self):
        self.run_add("Button")
        edited = self.project / "components/kit/basic/Button.tsx"
        edited.write_text(edited.read_text() + "\n// my change\n")
        code, result = self.run_add("Button")
        self.assertEqual(code, 1)
        self.assertEqual(self.statuses(result)["components/kit/basic/Button.tsx"], "edited")
        self.assertTrue(edited.read_text().endswith("// my change\n"))
        self.assertEqual(result["refused"], 1)

    def test_force_puts_the_kits_version_back(self):
        self.run_add("Button")
        edited = self.project / "components/kit/basic/Button.tsx"
        edited.write_text("export const x = 1;\n")
        code, result = self.run_add("Button", "--force")
        self.assertEqual(code, 0)
        self.assertEqual(self.statuses(result)["components/kit/basic/Button.tsx"], "replaced")
        self.assertEqual(edited.read_text(), (KIT / "components/basic/Button.tsx").read_text())

    def test_when_the_kit_moves_on_an_untouched_file_is_updated_and_an_edited_one_is_not(self):
        kit = Path(self._tmp.name) / "kit"
        shutil.copytree(KIT / "components", kit / "components")
        shutil.copytree(KIT / "tokens", kit / "tokens")
        shutil.copy(KIT / "packages.json", kit / "packages.json")
        self.run_add("Button", "TextLink", kit=kit)
        (kit / "components/basic/Button.tsx").write_text((kit / "components/basic/Button.tsx").read_text() + "\n// kit change\n")
        (kit / "components/basic/TextLink.tsx").write_text((kit / "components/basic/TextLink.tsx").read_text() + "\n// kit change\n")
        mine = self.project / "components/kit/basic/TextLink.tsx"
        mine.write_text(mine.read_text() + "\n// project change\n")
        code, result = self.run_add("Button", "TextLink", kit=kit)
        files = self.statuses(result)
        self.assertEqual(files["components/kit/basic/Button.tsx"], "updated")
        self.assertEqual(files["components/kit/basic/TextLink.tsx"], "edited")
        self.assertEqual(code, 1)
        self.assertTrue((self.project / "components/kit/basic/Button.tsx").read_text().endswith("// kit change\n"))

    def test_a_dry_run_writes_nothing(self):
        _, result = self.run_add("AppShell", "--dry-run")
        self.assertTrue(result["dryRun"])
        self.assertEqual(list(self.project.iterdir()), [])

    def test_no_tokens_leaves_the_stylesheets_out(self):
        self.run_add("Kbd", "--no-tokens")
        self.assertFalse((self.project / "styles").exists())

    def test_the_text_output_says_what_to_do_next(self):
        done = node(ADD, "Button", "--project", self.project)
        self.assertEqual(done.returncode, 0, done.stderr)
        self.assertIn("new      components/kit/basic/Button.tsx", done.stdout)
        self.assertIn("install: npm install", done.stdout)
        self.assertIn("styles/kit/index.css and then styles/kit/tokens.css", done.stdout)


class Integrity(Case):
    """check_ui.mjs --project: the project's own files, with no browser."""

    def setUp(self):
        super().setUp()
        self.run_add("Button", "TextInput")
        kind = next(iter(json.loads((KIT / "kinds.json").read_text())["kinds"]))
        history = Path(self._tmp.name) / "history.json"
        dealt = node(DEAL, "--kind", kind, "--seed", "7", "--project", self.project, "--history", history)
        self.assertEqual(dealt.returncode, 0, dealt.stderr)
        picked = node(DEAL, "--pick", "1", "--project", self.project, "--history", history)
        self.assertEqual(picked.returncode, 0, picked.stderr)
        (self.project / "app").mkdir()
        (self.project / "app" / "page.tsx").write_text('export default function Page() {\n  return <main className="bg-surface text-text rounded-panel p-4">Overview</main>;\n}\n')

    def check(self):
        done = node(CHECK, "--project", self.project, "--json")
        self.assertIn(done.returncode, (0, 1), done.stderr)
        result = json.loads(done.stdout)
        return done.returncode, result["faults"]

    def named(self, check):
        return [f for f in self.check()[1] if f["check"] == check]

    def test_a_project_of_untouched_kit_files_and_dealt_tokens_passes_with_no_browser(self):
        code, faults = self.check()
        self.assertEqual((code, faults), (0, []))
        done = node(CHECK, "--project", self.project)
        self.assertEqual(done.stdout.strip().splitlines()[-2:], ["SUMMARY 0 FAIL, 0 WARN (the project's files)", "PASS"])

    def test_an_edited_kit_file_is_named(self):
        file = self.project / "components/kit/basic/Button.tsx"
        file.write_text(file.read_text().replace("rounded-control", "rounded-none"))
        found = self.named("kit-changed")
        self.assertEqual([f["where"] for f in found], ["components/kit/basic/Button.tsx"])
        self.assertEqual(found[0]["level"], "FAIL")
        self.assertTrue(found[0]["how"])
        self.assertEqual(self.check()[0], 1)

    def test_a_kit_file_that_was_deleted_is_named(self):
        (self.project / "components/kit/lib/cx.ts").unlink()
        self.assertEqual([f["where"] for f in self.named("kit-missing")], ["components/kit/lib/cx.ts"])

    def test_a_file_in_a_kit_folder_that_add_did_not_put_there_is_named(self):
        (self.project / "components/kit/basic/MyCard.tsx").write_text("export const a = 1;\n")
        (self.project / "styles/kit/extra.css").write_text(":root {}\n")
        self.assertEqual(sorted(f["where"] for f in self.named("kit-unlisted")), ["components/kit/basic/MyCard.tsx", "styles/kit/extra.css"])

    def test_no_manifest_is_named(self):
        (self.project / "components/kit/kit.json").unlink()
        self.assertEqual(len(self.named("kit-manifest")), 1)

    def test_tokens_that_were_edited_or_replaced_are_named(self):
        tokens = self.project / "styles/kit/tokens.css"
        tokens.write_text(tokens.read_text().replace("--color-primary", "--color-brand", 1))
        found = self.named("tokens")
        self.assertEqual((len(found), found[0]["level"]), (1, "FAIL"))
        self.assertIn("deal.mjs --pick wrote", found[0]["what"])

    def test_missing_tokens_fail_and_a_missing_deal_warns(self):
        deal = self.project / ".agent/kit/deal.json"
        deal.unlink()
        found = self.named("tokens")
        self.assertEqual((len(found), found[0]["level"]), (1, "WARN"))
        (self.project / "styles/kit/tokens.css").unlink()
        found = self.named("tokens")
        self.assertEqual((len(found), found[0]["level"]), (1, "FAIL"))

    def test_a_deal_that_picked_nothing_warns(self):
        deal = self.project / ".agent/kit/deal.json"
        data = json.loads(deal.read_text())
        data.pop("tokensHash")
        deal.write_text(json.dumps(data))
        found = self.named("tokens")
        self.assertEqual((len(found), found[0]["level"]), (1, "WARN"))

    def test_raw_values_in_a_screen_are_named_with_file_and_line(self):
        (self.project / "app" / "page.tsx").write_text(
            'export default function Page() {\n'
            '  return (\n'
            '    <main style={{ color: "#112233" }} className="bg-blue-500 rounded-lg text-sm w-[300px]">\n'
            '      {/* bg-red-500 in a comment is not code */}\n'
            '      <p className="shadow-lg font-bold">Overview</p>\n'
            '      <div style={{ "--pane-w": "20px" } as React.CSSProperties} />\n'
            '    </main>\n'
            '  );\n'
            '}\n'
        )
        found = self.named("raw-value")
        lines = {(f["where"], f["what"].split(":")[0]) for f in found}
        for what in ("holds an inline style", "holds a Tailwind palette colour", "holds a Tailwind radius", "holds a Tailwind text size", "holds an arbitrary size", "holds a Tailwind shadow", "holds a font weight outside regular, medium and semibold", "holds a hex colour"):
            self.assertTrue(any(w.startswith("app/page.tsx:") and t == what for w, t in lines), what)
        self.assertEqual({f["where"] for f in found if "style" in f["what"]}, {"app/page.tsx:3"}, "only the inline style that is not a custom property")
        self.assertFalse(any(f["where"] == "app/page.tsx:4" for f in found), "a comment is not code")
        self.assertFalse(any(f["where"] == "app/page.tsx:6" for f in found), "a style that only sets a custom property is allowed")

    def test_the_kits_own_files_are_not_scanned_for_raw_values_in_a_screen(self):
        (self.project / "components/kit/basic/Button.tsx").write_text("const x = 'bg-blue-500';\n")
        self.assertEqual(self.named("raw-value"), [])

    def test_the_scan_stops_at_25_and_counts_the_rest(self):
        (self.project / "app" / "many.tsx").write_text("\n".join(f'const a{i} = "bg-red-500";' for i in range(30)) + "\n")
        found = self.named("raw-value")
        self.assertEqual(len(found), 26)
        self.assertEqual(found[-1]["what"], "holds 5 more raw values")

    def test_a_page_and_a_project_are_checked_together(self):
        page = Path(self._tmp.name) / "page.html"
        page.write_text('<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Page</title></head><body><main><h1>Overview</h1></main></body></html>')
        (self.project / "app" / "page.tsx").write_text('const x = "bg-blue-500";\n')
        done = node(CHECK, page, "--project", self.project, "--widths", "1440", "--themes", "light", "--json")
        if done.returncode == 3:  # exit 3: Playwright is not installed here
            self.skipTest(done.stderr.strip())
        self.assertEqual(done.returncode, 1, done.stderr)
        faults = json.loads(done.stdout)["faults"]
        self.assertEqual([f["check"] for f in faults], ["raw-value"])

    def test_check_ui_with_neither_a_page_nor_a_project_exits_2(self):
        self.assertEqual(node(CHECK).returncode, 2)


class Steps(Case):
    """The setup in steps.md, followed as written: a project with a dealt look, the parts the steps name, and the check the
    steps say must pass."""

    def test_the_setup_the_steps_describe_ends_in_a_pass(self):
        steps = (KIT / "steps.md").read_text()
        parts = re.search(r"add\.mjs ((?:[A-Za-z]+ )+)--project \.", steps).group(1).split()
        kind = next(iter(json.loads((KIT / "kinds.json").read_text())["kinds"]))
        history = Path(self._tmp.name) / "history.json"
        self.assertEqual(node(DEAL, "--kind", kind, "--seed", "3", "--project", self.project, "--history", history).returncode, 0)
        self.assertEqual(node(DEAL, "--pick", "1", "--project", self.project, "--history", history).returncode, 0)
        code, result = self.run_add(*parts)
        self.assertEqual(code, 0)
        self.assertIn("components/kit/structure/AppShell.tsx", self.statuses(result))
        self.assertIn("components/kit/foundations/ThemeSwitch.tsx", self.statuses(result))
        done = node(CHECK, "--project", self.project)
        self.assertEqual(done.returncode, 0, done.stdout)
        self.assertEqual(done.stdout.strip().splitlines()[-1], "PASS")
        # the stylesheet the steps ask for exists, in the order the steps give
        for name in ("index.css", "tokens.css"):
            self.assertTrue((self.project / "styles" / "kit" / name).is_file(), name)
        self.assertIn('@import "../styles/kit/index.css";\n    @import "../styles/kit/tokens.css";', steps)


class Changed(Case):
    """A screen started from a template lives in components/screens/<screen>/: the gate rechecks it alone when only it changes."""

    def test_a_template_screen_s_folder_is_its_own_and_a_shared_frame_is_not(self):
        library = (KIT / "scripts" / "lib" / "changed.mjs").as_uri()
        screens = [{"name": name, "route": f"/{name}", "states": ["filled"]} for name in ("invoices", "settings")]
        program = (f"import {{ fingerprints }} from {json.dumps(library)};"
                   f"console.log(JSON.stringify(fingerprints(process.argv[1], {json.dumps(screens)})))")
        with tempfile.TemporaryDirectory() as tmp:
            project = Path(tmp)
            files = ["components/screens/invoices/ListTable.tsx", "components/screens/settings/SettingsGeneral.tsx",
                     "components/screens/settings/SettingsLayout.tsx"]
            for name in files:
                (project / name).parent.mkdir(parents=True, exist_ok=True)
                (project / name).write_text("one")

            def prints():
                done = node("--input-type=module", "-e", program, project)
                self.assertEqual(done.returncode, 0, done.stderr)
                return json.loads(done.stdout)

            def rechecked(name):
                before = prints()
                (project / name).write_text((project / name).read_text() + " more")
                after = prints()
                return {screen for screen in after if after[screen] != before[screen]}

            self.assertEqual(rechecked(files[0]), {"invoices"})
            self.assertEqual(rechecked(files[1]), {"settings"})
            self.assertEqual(rechecked(files[2]), {"invoices", "settings"})


class Scanner(Case):
    def test_the_raw_value_scan_of_a_folder_lists_what_it_finds(self):
        folder = Path(self._tmp.name) / "scan"
        folder.mkdir()
        (folder / "a.tsx").write_text('const a = "bg-indigo-600 text-xl";\n')
        done = node(INTEGRITY, "--raw", folder, "--json")
        self.assertEqual(done.returncode, 1)
        found = json.loads(done.stdout)
        self.assertEqual(len(found), 2)
        self.assertIn("a Tailwind palette colour", found[0])
        self.assertEqual(node(INTEGRITY, "--raw", KIT / "components", "--json").stdout.strip(), "[]")

    def test_a_missing_folder_argument_exits_2(self):
        self.assertEqual(node(INTEGRITY).returncode, 2)


if __name__ == "__main__":
    unittest.main()
