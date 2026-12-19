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

    def test_the_files_carry_data_only(self):
        # These files are copied into skills. Credit and provenance live in NOTICE.md, never here.
        self.assertEqual(set(self.styles), {"version", "roleMap", "styles"})
        self.assertEqual(set(self.kinds), {"version", "shells", "patterns", "kinds"})


CHECK_IDS = [
    "sidebar-phone", "unused-canvas", "heavy-shadow", "glass", "heavy-borders", "radius-mix", "icon-chips", "icon-tiles",
    "numeric-align", "tabular", "rainbow-chart", "colour-sprawl", "placeholder-data", "tiny-text", "ragged-row",
    "below-fold", "panel-void", "no-data-hue", "app-title-size", "kpi-size", "size-count", "no-title", "mono",
]
RANGE_KEYS = {"id", "area", "measure", "unit", "min", "max", "median", "appliesTo", "basis", "source"}


class QualityBar(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.bar = load("quality-bar.json")
        cls.doc = (KIT / "quality-bar.md").read_text(encoding="utf-8")
        listing = subprocess.run(["node", str(KIT / "scripts" / "measure.mjs"), "--list"], capture_output=True, text=True, check=True)
        cls.measures = {line.split("\t")[0] for line in listing.stdout.splitlines()}

    def test_the_file_holds_only_what_a_script_reads(self):
        # The file is copied into skills. Everything else (the study, the findings, the notes, the commit) is in
        # quality-bar.md and NOTICE.md.
        self.assertEqual(set(self.bar), {"version", "ranges"})
        for item in self.bar["ranges"]:
            self.assertLessEqual(set(item), RANGE_KEYS, item["id"])

    def test_every_range_names_a_measure_that_measure_mjs_takes(self):
        for item in self.bar["ranges"]:
            self.assertIn(item["measure"], self.measures, item["id"])

    def test_every_range_has_a_source_a_basis_and_a_sane_band(self):
        ids = [r["id"] for r in self.bar["ranges"]]
        self.assertEqual(len(ids), len(set(ids)))
        for item in self.bar["ranges"]:
            with self.subTest(range=item["id"]):
                self.assertTrue(item["source"], "each range is marked with its source")
                self.assertIn(item["basis"], ("study", "house", "ours"))
                self.assertTrue("min" in item or "max" in item)
                if "min" in item and "max" in item:
                    self.assertLessEqual(item["min"], item["max"])
                if "median" in item:
                    self.assertGreaterEqual(item["median"], item.get("min", item["median"]))
                    self.assertLessEqual(item["median"], item.get("max", item["median"]))

    def test_every_source_is_a_short_tag(self):
        for item in self.bar["ranges"]:
            self.assertRegex(item["source"], r"^(T2\.1|plan)\b", item["id"])
            self.assertLess(len(item["source"]), 70, item["id"])
            self.assertNotIn("/", item["source"], "paths and commits belong in NOTICE.md")

    def test_the_ranges_cover_the_areas_of_the_plan(self):
        areas = {r["area"] for r in self.bar["ranges"]}
        self.assertTrue({"type", "colour", "space", "density", "depth", "alignment", "chrome", "shape"} <= areas)

    def test_the_markdown_explains_every_range_and_every_app_check(self):
        for item in self.bar["ranges"]:
            self.assertIn(f"`{item['id']}`", self.doc, f"range {item['id']} is not in quality-bar.md")
        for check in CHECK_IDS:
            self.assertIn(f"`{check}`", self.doc, f"check {check} is not in quality-bar.md")
        for needed in ("Sparse", "Medium", "Dense", "## Limits"):
            self.assertIn(needed, self.doc)


class Tokens(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.kinds = load("kinds.json")["kinds"]
        cls.palettes = load("tokens/palettes.json")["palettes"]
        cls.fonts = load("tokens/type.json")["pairings"]
        cls.radius = load("tokens/radius.json")["sets"]
        done = subprocess.run(["node", str(ROOT / "scripts" / "tests" / "fixtures" / "palette-contract.mjs"), str(KIT)], capture_output=True, text=True, timeout=120)
        if done.returncode != 0:
            raise RuntimeError(done.stderr)
        cls.contract = json.loads(done.stdout)

    def test_the_layers_keep_their_order_with_a_popup_over_the_dialog_and_the_sheet(self):
        import re
        css = (KIT / "tokens" / "layers.css").read_text(encoding="utf-8")
        layer = {name: int(n) for name, n in re.findall(r"--layer-([a-z]+):\s*(\d+);", css)}
        order = ["base", "sticky", "overlay", "dialog", "popover", "toast", "tooltip"]
        self.assertEqual(sorted(layer, key=layer.get), order, "a menu or a list opened inside a dialog must show over it")
        self.assertGreater(layer["popover"], layer["dialog"])
        self.assertLess(layer["popover"], layer["toast"])
        self.assertEqual(max(layer, key=layer.get), "tooltip")

    def test_there_are_34_palettes_and_every_kind_has_choices(self):
        self.assertTrue(30 <= len(self.palettes) <= 40)
        ids = [p["id"] for p in self.palettes]
        self.assertEqual(len(ids), len(set(ids)))
        for palette in self.palettes:
            self.assertRegex(palette["accent"], r"^#[0-9a-f]{6}$")
            self.assertTrue(0 <= palette["neutral"]["hue"] < 360 and 0 <= palette["neutral"]["chroma"] <= 0.03, palette["id"])
            for kind in palette["suits"]:
                self.assertIn(kind, self.kinds, palette["id"])
        for kind in self.kinds:
            self.assertGreaterEqual(sum(kind in p["suits"] for p in self.palettes), 8, f"too few palettes for {kind}")

    def test_the_accents_cover_the_hue_wheel_and_violet_is_allowed(self):
        hues = sorted({round(__import__("colorsys").rgb_to_hls(*[int(p["accent"][i:i + 2], 16) / 255 for i in (1, 3, 5)])[0] * 360 / 30) for p in self.palettes})
        self.assertGreaterEqual(len(hues), 9, "the accents should spread across the colour wheel")
        self.assertTrue(any(p["id"] in ("violet", "indigo") for p in self.palettes), "no violet or indigo ban")

    def test_every_palette_meets_the_colour_contract_in_both_themes(self):
        self.assertEqual(self.contract["derivations"], len(self.palettes) * 4)
        self.assertEqual(self.contract["problems"], [])

    def test_roles_css_declares_exactly_the_roles_and_is_up_to_date(self):
        import re
        import shutil
        import tempfile
        text = (KIT / "tokens" / "roles.css").read_text(encoding="utf-8")
        declared = set(re.findall(r"--color-([a-z0-9-]+):", text))
        self.assertEqual(declared, set(self.contract["roles"]))
        self.assertEqual(len(re.findall(r"--color-page:", text)), 2, "light and dark")
        with tempfile.TemporaryDirectory() as tmp:
            copy = Path(tmp) / "kit"
            shutil.copytree(KIT, copy)
            done = subprocess.run(["node", str(copy / "scripts" / "deal.mjs"), "--write-default-tokens"], capture_output=True, text=True)
            self.assertEqual(done.returncode, 0, done.stderr)
            self.assertEqual((copy / "tokens" / "roles.css").read_text(encoding="utf-8"), text, "roles.css is stale: run deal.mjs --write-default-tokens")

    def test_there_are_10_to_12_font_pairings_and_each_names_its_packages(self):
        self.assertTrue(10 <= len(self.fonts) <= 12)
        self.assertEqual(len({f["id"] for f in self.fonts}), len(self.fonts))
        for pairing in self.fonts:
            for role in ("sans", "mono"):
                face = pairing[role]
                self.assertTrue(face["package"].startswith("@fontsource"), pairing["id"])
                self.assertTrue(face["css"].startswith('"'), pairing["id"])
                self.assertIn(face["family"].split()[0], face["css"])

    def test_the_three_radius_sets_get_rounder(self):
        self.assertEqual([r["id"] for r in self.radius], ["sharp", "soft", "round"])
        self.assertTrue(self.radius[0]["panel"] < self.radius[1]["panel"] < self.radius[2]["panel"])

    def test_the_motion_tokens_are_the_shared_ones(self):
        self.assertEqual((KIT / "tokens" / "motion.css").read_bytes(), (ROOT / "shared" / "motion" / "tokens.css").read_bytes())

    def test_index_css_imports_every_token_file(self):
        import re
        imported = re.findall(r'@import "\./([a-z-]+\.css)";', (KIT / "tokens" / "index.css").read_text(encoding="utf-8"))
        on_disk = {p.name for p in (KIT / "tokens").glob("*.css")} - {"index.css"}
        self.assertEqual(set(imported), on_disk)
        self.assertEqual(len(imported), len(set(imported)))
        self.assertLess(imported.index("breakpoints.css"), imported.index("roles.css"))

    def test_the_type_scale_has_no_text_under_11px_and_no_display_size(self):
        import re
        css = (KIT / "tokens" / "type.css").read_text(encoding="utf-8")
        sizes = [float(v) * 16 for v in re.findall(r"--text-[a-z]+: ([0-9.]+)rem", css)]
        self.assertEqual(len(sizes), 6)
        self.assertGreaterEqual(min(sizes), 11)
        self.assertLessEqual(max(sizes), 32)

    def test_every_style_names_what_fills_its_primary_button(self):
        for style in load("tokens/styles.json")["styles"]:
            self.assertIn(style["primary"], ("ink", "accent"), style["id"])

    def test_density_has_a_compact_block_that_tightens_every_size(self):
        import re
        css = (KIT / "tokens" / "density.css").read_text(encoding="utf-8")
        comfortable = dict(re.findall(r"(--[a-z-]+): ([0-9.]+)rem", css.split('[data-density="compact"]')[0]))
        compact = dict(re.findall(r"(--[a-z-]+): ([0-9.]+)rem", css.split('[data-density="compact"]')[1]))
        self.assertEqual(set(comfortable), set(compact))
        for name in comfortable:
            self.assertLessEqual(float(compact[name]), float(comfortable[name]), name)


def kebab(name):
    import re
    return re.sub(r"(?<!^)(?=[A-Z])", "-", name).lower()


COMPONENT_GROUPS = ("foundations", "basic", "structure", "data", "charts", "feedback")

# Component files that other components draw in, with no recipe or matrix page of their own (structure map).
HELPERS = {("charts", "Chart")}


def components():
    """Every component file: its group, its name and the files it must have a partner for."""
    found = []
    for group in COMPONENT_GROUPS:
        for path in sorted((KIT / "components" / group).glob("*.tsx")):
            if (group, path.stem) not in HELPERS:
                found.append((group, path.stem))
    return found


class Components(unittest.TestCase):
    """Naming rule: Button.tsx in basic/ has recipes/basic/button.md and lab/matrix/button.matrix.tsx."""

    def test_every_component_has_a_recipe_and_a_matrix_page(self):
        found = components()
        self.assertGreaterEqual(len(found), 6)
        for group, name in found:
            with self.subTest(component=name):
                self.assertTrue((KIT / "recipes" / group / f"{kebab(name)}.md").is_file(), f"recipes/{group}/{kebab(name)}.md is missing")
                self.assertTrue((ROOT / "lab" / "matrix" / f"{kebab(name)}.matrix.tsx").is_file(), f"lab/matrix/{kebab(name)}.matrix.tsx is missing")

    def test_every_recipe_and_matrix_page_belongs_to_a_component(self):
        names = {(g, kebab(n)) for g, n in components()}
        for group in COMPONENT_GROUPS:
            for recipe in (KIT / "recipes" / group).glob("*.md") if (KIT / "recipes" / group).is_dir() else []:
                self.assertIn((group, recipe.stem), names, f"{recipe.name} has no component")
        matrix = {p.name.removesuffix(".matrix.tsx") for p in (ROOT / "lab" / "matrix").glob("*.matrix.tsx")}
        self.assertEqual(matrix, {k for _, k in names})

    def test_the_lab_registry_and_the_recipe_index_list_every_component(self):
        registry = (ROOT / "lab" / "matrix" / "registry.ts").read_text(encoding="utf-8")
        index = (KIT / "recipes" / "index.md").read_text(encoding="utf-8")
        for group, name in components():
            self.assertIn(f'"{kebab(name)}"', registry.replace("  ", " "), name) if "-" in kebab(name) else self.assertIn(f"{kebab(name)}:", registry, name)
            self.assertIn(f"{group}/{kebab(name)}.md", index, f"{name} is not in recipes/index.md")

    def test_every_recipe_has_the_sections_a_builder_needs(self):
        for group, name in components():
            text = (KIT / "recipes" / group / f"{kebab(name)}.md").read_text(encoding="utf-8")
            with self.subTest(recipe=name):
                self.assertTrue(text.startswith("# "))
                self.assertIn("Written for", text, "each recipe names the versions it was written for")
                for heading in ("## When to use", "## Rules"):
                    self.assertIn(heading, text)
                self.assertTrue(any(h in text for h in ("## States", "## Anatomy", "## Setting it up")), "no states or anatomy")

    def test_every_component_marks_itself_and_names_its_versions(self):
        for group, name in components():
            text = (KIT / "components" / group / f"{name}.tsx").read_text(encoding="utf-8")
            with self.subTest(component=name):
                self.assertIn("Written for", text)
                import re
                exported = [n for n in re.findall(r"export function (\w+)", text) if not n.startswith("use")]
                self.assertTrue(exported, "no exported component")
                for part in exported:
                    self.assertIn(f'data-kit="{part}"', text, f"{part} marks its root so the checks can name it")

    def test_components_use_the_kits_breakpoints_not_tailwinds(self):
        import re
        # breakpoints.css replaces sm, md, lg and xl with tablet, desktop and wide: a default name does nothing
        for path in sorted((KIT / "components").rglob("*.tsx")) + sorted((ROOT / "lab" / "matrix").glob("*.tsx")):
            text = path.read_text(encoding="utf-8")
            found = re.findall(r"\b(?:max-)?(?:sm|md|lg|xl|2xl):[a-z(\[-]", text)
            self.assertEqual(found, [], f"{path.relative_to(ROOT)} uses a breakpoint the kit removed: use tablet:, desktop: or wide:")

    def test_a_class_name_may_add_layout_only_and_says_so(self):
        for group, name in components():
            text = (KIT / "components" / group / f"{name}.tsx").read_text(encoding="utf-8")
            if "className?: string" in text:
                self.assertRegex(text, r"[Ll]ayout only", f"{name}: say what className may hold")


class Charts(unittest.TestCase):
    """The chart rules of app-rules.md section 5 are the charts' defaults, so a screen gets them without asking."""

    CHARTS = KIT / "components" / "charts"

    def read(self, name):
        return (self.CHARTS / name).read_text(encoding="utf-8")

    def test_echarts_is_loaded_after_the_page_with_only_the_parts_the_kit_draws_in_svg(self):
        setup = self.read("echarts-setup.ts")
        self.assertIn("SVGRenderer", setup)
        self.assertNotIn("CanvasRenderer", setup, "the screen check reads chart marks from SVG")
        self.assertNotRegex(setup, r'from "echarts"', "import from echarts/core, never the whole library")
        frame = self.read("Chart.tsx")
        self.assertIn('import("./echarts-setup")', frame, "loaded after the page, in its own chunk")
        self.assertIn('renderer: "svg"', frame)
        for name in ("LineChart.tsx", "BarChart.tsx", "DonutChart.tsx", "Sparkline.tsx"):
            self.assertNotRegex(self.read(name), r'from "echarts', f"{name} draws through Chart, not ECharts")

    def test_every_colour_and_size_comes_from_the_tokens(self):
        theme = self.read("echarts-theme.ts")
        for role in ("chart-1", "chart-muted", "grid", "text-muted", "surface", "border"):
            self.assertIn(role, theme)
        self.assertIn("--text-meta", theme)
        self.assertIn('attributeFilter: ["data-theme"', self.read("Chart.tsx"), "redrawn when the theme changes")

    def test_a_line_is_straight_2px_with_no_markers_and_no_legend_for_one_series(self):
        line = self.read("LineChart.tsx")
        self.assertIn("smooth: false", line)
        self.assertIn("showSymbol: false", line)
        self.assertIn("line(2, false, colour)", line)
        self.assertIn("legend(t, Boolean(compare))", line)
        self.assertIn("fill = false", line, "no fill on most time charts")
        self.assertIn("opacity: 0.14", line)

    def test_axes_have_few_solid_gridlines_flat_labels_and_no_y_line(self):
        theme = self.read("echarts-theme.ts")
        self.assertIn("splitNumber: 4", theme)
        self.assertIn("rotate: 0", theme)
        self.assertRegex(theme, r"type: \"value\"[\s\S]*?axisLine: \{ show: false \}")
        self.assertIn('type: "solid"', theme)
        self.assertIn("confine: true", theme, "a tooltip never leaves the chart, so a phone never scrolls sideways")

    def test_bars_are_square_from_zero_and_a_stack_has_at_most_five_parts(self):
        bar = self.read("BarChart.tsx")
        self.assertNotIn("borderRadius", bar)
        self.assertIn("series.slice(0, 5)", bar)
        self.assertIn("valueAxis(t, formatAxis, true", bar, "bars start at zero")

    def test_a_ring_is_thin_unlabelled_and_has_a_table_beside_it(self):
        donut = self.read("DonutChart.tsx")
        self.assertIn('radius: ["90%", "100%"]', donut)
        self.assertIn("label: { show: false }", donut)
        self.assertIn("<table", donut)
        self.assertIn("parts.length <= 5", donut)

    def test_a_chart_can_be_read_by_keyboard_and_keeps_its_height_while_loading(self):
        frame = self.read("Chart.tsx")
        for key in ("ArrowRight", "ArrowLeft", "Home", "End", "Escape"):
            self.assertIn(key, frame)
        self.assertIn('aria-live="polite"', frame)
        self.assertIn("h-(--chart-h)", frame)


class Drawings(unittest.TestCase):
    """The 12 drawings for empty states take the dealt colours, so they follow every palette and dark mode."""

    text = (KIT / "components" / "lib" / "drawings.tsx").read_text(encoding="utf-8")

    def test_there_are_twelve_and_each_is_drawn(self):
        import re
        names = re.search(r"DRAWINGS = \[([^\]]+)\]", self.text).group(1)
        listed = re.findall(r'"([a-z]+)"', names)
        self.assertEqual(len(listed), 12)
        for name in listed:
            self.assertRegex(self.text, rf"\n  {name}: \(", f"{name} has no drawing")

    def test_colours_are_roles_only(self):
        import re
        colours = set(re.findall(r'(?:fill|stroke)=\{?"?([^"}\s]+)', self.text)) - {"none"}
        self.assertEqual(colours, {"ink", "soft", "accent"}, "every colour comes from a role variable")
        for role in ("--color-text-faint", "--color-accent-soft", "--color-accent"):
            self.assertIn(role, self.text)

    def test_drawings_are_hidden_from_screen_readers(self):
        self.assertIn('aria-hidden="true"', self.text)


# Template folders that hold a frame other templates share, not a screen of their own (structure map, naming rules).
FRAMES = {"settings": "SettingsLayout"}


def templates():
    """Every template folder: its name and its screens. A folder may hold several screens (auth: sign in, sign up and
    more) and a *Layout.tsx frame they share."""
    root = KIT / "templates"
    found = []
    for folder in sorted(p for p in root.iterdir() if p.is_dir() and p.name not in FRAMES):
        screens = [p.stem for p in sorted(folder.glob("*.tsx")) if not p.stem.endswith("Layout")]
        found.append((folder.name, screens))
    return found


class Templates(unittest.TestCase):
    """A template folder holds its screens (and any frame they share), contract.ts and sample.ts, has a recipe and a lab
    preview per screen, takes its words in a copy object and its data in a state, and gives a sample for each of the
    four states."""

    def test_every_folder_has_its_files_a_recipe_and_a_preview(self):
        found = templates()
        self.assertGreaterEqual(len(found), 4)
        titles = (ROOT / "lab" / "previews" / "titles.ts").read_text(encoding="utf-8")
        index = (KIT / "recipes" / "index.md").read_text(encoding="utf-8")
        for name, screens in found:
            with self.subTest(template=name):
                folder = KIT / "templates" / name
                self.assertTrue(screens, "no screen")
                files = {p.name for p in folder.iterdir()}
                self.assertTrue({"contract.ts", "sample.ts"} <= files)
                self.assertEqual({f for f in files if f not in ("contract.ts", "sample.ts")}, {f"{s}.tsx" for s in screens} | {f for f in files if f.endswith("Layout.tsx")})
                self.assertTrue((KIT / "recipes" / "templates" / f"{name}.md").is_file())
                self.assertIn(f"templates/{name}.md", index)
                shown = f'"{name}"' in titles if len(screens) == 1 else all(f'"{name}-' in titles for _ in screens)
                self.assertTrue(shown, "the lab shows each screen, so check-kit checks it")
                if len(screens) > 1:
                    self.assertGreaterEqual(titles.count(f'"{name}-'), len(screens), "one preview per screen")

    def test_a_frame_folder_holds_only_its_frame_and_has_a_recipe(self):
        for name, main in FRAMES.items():
            folder = KIT / "templates" / name
            self.assertEqual([p.name for p in folder.iterdir()], [f"{main}.tsx"])
            self.assertTrue((KIT / "recipes" / "templates" / f"{name}.md").is_file())
            users = [t for t, _ in templates() if f"../{name}/{main}" in "".join(p.read_text(encoding="utf-8") for p in (KIT / "templates" / t).glob("*.tsx"))]
            self.assertGreaterEqual(len(users), 1, f"no template uses the {name} frame")

    def test_words_and_data_are_apart_and_every_state_has_a_sample(self):
        import re
        for name, screens in templates():
            with self.subTest(template=name):
                folder = KIT / "templates" / name
                contract = (folder / "contract.ts").read_text(encoding="utf-8")
                sample = (folder / "sample.ts").read_text(encoding="utf-8")
                self.assertRegex(contract, r"export type \w+Copy = ", "the screen's words, shown at once")
                self.assertRegex(contract, r"export type \w+State = ScreenState<", "the data, or why there is none")
                self.assertRegex(sample, r"export const \w+Copy: \w+Copy = ")
                self.assertRegex(sample, r"export const \w+Samples: Samples<")
                self.assertGreaterEqual(len(re.findall(r"\n  (?:filled|empty|loading|error): \{\s*status: ", sample)), 4, "a sample for each state")
                for state in ("filled", "empty", "loading", "error"):
                    self.assertRegex(sample, rf"\n  {state}: \{{\s*status: ", f"no {state} sample")
                self.assertNotRegex(sample, r"\bformat\s*:|\bon[A-Z]\w*\s*:", "no function inside the data: a server page hands it to the template")
                for screen in screens:
                    component = (folder / f"{screen}.tsx").read_text(encoding="utf-8")
                    self.assertIn("copy:", component, screen)
                    self.assertIn("live title={state.message}", component.replace("\n", " "), f"{screen}: the error is announced")

    def test_templates_use_only_kit_parts_and_no_raw_values(self):
        import json
        import re
        import shutil
        import subprocess
        for name, _ in templates():
            for path in (KIT / "templates" / name).glob("*.ts*"):
                for spec in re.findall(r"""from\s+["']([^"']+)["']""", path.read_text(encoding="utf-8")):
                    frames = tuple(f"../{f}/" for f in FRAMES)
                    self.assertTrue(spec.startswith(("../../components/", "../screen-state", "./", "react") + frames), f"{path.name} imports {spec}")
        if shutil.which("node") is None:
            self.skipTest("node is missing")
        done = subprocess.run(["node", str(KIT / "scripts" / "lib" / "integrity.mjs"), "--raw", str(KIT / "templates"), "--json"], capture_output=True, text=True, timeout=60, cwd=ROOT)
        self.assertEqual(json.loads(done.stdout), [])


class Guides(unittest.TestCase):
    """steps.md and critique.md are followed by an agent. A step that names a script, a flag, a file or a part that does not
    exist sends it nowhere, so each name is checked."""

    steps = (KIT / "steps.md").read_text(encoding="utf-8")
    critique = (KIT / "critique.md").read_text(encoding="utf-8")

    def test_every_command_in_the_steps_names_a_script_and_flags_that_exist(self):
        import re
        found = re.findall(r"node <kit>/scripts/([a-z_]+\.mjs)([^\n`]*)", self.steps)
        self.assertGreaterEqual(len(found), 6)
        for script, rest in found:
            path = KIT / "scripts" / script
            self.assertTrue(path.is_file(), script)
            source = path.read_text(encoding="utf-8")
            for flag in re.findall(r"--[a-z][a-z-]*", rest):
                self.assertIn(flag, source, f"{script} has no {flag}")

    def test_every_file_the_steps_point_at_exists(self):
        import re
        paths = {m.rstrip(".,;:") for m in re.findall(r"<kit>/([A-Za-z0-9_./-]+\.(?:md|json|mjs))", self.steps)}
        paths |= {m for m in re.findall(r"`(recipes/[A-Za-z0-9_./-]+\.md)`", self.steps)}
        self.assertGreaterEqual(len(paths), 5)
        for rel in paths:
            self.assertTrue((KIT / rel).is_file(), rel)

    def test_every_part_the_steps_add_is_a_part_of_the_kit(self):
        import json
        import re
        import shutil
        import subprocess
        if shutil.which("node") is None:
            self.skipTest("node is missing: set it up first (setup-chimp lists what the skills need)")
        listed = json.loads(subprocess.run(["node", str(KIT / "scripts" / "add.mjs"), "--list", "--json"], capture_output=True, text=True, timeout=60).stdout)
        names = {p["name"] for p in listed}
        asked = [w for line in re.findall(r"add\.mjs ((?:[A-Za-z]+ )+)--", self.steps) for w in line.split()]
        self.assertGreaterEqual(len(asked), 4)
        for name in asked:
            self.assertIn(name, names)

    def test_the_steps_have_the_sections_an_agent_works_through(self):
        import re
        headings = re.findall(r"^## (.+)$", self.steps, flags=re.M)
        self.assertEqual(headings, [
            "1. What you need before the first screen",
            "2. Set up the project, once",
            "3. Build one screen",
            "4. The rules that hold while you build",
            "5. When the kit does not cover a need",
            "6. After the real data is wired",
            "7. Done",
        ])

    def test_the_steps_end_every_screen_in_the_four_states_and_the_critique(self):
        for word in ("empty", "loading", "error", "filled", "critique.md", "three rounds", "--screen", "--project ."):
            self.assertIn(word, self.steps)

    def test_the_critique_has_its_eight_readings_and_the_table_of_tells(self):
        import re
        headings = re.findall(r"^## (.+)$", self.critique, flags=re.M)
        self.assertEqual([h.split(".")[0] for h in headings], ["1", "2", "3", "4", "5", "6", "7", "8"])
        table = re.findall(r"^\| (?!-)(.+?) \| (.+?) \|$", self.critique, flags=re.M)
        self.assertGreaterEqual(len(table), 20)
        for tell, instead in table[1:]:
            self.assertTrue(tell.strip() and instead.strip())

    def test_the_steps_and_the_critique_name_the_same_six_shots_and_check_ui_writes_those_names(self):
        import re
        pattern = r"<screen>-(empty|loading|error|filled)-(light|dark)-(1440|1024|768|390|320)\.png"
        table_rows = "\n".join(line for line in self.critique.splitlines() if line.startswith("| "))
        in_critique = set(re.findall(pattern, table_rows))  # the table of six, not the example of a seventh
        in_steps = set(re.findall(pattern, self.steps))
        self.assertEqual(len(in_critique), 6, in_critique)
        self.assertTrue(in_critique <= in_steps, f"the steps leave out {in_critique - in_steps}")
        self.assertEqual({s for s, _, _ in in_critique}, {"empty", "loading", "error", "filled"}, "every state is read")
        check = (ROOT / "shared" / "kit" / "scripts" / "check_ui.mjs").read_text(encoding="utf-8")
        self.assertIn("`${slug}-${state || 'screen'}-${theme}-${width}.png`", check, "the file name the guides give is the one the check writes")

    def test_a_toast_can_be_updated_in_place_and_the_recipe_and_the_lab_say_how(self):
        toast = (KIT / "components" / "basic" / "Toast.tsx").read_text(encoding="utf-8")
        recipe = (KIT / "recipes" / "basic" / "toast.md").read_text(encoding="utf-8")
        registry = (ROOT / "lab" / "matrix" / "registry.ts").read_text(encoding="utf-8")
        self.assertIn("manager.update(id", toast, "useToast.update goes to the toast manager, so the toast changes in place")
        self.assertIn("update,", toast, "update is among the methods useToast returns")
        self.assertIn("timeout !== 0", toast, "a toast that does not time out is not hidden past the limit")
        for word in ("toast.update(id", "timeout: 0", "kind", "`action: null`"):
            self.assertIn(word, recipe)
        for case in ("working", "ready", "crowded"):
            self.assertIn(f'"{case}"', registry.split("toast:", 1)[1].split("\n", 1)[0], case)

    def test_the_critique_says_its_own_reading_never_counts_as_passing(self):
        self.assertIn("never counts as passing", self.critique)


class NoRawValues(unittest.TestCase):
    """A component uses the kit's roles. No raw colour, size, radius, shadow or font; the tokens switch the defaults
    off, and this catches the rest. The patterns live once, in scripts/lib/integrity.mjs, which also checks a project's
    screens, so a rule cannot be different for a component and for a screen."""

    def test_no_component_holds_a_raw_value(self):
        import json
        import shutil
        import subprocess
        if shutil.which("node") is None:
            self.skipTest("node is missing: set it up first (setup-chimp lists what the skills need)")
        scan = KIT / "scripts" / "lib" / "integrity.mjs"
        done = subprocess.run(["node", str(scan), "--raw", str(KIT / "components"), "--json"], capture_output=True, text=True, timeout=60, cwd=ROOT)
        self.assertIn(done.returncode, (0, 1), done.stderr)
        self.assertEqual(json.loads(done.stdout), [])


class ShippedFiles(unittest.TestCase):
    """Files under shared/ are copied into skills, so a plugin user reads them. They must not carry text that only
    the maintainer can use: project phases, the plan, a real project's name, where a rule was tested, or the names
    of another project's tools."""

    DATA_AND_SCRIPTS = [
        r"\bPhase \d", r"plan section", r"\.agent/ui-kit", r"\bin testing\b", r"\bthe study\b", r"\bstudied\b",
        r"\bflagged\b", r"\binspector\b", r"Charts\.\w+", r"--allow", r"Skill Builder|skill-builder|Ledgerline",
        r"/home/|vipul9556",
    ]
    DOCS = [r"\bPhase \d", r"plan section", r"\.agent/ui-kit", r"\bgallery/", r"\byou rate\b|\byour rating\b", r"Skill Builder|skill-builder|Ledgerline", r"/home/|vipul9556"]

    def scan(self, files, patterns):
        import re
        problems = []
        for path in files:
            text = path.read_text(encoding="utf-8")
            for pattern in patterns:
                for match in re.finditer(pattern, text):
                    line = text.count("\n", 0, match.start()) + 1
                    problems.append(f"{path.relative_to(ROOT)}:{line}: {match.group(0)!r}")
        return problems

    def test_data_and_scripts_carry_no_maintainer_text(self):
        files = sorted(list(KIT.rglob("*.json")) + list(KIT.rglob("*.mjs")) + list(KIT.rglob("*.tsx")) + list(KIT.rglob("*.ts")) + list(KIT.rglob("*.css")) + list((ROOT / "shared" / "gate").glob("*.mjs")))
        self.assertTrue(files)
        self.assertEqual(self.scan(files, self.DATA_AND_SCRIPTS), [])

    def test_the_kit_documents_carry_no_maintainer_text(self):
        files = sorted(KIT.glob("*.md")) + sorted((KIT / "recipes").rglob("*.md"))
        self.assertTrue(files)
        self.assertEqual(self.scan(files, self.DOCS), [])


class Credits(unittest.TestCase):
    def test_notice_credits_taste_skill_and_names_the_commit_and_the_files(self):
        text = (KIT / "NOTICE.md").read_text(encoding="utf-8")
        for needed in ("taste-skill", "MIT", "Leonxlnx", "12af471", "2.1.5", "tokens/styles.json", "kinds.json", "quality-bar.json", "measure.mjs"):
            self.assertIn(needed, text)


if __name__ == "__main__":
    unittest.main()
