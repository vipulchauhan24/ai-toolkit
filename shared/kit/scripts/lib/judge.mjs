// judge.mjs - the verdicts of check_ui.mjs in screen mode: the 23 app checks, the hierarchy rules, the shared edges and
// the speed budget. Pure functions of numbers (the measures and details that measure.mjs takes, the speed readings that
// check_ui.mjs takes), so they run anywhere and can be tested without a browser.
//
// The thresholds of the 23 app checks are written in quality-bar.md ("The app checks"); the hierarchy, edge and speed
// rules are this kit's own. A FAIL blocks the finish; a WARN is a prompt to look at the screenshot, never a block.

/** What to do about each fault, in one line. check_ui.mjs prints it under the fault. */
export const HOW_APP = {
  'sidebar-phone': 'Fold the sidebar below 1100px: a 48px bar with a menu button and the screen name (AppShell does it).',
  'unused-canvas': 'The content leaves a wide band empty at the right. Let the canvas fill the width, or use a Container with a named width.',
  'heavy-shadow': 'Cards on the page are flat: remove the shadow. Only what floats (a menu, a dialog) has one.',
  glass: 'Remove the blur behind panels. A surface is a plain fill.',
  'heavy-borders': 'Use border-border: a card edge sits at about 1.2:1 against its ground.',
  'radius-mix': 'Use the kit radii only (panel, control, field, chip): at most three on a screen.',
  'icon-chips': 'Do not put an icon in a tinted square or circle. Show the icon bare, or show the figure.',
  'icon-tiles': 'Do not repeat an icon in a neutral box down the screen. Use a bare icon or none.',
  'numeric-align': 'Right-align numbers in a table and flush with their header (text-right, tabular-nums).',
  tabular: 'Set figures in tabular numerals (tabular-nums) wherever they line up or update.',
  'rainbow-chart': 'A chart uses one hue, or at most four for real categories. Never a rainbow.',
  'colour-sprawl': 'Colour goes on data, not on chrome. Keep the coloured area to a few percent of the screen.',
  'placeholder-data': 'Replace the placeholder text with real, specific content for this product.',
  'tiny-text': 'Nothing under 11px; most text should be 13px or more.',
  'ragged-row': 'Cards in one row end on one bottom edge: balance them by content, or let the row stretch.',
  'below-fold': 'Put the first blocks on the first screen: fewer panels above, or a tighter header.',
  'panel-void': 'A card with a blank band inside: cut it to its content, or fill it with what belongs there.',
  'no-data-hue': 'A chart with no colour at all on the screen: give the data series its one hue.',
  'app-title-size': 'The title is a noun at about 24px, not a headline.',
  'kpi-size': 'A figure at 48px or more is a hero number. Use 24 to 32px.',
  'size-count': 'Use the type scale: four to nine sizes in all.',
  mono: 'Monospace is for IDs and figures, not for running text.',
  'solid-actions': 'One solid button per screen is the main action. Make the others secondary or ghost.',
  nesting: 'Boxes inside boxes inside boxes: take one level away. A panel holds content, not more panels.',
  'heading-scale': 'A lower heading level is smaller than the one above: h1 24px, h2 16px, h3 14px.',
  edges: 'The title and every row of blocks start on one left edge and end on one right edge: use one Container and one gap.',
  states: 'The screen should read ?state=empty, loading, error and filled and draw each: see the steps for building a screen.',
  'script-size': 'Load less script on the first screen: split heavy parts (charts, editors) and load them after the page.',
  'layout-shift': 'Reserve the space of images, fonts and late content, so nothing jumps while the page loads.',
  'long-task': 'A task longer than 200ms blocks the page. Split the work, or move it off the first load.',
};

/** Speed budgets. Ours: the sources name the idea, not the numbers. Gzipped script on the first load; the sum of layout shifts; the longest task. */
export const BUDGET = {
  scriptKb: { warn: 250, fail: 500 },
  layoutShift: { warn: 0.1, fail: 0.25 },
  longTaskMs: { warn: 200, fail: 600 },
};

const num = v => typeof v === 'number' && !Number.isNaN(v);
const pct = v => `${Math.round(v * 100)}%`;
const spread = list => Math.max(...list) - Math.min(...list);

/**
 * The 23 app checks and the hierarchy rules, from the measures and details of measure.mjs at one width.
 * Returns [{ level, check, where, what }].
 */
export function judgeApp(m, d, { width }) {
  const out = [];
  const add = (level, check, where, what) => out.push({ level, check, where, what });
  const phone = width < 600;

  // the shell
  if (phone && num(m['chrome.sidebarPhoneShare']) && m['chrome.sidebarPhoneShare'] > 0.3) {
    add('FAIL', 'sidebar-phone', 'the sidebar', `takes ${pct(m['chrome.sidebarPhoneShare'])} of a ${width}px screen`);
  }
  const canvas = d.canvas;
  if (width >= 1100 && canvas && canvas.right > Math.max(120, width * 0.1) && canvas.right > canvas.left + 80) {
    add('WARN', 'unused-canvas', 'the canvas', `leaves ${canvas.right}px empty at the right, ${canvas.left}px at the left`);
  }

  // depth and shape
  if (m['depth.heavyShadows'] >= 1) add('FAIL', 'heavy-shadow', `${m['depth.heavyShadows']} panel(s)`, `have a shadow heavy enough to float: ${(d.heavyShadowSamples || []).join('; ')}`);
  if (d.glass > 0) add('FAIL', 'glass', `${d.glass} panel(s)`, 'blur what is behind them');
  if (m['depth.heavyBorders'] >= 3) add('WARN', 'heavy-borders', `${m['depth.heavyBorders']} panels`, `have a dark border: ${(d.heavyBorderSamples || []).join('; ')}`);
  if (m['shape.radiusCount'] > 3) add('WARN', 'radius-mix', 'the panels', `use ${m['shape.radiusCount']} different corner radii`);

  // icons and figures
  if (m['icons.chips'] >= 3) add(d.chipHues >= 2 ? 'FAIL' : 'WARN', 'icon-chips', `${m['icons.chips']} icons`, `sit in tinted squares or circles, in ${d.chipHues} hue(s)`);
  if (m['icons.tiles'] >= 4) add('WARN', 'icon-tiles', `${m['icons.tiles']} icons`, 'repeat in neutral boxes down the screen');
  if (m['numbers.cells'] >= 6 && m['numbers.leftAligned'] / m['numbers.cells'] >= 0.5) {
    add('WARN', 'numeric-align', 'the table', `${m['numbers.leftAligned']} of ${m['numbers.cells']} numeric cells are aligned left`);
  }
  if (m['numbers.figures'] >= 6 && num(m['type.tabularShare']) && m['type.tabularShare'] < 0.5) {
    add('WARN', 'tabular', 'the figures', `${pct(m['type.tabularShare'])} of ${m['numbers.figures']} figures are in tabular numerals`);
  }

  // colour
  if (num(m['colour.chartHueCount']) && m['colour.chartHueCount'] > 4) {
    add(m['colour.chartHueCount'] > 6 ? 'FAIL' : 'WARN', 'rainbow-chart', 'the chart', `uses ${m['colour.chartHueCount']} different hues`);
  }
  if (num(m['colour.colouredShare']) && m['colour.colouredShare'] > 0.12) add('WARN', 'colour-sprawl', 'the screen', `is ${pct(m['colour.colouredShare'])} strong colour`);
  if (d.charts >= 1 && m['colour.chartHueCount'] === 0 && num(m['colour.colouredShare']) && m['colour.colouredShare'] < 0.002 && width >= 1100) {
    add('WARN', 'no-data-hue', 'the chart', 'has no colour on the whole screen');
  }

  // content
  if (m['content.placeholders'] > 0) add('FAIL', 'placeholder-data', `${m['content.placeholders']} string(s)`, `are placeholder text: ${(d.placeholders || []).slice(0, 4).join(', ')}`);

  // type
  if (m['type.tinyCount'] > 2) add('FAIL', 'tiny-text', `${m['type.tinyCount']} blocks`, 'are set under 11px');
  else if (num(m['type.under13Share']) && m['type.under13Share'] > 0.45) add('WARN', 'tiny-text', 'the screen', `sets ${pct(m['type.under13Share'])} of its text under 13px`);
  if (num(m['type.h1Size']) && m['type.h1Size'] > (phone ? 28 : 34)) add('WARN', 'app-title-size', 'the title', `is ${m['type.h1Size']}px`);
  if (num(m['type.figureMax']) && m['type.figureMax'] >= 48) add('WARN', 'kpi-size', 'the largest figure', `is ${m['type.figureMax']}px`);
  if (m['type.sizeCount'] > 10) add('WARN', 'size-count', 'the type', `uses ${m['type.sizeCount']} font sizes`);
  if (num(d.monoShare) && d.monoShare > 0.15) add('WARN', 'mono', 'the text', `is ${pct(d.monoShare)} monospace`);

  // alignment
  if (m['alignment.raggedRows'] >= 1) add('WARN', 'ragged-row', `${m['alignment.raggedRows']} row(s)`, 'of cards end at different heights');
  if (width >= 1100 && m['layout.panelCount'] >= 4 && num(m['layout.firstScreenShare']) && m['layout.firstScreenShare'] < 0.5) {
    add('WARN', 'below-fold', 'the panels', `only ${pct(m['layout.firstScreenShare'])} start on the first screen`);
  }
  if (width >= 1100 && m['alignment.voids'] >= 1) add('WARN', 'panel-void', `${m['alignment.voids']} card(s)`, 'have a blank band inside');

  // hierarchy and restraint
  if (d.solidButtons > 1) add('WARN', 'solid-actions', `${d.solidButtons} buttons`, 'are solid: a screen has one main action');
  if (m['depth.maxNesting'] > 2) add('WARN', 'nesting', 'the panels', `are nested ${m['depth.maxNesting']} deep: at most two`);
  const first = level => (d.headings || []).find(h => h.level === level);
  const [h1, h2, h3] = [first(1), first(2), first(3)];
  if (h1 && h2 && h2.size >= h1.size) add('WARN', 'heading-scale', 'the headings', `h2 is ${h2.size}px and h1 is ${h1.size}px: h2 must be smaller`);
  if (h2 && h3 && h3.size > h2.size) add('WARN', 'heading-scale', 'the headings', `h3 is ${h3.size}px and h2 is ${h2.size}px: h3 must not be larger`);

  // one left edge and one right edge, from the title to the last row of blocks
  const tops = d.tops || [];
  if (tops.length >= 2) {
    const rows = [];
    for (const p of [...tops].sort((a, b) => a.top - b.top || a.left - b.left)) {
      const row = rows.find(r => Math.abs(r.top - p.top) <= 8);
      if (row) row.items.push(p);
      else rows.push({ top: p.top, items: [p] });
    }
    const box = r => ({ left: Math.min(...r.items.map(i => i.rowLeft ?? i.left)), right: Math.max(...r.items.map(i => i.right)) });
    const spans = rows.map(box);
    const widest = Math.max(...spans.map(s => s.right - s.left));
    const lefts = spans.map(s => s.left);
    if (num(d.h1Left)) lefts.push(d.h1Left);
    // a block narrower than 60% of the widest is a narrow block and need not reach the right edge
    const rights = spans.filter(s => s.right - s.left >= widest * 0.6).map(s => s.right);
    if (lefts.length >= 2 && spread(lefts) > 2) add('WARN', 'edges', 'the blocks', `start at left edges ${[...new Set(lefts.map(Math.round))].join(', ')}px`);
    if (rights.length >= 2 && spread(rights) > 2) add('WARN', 'edges', 'the blocks', `end at right edges ${[...new Set(rights.map(Math.round))].join(', ')}px`);
  }
  return out;
}

/** The speed budget, from readings: gzipped script bytes, the sum of layout shifts and the longest task in ms. */
export function judgeSpeed({ scriptBytes, layoutShift, longTasks }) {
  const out = [];
  const add = (level, check, what) => out.push({ level, check, where: 'the first load', what });
  const kb = Math.round(scriptBytes / 1024);
  if (kb >= BUDGET.scriptKb.fail) add('FAIL', 'script-size', `loads ${kb} KB of script, gzipped: over ${BUDGET.scriptKb.fail} KB`);
  else if (kb >= BUDGET.scriptKb.warn) add('WARN', 'script-size', `loads ${kb} KB of script, gzipped: over ${BUDGET.scriptKb.warn} KB`);
  const shift = Math.round(layoutShift * 1000) / 1000;
  if (shift >= BUDGET.layoutShift.fail) add('FAIL', 'layout-shift', `shifts ${shift} while loading: over ${BUDGET.layoutShift.fail}`);
  else if (shift >= BUDGET.layoutShift.warn) add('WARN', 'layout-shift', `shifts ${shift} while loading: over ${BUDGET.layoutShift.warn}`);
  const longest = longTasks.length ? Math.max(...longTasks) : 0;
  if (longest >= BUDGET.longTaskMs.fail) add('FAIL', 'long-task', `has a ${longest}ms task: over ${BUDGET.longTaskMs.fail}ms`);
  else if (longest >= BUDGET.longTaskMs.warn) add('WARN', 'long-task', `has a ${longest}ms task: over ${BUDGET.longTaskMs.warn}ms`);
  return out;
}
