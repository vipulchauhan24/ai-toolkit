#!/usr/bin/env node
/*
  check_ui.mjs - checks one screen in a real browser at five widths, in light and dark, and lists what is wrong.

    node check_ui.mjs <url | file.html> [--widths 1440,1024,768,390,320] [--themes light,dark]
         [--density comfortable|compact] [--query "radius=round&palette=violet"] [--click "<selector>"]
         [--screen [--no-speed]] [--states empty,loading,error,filled [--state-param state]] [--shots <dir>]
         [--project <dir>] [--json] [--chrome <path to a Chrome or Chromium>]

  Component mode (the default) checks what any page must get right. --screen is for a whole app screen: it adds the
  23 app checks, the hierarchy rules and the shared edges at every width, and the speed budget on the first load (run
  it on a production build: a dev server sends scripts that are far too large). --states opens the screen once per
  state with ?state=<name> and says so when a state looks the same as the filled one. --shots saves a full-page
  screenshot of every run for the eye check against critique.md.

  --project names a project folder and checks its own files with no browser: kit-changed (a kit file edited), kit-missing,
  kit-unlisted, kit-manifest, tokens (styles/kit/tokens.css is not what deal.mjs --pick wrote) and raw-value (a screen
  holds a raw colour, size, radius, shadow or font). With a page too, both run. Without a page it needs none.

  --gate --project <dir> is the whole check of a built project, and what the finish gate runs: the project's files, then every
  screen listed in .agent/screens.json, in its states, on the built app, which it starts with the project's own start script and
  stops again. Two widths in light and dark; --full takes five. --only <name> takes one screen; --shots saves its screenshots.
  --changed, which the finish gate passes, leaves out a screen that passed and that no file since could have changed.
  --no-screens (the gate's fast tier) checks the project's files and the screen list only, and no screen in a browser.

  What it checks, and what each FAIL names:
    overflow      a block wider than the screen, or a page that scrolls sideways: the block and its width
    overlap       two controls on top of each other, or two pieces of text on top of each other
    contrast      text below 4.5:1 (3:1 for large text), placeholders included: the element and the ratio
    tap-size      a control under 44x44 on a touch screen (390 and below): the control and its size
    focus-ring    a control that shows nothing when it takes the keyboard focus; a ring under 3:1 is a WARN
    label         a button, link, field or image with no name a screen reader can read
    landmarks     no main, more than one main, no h1, no lang on <html>
    tiny-text     text under 11px (FAIL from three blocks)
    console       an error in the console or an uncaught error while the page loaded
    popup-covered an open menu, list or popover with something else on top of it: the popup and what covers it
    focus-clipped a focus ring cut off by a box that clips (overflow other than visible): the control, the sides and the box
    row-alignment WARN: controls in one row whose middles differ by more than 2px, or a tick box, radio or switch more than 1px
                  off the middle of the first line of its label
  In screen mode also (levels and thresholds are in quality-bar.md and lib/judge.mjs):
    the 23 app checks   sidebar-phone, heavy-shadow, glass, icon-chips, numeric-align, rainbow-chart, placeholder-data,
                        tiny-text, ragged-row, panel-void, app-title-size, kpi-size, size-count and the rest
    hierarchy           solid-actions (one main action), nesting (boxes at most two deep), heading-scale
    edges               one left edge and one right edge from the title to the last row of blocks
    states              a state that looks the same as the filled screen, a loading state with no skeleton, an error with no alert
    speed               script-size, layout-shift, long-task
  Order of keyboard stops that jumps back up the page is a WARN (tab-order); moving on to the next column is not. A landmark
  (aside, nav, header, main, a labelled section or region) is a column, and so is anything marked data-column; a canvas, map or
  board whose stops have no set order is marked data-tab-order="free" and is left out.

  Prints each fault once, with the widths and themes it appeared at, then a SUMMARY line and PASS or FAIL.
  --json prints the same as one object. A page that cannot be opened is exit 2; no Playwright or no Chromium is exit 3.
  Exit 0 no FAIL, 1 a FAIL, 2 bad arguments or a page that did not open, 3 a tool is missing.

  The in-page logic for contrast, ground colours and the size of the type is adapted from taste-skill (MIT); see
  NOTICE.md. Standard library only apart from Playwright, which is found as measure.mjs finds it and never installed.
*/
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { colourShareInPage, measureInPage, resolvePlaywright } from './measure.mjs';
import { HOW_KIT, checkIntegrity } from './lib/integrity.mjs';
import { HOW_APP, judgeApp, judgeSpeed } from './lib/judge.mjs';
import { HOW_SCREENS, applyWaivers, checkScreens, readScreens } from './lib/screens.mjs';
import { fingerprints, readPassed, recordPassed } from './lib/changed.mjs';

const DEFAULT_WIDTHS = [1440, 1024, 768, 390, 320];
const TOUCH_MAX = 768; // at this width and below the browser is made to behave like a touch screen
const MAX_TABS = 120;

const HOW = {
  overflow: 'Let the block take the width of its container: no fixed width wider than the screen, and min-w-0 on a grid or flex child.',
  'side-scroll': 'Find the block that is wider than the screen (the overflow findings name it) and let it shrink or wrap.',
  overlap: 'Give each control its own space: wrap the row, or stack the controls on a narrow screen.',
  collide: 'Let the text wrap or truncate, or give each block its own space.',
  contrast: "Use the kit's text roles on their own surface (text, text-muted, text-faint). They reach 4.5:1.",
  'tap-size': 'Give the control a 44px hit area on touch screens. Kit components do; a custom control needs pointer-coarse:min-h-11 and pointer-coarse:min-w-11.',
  'focus-ring': 'Show a ring on keyboard focus: focus-visible:outline-2 focus-visible:outline-focus. Never outline-none on its own.',
  'focus-contrast': 'Use the focus role for the ring: it reaches 3:1 on the page and on a surface.',
  'tab-order': 'Make the order of the markup the order of the page; do not move blocks with CSS order or absolute positions.',
  label: 'Name it: visible text, a <label>, or aria-label. A placeholder is not a name.',
  landmarks: 'Wrap the page content in one <main>, give the page one <h1>, and set lang on <html>.',
  'tiny-text': 'Nothing under 11px: use text-micro (11px) or larger.',
  console: 'Fix the error shown; a hydration error means the server and the browser drew different markup.',
  'popup-covered': 'A menu or a list must be on a layer above whatever opened it, a dialog included: use the kit part, and keep the layers of tokens/layers.css in order (popover over dialog and sheet, under the toast).',
  'focus-clipped': 'Give the ring room: a box that scrolls or clips (overflow other than visible) cuts off a ring drawn outside a control that touches its edge. Pad the box by the ring (4px) and pull it back with the same negative margin.',
  'row-alignment': 'Align the boxes, not the labels: put the controls of a row on one line (items-end when a field has a label above it) and start a tick box, radio or switch level with the first line of its label.',
};

Object.assign(HOW, HOW_APP, HOW_KIT, HOW_SCREENS);

// ---------------------------------------------------------------------------------------- in the page
/* Runs inside the page, takes no arguments but a config and uses nothing outside itself. Returns the faults found
   without the keyboard (the driver adds focus-ring and tab-order). */
export function checkInPage(config) {
  const W = innerWidth;
  const touch = config.touch;
  const faults = [];
  const add = (level, check, where, what) => faults.push({ level, check, where, what });

  const cvs = document.createElement('canvas');
  cvs.width = cvs.height = 1;
  const ctx = cvs.getContext('2d', { willReadFrequently: true });
  const rgba = c => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = 'rgba(0,0,0,0)';
    ctx.fillStyle = c;
    ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    return { r: d[0], g: d[1], b: d[2], a: d[3] / 255 };
  };
  const hex = v => '#' + [v.r, v.g, v.b].map(n => Math.round(n).toString(16).padStart(2, '0')).join('');
  const lum = v => {
    const f = x => ((x /= 255) <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
    return 0.2126 * f(v.r) + 0.7152 * f(v.g) + 0.0722 * f(v.b);
  };
  const ratio = (a, b) => {
    const l1 = lum(a), l2 = lum(b);
    return Math.round(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)) * 100) / 100;
  };
  const over = (fg, bg) => ({ r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 });
  const visible = (el, cs) => {
    cs = cs || getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const srOnly = el => {
    const r = el.getBoundingClientRect();
    return r.width <= 1 && r.height <= 1;
  };
  const clean = s => String(s || '').replace(/\s+/g, ' ').trim();
  const accessibleName = el => {
    const by = el.getAttribute('aria-labelledby');
    if (by) {
      const t = by.split(/\s+/).map(id => clean(document.getElementById(id)?.textContent)).join(' ').trim();
      if (t) return t;
    }
    const aria = clean(el.getAttribute('aria-label'));
    if (aria) return aria;
    if (el.labels && el.labels.length) {
      const t = clean([...el.labels].map(l => l.textContent).join(' '));
      if (t) return t;
    }
    const tag = el.tagName.toLowerCase();
    if (tag === 'img') return clean(el.getAttribute('alt'));
    if (tag === 'input' && ['button', 'submit', 'reset'].includes(el.type)) return clean(el.value);
    const text = clean([...el.querySelectorAll('*')].filter(c => c.getAttribute('aria-hidden') === 'true').reduce((s, c) => s.replace(c.textContent, ''), el.textContent));
    if (text) return text;
    const inner = el.querySelector('img[alt], svg[aria-label], svg title');
    if (inner) return clean(inner.getAttribute('alt') || inner.getAttribute('aria-label') || inner.textContent);
    return clean(el.getAttribute('title'));
  };
  const describe = el => {
    const tag = el.tagName.toLowerCase();
    const kit = el.closest('[data-kit]');
    const name = clean(accessibleName(el) || el.textContent).slice(0, 36);
    const cls = typeof el.className === 'string' ? el.className.split(/\s+/).filter(c => c && !/[:\[\]()\/]/.test(c)).slice(0, 2).join('.') : '';
    const base = kit && kit !== el ? `${tag} in ${kit.getAttribute('data-kit')}` : el.getAttribute('data-kit') || tag + (cls ? `.${cls}` : '');
    return name ? `${base} "${name}"` : base;
  };

  // 1. overflow: blocks past the right edge, outside any region that scrolls on its own
  const clipped = el => {
    for (let p = el.parentElement; p && p !== document.documentElement; p = p.parentElement) {
      const cs = getComputedStyle(p);
      if (/(auto|scroll|hidden|clip)/.test(cs.overflowX)) return true;
    }
    return false;
  };
  const all = [...document.body.querySelectorAll('*')].slice(0, 6000);
  const wide = [];
  for (const el of all) {
    if (el.closest('svg') && el.tagName.toLowerCase() !== 'svg') continue;
    const cs = getComputedStyle(el);
    if (cs.position === 'fixed' || !visible(el, cs) || srOnly(el) || clipped(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.right > W + 1 && r.left < W) wide.push({ el, past: Math.round(r.right - W), width: Math.round(r.width) });
  }
  // keep the outermost offenders: a child of a wide block is part of the same fault
  const offenders = wide.filter(a => !wide.some(b => b !== a && b.el.contains(a.el))).sort((a, b) => b.past - a.past).slice(0, 5);
  for (const o of offenders) add('FAIL', 'overflow', describe(o.el), `is ${o.width}px wide on a ${W}px screen, ${o.past}px past the right edge`);
  const sideways = document.documentElement.scrollWidth - W;
  if (sideways > 1 && !offenders.length) add('FAIL', 'side-scroll', 'the page', `scrolls sideways: ${sideways}px wider than the ${W}px screen`);

  // the part of a box that its clipping ancestors (a scroll region, overflow hidden) leave in view, or null when none is:
  // what is scrolled or cut out of view is not on the screen, so it cannot overlap or run into anything
  // `own` also clips by the element itself: a text node is cut by its own parent when that parent truncates it
  const visibleRect = (el, r, own = false) => {
    let { left, right, top, bottom } = r;
    for (let p = own ? el : el.parentElement; p && p !== document.documentElement; p = p.parentElement) {
      const cs = getComputedStyle(p);
      if (/(auto|scroll|hidden|clip)/.test(cs.overflowX + cs.overflowY)) {
        const c = p.getBoundingClientRect();
        left = Math.max(left, c.left);
        right = Math.min(right, c.right);
        top = Math.max(top, c.top);
        bottom = Math.min(bottom, c.bottom);
      }
    }
    return right > left && bottom > top ? { left, right, top, bottom, width: right - left, height: bottom - top } : null;
  };

  // a sticky element that is stuck (a bar pinned to the bottom of a list) sits over the content that scrolled under it: it
  // is a layer, not a collision. It is stuck when taking the stickiness away moves it.
  const stuck = el => {
    for (let p = el; p && p !== document.documentElement; p = p.parentElement) {
      if (getComputedStyle(p).position !== 'sticky') continue;
      const now = p.getBoundingClientRect();
      const kept = p.style.position;
      p.style.position = 'static';
      const rest = p.getBoundingClientRect();
      p.style.position = kept;
      if (Math.abs(now.top - rest.top) > 4 || Math.abs(now.left - rest.left) > 4) return true;
    }
    return false;
  };

  // 2. overlap of controls, collision of text
  const controls = [...document.body.querySelectorAll('a[href], button, input:not([type="hidden"]), select, textarea, [role="button"], [tabindex]:not([tabindex="-1"])')]
    .filter(el => visible(el) && !srOnly(el) && getComputedStyle(el).position !== 'fixed' && !el.closest('[inert], [aria-hidden="true"]') && !stuck(el));
  const boxes = controls.map(el => { const r = el.getBoundingClientRect(); return { el, r, v: visibleRect(el, r) }; }).filter(b => b.v);
  const seen = new Set();
  for (let i = 0; i < boxes.length; i++) {
    for (let k = i + 1; k < boxes.length; k++) {
      const a = boxes[i], b = boxes[k];
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
      const w = Math.min(a.v.right, b.v.right) - Math.max(a.v.left, b.v.left);
      const h = Math.min(a.v.bottom, b.v.bottom) - Math.max(a.v.top, b.v.top);
      if (w > 2 && h > 2 && (w * h) / Math.min(a.v.width * a.v.height, b.v.width * b.v.height) > 0.1) {
        const key = `${describe(a.el)}|${describe(b.el)}`;
        if (!seen.has(key)) {
          seen.add(key);
          add('FAIL', 'overlap', describe(a.el), `overlaps ${describe(b.el)} by ${Math.round(w)}x${Math.round(h)}px`);
        }
      }
    }
  }
  const texts = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let n = walker.nextNode(); n && texts.length < 500; n = walker.nextNode()) {
    const el = n.parentElement;
    if (!el || !n.nodeValue.trim() || el.closest('script, style, svg, [aria-hidden="true"]')) continue;
    const cs = getComputedStyle(el);
    if (!visible(el, cs) || srOnly(el) || stuck(el)) continue;
    range.selectNodeContents(n);
    // one box per line: a sentence that wraps is several boxes, and its outer box would cover its neighbours' text
    const parts = [...range.getClientRects()].filter(r => r.width > 1 && r.height > 1).map(r => visibleRect(el, r, true)).filter(v => v && v.width > 1 && v.height > 1);
    if (parts.length) texts.push({ el, n, parts, cs });
  }
  const hit = new Set();
  for (let i = 0; i < texts.length; i++) {
    for (let k = i + 1; k < texts.length; k++) {
      const a = texts[i], b = texts[k];
      if (a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el)) continue;
      const clash = a.parts.some(p => b.parts.some(q => {
        const w = Math.min(p.right, q.right) - Math.max(p.left, q.left);
        const h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
        return w > 3 && h > 3 && (w * h) / Math.min(p.width * p.height, q.width * q.height) > 0.3;
      }));
      if (clash) {
        const key = `${describe(a.el)}|${describe(b.el)}`;
        if (!hit.has(key) && hit.size < 5) {
          hit.add(key);
          add('FAIL', 'collide', describe(a.el), `text runs into ${describe(b.el)}`);
        }
      }
    }
  }

  // 3. contrast of text, and of placeholders
  const groundOf = el => {
    const layers = [];
    for (let p = el; p; p = p.parentElement) {
      const cs = getComputedStyle(p);
      if (cs.backgroundImage !== 'none') return null; // a gradient or a picture: the ground is not one colour
      const c = rgba(cs.backgroundColor);
      if (c.a > 0) layers.push(c);
      if (c.a >= 0.99) break;
    }
    let base = { r: 255, g: 255, b: 255, a: 1 };
    for (const layer of layers.reverse()) base = over(layer, base);
    return base;
  };
  const opacityOf = el => {
    let o = 1;
    for (let p = el; p; p = p.parentElement) o *= +getComputedStyle(p).opacity;
    return o;
  };
  const seenContrast = new Set();
  const checkText = (el, colour, text, size, weight, label) => {
    const ground = groundOf(el);
    if (!ground) return;
    const fg = rgba(colour);
    const eff = over({ ...fg, a: fg.a * opacityOf(el) }, ground);
    const r = ratio(eff, ground);
    const large = size >= 24 || (size >= 18.66 && weight >= 700);
    const inactive = el.closest(':disabled, [data-disabled], [aria-disabled="true"]');
    const need = large ? 3 : 4.5;
    const key = `${describe(el)}|${r}`;
    if (r < need && !seenContrast.has(key)) {
      seenContrast.add(key);
      const message = `${label} "${clean(text).slice(0, 28)}" is ${r}:1 (${hex(eff)} on ${hex(ground)}), needs ${need}:1`;
      if (inactive) {
        if (r < 3) add('FAIL', 'contrast', describe(el), `${message}; an inactive control must stay legible at 3:1`);
        else add('WARN', 'contrast', describe(el), message);
      } else add('FAIL', 'contrast', describe(el), message);
    }
  };
  for (const t of texts) checkText(t.el, t.cs.color, t.n.nodeValue, parseFloat(t.cs.fontSize), +t.cs.fontWeight, 'text');
  for (const el of document.body.querySelectorAll('input[placeholder], textarea[placeholder]')) {
    if (!visible(el) || el.value) continue;
    const ph = getComputedStyle(el, '::placeholder');
    checkText(el, ph.color, el.getAttribute('placeholder'), parseFloat(ph.fontSize), +ph.fontWeight, 'placeholder');
  }

  // 4. tap size, on a touch screen
  if (touch) {
    for (const { el, r } of boxes) {
      if (/^(tabpanel|region|dialog|alertdialog|listbox|menu|tablist|group)$/.test(el.getAttribute('role') || '')) continue; // reached by keyboard; not a control a finger presses
      const cs = getComputedStyle(el);
      if (cs.display === 'inline') {
        const block = el.closest('p, li, dd, td, h1, h2, h3, h4, h5, h6, label') || el.parentElement;
        if (block && clean(block.textContent).length > clean(el.textContent).length + 3) continue; // a link inside a sentence
      }
      // a checkbox, a radio, a switch or a slider thumb is small by design: the row around it (its label, or the
      // control a slider drags in) is the target, so that is what must reach 44px
      const toggle = (el.tagName === 'INPUT' && ['checkbox', 'radio', 'range'].includes(el.type)) || /^(checkbox|radio|switch|slider)$/.test(el.getAttribute('role') || '');
      const hit = toggle ? el.closest('label, [data-kit-hit]') : null;
      const hr = hit ? hit.getBoundingClientRect() : null;
      const w = Math.max(r.width, hr ? hr.width : 0);
      const h = Math.max(r.height, hr ? hr.height : 0);
      if (Math.min(w, h) < 43.5) add('FAIL', 'tap-size', describe(el), `is ${Math.round(w)}x${Math.round(h)}px on a touch screen, needs 44x44`);
    }
  }

  // 5. names
  const needsName = document.body.querySelectorAll('a[href], button, input:not([type="hidden"]), select, textarea, img, iframe, [role="button"], [role="checkbox"], [role="switch"], [role="tab"], [role="menuitem"], [role="combobox"], [role="textbox"], [role="slider"], [role="radio"], svg[role="img"]');
  for (const el of needsName) {
    if (!visible(el) || el.closest('[aria-hidden="true"]')) continue;
    if (el.tagName === 'IMG' && el.getAttribute('alt') === '') continue; // decorative
    if (!accessibleName(el)) {
      const only = el.getAttribute('placeholder') ? ', only a placeholder' : '';
      add('FAIL', 'label', describe(el), `has no name a screen reader can read${only}`);
    }
  }

  // 6. landmarks and the page's own facts
  const mains = document.querySelectorAll('main, [role="main"]').length;
  if (mains === 0) add('FAIL', 'landmarks', 'the page', 'has no <main>');
  if (mains > 1) add('FAIL', 'landmarks', 'the page', `has ${mains} <main> landmarks, needs one`);
  const h1s = [...document.querySelectorAll('h1')].filter(h => visible(h));
  if (h1s.length === 0) add('FAIL', 'landmarks', 'the page', 'has no <h1>');
  if (h1s.length > 1) add('WARN', 'landmarks', 'the page', `has ${h1s.length} <h1> headings, needs one`);
  if (!document.documentElement.lang) add('FAIL', 'landmarks', 'the page', 'has no lang on <html>');

  // 7. text under 11px
  const tiny = texts.filter(t => parseFloat(t.cs.fontSize) < 11 && t.n.nodeValue.trim().length >= 3);
  if (tiny.length >= 3) add('FAIL', 'tiny-text', describe(tiny[0].el), `${tiny.length} text blocks are under 11px (${tiny.slice(0, 3).map(t => `"${clean(t.n.nodeValue).slice(0, 16)}" ${Math.round(parseFloat(t.cs.fontSize))}px`).join(', ')})`);
  else for (const t of tiny) add('WARN', 'tiny-text', describe(t.el), `text is ${Math.round(parseFloat(t.cs.fontSize))}px, nothing goes under 11px`);

  // 8. a menu, a list or a popover that is open with something else on top of it. A dialog is not asked: a popup may sit over it. A
  // popover is a role="dialog" that the popup library positions beside its trigger (data-side); a dialog is not.
  const transient = '[role="listbox"], [role="menu"], [role="tooltip"], [role="dialog"][data-side]';
  for (const popup of document.querySelectorAll('[role="listbox"], [role="menu"], [role="dialog"][data-side]')) {
    if (!visible(popup) || popup.closest('[aria-hidden="true"]')) continue;
    const r = popup.getBoundingClientRect();
    const x0 = Math.max(r.left, 0), x1 = Math.min(r.right, innerWidth), y0 = Math.max(r.top, 0), y1 = Math.min(r.bottom, innerHeight);
    if (x1 - x0 < 24 || y1 - y0 < 24) continue;
    for (const [a, b] of [[0.5, 0.5], [0.15, 0.15], [0.85, 0.15], [0.15, 0.85], [0.85, 0.85]]) {
      const x = x0 + (x1 - x0) * a, y = y0 + (y1 - y0) * b;
      const top = document.elementFromPoint(x, y);
      // under another menu, list, popover or tooltip is how a submenu or a tip is drawn
      if (!top || popup.contains(top) || top.contains(popup) || top.closest(transient)) continue;
      add('FAIL', 'popup-covered', describe(popup), `is under ${describe(top)} at ${Math.round(x)},${Math.round(y)}`);
      break;
    }
  }

  // 9. controls that share a row, and a tick box, radio or switch beside its label
  const FIELD = 'input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]), select, textarea, [role="combobox"]';
  const CONTROL = `button, ${FIELD}`;
  // A control that is a child of the row is compared. So is the field inside a child that holds nothing else to press: a labelled
  // field is a box with the label above the field. A button inside a block of text (the action of a toast) is placed on purpose.
  const controlOf = child => {
    if (child.matches(CONTROL)) return child;
    const inside = [...child.querySelectorAll(CONTROL)].filter(c => visible(c) && !srOnly(c));
    return inside.length === 1 && inside[0].matches(FIELD) ? inside[0] : null;
  };
  for (const row of document.body.querySelectorAll('*')) {
    const rcs = getComputedStyle(row);
    if (!rcs.display.includes('flex') || !rcs.flexDirection.startsWith('row') || !visible(row, rcs)) continue;
    const kids = [...row.children].filter(c => visible(c) && getComputedStyle(c).position !== 'absolute' && getComputedStyle(c).position !== 'fixed');
    if (kids.length < 2) continue;
    const lines = [];
    for (const kid of kids) {
      const kr = kid.getBoundingClientRect();
      const line = lines.find(l => Math.min(l.bottom, kr.bottom) - Math.max(l.top, kr.top) >= 0.5 * Math.min(l.bottom - l.top, kr.height));
      if (line) line.kids.push(kid);
      else lines.push({ top: kr.top, bottom: kr.bottom, kids: [kid] });
    }
    for (const line of lines) {
      const found = line.kids.map(controlOf).filter(Boolean).map(c => ({ el: c, r: c.getBoundingClientRect() }));
      if (found.length < 2) continue;
      const heights = found.map(f => f.r.height);
      if (Math.max(...heights) - Math.min(...heights) > 8) continue; // a tall text area beside a button is not meant to be level
      const mids = found.map(f => f.r.top + f.r.height / 2);
      const spread = Math.max(...mids) - Math.min(...mids);
      if (spread > 2) {
        const low = found[mids.indexOf(Math.max(...mids))], high = found[mids.indexOf(Math.min(...mids))];
        add('WARN', 'row-alignment', describe(high.el), `sits ${Math.round(spread)}px above the middle of ${describe(low.el)} in the same row`);
      }
    }
  }
  for (const box of document.body.querySelectorAll('input[type="checkbox"], input[type="radio"], [role="checkbox"], [role="radio"], [role="switch"]')) {
    if (!visible(box) || srOnly(box)) continue;
    const label = box.closest('label') || (box.id ? document.querySelector(`label[for="${CSS.escape(box.id)}"]`) : null);
    if (!label) continue;
    const walker = document.createTreeWalker(label, NodeFilter.SHOW_TEXT);
    let text = walker.nextNode();
    while (text && (!text.nodeValue.trim() || box.contains(text))) text = walker.nextNode();
    if (!text) continue;
    const range = document.createRange();
    range.selectNodeContents(text);
    const line = range.getClientRects()[0];
    if (!line) continue;
    const b = box.getBoundingClientRect();
    const diff = b.top + b.height / 2 - (line.top + line.height / 2);
    if (Math.abs(diff) > 1) add('WARN', 'row-alignment', describe(box), `sits ${Math.round(Math.abs(diff) * 10) / 10}px ${diff > 0 ? 'below' : 'above'} the middle of the first line of its label`);
  }

  return faults;
}

/* The keyboard pass, in the page: what the focused element shows. */
export function focusInPage() {
  const el = document.activeElement;
  if (!el || el === document.body) return null;
  const cvs = document.createElement('canvas');
  cvs.width = cvs.height = 1;
  const ctx = cvs.getContext('2d', { willReadFrequently: true });
  const rgba = c => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = 'rgba(0,0,0,0)';
    ctx.fillStyle = c;
    ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    return { r: d[0], g: d[1], b: d[2], a: d[3] / 255 };
  };
  const lum = v => {
    const f = x => ((x /= 255) <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
    return 0.2126 * f(v.r) + 0.7152 * f(v.g) + 0.0722 * f(v.b);
  };
  const ratio = (a, b) => {
    const l1 = lum(a), l2 = lum(b);
    return Math.round(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)) * 100) / 100;
  };
  const ground = node => {
    for (let p = node; p; p = p.parentElement) {
      const c = rgba(getComputedStyle(p).backgroundColor);
      if (c.a >= 0.99) return c;
    }
    return { r: 255, g: 255, b: 255, a: 1 };
  };
  // the ring may sit on the control or on a wrapper that holds it (a field draws its ring around the whole box).
  // What counts is what changes when the focus arrives, so a resting shadow is not taken for a ring.
  const chain = [];
  for (let node = el, depth = 0; node && depth < 4; node = node.parentElement, depth++) {
    if (depth > 0 && !node.matches(':focus-within')) break;
    chain.push(node);
  }
  const snap = () => chain.map(n => {
    const cs = getComputedStyle(n);
    return { outlined: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0 && rgba(cs.outlineColor).a > 0.05, outlineColor: cs.outlineColor, outlineWidth: cs.outlineWidth, inset: parseFloat(cs.outlineOffset) < 0, shadow: cs.boxShadow };
  });
  const after = snap();
  el.blur();
  const before = snap();
  el.focus({ preventScroll: true });
  let ring = null;
  chain.forEach((node, i) => {
    if (ring) return;
    const a = after[i], b = before[i];
    if (a.outlined && (!b.outlined || a.outlineColor !== b.outlineColor || a.outlineWidth !== b.outlineWidth)) ring = { kind: 'outline', colour: a.outlineColor, node, inset: a.inset };
    else if (a.shadow !== b.shadow && a.shadow !== 'none' && /\d/.test(a.shadow)) ring = { kind: 'shadow', colour: (a.shadow.match(/rgba?\([^)]+\)|color\([^)]+\)|oklab\([^)]+\)|oklch\([^)]+\)/) || [])[0], node };
  });
  // the ring is drawn outside the control, so a box around it that clips (overflow other than visible) can cut it off when the
  // control touches that box's edge. The page and the body are not asked: a control at the window's edge is the page's own margin.
  let cut = null;
  if (ring && ring.kind === 'outline' && !ring.inset) {
    const rcs = getComputedStyle(ring.node);
    const reach = Math.max(0, (parseFloat(rcs.outlineOffset) || 0) + (parseFloat(rcs.outlineWidth) || 0));
    const nb = ring.node.getBoundingClientRect();
    // a focus guard (a 1px span that a popup library puts at the ends of its portal) is not drawn
    if (reach > 0 && nb.width >= 4 && nb.height >= 4 && !ring.node.hasAttribute('data-base-ui-focus-guard')) {
      const inner = []; // the boxes inside this one that clip as well
      for (let p = ring.node.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
        const pcs = getComputedStyle(p);
        const clipX = pcs.overflowX !== 'visible';
        const clipY = pcs.overflowY !== 'visible';
        if (!clipX && !clipY) continue;
        const pb = p.getBoundingClientRect();
        const left = pb.left + (parseFloat(pcs.borderLeftWidth) || 0);
        const right = pb.right - (parseFloat(pcs.borderRightWidth) || 0);
        const top = pb.top + (parseFloat(pcs.borderTopWidth) || 0);
        const bottom = pb.bottom - (parseFloat(pcs.borderBottomWidth) || 0);
        // judged where the control sits in the box's own content, not where a scroll has put it: a control scrolled to the edge of the
        // box shows a cut ring for a moment, a control with no room for its ring in the content never shows it whole
        if (nb.right < left || nb.left > right || nb.bottom < top || nb.top > bottom) continue; // not in view
        // a control that sticks out of a box inside this one (a table that scrolls in its frame) has that box's edge for its
        // edge: the box inside is the one that cuts it, and it was asked first
        const fitsX = inner.every(b => nb.left >= b.left - 0.5 && nb.right <= b.right + 0.5);
        const fitsY = inner.every(b => nb.top >= b.top - 0.5 && nb.bottom <= b.bottom + 0.5);
        inner.push({ left, right, top, bottom });
        const x = nb.left - left + p.scrollLeft;
        const y = nb.top - top + p.scrollTop;
        const sides = [];
        if (clipX && fitsX && x - reach < -0.5) sides.push('left');
        if (clipX && fitsX && x + nb.width + reach > p.scrollWidth + 0.5) sides.push('right');
        if (clipY && fitsY && y - reach < -0.5) sides.push('top');
        if (clipY && fitsY && y + nb.height + reach > p.scrollHeight + 0.5) sides.push('bottom');
        if (sides.length) {
          const cls = typeof p.className === 'string' ? p.className.split(/\s+/).filter(c => c && !/[:\[\]()\/]/.test(c)).slice(0, 2).join('.') : '';
          cut = { sides, by: p.getAttribute('data-kit') || p.tagName.toLowerCase() + (cls ? `.${cls}` : '') };
          break;
        }
      }
    }
  }
  let r = el.getBoundingClientRect();
  // a sticky ancestor that is stuck pins its content away from where the page lays it out: order it by the laid-out place
  for (let p = el.parentElement; p && p !== document.documentElement; p = p.parentElement) {
    if (getComputedStyle(p).position !== 'sticky') continue;
    const kept = p.style.position;
    p.style.position = 'static';
    const rest = el.getBoundingClientRect();
    p.style.position = kept;
    if (Math.abs(rest.top - r.top) > 4) r = rest;
    break;
  }
  // the stop's place in the page as laid out, whatever the page or a scroll region inside it has scrolled by: in the
  // region's own content, but never past the region's edge, because what overflows a region does not push the next block down
  let y = r.top;
  let x = r.left;
  for (let p = el.parentElement; p && p !== document.documentElement; p = p.parentElement) {
    const cs = getComputedStyle(p);
    const box = p.getBoundingClientRect();
    if (/(auto|scroll)/.test(cs.overflowY) && p.scrollHeight > p.clientHeight + 1) y = Math.min(y + p.scrollTop, box.bottom - 1);
    if (/(auto|scroll)/.test(cs.overflowX) && p.scrollWidth > p.clientWidth + 1) x = Math.min(x + p.scrollLeft, box.right - 1);
  }
  // the column the stop belongs to: a sidebar, a pane or a top bar is read as a block, so moving from one column to
  // the next is not a jump back up the page
  // (a column that is no landmark, such as one pane of a three-pane editor, says so with data-column)
  const column = el.closest('aside, nav, header, main, [role="complementary"], [role="main"], section[aria-label], [role="region"][aria-label], [data-column]');
  const cr = column ? column.getBoundingClientRect() : null;
  const clean = s => String(s || '').replace(/\s+/g, ' ').trim();
  const tag = el.tagName.toLowerCase();
  const kit = el.closest('[data-kit]');
  const name = clean(el.getAttribute('aria-label') || (el.labels && el.labels[0] && el.labels[0].textContent) || el.textContent || el.getAttribute('placeholder')).slice(0, 36);
  const where = `${kit ? kit.getAttribute('data-kit') + ' ' : ''}${tag}${name ? ` "${name}"` : ''}`;
  return {
    where,
    top: y + scrollY,
    left: x + scrollX,
    column: cr ? { left: cr.left + scrollX, right: cr.right + scrollX } : null,
    visible: r.width > 0 && r.height > 0,
    inPopup: !!el.closest('[role="listbox"], [role="menu"], [role="dialog"], [role="alertdialog"], [role="tooltip"]'),
    // a canvas, a map or a board: the stops inside it have no top-to-bottom order, and it says so with data-tab-order="free"
    free: !!el.closest('[data-tab-order="free"]'),
    cut,
    ring: ring ? { kind: ring.kind, colour: ring.colour, contrast: ring.colour ? ratio({ ...rgba(ring.colour), a: 1 }, ground(ring.inset ? ring.node : ring.node.parentElement || ring.node)) : null } : null,
  };
}

// ---------------------------------------------------------------------------------------------- driver
function parseArgs(args) {
  const flags = {};
  const positional = [];
  for (let i = 0; i < args.length; i++) {
    if (!args[i].startsWith('--')) positional.push(args[i]);
    else {
      const next = args[i + 1];
      flags[args[i].slice(2)] = next !== undefined && !next.startsWith('--') ? (i++, next) : true;
    }
  }
  return { flags, positional };
}

async function keyboardPass(page, add) {
  // read before the first Tab: a popup that was open when the page loaded may close when the focus moves
  const popupOpen = await page.evaluate(() => !!document.querySelector('[role="menu"], [role="listbox"], [role="dialog"], [role="alertdialog"]'));
  await page.evaluate(() => {
    document.activeElement?.blur?.();
    window.scrollTo(0, 0);
  });
  let previous = null;
  const stops = [];
  const jumps = [];
  for (let i = 0; i < MAX_TABS; i++) {
    await page.keyboard.press('Tab');
    const stop = await page.evaluate(focusInPage);
    if (!stop) break; // the focus left the page: the loop is complete
    if (stops.some(s => s.where === stop.where && Math.abs(s.top - stop.top) < 1 && Math.abs(s.left - stop.left) < 1)) break;
    stops.push(stop);
    if (!stop.visible) continue;
    if (!stop.ring) add('FAIL', 'focus-ring', stop.where, 'shows nothing when it takes the keyboard focus');
    else if (stop.ring.contrast !== null && stop.ring.contrast < 3) add('WARN', 'focus-contrast', stop.where, `has a focus ring at ${stop.ring.contrast}:1, needs 3:1`);
    if (stop.cut) add('FAIL', 'focus-clipped', stop.where, `has its focus ring cut off (${stop.cut.sides.join(', ')}) by ${stop.cut.by}`);
    // a popup is drawn at the end of the page but opens beside its trigger, so the order into it is not the page's order
    const sideBySide = previous && previous.column && stop.column && (stop.column.left >= previous.column.right - 1 || stop.column.right <= previous.column.left + 1);
    if (previous && !sideBySide && !stop.inPopup && !previous.inPopup && !stop.free && !previous.free && stop.top < previous.top - 24) jumps.push([stop.where, `takes the focus above ${previous.where} (${Math.round(previous.top - stop.top)}px up)`]);
    previous = stop;
  }
  // with a popup open the keyboard goes into it and back, so the order of the stops is not the page's order
  if (!popupOpen && !stops.some(s => s.inPopup)) for (const [where, what] of jumps) add('WARN', 'tab-order', where, what);
  return stops.length;
}

/**
  Checks one page at every width and theme. Returns { faults, runs, stops } with each distinct fault once and the
  runs it appeared at.
*/
/* Runs in the page before anything else, to read the layout shift and the long tasks of the first load. */
function speedInit() {
  window.__shift = 0;
  window.__tasks = [];
  try {
    new PerformanceObserver(list => {
      for (const e of list.getEntries()) if (!e.hadRecentInput) window.__shift += e.value;
    }).observe({ type: 'layout-shift', buffered: true });
  } catch {
    // not every browser reports layout shifts
  }
  try {
    new PerformanceObserver(list => {
      for (const e of list.getEntries()) window.__tasks.push(Math.round(e.duration));
    }).observe({ type: 'longtask', buffered: true });
  } catch {
    // not every browser reports long tasks
  }
}

/* What a state of a screen looks like to the check: its text, and whether it shows the marks of loading and of an error. */
function stateFacts() {
  return {
    text: document.body.innerText.replace(/\s+/g, ' ').trim(),
    busy: !!document.querySelector('[aria-busy="true"], [data-kit="Skeleton"], [data-kit="Spinner"], [role="progressbar"]'),
    alert: !!document.querySelector('[role="alert"]'),
  };
}

/**
 * Checks one page. With `screen` it also applies the 23 app checks, the hierarchy rules and the shared edges at every
 * width, and the speed budget on the first load. With `states` it opens the page once per state with ?state=<name>, and
 * says so when a state looks the same as the filled screen. With `shots` it saves a full-page screenshot of every run.
 */
export async function checkPage(browser, { target, widths = DEFAULT_WIDTHS, themes = ['light', 'dark'], density, query, click, screen = false, speed = true, states, stateParam = 'state', shots, slug: shotName }) {
  const base = /^[a-z]+:\/\//i.test(target) ? target : pathToFileURL(path.resolve(target)).href;
  const withQuery = (u, q) => (q ? u + (u.includes('?') ? '&' : '?') + q.replace(/^[?&]/, '') : u);
  const url = withQuery(base, query);
  const found = new Map();
  const runs = [];
  const seen = {};
  const stateList = states && states.length ? states : [null];
  let stops = 0;
  let speedTaken = !(screen && speed);
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const slug = shotName || (new URL(base).pathname.split('/').filter(Boolean).pop() || 'screen').replace(/\.html?$/i, '').replace(/[^a-z0-9-]+/gi, '-');
  const record = (at, level, check, where, what) => {
    const key = `${level}|${check}|${where}|${what}`;
    if (!found.has(key)) found.set(key, { level, check, where, what, how: HOW[check] || '', at: [] });
    const entry = found.get(key);
    if (!entry.at.includes(at)) entry.at.push(at);
  };
  for (const state of stateList) {
    const stateUrl = state ? withQuery(url, `${stateParam}=${encodeURIComponent(state)}`) : url;
    for (const width of widths) {
      for (const theme of themes) {
        const touch = width <= TOUCH_MAX;
        const context = await browser.newContext({ viewport: { width, height: width <= 768 ? 844 : 900 }, colorScheme: theme, hasTouch: touch });  // not isMobile: a mobile browser zooms out to fit wide content, which hides the overflow we look for
        const timing = !speedTaken;
        if (timing) await context.addInitScript(speedInit);
        const page = await context.newPage();
        const at = `${state ? `${state} ` : ''}${width} ${theme}`;
        const add = (level, check, where, what) => record(at, level, check, where, what);
        const scripts = [];
        if (timing) page.on('response', r => r.request().resourceType() === 'script' && scripts.push(r));
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        page.on('console', m => {
          if (m.type() === 'error' && !/favicon|Failed to load resource/i.test(m.text())) errors.push(m.text());
        });
        try {
          await page.goto(stateUrl, { waitUntil: 'load' });
          if (density === 'compact') await page.evaluate(() => (document.documentElement.dataset.density = 'compact'));
          if (click) {
            await page.click(click, { timeout: 10000 });
            await page.waitForLoadState('load');
          }
          await page.evaluate(() => document.fonts && document.fonts.ready);
          if (timing) await page.waitForTimeout(700); // late shifts and tasks count
          // measure the settled state: a colour halfway through a transition is not the colour the person ends up seeing
          await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important; animation: none !important; }' });
          await page.waitForTimeout(click ? 400 : 200);
          for (const f of await page.evaluate(checkInPage, { touch })) add(f.level, f.check, f.where, f.what);
          if (screen) {
            const { measures, details } = await page.evaluate(measureInPage);
            const shot = await page.screenshot({ type: 'png' });
            measures['colour.colouredShare'] = await page.evaluate(colourShareInPage, `data:image/png;base64,${shot.toString('base64')}`);
            for (const f of judgeApp(measures, details, { width })) add(f.level, f.check, f.where, f.what);
          }
          if (screen && state && !seen[state]) seen[state] = await page.evaluate(stateFacts);
          if (shots) await page.screenshot({ path: path.join(shots, `${slug}-${state || 'screen'}-${theme}-${width}.png`), fullPage: true });
          if (timing) {
            const readings = await page.evaluate(() => ({ shift: window.__shift || 0, tasks: window.__tasks || [] }));
            let bytes = 0;
            for (const r of scripts) {
              try {
                bytes += zlib.gzipSync(await r.body()).length;
              } catch {
                // a script that was cancelled has no body
              }
            }
            for (const f of judgeSpeed({ scriptBytes: bytes, layoutShift: readings.shift, longTasks: readings.tasks })) add(f.level, f.check, f.where, f.what);
            speedTaken = true;
          }
          stops = Math.max(stops, await keyboardPass(page, add));
          for (const message of errors.slice(0, 3)) add('FAIL', 'console', 'the page', message.slice(0, 200));
        } finally {
          await context.close();
        }
        runs.push(at);
      }
    }
  }
  // a state the screen does not draw: it looks the same as the filled one, or lacks the mark that state must show
  if (screen && seen.filled) {
    for (const state of Object.keys(seen)) {
      if (state === 'filled') continue;
      const facts = seen[state];
      if (facts.text === seen.filled.text) record(state, 'WARN', 'states', `the ${state} state`, 'looks the same as the filled screen: it does not read ?state=' + state);
      else if (state === 'loading' && !facts.busy) record(state, 'WARN', 'states', 'the loading state', 'shows no skeleton, spinner or busy mark');
      else if (state === 'error' && !facts.alert) record(state, 'WARN', 'states', 'the error state', 'shows no alert');
    }
  }
  return { url, runs, stops, faults: [...found.values()] };
}

function render(result) {
  const lines = [];
  const order = { FAIL: 0, WARN: 1 };
  for (const f of [...result.faults].sort((a, b) => order[a.level] - order[b.level] || a.check.localeCompare(b.check))) {
    lines.push(`${f.level} ${f.check}: ${f.where} ${f.what}  [${f.at.join(', ')}]`);
    if (f.how) lines.push(`  Fix: ${f.how}`);
  }
  for (const w of result.waived || []) lines.push(`WAIVED ${w.check}: ${w.where} ${w.what}  (reason: ${w.reason})`);
  const fails = result.faults.filter(f => f.level === 'FAIL').length;
  const warns = result.faults.length - fails;
  lines.push(result.widths.length ? `SUMMARY ${fails} FAIL, ${warns} WARN (${result.widths.length} widths x ${result.themes.length} themes, ${result.stops} keyboard stops)` : `SUMMARY ${fails} FAIL, ${warns} WARN (${result.checked || "the project's files"})`);
  lines.push(fails ? 'FAIL' : 'PASS');
  return lines.join('\n');
}

/**
 * --gate: what the finish gate runs. The project's files, then every screen listed in .agent/screens.json on the built app, which
 * this starts and stops. A project with no kit files and no screen list has nothing to check here.
 */
async function gate(project, flags) {
  let checked = 'the project\'s files'; // becomes the screens and widths once screens are checked
  const waived = []; // the WARNs that a screen's "waive" list hid: they are reported, not counted
  const say = faults => {
    const out = { url: null, runs: [], stops: 0, widths: [], themes: [], checked, faults: faults.map(f => ({ at: ['project'], ...f, how: HOW[f.check] || f.how || '' })), waived: waived.map(w => ({ screen: w.screen, check: w.check, where: w.where, what: w.what, reason: w.reason })) };
    // the finish gate reads only where and what, so the JSON says in `what` which runs showed the fault
    const seen = f => (f.at[0] === 'project' ? f.what : `${f.what} [${f.at.slice(0, 3).join(', ')}${f.at.length > 3 ? ', ...' : ''}]`);
    console.log(flags.json ? JSON.stringify({ ...out, faults: out.faults.map(f => ({ ...f, what: seen(f) })) }, null, 2) : render(out));
    return out.faults.some(f => f.level === 'FAIL') ? 1 : 0;
  };
  if (!project) {
    console.error('check_ui: --gate needs --project <dir>');
    return 2;
  }
  const { screens, faults } = readScreens(project);
  if (screens === null && !fs.existsSync(path.join(project, 'components', 'kit'))) return say([]);
  const all = [...checkIntegrity(project), ...faults];
  if (screens === null) all.push({ level: 'FAIL', check: 'screens-file', where: '.agent/screens.json', what: 'is missing: the project has kit parts and no screen is listed, so no screen was checked' });
  let wanted = screens || [];
  if (typeof flags.only === 'string') {
    wanted = wanted.filter(s => s.name === flags.only);
    if (!wanted.length) all.push({ level: 'FAIL', check: 'screens-file', where: '.agent/screens.json', what: `has no screen called "${flags.only}"` });
  }
  if (flags['no-screens']) {
    wanted = [];
    checked = 'the project\'s files (the screens were not checked)';
  }
  // --changed: leave out a screen that passed and that nothing since could have changed
  const prints = flags.changed && wanted.length ? fingerprints(project, screens) : null;
  let unchanged = 0;
  if (prints) {
    const passed = readPassed(project);
    const due = wanted.filter(s => passed[s.name] !== prints[s.name]);
    unchanged = wanted.length - due.length;
    wanted = due;
    if (unchanged) checked = `${unchanged} screen${unchanged === 1 ? '' : 's'} unchanged since passing`;
  }
  if (!wanted.length) return say(all);
  const playwright = resolvePlaywright([project]);
  if (!playwright) {
    console.error('check_ui: Playwright is not installed here. Set it up first (setup-chimp lists the tools); this script never installs it.');
    return 3;
  }
  let browser;
  try {
    browser = await playwright.chromium.launch({ headless: true, executablePath: (typeof flags.chrome === 'string' && flags.chrome) || process.env.CHROME_PATH || undefined });
  } catch (cause) {
    console.error(`check_ui: Chromium could not start: ${String(cause.message).split('\n')[0]}. Install a browser for Playwright first; this script never installs one.`);
    return 3;
  }
  checked = `${wanted.length} screen${wanted.length === 1 ? '' : 's'} (${wanted.map(s => s.name).join(', ')}), ${flags.full ? 5 : 2} widths x 2 themes${unchanged ? `, ${unchanged} unchanged since passing` : ''}`;
  try {
    const found = await checkScreens({ project, screens: wanted, checkPage, browser, full: Boolean(flags.full), shots: typeof flags.shots === 'string' ? flags.shots : undefined });
    const split = applyWaivers(found, wanted);
    all.push(...split.kept);
    waived.push(...split.waived);
    if (prints) {
      const fails = found.filter(f => f.level === 'FAIL');
      const broken = fails.some(f => f.check === 'app-start'); // nothing was checked
      const failed = new Set(wanted.filter(s => broken || fails.some(f => f.where.startsWith(`screen ${s.name}:`) || f.where === `screen ${s.name}`)).map(s => s.name));
      recordPassed(project, prints, wanted.map(s => s.name), failed);
    }
  } finally {
    await browser.close();
  }
  return say(all);
}

async function main() {
  const { flags, positional } = parseArgs(process.argv.slice(2));
  const project = typeof flags.project === 'string' ? path.resolve(flags.project) : null;
  if (!positional[0] && !project) {
    console.error('usage: check_ui.mjs <url | file.html> [--widths 1440,1024,768,390,320] [--themes light,dark] [--density compact] [--query "radius=round"] [--click selector] [--screen [--no-speed]] [--states empty,loading,error,filled [--state-param state]] [--shots dir] [--project dir] [--gate [--only screen] [--full] [--changed]] [--json] [--chrome path]');
    return 2;
  }
  if (flags.gate) return gate(project, flags);
  // the project's own files: the kit's files unchanged, the dealt tokens, no raw values. No browser is needed for it.
  const integrity = project ? checkIntegrity(project).map(f => ({ ...f, how: HOW[f.check] || '', at: ['project'] })) : [];
  if (!positional[0]) {
    const out = { url: null, runs: [], stops: 0, faults: integrity, widths: [], themes: [] };
    console.log(flags.json ? JSON.stringify(out, null, 2) : render(out));
    return integrity.some(f => f.level === 'FAIL') ? 1 : 0;
  }
  const widths = typeof flags.widths === 'string' ? flags.widths.split(',').map(Number) : DEFAULT_WIDTHS;
  const themes = typeof flags.themes === 'string' ? flags.themes.split(',') : ['light', 'dark'];
  if (!widths.every(w => w >= 280 && w <= 3000) || !themes.every(t => ['light', 'dark'].includes(t))) {
    console.error('check_ui: --widths are pixel sizes from 280 to 3000, --themes are light and dark');
    return 2;
  }
  const playwright = resolvePlaywright(project ? [project] : []);
  if (!playwright) {
    console.error('check_ui: Playwright is not installed here. Set it up first (setup-chimp lists the tools); this script never installs it.');
    return 3;
  }
  let browser;
  try {
    browser = await playwright.chromium.launch({ headless: true, executablePath: (typeof flags.chrome === 'string' && flags.chrome) || process.env.CHROME_PATH || undefined });
  } catch (cause) {
    console.error(`check_ui: Chromium could not start: ${String(cause.message).split('\n')[0]}. Install a browser for Playwright first; this script never installs one.`);
    return 3;
  }
  try {
    const result = await checkPage(browser, { target: positional[0], widths, themes, density: typeof flags.density === 'string' ? flags.density : undefined, query: typeof flags.query === 'string' ? flags.query : undefined, click: typeof flags.click === 'string' ? flags.click : undefined, screen: Boolean(flags.screen), speed: !flags['no-speed'], states: typeof flags.states === 'string' ? flags.states.split(',').map(x => x.trim()).filter(Boolean) : undefined, stateParam: typeof flags['state-param'] === 'string' ? flags['state-param'] : undefined, shots: typeof flags.shots === 'string' ? flags.shots : undefined });
    const out = { ...result, faults: [...result.faults, ...integrity], widths, themes };
    console.log(flags.json ? JSON.stringify(out, null, 2) : render(out));
    return out.faults.some(f => f.level === 'FAIL') ? 1 : 0;
  } catch (error) {
    console.error(`check_ui: ${String(error.message).split('\n')[0]}`);
    return 2;
  } finally {
    await browser.close();
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) process.exit(await main());
