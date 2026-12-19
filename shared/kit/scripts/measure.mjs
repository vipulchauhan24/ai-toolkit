#!/usr/bin/env node
/*
  measure.mjs - measures one app screen in a real browser and sets the numbers beside quality-bar.json.

    node measure.mjs <url | file.html> [--width 1440] [--height 900] [--theme light|dark]
         [--click "<Playwright selector, such as text=Use the template>"]
         [--bar <quality-bar.json>] [--shell <shell id>] [--chrome <path to a Chrome or Chromium>] [--text]
    node measure.mjs --list        prints the id, unit and meaning of every measure
    node measure.mjs --snippet     prints the in-page function as one expression, for a browser console or
                                   a browser extension; it leaves out the pixel colour share

  --click presses one control after the page loads, for a screen that sits behind it; nothing else is clicked.

  It prints one JSON object: the measures (id to number), the warnings (a measure outside its band), the
  measures it could not take on this screen (null: no sidebar, no table, no chart), and details for each warning.
  Warnings never fail the run. The ranges describe good products; they do not define them.
  Exit 0 measured, 2 bad arguments or a page that did not open, 3 Playwright or Chromium is missing.

  The areas are type, colour, space, density, depth, alignment, chrome, shape and motion, plus layout and icons,
  the facts check_ui.mjs reads. Parts of the in-page logic are adapted from taste-skill (MIT); see NOTICE.md.

  Playwright is found in the folder you run from, then in PLAYWRIGHT_MODULE, then in the global npm folder. It
  is never installed here: when it is missing the script says what is missing and stops.
*/
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));

export const MEASURES = {
  'type.h1Size': ['px', 'font size of the first visible h1'],
  'type.sizeCount': ['sizes', 'distinct font sizes of text'],
  'type.bodySize': ['px', 'the font size most text is set in'],
  'type.figureMax': ['px', 'largest numeric figure'],
  'type.weightCount': ['weights', 'distinct font weights of text'],
  'type.tinyCount': ['blocks', 'text blocks under 11px'],
  'type.under13Share': ['share', 'share of characters set under 13px'],
  'type.fontFamilyCount': ['families', 'distinct first font families of text'],
  'type.tabularShare': ['share', 'share of figures set in tabular numerals'],
  'colour.colouredShare': ['share', 'share of pixels that are strongly coloured (needs a screenshot)'],
  'colour.chartHueCount': ['hues', 'different hues in chart marks'],
  'colour.minTextContrast': ['ratio', 'lowest contrast of text against its ground'],
  'colour.borderContrastMedian': ['ratio', 'median contrast of panel borders against their ground'],
  'colour.surfaceToneCount': ['tones', 'distinct surface fills of panels and shell'],
  'space.cardGap': ['px', 'median gap between neighbouring panels'],
  'space.cardPadding': ['px', 'median distance from a panel edge to the first content inside it'],
  'space.gutterCount': ['values', 'distinct gaps between neighbouring panels'],
  'space.onScaleShare': ['share', 'share of paddings and gaps that are multiples of 4px'],
  'density.controlHeight': ['px', 'median height of buttons and inputs'],
  'density.rowHeight': ['px', 'median height of table rows'],
  'density.rowsVisible': ['rows', 'table rows that start on the first screen'],
  'depth.heavyShadows': ['panels', 'panels with a shadow heavy enough to float'],
  'depth.softShadows': ['panels', 'panels with a quiet shadow'],
  'depth.heavyBorders': ['panels', 'panels with a dark border'],
  'depth.maxNesting': ['levels', 'deepest nesting of panels in panels'],
  'alignment.leftEdges': ['edges', 'distinct left edges shared by three or more text blocks'],
  'alignment.raggedRows': ['pairs', 'pairs of panels in one row that end at different heights'],
  'alignment.voids': ['cards', 'cards with a blank band inside'],
  'alignment.canvasLeft': ['px', 'space between the sidebar and the content'],
  'alignment.canvasRight': ['px', 'space between the content and the right edge'],
  'chrome.sidebarWidth': ['px', 'width of the sidebar or rail'],
  'chrome.topbarHeight': ['px', 'height of the top bar'],
  'chrome.sidebarPhoneShare': ['share', 'share of the width the sidebar takes (read on phone widths)'],
  'chrome.chromeShare': ['share', 'share of the screen taken by the sidebar and the top bar'],
  'shape.radiusCount': ['radii', 'corner radii used by two or more panels (all radii when no two panels share one)'],
  'layout.panelCount': ['panels', 'top-level panels'],
  'layout.firstScreenShare': ['share', 'share of panels that start on the first screen (four or more panels)'],
  'icons.chips': ['icons', 'icons in tinted squares or circles'],
  'icons.tiles': ['icons', 'icons in neutral boxes repeated down the screen'],
  'numbers.cells': ['cells', 'numeric table cells'],
  'numbers.leftAligned': ['cells', 'numeric table cells aligned left'],
  'numbers.figures': ['figures', 'numeric figures on the screen'],
  'content.placeholders': ['strings', 'placeholder strings on screen (John Doe, Acme, Lorem ipsum ...)'],
  'motion.maxDuration': ['ms', 'longest transition or animation'],
  'motion.durationCount': ['values', 'distinct transition and animation durations'],
};

// ------------------------------------------------------------------------------- the in-page function
/* Runs inside the page. It takes no arguments and uses nothing outside itself, so Playwright and a browser
   console can both run it. Returns { measures, details }. */
export function measureInPage() {
  const W = innerWidth;
  const H = innerHeight;
  const SY = scrollY;
  const B = document.body;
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
  const hex = v => '#' + [v.r, v.g, v.b].map(n => n.toString(16).padStart(2, '0')).join('');
  const lum = v => {
    const f = x => ((x /= 255) <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
    return 0.2126 * f(v.r) + 0.7152 * f(v.g) + 0.0722 * f(v.b);
  };
  const contrast = (a, b) => {
    const l1 = lum(a);
    const l2 = lum(b);
    return Math.round(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)) * 100) / 100;
  };
  const hsl = v => {
    const r = v.r / 255, g = v.g / 255, b = v.b / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    const l = (mx + mn) / 2;
    let h = 0, s = 0;
    if (mx !== mn) {
      const d = mx - mn;
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h *= 60;
    }
    return { h: Math.round(h), s, l };
  };
  const median = list => {
    if (!list.length) return null;
    const s = [...list].sort((a, b) => a - b);
    return s[Math.floor(s.length / 2)];
  };
  const shown = (el, cs) => {
    cs = cs || getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const groundOf = el => {
    for (let p = el; p; p = p.parentElement) {
      const v = rgba(getComputedStyle(p).backgroundColor);
      if (v.a >= 0.9) return v;
    }
    return { r: 255, g: 255, b: 255, a: 1 };
  };
  const over = (fg, bg) => ({
    r: Math.round(fg.r * fg.a + bg.r * (1 - fg.a)),
    g: Math.round(fg.g * fg.a + bg.g * (1 - fg.a)),
    b: Math.round(fg.b * fg.a + bg.b * (1 - fg.a)),
    a: 1,
  });
  const pageBg = groundOf(B);
  const dark = lum(pageBg) < 0.2;
  const all = [...B.querySelectorAll('*')].slice(0, 12000);
  const details = {};

  // 1. the shell: a tall column at the left edge and a bar across the top
  let sidebar = null;
  let topbar = null;
  for (const el of all) {
    const r = el.getBoundingClientRect();
    if (r.width < 40) continue;
    if (!sidebar && r.left >= -1 && r.left <= 1 && r.top <= 80 && r.height >= H * 0.7 && r.width >= 48 && r.width <= (W < 600 ? W * 0.9 : Math.min(360, W * 0.45)) && el.querySelectorAll('a, button').length >= 3 && shown(el)) {
      sidebar = { w: Math.round(r.width), share: Math.round((r.width / W) * 100) / 100, h: Math.round(r.height) };
    }
    if (!topbar && r.top <= 1 && r.left <= (sidebar ? sidebar.w + 2 : 2) && r.width >= W * 0.6 && r.height >= 36 && r.height <= 96 && shown(el)) {
      topbar = { h: Math.round(r.height), w: Math.round(r.width) };
    }
    if (sidebar && topbar) break;
  }
  const x0 = sidebar ? sidebar.w : 0;

  // 2. text boxes and the canvas the content uses
  const boxes = [];
  const contentBoxes = [];
  const textBoxes = [];
  const walker = document.createTreeWalker(B, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let n = walker.nextNode(); n && boxes.length < 5000; n = walker.nextNode()) {
    if (n.nodeValue.trim().length < 2 || !n.parentElement || n.parentElement.closest('svg, script, style')) continue;
    const cs = getComputedStyle(n.parentElement);
    if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity < 0.05) continue;
    range.selectNodeContents(n);
    const r = range.getBoundingClientRect();
    if (r.width < 2 || r.left < x0 - 1 || (cs.position === 'fixed' && r.left > W * 0.5)) continue;
    boxes.push(r);
    contentBoxes.push({ r, el: n.parentElement });
    textBoxes.push({ r, el: n.parentElement, cs, text: n.nodeValue.trim() });
  }
  for (const el of B.querySelectorAll('svg, canvas, img, video, input, select, textarea, button, table')) {
    if (el.parentElement && el.parentElement.closest('svg')) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 8 || r.height < 8 || r.left < x0 - 1 || !shown(el)) continue;
    boxes.push(r);
    // a field or a table has its own padding inside its box, so it does not mark where a panel's content starts
    if (/^(svg|canvas|img|video|button)$/i.test(el.tagName)) contentBoxes.push({ r, el });
  }
  const lefts = boxes.map(r => r.left).sort((a, b) => a - b);
  const rights = boxes.map(r => r.right).sort((a, b) => a - b);
  let canvas = boxes.length
    ? { left: Math.round(lefts[Math.floor(lefts.length * 0.02)] - x0), right: Math.round(W - rights[Math.floor(rights.length * 0.98)]) }
    : null;

  // the title's edge: where its row starts, so a mark beside the title (an identity tile, an avatar) is the edge
  const titleLeft = h => {
    let left = h.getBoundingClientRect().left;
    for (let p = h.parentElement, i = 0; p && i < 3; p = p.parentElement, i++) {
      const cs = getComputedStyle(p);
      if (/flex/.test(cs.display) && /^row/.test(cs.flexDirection) && p.getBoundingClientRect().left < left - 2) {
        left = p.getBoundingClientRect().left;
        break;
      }
    }
    return left;
  };

  // 3. panels: boxes that read as cards (a fill one step from the ground, a border, or a shadow)
  const panels = [];
  const radii = new Map();
  const borderContrasts = [];
  const tones = new Set();
  let heavyBorders = 0, heavyShadows = 0, softShadows = 0, glass = 0;
  const shadowSamples = [];
  const borderSamples = [];
  for (const el of all) {
    const r = el.getBoundingClientRect();
    if (r.width < 140 || r.height < 72 || r.width > W * 0.98) continue;
    const cs = getComputedStyle(el);
    if (!shown(el, cs)) continue;
    const bg = rgba(cs.backgroundColor);
    const bw = parseFloat(cs.borderTopWidth) || 0;
    const bc = rgba(cs.borderTopColor);
    const ground = groundOf(el.parentElement || B);
    const filled = bg.a >= 0.9 && contrast(bg, ground) >= 1.04;
    const bordered = bw >= 0.5 && cs.borderTopStyle !== 'none' && bc.a > 0.05;
    const sh = cs.boxShadow !== 'none' ? cs.boxShadow : '';
    if (!filled && !bordered && !sh) continue;
    // a card that holds only skeletons is content on its way, so it counts as a card
    if (!(el.innerText || '').trim() && !el.querySelector('[data-kit="Skeleton"], [aria-busy="true"]')) continue;
    panels.push({ el, w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top + SY), left: Math.round(r.left), bottom: Math.round(r.bottom + SY), right: Math.round(r.right) });
    const rad = Math.round(parseFloat(cs.borderTopLeftRadius) || 0);
    radii.set(rad, (radii.get(rad) || 0) + 1);
    if (bg.a >= 0.9) tones.add(Math.round(Math.sqrt(lum(bg)) * 30));
    if (bordered) {
      const c = contrast({ ...bc, a: 1 }, bg.a >= 0.9 ? bg : ground);
      borderContrasts.push(c);
      if (c >= (lum(ground) > 0.4 ? 1.45 : 1.9)) {
        heavyBorders++;
        if (borderSamples.length < 3) borderSamples.push(`${hex(bc)} on ${hex(bg.a >= 0.9 ? bg : ground)} (${c}:1)`);
      }
    }
    if (sh) {
      for (const part of sh.split(/,(?![^(]*\))/)) {
        if (/inset/.test(part)) continue;
        const col = part.match(/rgba?\([^)]+\)/);
        const nums = part.replace(/rgba?\([^)]+\)/, '').trim().split(/\s+/).map(parseFloat);
        const a = col ? rgba(col[0]).a : 1;
        const blur = nums[2] || 0;
        const y = Math.abs(nums[1] || 0);
        if (a <= 0.02 || (blur === 0 && y === 0 && !(nums[3] > 0))) continue;
        const darkGround = lum(ground) < 0.2;
        if (darkGround ? a >= 0.45 : (a >= 0.12 && blur >= 12) || y >= 8 || a >= 0.25) {
          heavyShadows++;
          if (shadowSamples.length < 3) shadowSamples.push(part.trim().slice(0, 70));
        } else softShadows++;
      }
    }
    if (cs.backdropFilter && cs.backdropFilter !== 'none') glass++;
  }
  for (const el of B.querySelectorAll('nav, aside, header')) {
    const bg = rgba(getComputedStyle(el).backgroundColor);
    if (bg.a >= 0.9) tones.add(Math.round(Math.sqrt(lum(bg)) * 30));
  }
  const panelEls = new Set(panels.map(p => p.el));
  const nesting = p => {
    let depth = 0;
    for (let a = p.el.parentElement; a && a !== B; a = a.parentElement) if (panelEls.has(a)) depth++;
    return depth;
  };
  const maxNesting = panels.length ? Math.max(...panels.map(nesting)) : 0;
  const tops = panels.filter(p => nesting(p) === 0 && (p.w < W * 0.97 || p.h < H * 2));
  // a panel beside its own label column (a settings section) starts its row where the label starts
  for (const p of tops) {
    const parent = p.el.parentElement;
    if (!parent || panelEls.has(parent)) continue;
    const pcs = getComputedStyle(parent);
    if (!/grid|flex/.test(pcs.display) || (/flex/.test(pcs.display) && !/^row/.test(pcs.flexDirection))) continue;
    const label = [...parent.children].find(c => c !== p.el && c.getBoundingClientRect().right <= p.left + 1 && (c.innerText || '').trim());
    if (label && Math.abs(label.getBoundingClientRect().top - p.top + SY) < 40) p.rowLeft = Math.round(label.getBoundingClientRect().left);
  }
  // a card that runs to the right edge uses the canvas, however short the text inside it (an alert, an empty state)
  const panelRight = Math.max(-Infinity, ...tops.filter(p => p.left >= x0 - 1).map(p => p.right));
  if (canvas && Number.isFinite(panelRight)) canvas = { ...canvas, right: Math.min(canvas.right, Math.round(W - panelRight)) };
  const radiusUsed = [...radii.entries()].filter(([, n]) => n >= 2).map(([rad]) => rad);
  const radiusCount = radiusUsed.length || radii.size;
  // padding as the eye sees it: from a panel's inner edge to the left edge of the first thing inside it, wherever
  // the padding is declared (on the panel, on a header row, on a pane)
  const insets = [];
  for (const p of tops) {
    const border = parseFloat(getComputedStyle(p.el).borderLeftWidth) || 0;
    const inside = contentBoxes.filter(c => p.el.contains(c.el) && c.r.left >= p.left - 1);
    if (inside.length) insets.push(Math.round(Math.min(...inside.map(c => c.r.left)) - (p.left + border)));
  }

  // gaps between neighbouring top-level panels: side by side in one row, or stacked in one column
  const gaps = [];
  for (const a of tops) {
    for (const b of tops) {
      if (a === b) continue;
      if (Math.abs(a.top - b.top) <= 4 && b.left >= a.right && b.left - a.right <= 80) gaps.push(Math.round(b.left - a.right));
      if (Math.abs(a.left - b.left) <= 4 && b.top >= a.bottom && b.top - a.bottom <= 80) gaps.push(Math.round(b.top - a.bottom));
    }
  }
  const gapValues = [...new Set(gaps)].sort((a, b) => a - b);
  const gutterCount = gapValues.reduce((n, v, i) => (i === 0 || v - gapValues[i - 1] > 1 ? n + 1 : n), 0);

  // ragged rows: cards that share a row but end at different heights; a stacked column counts as one block
  const below = p => tops.find(q => q !== p && Math.abs(q.left - p.left) <= 4 && Math.abs(q.w - p.w) <= 4 && q.top >= p.bottom - 2 && q.top - p.bottom <= 24);
  const columnBottom = p => {
    let bottom = p.bottom;
    for (let q = below(p), n = 0; q && n < 12; q = below(q), n++) bottom = q.bottom;
    return bottom;
  };
  const ragged = [];
  for (let i = 0; i < tops.length; i++) {
    for (let k = i + 1; k < tops.length; k++) {
      const a = tops[i], b = tops[k];
      if (Math.abs(a.top - b.top) > 4 || a.w < 200 || b.w < 200 || (a.right > b.left - 4 && b.right > a.left - 4)) continue;
      const diff = Math.min(Math.abs(a.bottom - b.bottom), Math.abs(columnBottom(a) - columnBottom(b)));
      if (diff > Math.max(24, Math.max(a.h, b.h) * 0.12)) ragged.push({ diff, top: a.top });
    }
  }

  // blank bands inside cards (a legend pinned to the foot of a stretched card, rows kept at a neighbour's height)
  const voids = [];
  const visibleIn = (el, root) => {
    for (let p = el; p && p !== root.parentElement; p = p.parentElement) {
      const cs = getComputedStyle(p);
      if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05 || cs.position === 'fixed') return false;
    }
    return true;
  };
  for (const p of tops) {
    // a workspace pane fills the height of the screen by design: it is a region, not a card, so its air is not a void
    if (p.el.closest('[data-kit="Panes"]')) continue;
    // the same for the shell's content area: it scrolls, fills the window to its foot, and is bordered when the shell is a framed
    // sheet, so the air under a short page is the window's, not a card's. (It still counts as a panel for every other measure.)
    if (/(auto|scroll)/.test(getComputedStyle(p.el).overflowY) && p.h >= H * 0.5 && Math.abs(p.el.getBoundingClientRect().bottom - H) <= 32) continue;
    if (p.el.matches('nav, aside, header, footer, dialog, [role="navigation"], [role="dialog"]') || p.el.querySelector('nav') || (sidebar && p.left < sidebar.w - 4) || p.h < 120) continue;
    if (panels.filter(q => q.el !== p.el && p.el.contains(q.el)).length >= 2) continue;
    const cs = getComputedStyle(p.el);
    const pr = p.el.getBoundingClientRect();
    const inTop = pr.top + (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.paddingTop) || 0);
    const inBottom = pr.bottom - (parseFloat(cs.borderBottomWidth) || 0) - (parseFloat(cs.paddingBottom) || 0);
    const bg = rgba(cs.backgroundColor);
    const spans = [];
    const tw = document.createTreeWalker(p.el, NodeFilter.SHOW_TEXT);
    const rg = document.createRange();
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      if (!n.nodeValue.trim() || !n.parentElement || n.parentElement.closest('svg') || !visibleIn(n.parentElement, p.el)) continue;
      rg.selectNodeContents(n);
      const r = rg.getBoundingClientRect();
      if (r.height > 0 && r.width > 0) {
        const pcs = getComputedStyle(n.parentElement);
        const fs = parseFloat(pcs.fontSize);
        const fw = +pcs.fontWeight;
        spans.push([r.top, r.bottom, !!n.parentElement.closest('h1, h2, h3, h4, h5, h6, [role="heading"], summary, legend, caption') || (fw >= 600 && fs >= 14) || (fw >= 500 && fs >= 15)]);
      }
    }
    for (const el of p.el.querySelectorAll('*')) {
      if (el.parentElement && el.parentElement.closest('svg')) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 1 || !visibleIn(el, p.el)) continue;
      if (/^(svg|canvas|img|video|input|select|textarea|button|hr|progress|meter|iframe)$/i.test(el.tagName)) {
        spans.push([r.top, r.bottom]);
        continue;
      }
      const ecs = getComputedStyle(el);
      const fillC = rgba(ecs.backgroundColor);
      if (fillC.a >= 0.1 && (bg.a < 0.9 || contrast({ ...fillC, a: 1 }, bg) >= 1.03) && r.height >= 2) spans.push([r.top, r.bottom]);
      if ((parseFloat(ecs.borderTopWidth) || 0) >= 0.5 && ecs.borderTopStyle !== 'none' && rgba(ecs.borderTopColor).a > 0.05) spans.push([r.top, r.top + 1]);
      if ((parseFloat(ecs.borderBottomWidth) || 0) >= 0.5 && ecs.borderBottomStyle !== 'none' && rgba(ecs.borderBottomColor).a > 0.05) spans.push([r.bottom - 1, r.bottom]);
    }
    const ys = spans.filter(([a, b]) => b > inTop - 2 && a < inBottom + 2).sort((a, b) => a[0] - b[0]);
    if (!ys.length) continue;
    // a total or an action pinned to the foot of a stretched card (marked data-foot) is the one band the rules allow
    const foot = p.el.querySelector('[data-foot]');
    const fr = foot ? foot.getBoundingClientRect() : null;
    let end = ys[0][1], gap = 0, at = null;
    for (const [a, b] of ys.slice(1)) {
      const g = fr && a >= fr.top - 1 && a <= fr.bottom + 1 ? 0 : a - end;
      const section = ys.some(([t, , heading]) => heading && Math.abs(t - a) < 6);
      if (g > (section ? 64 : 40) && g > gap) {
        gap = g;
        at = end;
      }
      end = Math.max(end, b);
    }
    if (inBottom - end > 40 && inBottom - end > gap) {
      gap = inBottom - end;
      at = end;
    }
    const head = (p.el.querySelector('h1, h2, h3, h4, [role="heading"], header') || p.el).innerText || '';
    if (gap > 40) voids.push({ gap: Math.round(gap), at: Math.round(at + SY), panel: head.trim().split('\n')[0].slice(0, 40) });
  }
  voids.sort((a, b) => b.gap - a.gap);
  const firstScreen = tops.filter(p => p.top < H - 48).length;

  // 4. icons in tinted squares or neutral boxes
  const chips = [];
  let tiles = 0;
  for (const el of all) {
    const r = el.getBoundingClientRect();
    if (r.width < 24 || r.width > 64 || Math.abs(r.width - r.height) > 4) continue;
    const cs = getComputedStyle(el);
    const bg = rgba(cs.backgroundColor);
    if (bg.a < 0.08) continue;
    const icon = el.querySelector('svg, i, img, [class*="icon" i]');
    if (!icon || (el.innerText || '').trim().length > 2) continue;
    const c = hsl(bg);
    if (c.s < 0.18 && bg.a > 0.5) {
      if (r.width >= 28 && !el.closest('button, a, nav, aside, [role="navigation"]')) tiles++;
      continue;
    }
    chips.push({ hue: c.h, size: Math.round(r.width) });
  }
  const chipHues = new Set(chips.map(c => Math.round(c.hue / 30)));

  // 5. numbers, rows and controls
  const numRe = /^[−\-+]?[$€£¥]?\s?\d[\d,.\s]*(%|[kKmMbB]|\s?(ms|s|h|min|GB|MB|kB|x))?$/;
  const cells = [...B.querySelectorAll('td, [role="cell"], [role="gridcell"]')].filter(el => numRe.test((el.innerText || '').trim()));
  const leftNums = cells.filter(el => {
    const a = getComputedStyle(el).textAlign;
    const inner = el.firstElementChild ? getComputedStyle(el.firstElementChild).textAlign : a;
    return /left|start/.test(a) && /left|start/.test(inner) && getComputedStyle(el).justifyContent !== 'flex-end';
  }).length;
  const figures = [];
  for (const el of all) {
    if (el.children.length) continue;
    const t = (el.innerText || '').trim();
    if (!numRe.test(t) || t.length < 2) continue;
    const cs = getComputedStyle(el);
    if (!shown(el, cs)) continue;
    figures.push({ size: parseFloat(cs.fontSize), tabular: /tabular-nums/.test(cs.fontVariantNumeric) || /"tnum"/.test(cs.fontFeatureSettings) });
  }
  const rows = [...B.querySelectorAll('tbody tr, [role="row"]')].map(tr => ({ h: Math.round(tr.getBoundingClientRect().height), top: tr.getBoundingClientRect().top + SY })).filter(r => r.h > 0);
  const controls = [...B.querySelectorAll('button, input:not([type="hidden"]), select, textarea, [role="button"]')]
    .filter(el => shown(el))
    .map(el => Math.round(el.getBoundingClientRect().height))
    .filter(h => h >= 20 && h <= 72);

  // 6. chart hues (marks inside svg charts) and charts
  const hues = new Map();
  for (const svg of B.querySelectorAll('svg')) {
    const r = svg.getBoundingClientRect();
    if (r.width < 120 || r.height < 60) continue;
    for (const s of svg.querySelectorAll('path, rect, circle, line, polyline, polygon')) {
      const cs = getComputedStyle(s);
      for (const c of [cs.fill, cs.stroke]) {
        if (!c || c === 'none' || c.startsWith('url')) continue;
        const v = rgba(c);
        if (v.a < 0.3) continue;
        const h = hsl(v);
        if (h.s < 0.25 || h.l < 0.12 || h.l > 0.92) continue;
        const k = Math.round(h.h / 24) % 15;
        hues.set(k, (hues.get(k) || 0) + 1);
      }
    }
  }
  const chartCount = [...B.querySelectorAll('svg')].filter(s => {
    if (s.parentElement && s.parentElement.closest('svg')) return false;
    const r = s.getBoundingClientRect();
    return r.width >= 200 && r.height >= 80 && s.querySelectorAll('path, rect, line, polyline, circle').length >= 6 && shown(s);
  }).length;

  // 7. placeholder data
  const text = B.innerText || '';
  const placeholders = [...new Set((text.match(/\b(John|Jane) Doe\b|\bAcme( Inc| Corp)?\b|\bLorem ipsum\b|\bexample\.com\b|\bUser Name\b|\bFirstname Lastname\b|\b123 Main St\b|\bfoo(bar)?\b/gi) || []).map(s => s.toLowerCase()))];

  // 8. type: sizes, weights, families, contrast
  const sizes = new Map();
  const weights = new Set();
  const families = new Set();
  let tiny = 0;
  const tinySamples = [];
  let minContrast = null;
  let worst = null;
  for (const t of textBoxes) {
    const len = t.text.length;
    const size = Math.round(parseFloat(t.cs.fontSize));
    sizes.set(size, (sizes.get(size) || 0) + len);
    if (len >= 3) {
      weights.add(+t.cs.fontWeight);
      families.add(t.cs.fontFamily.split(',')[0].replace(/["']/g, '').trim().toLowerCase());
      if (size < 11) {
        tiny++;
        if (tinySamples.length < 4) tinySamples.push(`${t.text.slice(0, 24)} ${size}px`);
      }
    }
    if (len >= 3 && size >= 11 && !t.el.closest('a[href^="#"][aria-hidden]')) {
      const ground = groundOf(t.el);
      const fg = rgba(t.cs.color);
      if (fg.a > 0.05 && !t.el.closest('[style*="gradient"]')) {
        const c = contrast(over(fg, ground), ground);
        if (minContrast === null || c < minContrast) {
          minContrast = c;
          worst = `${t.text.slice(0, 24)} (${hex(over(fg, ground))} on ${hex(ground)})`;
        }
      }
    }
  }
  // Source text (code, a log, a diff, a file shown as it is) is set small and in the mono face on purpose, so it is left out of the
  // shares of small and of mono type: they judge the interface, not what the interface shows.
  const isSource = el => !!el.closest('pre, [data-kit="CodeBlock"], [data-kit="LogViewer"], [data-kit="DiffView"], [data-source]');
  let uiChars = 0;
  let uiSmall = 0;
  for (const t of textBoxes) {
    if (isSource(t.el)) continue;
    uiChars += t.text.length;
    if (Math.round(parseFloat(t.cs.fontSize)) < 13) uiSmall += t.text.length;
  }
  const under13 = uiChars ? uiSmall / uiChars : 0;
  const bodySize = [...sizes.entries()].sort((a, b) => b[1] - a[1])[0];
  const sizeList = [...sizes.entries()].filter(([, c]) => c >= 3).map(([s]) => s).sort((a, b) => a - b);
  const h1 = [...B.querySelectorAll('h1')].find(el => shown(el));

  // 8b. facts that check_ui.mjs reads in screen mode and that are not measures: the heading ladder and how many solid
  // buttons the screen has (a dialog's own buttons are another task, so they are not counted)
  const headings = [...B.querySelectorAll('h1, h2, h3')].filter(el => shown(el)).slice(0, 40).map(el => ({ level: Number(el.tagName[1]), size: Math.round(parseFloat(getComputedStyle(el).fontSize)) }));
  let monoChars = 0;
  let allChars = 0;
  for (const t of textBoxes) {
    if (isSource(t.el)) continue;
    allChars += t.text.length;
    if (/mono|courier|consolas|menlo|monaco/i.test((t.cs.fontFamily.split(',')[0] || ''))) monoChars += t.text.length;
  }
  let solidButtons = 0;
  for (const el of B.querySelectorAll('button, a[href], [role="button"]')) {
    if (!shown(el) || el.closest('[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"], [inert], [aria-hidden="true"]')) continue;
    const r = el.getBoundingClientRect();
    if (r.height < 24 || r.width < 40) continue;
    const bg = rgba(getComputedStyle(el).backgroundColor);
    if (bg.a >= 0.9 && contrast(bg, groundOf(el.parentElement || B)) >= 2.5) solidButtons++;
  }

  // 9. spacing on the 4px scale
  let onScale = 0;
  let counted = 0;
  for (const el of all.slice(0, 3000)) {
    const cs = getComputedStyle(el);
    if (cs.display === 'none') continue;
    for (const prop of ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'rowGap', 'columnGap']) {
      const v = parseFloat(cs[prop]);
      if (!(v >= 3)) continue;
      counted++;
      if (Math.abs(v / 4 - Math.round(v / 4)) < 0.02) onScale++;
    }
  }

  // 10. motion: durations and easings written in the styles
  const durations = new Set();
  const easings = new Set();
  for (const el of all) {
    const cs = getComputedStyle(el);
    for (const prop of ['transitionDuration', 'animationDuration']) {
      for (const part of cs[prop].split(',')) {
        const v = parseFloat(part) * (/ms$/.test(part.trim()) ? 1 : 1000);
        if (v > 0) durations.add(Math.round(v));
      }
    }
    if (cs.transitionDuration !== '0s') for (const part of cs.transitionTimingFunction.split(/,(?![^(]*\))/)) easings.add(part.trim());
  }

  // 11. left edges shared by three or more text blocks
  const edgeCount = new Map();
  for (const t of textBoxes) edgeCount.set(Math.round(t.r.left / 2) * 2, (edgeCount.get(Math.round(t.r.left / 2) * 2) || 0) + 1);
  const leftEdges = [...edgeCount.values()].filter(n => n >= 3).length;

  const num = v => (v === null || v === undefined || Number.isNaN(v) ? null : Math.round(v * 100) / 100);
  const measures = {
    'type.h1Size': h1 ? Math.round(parseFloat(getComputedStyle(h1).fontSize)) : null,
    'type.sizeCount': sizeList.length || null,
    'type.bodySize': bodySize ? bodySize[0] : null,
    'type.figureMax': figures.length ? Math.max(...figures.map(f => f.size)) : null,
    'type.weightCount': weights.size || null,
    'type.tinyCount': tiny,
    'type.under13Share': num(under13),
    'type.fontFamilyCount': families.size || null,
    'type.tabularShare': figures.length ? num(figures.filter(f => f.tabular).length / figures.length) : null,
    'colour.colouredShare': null,
    'colour.chartHueCount': chartCount ? hues.size : null,
    'colour.minTextContrast': minContrast,
    'colour.borderContrastMedian': num(median(borderContrasts)),
    'colour.surfaceToneCount': tones.size || null,
    'space.cardGap': gaps.length ? median(gaps) : null,
    'space.cardPadding': insets.length ? median(insets) : null,
    'space.gutterCount': gaps.length ? gutterCount : null,
    'space.onScaleShare': counted ? num(onScale / counted) : null,
    'density.controlHeight': median(controls),
    'density.rowHeight': median(rows.map(r => r.h)),
    'density.rowsVisible': rows.length ? rows.filter(r => r.top < H).length : null,
    'depth.heavyShadows': heavyShadows,
    'depth.softShadows': softShadows,
    'depth.heavyBorders': heavyBorders,
    'depth.maxNesting': panels.length ? maxNesting : null,
    'alignment.leftEdges': textBoxes.length ? leftEdges : null,
    'alignment.raggedRows': ragged.length,
    'alignment.voids': voids.length,
    'alignment.canvasLeft': canvas ? canvas.left : null,
    'alignment.canvasRight': canvas ? canvas.right : null,
    'chrome.sidebarWidth': sidebar ? sidebar.w : null,
    'chrome.topbarHeight': topbar ? topbar.h : null,
    'chrome.sidebarPhoneShare': sidebar ? sidebar.share : null,
    'chrome.chromeShare': num(((sidebar ? sidebar.w * Math.min(sidebar.h, H) : 0) + (topbar ? (topbar.w - (sidebar ? sidebar.w : 0)) * topbar.h : 0)) / (W * H)),
    'shape.radiusCount': panels.length ? radiusCount : null,
    'layout.panelCount': tops.length,
    'layout.firstScreenShare': tops.length >= 4 ? num(firstScreen / tops.length) : null,
    'icons.chips': chips.length,
    'icons.tiles': tiles,
    'numbers.cells': cells.length,
    'numbers.leftAligned': leftNums,
    'numbers.figures': figures.length,
    'content.placeholders': placeholders.length,
    'motion.maxDuration': durations.size ? Math.max(...durations) : null,
    'motion.durationCount': durations.size,
  };
  Object.assign(details, {
    viewport: { w: W, h: H },
    h1Left: h1 ? Math.round(titleLeft(h1)) : null,
    headings,
    monoShare: allChars ? Math.round((monoChars / allChars) * 100) / 100 : null,
    solidButtons,
    tops: tops.slice(0, 40).map(p => ({ left: p.left, right: p.right, top: p.top, bottom: p.bottom, ...(p.rowLeft !== undefined ? { rowLeft: p.rowLeft } : {}) })),
    dark,
    ground: hex(pageBg),
    sidebar,
    topbar,
    canvas,
    sizes: sizeList,
    weights: [...weights].sort((a, b) => a - b),
    families: [...families],
    tinySamples,
    worstContrast: worst,
    radii: [...radii.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6),
    gaps: gapValues,
    heavyShadowSamples: shadowSamples,
    heavyBorderSamples: borderSamples,
    glass,
    chartHues: hues.size,
    charts: chartCount,
    chipHues: chipHues.size,
    placeholders,
    ragged: ragged.slice(0, 6),
    voids: voids.slice(0, 4),
    firstScreen,
    panels: tops.length,
    durations: [...durations].sort((a, b) => a - b),
    easings: [...easings],
  });
  return { measures, details };
}

// ----------------------------------------------------------------------------- the pixel colour share
/* Runs inside the page: the share of a screenshot's pixels that are strongly coloured (saturated, neither
   near-black nor near-white). Pale tints barely count. */
export async function colourShareInPage(dataUrl) {
  const img = new Image();
  img.src = dataUrl;
  await img.decode();
  const w = 240;
  const h = Math.max(1, Math.round((240 * img.height) / img.width));
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(img, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data;
  let n = 0;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
    const s = mx === mn ? 0 : l > 0.5 ? (mx - mn) / (2 - mx - mn) : (mx - mn) / (mx + mn);
    if (s >= 0.4 && l >= 0.18 && l <= 0.82) n++;
  }
  return Math.round((n / (w * h)) * 1000) / 1000;
}

// ------------------------------------------------------------------------------------ the quality bar
/** Sets the measures beside the ranges. `context` is { dark, width, shell }. Returns { warnings, skipped }. */
export function evaluate(measures, bar, context) {
  const warnings = [];
  const skipped = [];
  const phone = context.width < 600;
  const desktop = context.width >= 1100;
  for (const range of bar.ranges || []) {
    const applies = String(range.appliesTo || 'all');
    const fits =
      applies === 'all' ||
      (applies === 'light' && !context.dark) ||
      (applies === 'dark' && context.dark) ||
      (applies === 'phone' && phone) ||
      (applies === 'desktop' && desktop) ||
      (applies.startsWith('shell:') && context.shell && applies.slice(6).split(',').includes(context.shell));
    if (!fits) continue;
    const value = measures[range.measure];
    if (value === null || value === undefined) {
      skipped.push(range.id);
      continue;
    }
    const low = range.min !== undefined && value < range.min;
    const high = range.max !== undefined && value > range.max;
    if (!low && !high) continue;
    const span = range.min !== undefined && range.max !== undefined
      ? (range.min === range.max ? `${range.min}` : `${range.min} to ${range.max}`)
      : range.min !== undefined ? `at least ${range.min}` : `at most ${range.max}`;
    const unit = range.unit === 'px' ? 'px' : '';
    warnings.push({
      id: range.id,
      area: range.area,
      measure: range.measure,
      value,
      band: [range.min ?? null, range.max ?? null],
      median: range.median ?? null,
      message: range.basis === 'study'
        ? `${range.measure} is ${value}${unit}; good app screens usually sit at ${span}${range.median !== undefined ? ` (median ${range.median})` : ''}.`
        : `${range.measure} is ${value}${unit}; it should be ${span}.`,
      basis: range.basis,
      source: range.source,
    });
  }
  return { warnings, skipped };
}

// ------------------------------------------------------------------------------------------ the browser
export function resolvePlaywright(extraRoots = []) {
  const found = [];
  const global = spawnSync('npm', ['root', '-g'], { encoding: 'utf8' });
  const globalRoot = global.status === 0 ? global.stdout.trim() : null;
  const roots = [...extraRoots, process.cwd(), process.env.PLAYWRIGHT_MODULE, globalRoot && path.dirname(globalRoot), globalRoot && path.join(globalRoot, '@playwright', 'cli')].filter(Boolean);
  for (const root of roots) {
    for (const name of ['playwright', '@playwright/test', 'playwright-core']) {
      try {
        const require = createRequire(path.join(root, 'noop.js'));
        return require(require.resolve(name, { paths: [root] }));
      } catch {
        found.push(`${name} in ${root}`);
      }
    }
  }
  return null;
}

export async function measureScreen({ target, width = 1440, height = 900, theme = 'light', chrome, project, click } = {}) {
  const playwright = resolvePlaywright(project ? [project] : []);
  if (!playwright) {
    const error = new Error('Playwright is not installed here. Set it up first (setup-chimp lists the tools); this script never installs it.');
    error.code = 'NO_PLAYWRIGHT';
    throw error;
  }
  let browser;
  try {
    browser = await playwright.chromium.launch({ headless: true, executablePath: chrome || process.env.CHROME_PATH || undefined });
  } catch (cause) {
    const error = new Error(`Chromium could not start: ${String(cause.message).split('\n')[0]}. Install a browser for Playwright first; this script never installs one.`);
    error.code = 'NO_BROWSER';
    throw error;
  }
  try {
    const context = await browser.newContext({ viewport: { width, height }, colorScheme: theme });
    const page = await context.newPage();
    const url = /^[a-z]+:\/\//i.test(target) ? target : pathToFileURL(path.resolve(target)).href;
    await page.goto(url, { waitUntil: 'load' });
    if (click) {
      await page.click(click, { timeout: 10000 });
      await page.waitForLoadState('load');
    }
    await page.evaluate(() => document.fonts && document.fonts.ready);
    await page.waitForTimeout(click ? 400 : 150);
    const { measures, details } = await page.evaluate(measureInPage);
    const shot = await page.screenshot({ type: 'png' });
    measures['colour.colouredShare'] = await page.evaluate(colourShareInPage, `data:image/png;base64,${shot.toString('base64')}`);
    return { url, width, height, theme, measures, details };
  } finally {
    await browser.close();
  }
}

// ----------------------------------------------------------------------------------------------- the CLI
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

async function main() {
  const { flags, positional } = parseArgs(process.argv.slice(2));
  if (flags.list) {
    for (const [id, [unit, what]] of Object.entries(MEASURES)) console.log(`${id}\t${unit}\t${what}`);
    return 0;
  }
  if (flags.snippet) {
    console.log(`(${measureInPage.toString()})()`);
    return 0;
  }
  if (!positional[0]) {
    console.error('usage: measure.mjs <url | file.html> [--width 1440] [--height 900] [--theme light|dark] [--click selector] [--bar quality-bar.json] [--shell id] [--chrome path] [--text]');
    return 2;
  }
  const width = Number(flags.width || 1440);
  const height = Number(flags.height || 900);
  const theme = flags.theme === 'dark' ? 'dark' : 'light';
  if (!(width >= 200 && width <= 4000 && height >= 200 && height <= 4000)) {
    console.error('measure: --width and --height are pixel sizes from 200 to 4000');
    return 2;
  }
  const barFile = typeof flags.bar === 'string' ? flags.bar : [path.join(HERE, '..', 'quality-bar.json'), path.join(HERE, 'quality-bar.json'), path.join(HERE, '..', 'assets', 'quality-bar.json')].find(f => fs.existsSync(f));
  let bar = { ranges: [] };
  if (barFile) {
    try {
      bar = JSON.parse(fs.readFileSync(barFile, 'utf8'));
    } catch (error) {
      console.error(`measure: cannot read ${barFile}: ${error.message}`);
      return 2;
    }
  }
  let result;
  try {
    result = await measureScreen({ target: positional[0], width, height, theme, chrome: typeof flags.chrome === 'string' ? flags.chrome : undefined, click: typeof flags.click === 'string' ? flags.click : undefined });
  } catch (error) {
    console.error(`measure: ${error.message}`);
    return error.code === 'NO_PLAYWRIGHT' || error.code === 'NO_BROWSER' ? 3 : 2;
  }
  const { warnings, skipped } = evaluate(result.measures, bar, { dark: result.details.dark, width, shell: typeof flags.shell === 'string' ? flags.shell : null });
  const out = { url: result.url, width, height, theme, dark: result.details.dark, bar: barFile || null, measures: result.measures, warnings, skipped, details: result.details };
  if (flags.text) {
    for (const [id, value] of Object.entries(result.measures)) console.log(`${id.padEnd(30)} ${value === null ? '-' : value}`);
    for (const w of warnings) console.log(`WARN ${w.id}: ${w.message}`);
  } else {
    console.log(JSON.stringify(out, null, 2));
  }
  return 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  process.exit(await main());
}
