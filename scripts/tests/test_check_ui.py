"""Tests for shared/kit/scripts/check_ui.mjs, on fixture pages with one planted fault each.

Each page in fixtures/check-ui/ has a single fault (or none, for clean.html). The test runs the check at a desktop
and a phone width and compares what it names with what was planted: the element, the number, the width.

Needs Playwright and a Chromium (decision D-8). Skipped with that reason when they are missing.

Run: python3 -m unittest scripts/tests/test_check_ui.py -v
"""
import json
import shutil
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CHECK = ROOT / "shared" / "kit" / "scripts" / "check_ui.mjs"
PAGES = Path(__file__).resolve().parent / "fixtures" / "check-ui"
SCREENS = ROOT / "shared" / "kit" / "scripts" / "lib" / "screens.mjs"


def run(page, *args):
    return subprocess.run(["node", str(CHECK), str(PAGES / f"{page}.html"), *args], capture_output=True, text=True, timeout=120)


class CheckUi(unittest.TestCase):
    cache = {}

    @classmethod
    def setUpClass(cls):
        if shutil.which("node") is None:
            raise unittest.SkipTest("node is missing: set it up first (setup-chimp lists what the skills need)")
        probe = run("clean", "--widths", "1440", "--themes", "light")
        if probe.returncode == 3:
            raise unittest.SkipTest(probe.stderr.strip())

    def found(self, page, widths="1440,390", themes="light", *extra):
        key = (page, widths, themes, extra)
        if key not in CheckUi.cache:
            done = run(page, "--widths", widths, "--themes", themes, "--json", *extra)
            self.assertIn(done.returncode, (0, 1), done.stderr)
            CheckUi.cache[key] = (done.returncode, json.loads(done.stdout))
        return CheckUi.cache[key]

    def faults(self, page, check, **kw):
        return [f for f in self.found(page, **kw)[1]["faults"] if f["check"] == check]


class Planted(CheckUi):
    def test_a_clean_page_passes_at_five_widths_in_light_and_dark(self):
        code, result = self.found("clean", widths="1440,1024,768,390,320", themes="light,dark")
        self.assertEqual((code, result["faults"]), (0, []))
        self.assertGreaterEqual(result["stops"], 4, "the keyboard pass visited the controls")

    def test_a_panel_600px_wider_than_a_phone_names_the_element_and_the_width(self):
        found = self.faults("wide-panel", "overflow")
        self.assertTrue(found)
        phone = [f for f in found if f["at"] == ["390 light"]]
        self.assertEqual(len(phone), 1)
        self.assertIn("Revenue", phone[0]["where"])
        self.assertIn("990px wide on a 390px screen", phone[0]["what"])
        self.assertEqual(self.found("wide-panel")[0], 1)

    def test_text_at_2_to_1_names_the_button_and_the_ratio(self):
        (fault,) = self.faults("low-contrast", "contrast")
        self.assertIn("Save changes", fault["where"])
        self.assertIn("2.1:1", fault["what"])
        self.assertIn("needs 4.5:1", fault["what"])
        self.assertEqual(sorted(fault["at"]), ["1440 light", "390 light"], "found at both widths, listed once")

    def test_a_control_that_shows_no_focus_ring_is_named(self):
        (fault,) = self.faults("no-focus-ring", "focus-ring")
        self.assertIn("Save changes", fault["where"])

    def test_a_small_control_fails_on_a_touch_screen_only(self):
        found = self.faults("small-targets", "tap-size")
        self.assertEqual(len(found), 2)
        for fault in found:
            self.assertEqual(fault["at"], ["390 light"], "44px is asked of touch screens, not of a desktop")
        # the height is the fixture's (28px); the width is the font's, so it is not asserted
        for name in ("Save", "Cancel"):
            (fault,) = [f for f in found if name in f["where"]]
            self.assertRegex(fault["what"], r"is \d+x28px on a touch screen, needs 44x44")

    def test_a_control_with_no_name_is_named(self):
        wheres = [f["where"] for f in self.faults("no-label", "label")]
        self.assertEqual(len(wheres), 3, wheres)
        self.assertTrue(any(w.startswith("button") for w in wheres))
        placeholder = [f for f in self.faults("no-label", "label") if "placeholder" in f["what"]]
        self.assertEqual(len(placeholder), 1, "a placeholder is not a name")

    def test_controls_on_top_of_each_other_and_colliding_text_are_found(self):
        (fault,) = self.faults("overlap", "overlap")
        self.assertIn("Cancel", fault["what"])
        self.assertGreaterEqual(len(self.faults("overlap", "collide")), 1)

    def test_text_cut_short_by_its_own_ellipsis_does_not_collide_with_what_follows(self):
        self.assertEqual(self.faults("truncated", "collide"), [], "the clipped part of a truncated name is not drawn")

    def test_a_sentence_of_spans_that_wraps_does_not_collide_with_itself(self):
        self.assertEqual(self.faults("wrapped", "collide", widths="390"), [], "each line of a wrapped span is its own box")

    def test_a_title_beside_its_mark_starts_where_the_mark_starts(self):
        found = [f for f in self.found("identity-title", "1440", "light", "--screen", "--no-speed")[1]["faults"] if f["check"] == "edges"]
        self.assertEqual(found, [], "the title row's edge is the mark's edge")

    def test_a_full_width_card_with_short_text_uses_the_canvas(self):
        found = [f for f in self.found("sparse-state", "1440", "light", "--screen", "--no-speed")[1]["faults"] if f["check"] == "unused-canvas"]
        self.assertEqual(found, [], "the alert runs to the right edge")

    def test_a_panel_beside_its_own_label_column_starts_its_row_at_the_label(self):
        found = [f for f in self.found("label-column", "1440", "light", "--screen", "--no-speed")[1]["faults"] if f["check"] == "edges"]
        self.assertEqual(found, [], "a settings row starts at its label")

    def test_a_total_pinned_to_a_stretched_cards_foot_is_not_a_void(self):
        found = [f for f in self.found("pinned-foot", "1440", "light", "--screen", "--no-speed")[1]["faults"] if f["check"] == "panel-void"]
        self.assertEqual(found, [], "the band above a data-foot total is allowed")

    def test_a_card_of_skeletons_counts_as_a_card_that_uses_the_canvas(self):
        found = [f for f in self.found("loading-card", "1440", "light", "--screen", "--no-speed")[1]["faults"] if f["check"] == "unused-canvas"]
        self.assertEqual(found, [], "a loading card runs to the right edge")

    def test_an_inset_ring_is_measured_on_the_control_it_is_drawn_over(self):
        found = self.faults("inset-ring", "focus-contrast", widths="1440")
        self.assertEqual(len(found), 1, found)
        self.assertIn("Overdue", found[0]["where"], "the ring outside the control is drawn over the grey gap")

    def test_a_page_with_no_main_no_h1_and_no_lang_says_so(self):
        whats = " | ".join(f["what"] for f in self.faults("no-landmarks", "landmarks"))
        for needle in ("no <main>", "no <h1>", "no lang"):
            self.assertIn(needle, whats)

    def test_three_blocks_of_text_under_11px_fail(self):
        (fault,) = self.faults("tiny-text", "tiny-text")
        self.assertEqual(fault["level"], "FAIL")
        self.assertIn("3 text blocks are under 11px", fault["what"])

    def test_an_error_in_the_console_is_a_fault(self):
        (fault,) = self.faults("console-error", "console")
        self.assertIn("planted failure", fault["what"])

    def test_keyboard_order_that_jumps_up_the_page_is_a_warning_not_a_failure(self):
        code, result = self.found("tab-order")
        (fault,) = self.faults("tab-order", "tab-order")
        self.assertEqual(fault["level"], "WARN")
        self.assertEqual(code, 0, "a WARN never fails the run")

    def screen(self, page, check):
        return [f for f in self.found(page, "1440", "light", "--screen", "--no-speed")[1]["faults"] if f["check"] == check]

    def test_the_shells_scrolling_content_area_is_a_region_not_a_card_with_a_void(self):
        self.assertEqual(self.screen("shell-region", "panel-void"), [], "the air under a short page belongs to the window")

    def test_a_card_with_a_blank_band_inside_is_still_a_void(self):
        (fault,) = self.screen("card-void", "panel-void")
        self.assertEqual(fault["level"], "WARN")

    def test_source_text_is_left_out_of_the_mono_and_small_text_shares(self):
        for check in ("mono", "tiny-text"):
            self.assertEqual(self.screen("source-text", check), [], check)

    def test_the_same_text_in_the_interface_is_still_mono_and_small(self):
        for check in ("mono", "tiny-text"):
            (fault,) = self.screen("source-in-ui", check)
            self.assertEqual(fault["level"], "WARN", check)

    def test_a_column_marked_data_column_and_a_free_region_are_not_jumps_back_up_the_page(self):
        self.assertEqual(self.screen("order-marked", "tab-order"), [])

    def test_the_same_columns_and_canvas_without_the_marks_are_jumps(self):
        found = self.screen("order-plain", "tab-order")
        self.assertEqual(len(found), 3, "two column changes and one jump inside the canvas")
        self.assertTrue(all(f["level"] == "WARN" for f in found))

    def test_a_list_that_is_open_under_a_dialog_is_covered(self):
        code, _ = self.found("popup-covered", widths="1440")
        (fault,) = self.faults("popup-covered", "popup-covered", widths="1440")
        self.assertEqual(fault["level"], "FAIL")
        self.assertIn("Role", fault["where"])
        self.assertIn("Invite members", fault["what"], "it names what is on top")
        self.assertEqual(code, 1)

    def test_a_popover_under_a_dialog_is_covered_too_but_a_dialog_is_not_asked(self):
        (fault,) = self.faults("popover-covered", "popup-covered", widths="1440")
        self.assertEqual(fault["level"], "FAIL")
        self.assertEqual(self.faults("clean", "popup-covered", widths="1440"), [])

    def test_the_same_list_on_a_layer_above_the_dialog_is_not_covered(self):
        self.assertEqual(self.faults("popup-on-top", "popup-covered", widths="1440"), [])

    def test_a_ring_cut_off_by_a_box_that_clips_is_named_with_the_box_and_the_sides(self):
        (fault,) = self.faults("focus-clipped", "focus-clipped", widths="1440")
        self.assertEqual(fault["level"], "FAIL")
        self.assertIn("Flush field", fault["where"], "the field with room for its ring is not named")
        for side in ("left", "right", "top", "bottom"):
            self.assertIn(side, fault["what"])
        self.assertIn("div.box", fault["what"])

    def test_a_row_centred_on_a_field_with_its_label_above_it_is_not_level(self):
        (fault,) = self.faults("row-centred", "row-alignment", widths="1440")
        self.assertEqual(fault["level"], "WARN")
        self.assertIn("Search invoices", fault["what"] + fault["where"])
        self.assertEqual(self.faults("row-level", "row-alignment", widths="1440"), [], "the same row on the foot of the boxes is level")

    def test_a_tick_box_and_a_switch_below_the_first_line_of_their_label_are_named(self):
        found = self.faults("tick-low", "row-alignment", widths="1440")
        self.assertEqual(len(found), 2)
        self.assertTrue(all("below the middle of the first line" in f["what"] for f in found))
        self.assertEqual(self.faults("tick-level", "row-alignment", widths="1440"), [])

    def test_an_action_inside_a_block_of_text_is_not_compared_with_a_close_button_and_a_focus_guard_is_not_clipped(self):
        for check in ("row-alignment", "focus-clipped"):
            self.assertEqual(self.faults("action-and-guard", check, widths="1440"), [], check)

    def test_a_stuck_sticky_bar_is_a_layer_over_the_rows_not_a_collision(self):
        code, result = self.found("sticky-bar", widths="1440,390", themes="light")
        self.assertEqual((code, result["faults"]), (0, []))

    def test_every_fault_says_how_to_fix_it(self):
        for page in ("wide-panel", "low-contrast", "no-focus-ring", "no-label", "overlap", "tiny-text"):
            for fault in self.found(page)[1]["faults"]:
                self.assertTrue(fault["how"], f"{page}: {fault['check']}")
                self.assertTrue(fault["where"] and fault["what"])


MEASURE_PAGES = Path(__file__).resolve().parent / "fixtures" / "measure"
JUDGE = ROOT / "shared" / "kit" / "scripts" / "lib" / "judge.mjs"


class ScreenCase(CheckUi):
    """Screen mode: the app checks, the states, the speed budget and the screenshots."""

    screens = {}

    def screen(self, page, *args, folder=PAGES):
        key = (str(folder / page), args)
        if key not in ScreenCase.screens:
            done = subprocess.run(["node", str(CHECK), str(folder / page), "--screen", "--json", *args], capture_output=True, text=True, timeout=240)
            self.assertIn(done.returncode, (0, 1), done.stderr)
            ScreenCase.screens[key] = (done.returncode, json.loads(done.stdout))
        return ScreenCase.screens[key]

    def checks(self, result):
        return {f["check"] for f in result["faults"]}


class AppChecks(ScreenCase):
    desktop = ("--no-speed", "--widths", "1440", "--themes", "light")

    def test_a_screen_inside_every_range_has_no_app_fault(self):
        code, result = self.screen("app-good.html", *self.desktop, folder=MEASURE_PAGES)
        self.assertEqual((code, result["faults"]), (0, []))

    def test_every_tell_of_a_generated_dashboard_is_named(self):
        code, result = self.screen("app-bad.html", *self.desktop, folder=MEASURE_PAGES)
        self.assertEqual(code, 1)
        levels = {f["check"]: f["level"] for f in result["faults"]}
        for check in ("heavy-shadow", "icon-chips", "placeholder-data", "tiny-text"):
            self.assertEqual(levels.get(check), "FAIL", check)
        for check in ("app-title-size", "kpi-size", "numeric-align", "panel-void", "radius-mix", "ragged-row", "rainbow-chart", "tabular", "colour-sprawl", "heavy-borders", "edges"):
            self.assertEqual(levels.get(check), "WARN", check)

    def test_each_finding_names_what_it_counted(self):
        _, result = self.screen("app-bad.html", *self.desktop, folder=MEASURE_PAGES)
        said = {f["check"]: f for f in result["faults"]}
        self.assertIn("12 panel", said["heavy-shadow"]["where"])
        self.assertIn("4 hue", said["icon-chips"]["what"])
        self.assertIn("john doe", said["placeholder-data"]["what"])
        self.assertIn("6 different hues", said["rainbow-chart"]["what"])
        self.assertIn("48px", said["app-title-size"]["what"])
        self.assertIn("8 of 8", said["numeric-align"]["what"])

    def test_a_sidebar_that_stays_on_a_phone_fails_only_on_the_phone(self):
        _, result = self.screen("app-bad.html", "--no-speed", "--widths", "1440,390", "--themes", "light", folder=MEASURE_PAGES)
        phone = [f for f in result["faults"] if f["check"] == "sidebar-phone"]
        self.assertEqual([f["at"] for f in phone], [["390 light"]])
        self.assertEqual(phone[0]["level"], "FAIL")
        self.assertIn("59%", phone[0]["what"])

    def test_component_mode_leaves_the_app_checks_alone(self):
        done = subprocess.run(["node", str(CHECK), str(MEASURE_PAGES / "app-bad.html"), "--widths", "1440", "--themes", "light", "--json"], capture_output=True, text=True, timeout=120)
        self.assertIn(done.returncode, (0, 1), done.stderr)
        checks = {f["check"] for f in json.loads(done.stdout)["faults"]}
        self.assertFalse(checks & {"heavy-shadow", "icon-chips", "placeholder-data", "radius-mix", "edges"}, checks)

    def test_every_app_fault_says_how_to_fix_it(self):
        _, result = self.screen("app-bad.html", *self.desktop, folder=MEASURE_PAGES)
        for fault in result["faults"]:
            self.assertTrue(fault["how"], fault["check"])


class States(ScreenCase):
    four = ("--no-speed", "--widths", "1440", "--themes", "light", "--states", "empty,loading,error,filled")

    def states(self, *extra):
        _, result = self.screen("state-screen.html", *self.four, *extra)
        return {f["where"]: f for f in result["faults"] if f["check"] == "states"}

    def test_a_screen_that_draws_all_four_states_has_nothing_to_say(self):
        self.assertEqual(self.states(), {})

    def test_a_screen_that_ignores_the_state_says_so_for_each_state(self):
        said = self.states("--query", "variant=ignore")
        self.assertEqual(sorted(said), ["the empty state", "the error state", "the loading state"])
        for fault in said.values():
            self.assertEqual(fault["level"], "WARN")
            self.assertIn("looks the same as the filled screen", fault["what"])

    def test_loading_with_no_skeleton_and_error_with_no_alert_are_named(self):
        said = self.states("--query", "variant=bare")
        self.assertEqual(sorted(said), ["the error state", "the loading state"])
        self.assertIn("no skeleton, spinner or busy mark", said["the loading state"]["what"])
        self.assertIn("no alert", said["the error state"]["what"])

    def test_each_state_is_checked_at_every_width_and_named_in_the_finding(self):
        _, result = self.screen("state-screen.html", "--no-speed", "--widths", "1440,390", "--themes", "light", "--states", "empty,filled")
        self.assertEqual(result["runs"], ["empty 1440 light", "empty 390 light", "filled 1440 light", "filled 390 light"])


class Speed(ScreenCase):
    desktop = ("--widths", "1440", "--themes", "light")

    def test_content_that_jumps_while_loading_fails_on_the_layout_shift(self):
        code, result = self.screen("speed-shift.html", *self.desktop)
        shift = [f for f in result["faults"] if f["check"] == "layout-shift"]
        self.assertEqual((code, len(shift), shift[0]["level"]), (1, 1, "FAIL"))

    def test_a_task_that_blocks_the_page_for_750ms_fails(self):
        code, result = self.screen("speed-task.html", *self.desktop)
        task = [f for f in result["faults"] if f["check"] == "long-task"]
        self.assertEqual((code, len(task), task[0]["level"]), (1, 1, "FAIL"))
        self.assertRegex(task[0]["what"], r"has a 7\d\dms task")

    def test_a_quiet_page_has_no_speed_finding(self):
        _, result = self.screen("clean.html", *self.desktop)
        self.assertFalse(self.checks(result) & {"script-size", "layout-shift", "long-task"})

    def test_a_large_script_is_counted_after_gzip(self):
        import base64
        import os
        import tempfile
        with tempfile.TemporaryDirectory() as folder:
            folder = Path(folder)
            (folder / "big.js").write_text("/*" + base64.b64encode(os.urandom(330_000)).decode() + "*/")
            (folder / "page.html").write_text('<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Heavy</title><script src="big.js" defer></script></head><body><main><h1>Payments</h1><p>A page with a heavy script.</p></main></body></html>')
            _, result = self.screen("page.html", *self.desktop, folder=folder)
        size = [f for f in result["faults"] if f["check"] == "script-size"]
        self.assertEqual(len(size), 1, result["faults"])
        self.assertEqual(size[0]["level"], "WARN")
        self.assertRegex(size[0]["what"], r"loads (3\d\d|4\d\d) KB of script, gzipped")

    def test_no_speed_leaves_the_budget_out(self):
        _, result = self.screen("speed-task.html", "--no-speed", *self.desktop)
        self.assertNotIn("long-task", self.checks(result))


class Shots(ScreenCase):
    def test_every_run_saves_a_screenshot_named_for_its_state_theme_and_width(self):
        import tempfile
        with tempfile.TemporaryDirectory() as folder:
            done = subprocess.run(["node", str(CHECK), str(PAGES / "state-screen.html"), "--screen", "--no-speed", "--widths", "1440,390", "--themes", "light,dark", "--states", "empty,filled", "--shots", folder, "--json"], capture_output=True, text=True, timeout=240)
            self.assertIn(done.returncode, (0, 1), done.stderr)
            names = sorted(p.name for p in Path(folder).glob("*.png"))
            self.assertEqual(len(names), 8)
            self.assertIn("state-screen-empty-light-1440.png", names)
            self.assertIn("state-screen-filled-dark-390.png", names)
            self.assertTrue(all((Path(folder) / n).stat().st_size > 1000 for n in names))


class Judge(unittest.TestCase):
    """The verdicts of lib/judge.mjs are pure: tested on numbers, with no browser."""

    @classmethod
    def setUpClass(cls):
        if shutil.which("node") is None:
            raise unittest.SkipTest("node is missing: set it up first (setup-chimp lists what the skills need)")

    def judge(self, call):
        code = f"import * as j from {json.dumps(JUDGE.as_uri())}; console.log(JSON.stringify({call}));"
        done = subprocess.run(["node", "--input-type=module", "-e", code], capture_output=True, text=True, timeout=30)
        self.assertEqual(done.returncode, 0, done.stderr)
        return json.loads(done.stdout)

    def app(self, measures, details=None, width=1440):
        base = {"depth.heavyShadows": 0, "depth.maxNesting": 0, "shape.radiusCount": 1, "icons.chips": 0, "icons.tiles": 0, "numbers.cells": 0, "numbers.figures": 0,
                "content.placeholders": 0, "type.tinyCount": 0, "type.sizeCount": 6, "alignment.raggedRows": 0, "alignment.voids": 0, "layout.panelCount": 0, "depth.heavyBorders": 0}
        base.update(measures)
        found = self.judge(f"j.judgeApp({json.dumps(base)}, {json.dumps(details or {})}, {{ width: {width} }})")
        return {f["check"]: f["level"] for f in found}

    def test_a_chart_with_five_hues_warns_and_with_seven_fails(self):
        self.assertEqual(self.app({"colour.chartHueCount": 4}), {})
        self.assertEqual(self.app({"colour.chartHueCount": 5}), {"rainbow-chart": "WARN"})
        self.assertEqual(self.app({"colour.chartHueCount": 6}), {"rainbow-chart": "WARN"})
        self.assertEqual(self.app({"colour.chartHueCount": 7}), {"rainbow-chart": "FAIL"})

    def test_three_blocks_under_11px_fail_and_two_do_not(self):
        self.assertEqual(self.app({"type.tinyCount": 2}), {})
        self.assertEqual(self.app({"type.tinyCount": 3}), {"tiny-text": "FAIL"})

    def test_icon_chips_fail_from_two_hues(self):
        self.assertEqual(self.app({"icons.chips": 3}, {"chipHues": 1}), {"icon-chips": "WARN"})
        self.assertEqual(self.app({"icons.chips": 3}, {"chipHues": 2}), {"icon-chips": "FAIL"})
        self.assertEqual(self.app({"icons.chips": 2}, {"chipHues": 4}), {})

    def test_the_sidebar_is_judged_on_a_phone_only(self):
        self.assertEqual(self.app({"chrome.sidebarPhoneShare": 0.31}, width=390), {"sidebar-phone": "FAIL"})
        self.assertEqual(self.app({"chrome.sidebarPhoneShare": 0.3}, width=390), {})
        self.assertEqual(self.app({"chrome.sidebarPhoneShare": 0.5}, width=1440), {})

    def test_the_title_limit_is_34px_and_28px_on_a_phone(self):
        self.assertEqual(self.app({"type.h1Size": 34}), {})
        self.assertEqual(self.app({"type.h1Size": 35}), {"app-title-size": "WARN"})
        self.assertEqual(self.app({"type.h1Size": 30}, width=390), {"app-title-size": "WARN"})

    def test_one_solid_button_is_the_main_action_and_two_are_a_warning(self):
        self.assertEqual(self.app({}, {"solidButtons": 1}), {})
        self.assertEqual(self.app({}, {"solidButtons": 2}), {"solid-actions": "WARN"})

    def test_panels_nest_two_deep_at_most(self):
        self.assertEqual(self.app({"depth.maxNesting": 2}), {})
        self.assertEqual(self.app({"depth.maxNesting": 3}), {"nesting": "WARN"})

    def test_a_lower_heading_level_is_not_larger_than_the_one_above(self):
        ladder = lambda *sizes: {"headings": [{"level": i + 1, "size": s} for i, s in enumerate(sizes)]}
        self.assertEqual(self.app({}, ladder(24, 16, 14)), {})
        self.assertEqual(self.app({}, ladder(24, 24)), {"heading-scale": "WARN"})
        self.assertEqual(self.app({}, ladder(24, 16, 18)), {"heading-scale": "WARN"})

    def test_blocks_share_one_left_edge_and_one_right_edge(self):
        rows = lambda *edges: {"tops": [{"left": l, "right": r, "top": t, "bottom": t + 100} for t, (l, r) in zip((100, 300, 500), edges)]}
        self.assertEqual(self.app({}, {**rows((250, 1200), (250, 1200), (251, 1199)), "h1Left": 250}), {})
        self.assertEqual(self.app({}, {**rows((250, 1200), (266, 1200)), "h1Left": 250}), {"edges": "WARN"})
        self.assertEqual(self.app({}, {**rows((250, 1200), (250, 1160)), "h1Left": 250}), {"edges": "WARN"})
        self.assertEqual(self.app({}, {**rows((250, 1200), (250, 800)), "h1Left": 250}), {}, "a narrow block need not reach the right edge")

    def test_the_speed_budget_warns_and_fails_at_its_limits(self):
        speed = lambda kb, shift, task: {c["check"]: c["level"] for c in self.judge(f"j.judgeSpeed({{ scriptBytes: {kb * 1024}, layoutShift: {shift}, longTasks: [{task}] }})")}
        self.assertEqual(speed(249, 0.09, 199), {})
        self.assertEqual(speed(250, 0.1, 200), {"script-size": "WARN", "layout-shift": "WARN", "long-task": "WARN"})
        self.assertEqual(speed(500, 0.25, 600), {"script-size": "FAIL", "layout-shift": "FAIL", "long-task": "FAIL"})


class Waivers(unittest.TestCase):
    """A screen's "waive" list in .agent/screens.json: read, applied to the WARNs of that screen, and never to a FAIL. No browser."""

    @classmethod
    def setUpClass(cls):
        if shutil.which("node") is None:
            raise unittest.SkipTest("node is missing: set it up first (setup-chimp lists what the skills need)")

    def run_js(self, screens, body):
        import tempfile
        with tempfile.TemporaryDirectory() as folder:
            (Path(folder) / ".agent").mkdir()
            (Path(folder) / ".agent" / "screens.json").write_text(json.dumps({"screens": screens}))
            code = f"import {{ readScreens, applyWaivers }} from {json.dumps(SCREENS.as_uri())}; const read = readScreens({json.dumps(folder)}); {body}"
            done = subprocess.run(["node", "--input-type=module", "-e", code], capture_output=True, text=True, timeout=30)
        self.assertEqual(done.returncode, 0, done.stderr)
        return json.loads(done.stdout)

    def test_a_screen_without_a_waive_list_waives_nothing(self):
        out = self.run_js([{"name": "home", "route": "/"}], "console.log(JSON.stringify(read.screens.map(s => s.waive)))")
        self.assertEqual(out, [[]])

    def test_a_waiver_hides_a_warn_of_that_check_on_that_screen_and_keeps_the_reason(self):
        screens = [{"name": "home", "route": "/", "waive": [{"check": "mono", "reason": "the file is the screen"}]}, {"name": "other", "route": "/o"}]
        faults = [
            {"level": "WARN", "check": "mono", "where": "screen home: the text", "what": "is 96% monospace"},
            {"level": "WARN", "check": "mono", "where": "screen other: the text", "what": "is 90% monospace"},
            {"level": "WARN", "check": "tiny-text", "where": "screen home: the screen", "what": "x"},
        ]
        out = self.run_js(screens, f"console.log(JSON.stringify(applyWaivers({json.dumps(faults)}, read.screens)))")
        self.assertEqual([f["where"] for f in out["waived"]], ["screen home: the text"])
        self.assertEqual(out["waived"][0]["reason"], "the file is the screen")
        self.assertEqual([f["where"] for f in out["kept"]], ["screen other: the text", "screen home: the screen"])

    def test_a_fail_is_never_waived(self):
        screens = [{"name": "home", "route": "/", "waive": [{"check": "tiny-text", "reason": "small on purpose"}]}]
        faults = [{"level": "FAIL", "check": "tiny-text", "where": "screen home: 3 blocks", "what": "are set under 11px"}]
        out = self.run_js(screens, f"console.log(JSON.stringify(applyWaivers({json.dumps(faults)}, read.screens)))")
        self.assertEqual((len(out["waived"]), len(out["kept"])), (0, 1))

    def test_a_waiver_without_a_reason_is_a_fault_of_the_list(self):
        for waiver in ({"check": "mono"}, {"check": "mono", "reason": ""}, {"check": "mono", "reason": "no"}, {"reason": "a reason"}, {"check": "Mono", "reason": "a reason"}):
            with self.subTest(waiver=waiver):
                out = self.run_js([{"name": "home", "route": "/", "waive": [waiver]}], "console.log(JSON.stringify(read.faults))")
                self.assertEqual(len(out), 1)
                self.assertEqual(out[0]["check"], "screens-file")
                self.assertIn('screen "home"', out[0]["what"])


class WaiversInTheGate(CheckUi):
    """The whole gate command on a tiny project (a static page served by `npm start`), with a waiver in screens.json."""

    def gate(self, waive):
        import tempfile
        with tempfile.TemporaryDirectory() as folder:
            project = Path(folder)
            (project / ".agent").mkdir()
            shutil.copy(PAGES / "source-in-ui.html", project / "index.html")
            (project / "package.json").write_text(json.dumps({"name": "fake", "private": True, "scripts": {"start": "python3 -m http.server $PORT --bind 127.0.0.1"}}))
            (project / ".agent" / "screens.json").write_text(json.dumps({"screens": [{"name": "notes", "route": "/", "states": ["filled"], "waive": waive}]}))
            done = subprocess.run(["node", str(CHECK), "--gate", "--project", str(project), "--json"], capture_output=True, text=True, timeout=180)
        self.assertIn(done.returncode, (0, 1), done.stderr)
        return json.loads(done.stdout)

    def test_a_waived_warn_is_reported_as_waived_and_not_as_a_fault(self):
        out = self.gate([{"check": "mono", "reason": "the file is the screen"}])
        self.assertEqual([f["check"] for f in out["faults"] if f["check"] in ("mono", "tiny-text")], ["tiny-text"])
        (waived,) = out["waived"]
        self.assertEqual((waived["screen"], waived["check"], waived["reason"]), ("notes", "mono", "the file is the screen"))

    def test_without_a_waiver_both_warnings_stay(self):
        out = self.gate([])
        self.assertEqual(sorted(f["check"] for f in out["faults"] if f["check"] in ("mono", "tiny-text")), ["mono", "tiny-text"])
        self.assertEqual(out["waived"], [])


class NoScreens(unittest.TestCase):
    """--gate --no-screens (the gate's fast tier): the project's files and the screen list, and no screen in a browser."""

    @classmethod
    def setUpClass(cls):
        if shutil.which("node") is None:
            raise unittest.SkipTest("node is missing: set it up first (setup-chimp lists what the skills need)")

    def test_no_screen_is_started_or_checked(self):
        import tempfile
        with tempfile.TemporaryDirectory() as folder:
            project = Path(folder)
            (project / ".agent").mkdir()
            # a start script that would fail the run if anything started it
            (project / "package.json").write_text(json.dumps({"name": "fake", "private": True, "scripts": {"start": "exit 1"}}))
            (project / ".agent" / "screens.json").write_text(json.dumps({"screens": [{"name": "notes", "route": "/", "states": ["filled"]}]}))
            (project / "components" / "kit").mkdir(parents=True)
            done = subprocess.run(["node", str(CHECK), "--gate", "--no-screens", "--json", "--project", str(project)], capture_output=True, text=True, timeout=60)
        out = json.loads(done.stdout)
        self.assertIn("screens were not checked", out["checked"])
        self.assertEqual([f for f in out["faults"] if f["check"] in ("app-start", "route")], [])


class Usage(unittest.TestCase):
    def test_text_output_ends_with_a_summary_and_a_verdict(self):
        done = run("low-contrast", "--widths", "1440", "--themes", "light")
        if done.returncode == 3:
            self.skipTest(done.stderr.strip())
        self.assertEqual(done.returncode, 1)
        lines = done.stdout.strip().splitlines()
        self.assertTrue(lines[-2].startswith("SUMMARY 1 FAIL, 0 WARN"))
        self.assertEqual(lines[-1], "FAIL")
        passed = run("clean", "--widths", "1440", "--themes", "light")
        self.assertEqual((passed.returncode, passed.stdout.strip().splitlines()[-1]), (0, "PASS"))

    def test_bad_arguments_and_missing_pages_exit_2(self):
        self.assertEqual(subprocess.run(["node", str(CHECK)], capture_output=True, text=True).returncode, 2)
        self.assertEqual(run("clean", "--widths", "20").returncode, 2)
        self.assertEqual(run("clean", "--themes", "sepia").returncode, 2)
        missing = run("no-such-page", "--widths", "1440", "--themes", "light")
        if missing.returncode == 3:  # no Playwright here: the page is looked up after the browser
            self.skipTest(missing.stderr.strip())
        self.assertEqual(missing.returncode, 2)


if __name__ == "__main__":
    unittest.main()
