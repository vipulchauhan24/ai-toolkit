"""Tests for shared/motion/scripts/check_motion.py and scripts/spring_curve.py.

Run: python3 -m unittest scripts/tests/test_motion.py -v
"""
import importlib.util
import re
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MOTION = ROOT / "shared" / "motion"
CHECK = MOTION / "scripts" / "check_motion.py"
SPRING = ROOT / "scripts" / "spring_curve.py"


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


check_motion = load("check_motion", CHECK)
spring_curve = load("spring_curve", SPRING)

CLIENT = "'use client';\n"
TOKENS_HEAD = "/* motion tokens v1 */\n"


def run_check(files, *extra):
    """files: {relative name: text}. Returns (exit code, output)."""
    with tempfile.TemporaryDirectory() as tmp:
        for name, text in files.items():
            p = Path(tmp, name)
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_text(text, encoding="utf-8")
        proc = subprocess.run(
            [sys.executable, str(CHECK), tmp, *extra], capture_output=True, text=True
        )
        return proc.returncode, proc.stdout + proc.stderr


def codes(output, kind="ERROR"):
    return re.findall(rf"^{kind}\s+\S+ \[(M\d+)\]", output, re.M)


class CheckMotionRules(unittest.TestCase):
    def assert_error(self, files, code, *extra):
        rc, out = run_check(files, *extra)
        self.assertIn(code, codes(out), out)
        self.assertEqual(rc, 1, out)

    def assert_warn(self, files, code, *extra):
        rc, out = run_check(files, *extra)
        self.assertIn(code, codes(out, "WARN"), out)
        self.assertEqual(rc, 0, out)

    def assert_no_code(self, files, code, *extra):
        rc, out = run_check(files, *extra)
        self.assertNotIn(code, codes(out) + codes(out, "WARN"), out)

    # M001
    def test_transition_all_class(self):
        self.assert_error({"a.tsx": CLIENT + '<div className="transition-all motion-reduce:transition-none" />'}, "M001")

    def test_transition_all_css(self):
        self.assert_error({"a.css": ".a { transition: all 200ms; } @media (prefers-reduced-motion: reduce) { .a { transition: none; } }"}, "M001")

    def test_named_properties_pass(self):
        rc, out = run_check({"a.tsx": CLIENT + '<div className="transition-transform duration-(--motion-duration-press) motion-reduce:transition-none" />'})
        self.assertEqual(rc, 0, out)

    # M002
    def test_layout_transition_css(self):
        self.assert_error({"a.css": ".a { transition: width 200ms ease; } @media (prefers-reduced-motion: reduce) { .a { transition: none; } }"}, "M002")

    def test_layout_transition_tailwind_arbitrary(self):
        self.assert_error({"a.tsx": CLIENT + '<div className="transition-[margin-left] motion-reduce:transition-none" />'}, "M002")

    def test_height_allowed_with_panel_variable(self):
        css = ".p { height: var(--accordion-panel-height); transition: height 200ms; } @media (prefers-reduced-motion: reduce) { .p { transition: none; } }"
        self.assert_no_code({"a.css": css}, "M002")

    def test_height_blocked_without_panel_variable(self):
        self.assert_error({"a.css": ".p { transition: height 200ms; } @media (prefers-reduced-motion: reduce) { .p { transition: none; } }"}, "M002")

    def test_keyframes_layout(self):
        css = "@keyframes grow {\n  from { width: 0; }\n  to { width: 100%; }\n}\n.a { animation: grow 200ms; }\n@media (prefers-reduced-motion: reduce) { .a { animation: none; } }"
        self.assert_error({"a.css": css}, "M002")

    def test_keyframes_transform_pass(self):
        css = "@keyframes rise {\n  from { opacity: 0; transform: translateY(8px); }\n  to { opacity: 1; }\n}\n.a { animation: rise 200ms; }\n@media (prefers-reduced-motion: reduce) { .a { animation: none; } }"
        self.assert_no_code({"a.css": css}, "M002")

    def test_waapi_layout_keyframe(self):
        src = CLIENT + "el.animate([{ height: 0 }, { height: 100 }], { duration: 200 }); // motion-reduce\n"
        self.assert_error({"a.tsx": src + "const m = 'prefers-reduced-motion';"}, "M002")

    # M003
    def test_ease_in(self):
        self.assert_error({"a.tsx": CLIENT + '<div className="transition-opacity ease-in motion-reduce:transition-none" />'}, "M003")

    def test_ease_in_out_is_not_ease_in(self):
        self.assert_no_code({"a.tsx": CLIENT + '<div className="transition-opacity ease-in-out-strong motion-reduce:transition-none" />'}, "M003")

    # M004
    def test_scale_zero(self):
        self.assert_error({"a.tsx": CLIENT + '<div className="starting:scale-0 transition-transform motion-reduce:transition-none" />'}, "M004")

    def test_scale_x_zero_is_fine(self):
        self.assert_no_code({"a.tsx": CLIENT + '<div className="origin-left scale-x-0 motion-reduce:transition-none" />'}, "M004")

    def test_scale_css_zero(self):
        self.assert_error({"a.css": ".a { transform: scale(0); } @media (prefers-reduced-motion: reduce) { .a { transform: none; } }"}, "M004")

    # M005 / M006
    def test_duration_over_budget(self):
        self.assert_error({"a.tsx": CLIENT + '<div className="transition-opacity duration-700 motion-reduce:transition-none" />'}, "M005")

    def test_budget_depends_on_level(self):
        files = {"a.tsx": CLIENT + '<div className="transition-opacity duration-[500ms] motion-reduce:transition-none" />'}
        self.assert_no_code(files, "M005", "--level", "expressive")
        self.assert_error(files, "M005", "--level", "calm")

    def test_css_shorthand_first_time_is_duration(self):
        css = ".a { transition: opacity 200ms ease-out-strong 900ms; } @media (prefers-reduced-motion: reduce) { .a { transition: none; } }"
        self.assert_no_code({"a.css": css}, "M005")

    def test_infinite_animation_not_counted(self):
        css = ".a { animation: spin 2s linear infinite; } @media (prefers-reduced-motion: reduce) { .a { animation: none; } }"
        self.assert_no_code({"a.css": css}, "M005")

    def test_off_token_duration_warns(self):
        rc, out = run_check({"a.tsx": CLIENT + '<div className="transition-opacity duration-175 motion-reduce:transition-none" />'})
        self.assertIn("M006", codes(out, "WARN"), out)
        self.assertEqual(rc, 0, out)

    def test_numeric_duration_warns_even_when_it_equals_a_token(self):
        self.assert_warn({"a.tsx": CLIENT + '<div className="transition-opacity ease-out-strong duration-200 motion-reduce:transition-none" />'}, "M006")

    def test_duration_token_variable_is_clean(self):
        rc, out = run_check({"a.tsx": CLIENT + '<div className="transition-opacity ease-out-strong duration-(--motion-duration-popup) motion-reduce:transition-none" />'})
        self.assertNotIn("M006", codes(out, "WARN"), out)

    def test_off_token_curve_warns(self):
        rc, out = run_check({"a.css": ".a { transition: opacity 200ms cubic-bezier(0.1, 0.2, 0.3, 0.4); } @media (prefers-reduced-motion: reduce) { .a { transition: none; } }"})
        self.assertIn("M006", codes(out, "WARN"), out)

    def test_token_curve_passes(self):
        rc, out = run_check({"a.css": ".a { transition: opacity 200ms cubic-bezier(0.23, 1, 0.32, 1); } @media (prefers-reduced-motion: reduce) { .a { transition: none; } }"})
        self.assertNotIn("M006", codes(out, "WARN"), out)

    def test_builtin_ease_out_warns(self):
        rc, out = run_check({"a.tsx": CLIENT + '<div className="transition-opacity ease-out motion-reduce:transition-none" />'})
        self.assertIn("M006", codes(out, "WARN"), out)

    # M007
    def test_missing_reduced_motion(self):
        self.assert_error({"a.tsx": CLIENT + '<div className="transition-transform translate-y-2 duration-200" />'}, "M007")

    def test_opacity_only_motion_needs_no_reduced_path(self):
        self.assert_no_code({"a.tsx": CLIENT + '<div className="transition-opacity ease-out-strong duration-200" />'}, "M007")

    def test_colour_only_motion_needs_no_reduced_path(self):
        self.assert_no_code({"a.css": ".a { transition: background-color 150ms ease; }"}, "M007")

    def test_percent_slide_needs_reduced_branch(self):
        self.assert_error({"a.tsx": CLIENT + '<div className="translate-y-full transition-transform ease-drawer" />'}, "M007")

    def test_keyframes_need_reduced_branch(self):
        self.assert_error({"a.css": "@keyframes up { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; } }\n.a { animation: up 200ms; }"}, "M007")

    def test_reduced_motion_variant_passes(self):
        self.assert_no_code({"a.tsx": CLIENT + '<div className="transition-opacity duration-200 motion-reduce:transition-none" />'}, "M007")

    def test_token_use_counts_as_reduced_path(self):
        css = ".a { transform: translateY(var(--motion-travel-md)); transition: transform 200ms; }"
        self.assert_no_code({"a.css": css}, "M007")

    # M008
    def test_ungated_hover_scale_class_warns(self):
        self.assert_warn({"a.tsx": CLIENT + '<div className="transition-transform ease-out-strong hover:scale-105 motion-reduce:transition-none" />'}, "M008")

    def test_gated_hover_scale_class(self):
        cls = "[@media(hover:hover)_and_(pointer:fine)]:hover:scale-105"
        self.assert_no_code({"a.tsx": CLIENT + f'<div className="transition-transform {cls} motion-reduce:transition-none" />'}, "M008")

    def test_hover_colour_is_fine(self):
        self.assert_no_code({"a.tsx": CLIENT + '<div className="transition-colors hover:bg-neutral-100 motion-reduce:transition-none" />'}, "M008")

    def test_ungated_hover_css(self):
        css = ".card { transition: transform 200ms; }\n.card:hover { transform: translateY(-2px); }\n@media (prefers-reduced-motion: reduce) { .card { transition: none; } }"
        self.assert_error({"a.css": css}, "M008")

    def test_gated_hover_css(self):
        css = ".card { transition: transform 200ms; }\n@media (hover: hover) and (pointer: fine) {\n  .card:hover { transform: translateY(-2px); }\n}\n@media (prefers-reduced-motion: reduce) { .card { transition: none; } }"
        self.assert_no_code({"a.css": css}, "M008")

    # M009
    def test_hook_without_directive(self):
        self.assert_warn({"a.tsx": "import { useState } from 'react';\nexport function A() { const [x] = useState(0); return <div/>; }\n"}, "M009")

    def test_hook_with_directive(self):
        self.assert_no_code({"a.tsx": CLIENT + "import { useState } from 'react';\nexport function A() { const [x] = useState(0); return <div/>; }\n"}, "M009")

    def test_server_component_passes(self):
        self.assert_no_code({"a.tsx": "export function A() { return <div className='p-4'/>; }\n"}, "M009")

    def test_event_handler_needs_client(self):
        self.assert_warn({"a.tsx": "export function A() { return <button onClick={() => {}} />; }\n"}, "M009")

    def test_element_animate_needs_client(self):
        self.assert_warn({"a.tsx": "export function A() { el.animate([{opacity:0},{opacity:1}],{duration:200}); return <div/>; }\nconst q = matchMedia('(prefers-reduced-motion: reduce)');\n"}, "M009")

    # M010
    def test_library_import_warns(self):
        rc, out = run_check({"a.tsx": CLIENT + "import { motion } from 'framer-motion';\n"})
        self.assertIn("M010", codes(out, "WARN"), out)

    def test_approved_library_is_quiet(self):
        rc, out = run_check({"a.tsx": CLIENT + "import gsap from 'gsap';\n"}, "--approve", "gsap")
        self.assertNotIn("M010", codes(out, "WARN"), out)

    def test_tw_animate_classes_warn(self):
        rc, out = run_check({"a.tsx": CLIENT + '<div className="animate-in fade-in-0 motion-reduce:animate-none" />'})
        self.assertIn("M010", codes(out, "WARN"), out)

    # M011
    def test_missing_token_block_warns(self):
        rc, out = run_check({"a.tsx": CLIENT + '<div className="transition-opacity motion-reduce:transition-none" />'})
        self.assertIn("M011", codes(out, "WARN"), out)

    def test_current_token_block_is_quiet(self):
        rc, out = run_check({"globals.css": TOKENS_HEAD + "@theme static { --motion-duration-popup: 200ms; }\n"})
        self.assertNotIn("M011", codes(out, "WARN"), out)

    def test_stale_token_block_warns(self):
        rc, out = run_check({"globals.css": "/* motion tokens v0 */\n@theme static { --motion-duration-popup: 200ms; }\n"})
        self.assertIn("M011", codes(out, "WARN"), out)

    def test_shipped_tokens_pass(self):
        rc, out = run_check({"globals.css": (MOTION / "tokens.css").read_text()})
        self.assertEqual(rc, 0, out)
        self.assertEqual(codes(out, "WARN"), [], out)

    # M012
    def test_scroll_linked_budget(self):
        css = ".a { animation: r linear; animation-timeline: view(); }\n.b { animation: r linear; animation-timeline: view(); }\n@media (prefers-reduced-motion: reduce) { .a, .b { animation: none; } }"
        self.assert_error({"a.css": css}, "M012", "--level", "expressive")
        rc, out = run_check({"a.css": css}, "--level", "showpiece")
        self.assertNotIn("M012", codes(out), out)

    def test_supports_condition_is_not_counted_as_an_effect(self):
        css = "@supports (animation-timeline: view()) {\n  .reveal { animation: rise-in linear both; animation-timeline: view(); }\n}\n.a { --motion-travel-hero: 0; }"
        rc, out = run_check({"a.css": css}, "--level", "expressive")
        self.assertNotIn("M012", codes(out), out)

    def test_tailwind_supports_gate_is_not_counted_twice(self):
        src = CLIENT + '<div className="supports-[animation-timeline:scroll()]:[animation-timeline:view()] motion-reduce:animate-none" />'
        rc, out = run_check({"a.tsx": src}, "--level", "expressive")
        self.assertNotIn("M012", codes(out), out)

    def test_same_file_listed_twice_is_scanned_once(self):
        css = "@supports (animation-timeline: scroll()) {\n .p { animation: g linear both; animation-timeline: scroll(root); }\n}\n@media (prefers-reduced-motion: reduce) { .p { display: none; } }\n"
        with tempfile.TemporaryDirectory() as tmp:
            f = Path(tmp, "globals.css")
            f.write_text(css)
            proc = subprocess.run([sys.executable, str(CHECK), str(f), str(f), "--level", "expressive"], capture_output=True, text=True)
            self.assertNotIn("M012", proc.stdout, proc.stdout)
            self.assertIn("1 files scanned", proc.stdout)

    # M013
    def test_hidden_h1(self):
        self.assert_error({"a.tsx": CLIENT + '<h1 className="opacity-0 text-4xl">Hi</h1>'}, "M013")

    def test_hidden_h1_with_css_animation_passes(self):
        self.assert_no_code({"a.tsx": '<h1 className="opacity-0 animate-rise-in text-4xl">Hi</h1>'}, "M013")

    def test_hidden_h1_stays_hidden_under_reduced_motion(self):
        self.assert_error({"a.tsx": '<h1 className="opacity-0 animate-rise-in motion-reduce:animate-none">Hi</h1>'}, "M013")

    def test_h1_with_spinner_animation_is_still_hidden(self):
        self.assert_error({"a.tsx": '<h1 className="opacity-0 animate-spin">Hi</h1>'}, "M013")

    def test_h1_tag_with_arrow_function_in_expression(self):
        src = '<h1 className={cn("opacity-0", items.map((a) => a.x))}>Hi</h1>'
        self.assert_error({"a.tsx": src}, "M013")

    def test_starting_style_h1_passes(self):
        self.assert_no_code({"a.tsx": '<h1 className="starting:opacity-0 transition-opacity motion-reduce:transition-none">Hi</h1>'}, "M013")

    def test_multiline_h1(self):
        src = '<h1\n  className="invisible text-4xl"\n>Hi</h1>'
        self.assert_error({"a.tsx": src}, "M013")

    # M014
    def test_bare_transition_warns(self):
        rc, out = run_check({"a.tsx": CLIENT + '<div className="p-2 transition motion-reduce:transition-none" />'})
        self.assertIn("M014", codes(out, "WARN"), out)

    def test_named_transition_no_m014(self):
        rc, out = run_check({"a.tsx": CLIENT + '<div className="p-2 transition-colors motion-reduce:transition-none" />'})
        self.assertNotIn("M014", codes(out, "WARN"), out)

    def test_will_change_warns(self):
        rc, out = run_check({"a.css": ".a { will-change: transform; transition: transform 200ms; } @media (prefers-reduced-motion: reduce) { .a { transition: none; } }"})
        self.assertIn("M014", codes(out, "WARN"), out)

    # M015
    def test_infinite_loop_without_reduced_variant(self):
        rc, out = run_check({"a.tsx": CLIENT + '<div className="animate-spin" />'})
        self.assertIn("M015", codes(out, "WARN"), out)

    def test_loop_with_reduced_variant(self):
        rc, out = run_check({"a.tsx": CLIENT + '<div className="animate-spin motion-reduce:animate-none" />'})
        self.assertNotIn("M015", codes(out, "WARN"), out)

    def test_bounce_at_calm(self):
        self.assert_error({"a.tsx": CLIENT + '<div className="animate-bounce motion-reduce:animate-none" />'}, "M019", "--level", "calm")

    def test_spring_bounce_over_budget(self):
        self.assert_error({"a.tsx": CLIENT + "const s = { type: 'spring', duration: 0.5, bounce: 0.5 };\nconst q = matchMedia('(prefers-reduced-motion: reduce)');\n"}, "M019")

    # M017
    def test_centered_origin_on_popup(self):
        src = CLIENT + "import { Popover } from '@base-ui/react/popover';\nconst c = 'origin-center transition-opacity motion-reduce:transition-none';\n"
        rc, out = run_check({"a.tsx": src})
        self.assertIn("M017", codes(out, "WARN"), out)

    # M007 false positives found in review
    def test_centring_is_not_movement(self):
        self.assert_no_code({"a.tsx": CLIENT + '<div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transition-colors ease-hover" />'}, "M007")

    def test_svg_transform_attribute_is_not_movement(self):
        self.assert_no_code({"a.tsx": '<svg><g transform="translate(12 12)" /></svg>\n<div className="transition-colors ease-hover" />'}, "M007")

    def test_transition_property_list_is_not_movement(self):
        self.assert_no_code({"a.tsx": CLIENT + '<div className="transition-[opacity,scale] ease-out-strong" />'}, "M007")

    def test_static_rotate_without_motion_is_quiet(self):
        self.assert_no_code({"a.tsx": '<span className="rotate-45" />'}, "M007")

    def test_opacity_keyframes_need_no_reduced_branch(self):
        css = "@keyframes fade { from { opacity: 0; } to { opacity: 1; } }\n.a { animation: fade 200ms; }"
        self.assert_no_code({"a.css": css}, "M007")

    def test_animate_pulse_is_fade_only(self):
        self.assert_no_code({"a.tsx": CLIENT + '<div className="animate-pulse" />'}, "M007")

    # M005 false positives found in review
    def test_toast_timeout_is_not_a_duration(self):
        self.assert_no_code({"a.ts": "toast({ title: 'x', duration: 5000 });\n"}, "M005")

    def test_waapi_duration_still_counted(self):
        src = CLIENT + "el.animate([{ opacity: 0 }, { opacity: 1 }], {\n  duration: 900,\n});\nconst q = matchMedia('(prefers-reduced-motion: reduce)');\n"
        self.assert_error({"a.tsx": src}, "M005")

    def test_looping_longhand_duration_is_skipped(self):
        css = ".marquee { animation-name: scroll; animation-duration: 20s; animation-iteration-count: infinite; }\n@media (prefers-reduced-motion: reduce) { .marquee { animation: none; } }"
        self.assert_no_code({"a.css": css}, "M005")

    # --waive
    def test_waived_error_does_not_fail(self):
        files = {"a.tsx": CLIENT + '<div className="transition-opacity ease-out-strong duration-700 motion-reduce:transition-none" />'}
        rc, out = run_check(files, "--waive", "M005")
        self.assertEqual(rc, 0, out)
        self.assertIn("WAIVED", out)

    # M006 more
    def test_motion_variable_inside_brackets_is_clean(self):
        self.assert_no_code({"a.tsx": CLIENT + '<div className="delay-[calc(var(--i)*var(--motion-stagger-step))] ease-out-strong transition-opacity motion-reduce:delay-0" />'}, "M006")

    def test_transition_property_list_without_ease_warns(self):
        self.assert_warn({"a.tsx": CLIENT + '<div className="transition-[transform,scale,opacity] duration-(--motion-duration-popup)" />'}, "M006")

    def test_ease_on_next_line_counts(self):
        src = CLIENT + '<div className={cn(\n  "transition-colors",\n  "ease-hover duration-(--motion-duration-color)"\n)} />'
        rc, out = run_check({"a.tsx": src})
        self.assertNotIn("M006", codes(out, "WARN"), out)

    # M018 tailwind form
    def test_tailwind_supports_variant_is_accepted(self):
        src = CLIENT + '<div className="supports-[animation-timeline:scroll()]:[animation-timeline:view()] motion-reduce:animate-none" />'
        self.assert_no_code({"a.tsx": src}, "M018")

    # M014 noise
    def test_word_transition_in_jsx_text_is_quiet(self):
        rc, out = run_check({"a.tsx": "export const A = () => <p>Page transition notes</p>;\n"})
        self.assertNotIn("M014", codes(out, "WARN"), out)

    # M017 origin in CSS
    def test_origin_in_scanned_css_is_accepted(self):
        tsx = CLIENT + "import { Popover } from '@base-ui/react/popover';\nexport const A = () => <Popover.Positioner><Popover.Popup className='popup'/></Popover.Positioner>;\n"
        css = ".popup { transform-origin: var(--transform-origin); }\n"
        rc, out = run_check({"a.tsx": tsx, "a.css": css})
        self.assertNotIn("M017", codes(out, "WARN"), out)

    def test_shared_keyframe_classes_count_as_reduced_path(self):
        src = CLIENT + '<li className="stagger-item animate-rise-in" />'
        self.assert_no_code({"a.tsx": src}, "M007")

    def test_transform_list_without_translate_warns(self):
        src = CLIENT + '<div className="transition-[transform,opacity] ease-hover\n  data-starting-style:translate-y-full motion-reduce:translate-y-0" />'
        self.assert_warn({"a.tsx": src}, "M006")

    def test_transform_list_without_scale_warns(self):
        src = CLIENT + '<button className="transition-[transform,background-color] ease-out-strong active:scale-(--motion-scale-press)" />'
        self.assert_warn({"a.tsx": src}, "M006")

    def test_named_individual_properties_are_clean(self):
        src = CLIENT + '<button className="transition-[scale,background-color] ease-out-strong active:scale-(--motion-scale-press)" />'
        rc, out = run_check({"a.tsx": src})
        self.assertNotIn("transition-[transform", out)

    # Phase 6 findings
    def test_word_infinite_in_copy_is_not_a_loop(self):
        rc, out = run_check({"a.tsx": 'export const t = "controlled infinite scroll";\n'})
        self.assertNotIn("M015", codes(out, "WARN"), out)

    def test_infinite_in_css_animation_still_warns(self):
        self.assert_warn({"a.css": ".a { animation: spin 1s linear infinite; }\n"}, "M015")

    def test_still_popup_needs_no_origin(self):
        src = CLIENT + "import { Tooltip } from '@base-ui/react/tooltip';\nexport const A = () => <Tooltip.Positioner><Tooltip.Popup/></Tooltip.Positioner>;\n"
        rc, out = run_check({"a.tsx": src})
        self.assertNotIn("M017", codes(out, "WARN"), out)

    def test_fading_reveal_without_focus_rule_warns(self):
        css = "@supports (animation-timeline: view()) {\n .reveal { animation: rise-in linear both; animation-timeline: view(); }\n}\n.t { --motion-travel-hero: 0; }\n"
        self.assert_warn({"a.css": css}, "M020")

    def test_fading_reveal_with_focus_rule_is_quiet(self):
        css = "@supports (animation-timeline: view()) {\n .reveal { animation: rise-in linear both; animation-timeline: view(); }\n .reveal:has(:focus-visible) { animation: none; }\n}\n.t { --motion-travel-hero: 0; }\n"
        self.assert_no_code({"a.css": css}, "M020")

    # M006 additions
    def test_raw_scale_value_warns(self):
        self.assert_warn({"a.tsx": CLIENT + '<div className="scale-[0.9] ease-out-strong motion-reduce:scale-100" />'}, "M006")

    def test_raw_delay_value_warns(self):
        self.assert_warn({"a.tsx": CLIENT + '<div className="delay-[80ms] ease-out-strong motion-reduce:delay-0" />'}, "M006")

    def test_transition_without_easing_warns(self):
        self.assert_warn({"a.tsx": CLIENT + '<div className="transition-opacity duration-200" />'}, "M006")

    # M016
    def test_view_transition_blocked_below_showpiece(self):
        src = CLIENT + "import { ViewTransition } from 'react';\nexport const A = () => <ViewTransition name='x'><div/></ViewTransition>;\n// prefers-reduced-motion\n"
        self.assert_error({"a.tsx": src}, "M016", "--level", "expressive")
        rc, out = run_check({"a.tsx": src}, "--level", "showpiece")
        self.assertNotIn("M016", codes(out), out)

    # M018
    def test_scroll_driven_without_supports_warns(self):
        css = ".a { animation: r linear; animation-timeline: view(); }\n@media (prefers-reduced-motion: reduce) { .a { animation: none; } }"
        self.assert_warn({"a.css": css}, "M018")

    def test_scroll_driven_with_supports_is_quiet(self):
        css = "@supports (animation-timeline: scroll()) {\n .a { animation: r linear; animation-timeline: view(); }\n}\n@media (prefers-reduced-motion: reduce) { .a { animation: none; } }"
        self.assert_no_code({"a.css": css}, "M018")

    # M011 level
    def test_token_block_level_mismatch_warns(self):
        files = {"globals.css": "/* motion tokens v1 calm */\n@theme static { --motion-duration-popup: 200ms; }\n"}
        self.assert_warn(files, "M011", "--level", "expressive")
        rc, out = run_check(files, "--level", "calm")
        self.assertNotIn("M011", codes(out, "WARN"), out)

    # M017 missing origin
    def test_positioner_without_origin_warns(self):
        src = CLIENT + "import { Popover } from '@base-ui/react/popover';\nexport const A = () => <Popover.Positioner className='z-10'><Popover.Popup className='transition-opacity ease-out-strong'/></Popover.Positioner>;\n"
        self.assert_warn({"a.tsx": src}, "M017")

    # comments and bad input
    def test_commented_code_is_ignored(self):
        src = "// transition-all\n/* ease-in */\nexport const a = 1;\n"
        rc, out = run_check({"a.ts": src})
        self.assertEqual(rc, 0, out)

    def test_no_files_exit_2(self):
        with tempfile.TemporaryDirectory() as tmp:
            proc = subprocess.run([sys.executable, str(CHECK), tmp], capture_output=True, text=True)
            self.assertEqual(proc.returncode, 2)

    def test_bad_level_exit_2(self):
        with tempfile.TemporaryDirectory() as tmp:
            proc = subprocess.run([sys.executable, str(CHECK), tmp, "--level", "wild"], capture_output=True, text=True)
            self.assertEqual(proc.returncode, 2)

    def test_ok_line_on_clean_file(self):
        rc, out = run_check({"globals.css": TOKENS_HEAD + "@theme static { --motion-duration-popup: 200ms; }\n"})
        self.assertIn("OK: motion checks pass", out)
        self.assertIn("SUMMARY: 0 errors", out)


class ConsistencyTests(unittest.TestCase):
    def test_levels_md_matches_script(self):
        text = (MOTION / "levels.md").read_text()
        row = lambda label: re.search(rf"^\| {re.escape(label)} \| (.*) \|$", text, re.M).group(1).split(" | ")
        longest = [int(x) for x in row("Longest duration (ms)")]
        bounce = [float(x) for x in row("Spring bounce (max)")]
        scroll = [int(x) for x in row("Scroll-linked effects per route (max)")]
        for i, name in enumerate(["calm", "expressive", "showpiece"]):
            cfg = check_motion.LEVELS[name]
            self.assertEqual(cfg["max_ms"], longest[i], name)
            self.assertEqual(cfg["bounce"], bounce[i], name)
            self.assertEqual(cfg["scroll_linked"], scroll[i], name)

    def test_every_css_token_is_documented(self):
        css = (MOTION / "tokens.css").read_text()
        md = (MOTION / "tokens.md").read_text()
        theme = css.split("@media (prefers-reduced-motion")[0]
        for name in re.findall(r"^\s*(--[\w-]+):", theme, re.M):
            self.assertIn(f"`{name}`", md, f"{name} is in tokens.css but not in tokens.md")

    def test_every_documented_token_exists(self):
        css = (MOTION / "tokens.css").read_text()
        md = (MOTION / "tokens.md").read_text()
        for name in set(re.findall(r"^\| `(--[\w-]+)` \|", md, re.M)):
            self.assertIn(f"{name}:", css, f"{name} is in tokens.md but not in tokens.css")

    def test_reduced_motion_block_covers_every_scale_travel_and_stagger_token(self):
        css = (MOTION / "tokens.css").read_text()
        theme, reduced = css.split("@media (prefers-reduced-motion")
        for name in re.findall(r"^\s*(--motion-(?:scale|travel|stagger-step|delay|blur|opacity)[\w-]*):", theme, re.M):
            self.assertIn(f"{name}:", reduced, f"{name} is not reset under reduced motion")

    def test_tokens_have_a_version_marker(self):
        css = (MOTION / "tokens.css").read_text()
        self.assertTrue(css.startswith("/* motion tokens v1 */"))

    def test_rule_codes_in_rules_md_exist_in_script(self):
        rules = (MOTION / "rules.md").read_text()
        script = CHECK.read_text()
        for code in set(re.findall(r"`(M\d{3})`", rules)):
            self.assertIn(code, script, f"{code} is in rules.md but not in check_motion.py")


class RuleCoverageTests(unittest.TestCase):
    def test_every_script_code_is_named_in_rules_md(self):
        rules = (MOTION / "rules.md").read_text()
        script = CHECK.read_text()
        for code in set(re.findall(r'"(M0\d\d)"', script)):
            if code == "M000":
                continue
            self.assertIn(f"`{code}`", rules, f"{code} is raised by the script but not named in rules.md")

    def test_levels_md_does_not_claim_more_than_the_script_enforces(self):
        text = (MOTION / "levels.md").read_text()
        self.assertNotIn("budgets `scripts/check_motion.py` enforces", text)

    def test_rules_md_has_no_plan_decision_ids(self):
        rules = (MOTION / "rules.md").read_text()
        self.assertEqual(re.findall(r"\bD\d{1,2}\b", rules.replace("D1 ", "")), [])


class LevelInstallTests(unittest.TestCase):
    """Apply the override table in levels.md and check the result passes at that level."""

    def install(self, level):
        css = (MOTION / "tokens.css").read_text()
        table = (MOTION / "levels.md").read_text().split("## Token overrides")[1].split("##")[0]
        col = {"calm": 1, "showpiece": 2}[level]
        for row in re.findall(r"^\| `(--[\w-]+)` \| (.*?) \| (.*?) \|$", table, re.M):
            name, cell = row[0], row[col].split(" (")[0].strip()
            if cell == "remove":
                css = re.sub(rf"^\s*{re.escape(name)}:[^\n]*\n", "", css, flags=re.M)
            elif "unchanged" not in row[col]:
                css = re.sub(rf"({re.escape(name)}:\s*)[^;]+;", rf"\g<1>{cell};", css, count=1)
        return css.replace("/* motion tokens v1 */", f"/* motion tokens v1 {level} */", 1)

    def test_calm_install_passes_calm(self):
        rc, out = run_check({"globals.css": self.install("calm")}, "--level", "calm")
        self.assertEqual(rc, 0, out)
        self.assertEqual(codes(out, "WARN"), [], out)

    def test_showpiece_install_passes_showpiece(self):
        rc, out = run_check({"globals.css": self.install("showpiece")}, "--level", "showpiece")
        self.assertEqual(rc, 0, out)
        self.assertEqual(codes(out, "WARN"), [], out)

    def test_expressive_tokens_fail_calm(self):
        rc, out = run_check({"globals.css": (MOTION / "tokens.css").read_text()}, "--level", "calm")
        self.assertEqual(rc, 1, out)


class SpringTests(unittest.TestCase):
    def test_curve_starts_at_zero_and_ends_at_one(self):
        omega, zeta = spring_curve.spring_params(duration=0.5, bounce=0.2)
        css, settle = spring_curve.linear_curve(omega, zeta, 30)
        values = [float(v) for v in re.findall(r"[\d.]+", css)]
        self.assertEqual(values[0], 0)
        self.assertEqual(values[-1], 1)
        self.assertEqual(len(values), 30)

    def test_bounce_overshoots_and_no_bounce_does_not(self):
        omega, zeta = spring_curve.spring_params(duration=0.5, bounce=0.2)
        self.assertGreater(spring_curve.overshoot(omega, zeta, spring_curve.settle_time(omega, zeta)), 0.005)
        omega, zeta = spring_curve.spring_params(duration=0.5, bounce=0)
        self.assertLess(spring_curve.overshoot(omega, zeta, spring_curve.settle_time(omega, zeta)), 1e-9)

    def test_critically_damped_is_monotonic(self):
        omega, zeta = spring_curve.spring_params(duration=0.5, bounce=0)
        prev = -1
        for i in range(0, 1000, 10):
            v = spring_curve.step_response(i / 1000, omega, zeta)
            self.assertGreaterEqual(v, prev)
            prev = v

    def test_overdamped_settles_and_stays_below_one(self):
        omega, zeta = spring_curve.spring_params(duration=0.5, bounce=-0.3)
        self.assertGreater(zeta, 1)
        self.assertLess(max(spring_curve.step_response(t / 100, omega, zeta) for t in range(300)), 1.0000001)

    def test_physical_inputs_match_duration_inputs(self):
        omega, zeta = spring_curve.spring_params(stiffness=100, damping=10, mass=1)
        self.assertAlmostEqual(omega, 10)
        self.assertAlmostEqual(zeta, 0.5)

    def test_settle_time_is_longer_for_lower_stiffness(self):
        a = spring_curve.settle_time(*spring_curve.spring_params(stiffness=400, damping=30))
        b = spring_curve.settle_time(*spring_curve.spring_params(stiffness=100, damping=15))
        self.assertGreater(b, a)

    def test_bad_inputs(self):
        with self.assertRaises(ValueError):
            spring_curve.spring_params(duration=0.5, bounce=1.5)
        with self.assertRaises(ValueError):
            spring_curve.spring_params()
        with self.assertRaises(ValueError):
            spring_curve.spring_params(duration=-1)

    def test_cli_prints_curve_and_settle(self):
        proc = subprocess.run([sys.executable, str(SPRING), "--duration", "0.5", "--bounce", "0.2"], capture_output=True, text=True)
        self.assertEqual(proc.returncode, 0)
        self.assertIn("--ease-spring: linear(", proc.stdout)
        self.assertIn("settle:", proc.stdout)

    def test_cli_bad_args_exit_2(self):
        proc = subprocess.run([sys.executable, str(SPRING), "--duration", "0.5", "--bounce", "2"], capture_output=True, text=True)
        self.assertEqual(proc.returncode, 2)

    def test_tokens_css_spring_matches_script(self):
        css = (MOTION / "tokens.css").read_text()
        proc = subprocess.run([sys.executable, str(SPRING), "--duration", "0.5", "--bounce", "0.2", "--points", "30"], capture_output=True, text=True)
        curve = re.search(r"--ease-spring: (linear\([^;]*\));", proc.stdout).group(1)
        self.assertIn(curve, css)
        settle = int(re.search(r"settle: (\d+)ms", proc.stdout).group(1))
        self.assertIn(f"--motion-duration-spring: {settle}ms", css)


if __name__ == "__main__":
    unittest.main()
