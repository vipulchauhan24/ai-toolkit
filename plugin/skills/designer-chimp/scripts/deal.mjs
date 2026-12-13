#!/usr/bin/env node
/*
  deal.mjs - deals the look of a product: its style, palette, fonts, corner radius, density and shell, from options
  that fit the product's kind, with a history so two products differ.

    node deal.mjs --kind <kind> [--brief "<one line about the product>"] [--theme light|dark|either]
         [--screens overview,list,settings] [--options 3] [--seed <number>] [--project <dir>] [--history <file>]
        deals the options and writes <project>/.agent/kit/deal.json. Prints each option on a few lines.
    node deal.mjs --pick <n> [--project <dir>] [--history <file>]
        makes option n the product's look: writes <project>/styles/kit/tokens.css (the dealt colours for both
        themes, the fonts, the radius, the density) and records the part ids in the history.
    node deal.mjs --list kinds|styles|palettes|fonts|radius
    node deal.mjs --write-default-tokens     kit maintenance: regenerates tokens/roles.css from the default palette

  The options differ in style where the kind has more than one, and always in palette and fonts. A part used in a
  recent deal, in this project or in any project on this machine, is dealt last, and a shell, density and radius that
  a recent deal had together are not dealt together again while the style offers another. The history across projects is
  one file (~/.ai-toolkit/deal-history.json, or --history) and holds only part ids, never a brief or a name.

  Exit 0 done, 2 bad arguments or no deal to pick from.
  Standard library only. Node.js 22 or newer.
*/
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { deriveRoles, rolesToCss, warmth } from './lib/palette.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SCREENS = ['overview', 'analytics', 'list', 'detail', 'settings', 'wallet', 'builder', 'inbox', 'home', 'report'];
const RECENT = 12; // deals of the global history that count as recent
const KEEP = 200;

// ------------------------------------------------------------------------------------------------ data
export function findKit(flag) {
  const candidates = [flag, path.join(HERE, '..'), path.join(HERE, '..', 'assets', 'kit')].filter(Boolean);
  const found = candidates.find(dir => fs.existsSync(path.join(dir, 'kinds.json')) && fs.existsSync(path.join(dir, 'tokens', 'palettes.json')));
  if (!found) throw new Error(`cannot find the kit data (looked in ${candidates.join(', ')})`);
  return found;
}

export function loadData(kit) {
  const read = f => JSON.parse(fs.readFileSync(path.join(kit, f), 'utf8'));
  return {
    kit,
    kinds: read('kinds.json'),
    styles: read('tokens/styles.json').styles,
    palettes: read('tokens/palettes.json').palettes,
    fonts: read('tokens/type.json').pairings,
    radius: read('tokens/radius.json').sets,
    density: fs.readFileSync(path.join(kit, 'tokens', 'density.css'), 'utf8'),
  };
}

// ------------------------------------------------------------------------------------------------- random
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Parts sorted by how recently they were used, fewest first, ties broken at random. */
function ranked(ids, used, random) {
  return ids.map(id => ({ id, n: used.filter(u => u === id).length, r: random() })).sort((a, b) => a.n - b.n || a.r - b.r).map(x => x.id);
}

// ----------------------------------------------------------------------------------------------- history
const readJson = (file, fallback) => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
};

function writeJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
}

const globalHistoryFile = flag => flag || path.join(os.homedir(), '.ai-toolkit', 'deal-history.json');
const projectHistoryFile = project => path.join(project, '.agent', 'kit', 'history.json');
const dealFile = project => path.join(project, '.agent', 'kit', 'deal.json');
const tokensFile = project => path.join(project, 'styles', 'kit', 'tokens.css');

/** The part ids of recent deals: the last RECENT of the global history and every deal of this project. */
function recentParts(globalFile, project) {
  const g = readJson(globalFile, { deals: [] }).deals.slice(-RECENT);
  const p = readJson(projectHistoryFile(project), { deals: [] }).deals;
  const all = [...g, ...p];
  const pick = key => all.map(d => d[key]).filter(Boolean);
  // the frame is what a shell, a density and a corner radius make together: two products may not share one
  const frame = all.filter(d => d.shell && d.density && d.radius).map(d => frameId(d.shell, d.density, d.radius));
  return { style: pick('style'), palette: pick('palette'), font: pick('font'), radius: pick('radius'), shell: pick('shell'), frame };
}

// -------------------------------------------------------------------------------------------------- deal
const frameId = (shell, density, radius) => `${shell}|${density}|${radius}`;
const radiusPool = card => (card <= 8 ? ['sharp', 'soft'] : card <= 14 ? ['soft', 'round'] : ['round']);

export function dealOptions({ data, kind, theme = 'either', screens = [], count = 3, random, used }) {
  const kindInfo = data.kinds.kinds[kind];
  if (!kindInfo) throw new Error(`unknown kind "${kind}": ${Object.keys(data.kinds.kinds).join(', ')}`);
  const styleById = Object.fromEntries(data.styles.map(s => [s.id, s]));
  let pool = kindInfo.styles.filter(id => theme === 'either' || styleById[id].theme === theme);
  if (!pool.length) pool = data.styles.filter(s => theme === 'either' || s.theme === theme).map(s => s.id);
  const paletteIds = data.palettes.filter(p => p.suits.includes(kind)).map(p => p.id);

  const styleOrder = ranked(pool, used.style, random);
  const paletteOrder = ranked(paletteIds, used.palette, random);
  const fontOrder = ranked(data.fonts.map(f => f.id), used.font, random);

  const options = [];
  for (let i = 0; i < count; i++) {
    const style = styleById[styleOrder[i % styleOrder.length]];
    const palette = data.palettes.find(p => p.id === paletteOrder[i % paletteOrder.length]);
    const font = data.fonts.find(f => f.id === fontOrder[i % fontOrder.length]);
    const radii = ranked(radiusPool(style.tokens.radius.card), used.radius, random);
    const shells = [style.shell, ...(style.shellAlternatives || [])];
    const drawn = random() < 0.25 && shells.length > 1 ? shells[1 + Math.floor(random() * (shells.length - 1))] : style.shell;
    const density = style.tokens.density === 'dense' ? 'compact' : 'comfortable';
    // the drawn shell with the best radius, unless a recent deal had that frame: then the next that none had
    const frames = [drawn, ...shells.filter(s => s !== drawn)].flatMap(shell => radii.map(radius => ({ shell, radius })));
    const { shell, radius } = frames.find(f => !(used.frame || []).includes(frameId(f.shell, density, f.radius))) || frames[0];
    const patterns = {};
    for (const screen of screens) {
      const fits = data.kinds.patterns.filter(p => p.screen === screen);
      const best = fits.filter(p => (p.kinds || []).includes(kind));
      const from = best.length ? best : fits;
      patterns[screen] = from.length ? from[Math.floor(random() * from.length)].id : null;
    }
    options.push({
      n: i + 1,
      style: style.id,
      theme: style.theme,
      shell,
      palette: palette.id,
      accent: palette.accent,
      warmth: warmth(palette.neutral),
      font: font.id,
      fonts: { sans: font.sans.family, mono: font.mono.family, packages: [font.sans.package, font.mono.package] },
      radius,
      density,
      primary: style.primary,
      colourBudget: style.colourBudget,
      signature: style.signature,
      face: style.identity[Math.floor(random() * style.identity.length)],
      patterns,
    });
  }
  return options;
}

// --------------------------------------------------------------------------------------- the token block
/** The declarations of the compact density block, to repeat under :root when a product starts compact. */
function compactDeclarations(css) {
  const m = css.match(/\[data-density="compact"\]\s*\{([^}]*)\}/);
  return m ? m[1].replace(/\/\*[^*]*\*\//g, '').split('\n').map(l => l.trim()).filter(Boolean) : [];
}

export function tokenBlock(option, data, { header = true } = {}) {
  const palette = data.palettes.find(p => p.id === option.palette);
  const font = data.fonts.find(f => f.id === option.font);
  const radius = data.radius.find(r => r.id === option.radius);
  const light = deriveRoles(palette, 'light', { primary: option.primary });
  const dark = deriveRoles(palette, 'dark', { primary: option.primary });
  const px = v => (v >= 999 ? '9999px' : `${v / 16}rem`);
  const lines = [];
  if (header) lines.push(`/* The dealt look of this product: style ${option.style}, palette ${option.palette}, fonts ${option.font}, radius ${option.radius}, density ${option.density}, shell ${option.shell}. Written by deal.mjs. */`);
  lines.push('@theme static {', rolesToCss(light));
  lines.push(`  --font-sans: ${font.sans.css};`, `  --font-mono: ${font.mono.css};`);
  lines.push(`  --radius-panel: ${px(radius.panel)};`, `  --radius-control: ${px(radius.control)};`, `  --radius-field: ${px(radius.field)};`, `  --radius-chip: ${px(radius.chip)};`, '}', '');
  lines.push(':root {', '  color-scheme: light;', '}', '');
  lines.push(':root[data-theme="dark"] {', '  color-scheme: dark;', rolesToCss(dark), '}');
  if (option.density === 'compact') lines.push('', ':root {', ...compactDeclarations(data.density).map(l => `  ${l}`), '}');
  return `${lines.join('\n')}\n`;
}

// -------------------------------------------------------------------------------------------------- CLI
function parseArgs(args) {
  const flags = {};
  for (let i = 0; i < args.length; i++) {
    if (!args[i].startsWith('--')) continue;
    const next = args[i + 1];
    flags[args[i].slice(2)] = next !== undefined && !next.startsWith('--') ? (i++, next) : true;
  }
  return flags;
}

function summary(option) {
  const lines = [
    `Option ${option.n}: ${option.style} (${option.theme}), shell ${option.shell}, density ${option.density}`,
    `  palette ${option.palette} (accent ${option.accent}, ${option.warmth} greys), fonts ${option.fonts.sans} with ${option.fonts.mono}, radius ${option.radius}`,
    `  colour budget: ${option.colourBudget}`,
    `  face: ${option.face}`,
  ];
  for (const [screen, pattern] of Object.entries(option.patterns)) lines.push(`  ${screen}: pattern ${pattern || 'none'}`);
  return lines.join('\n');
}

function fail(message) {
  console.error(`deal: ${message}`);
  return 2;
}

function main() {
  const flags = parseArgs(process.argv.slice(2));
  let data;
  try {
    data = loadData(findKit(typeof flags.kit === 'string' ? flags.kit : null));
  } catch (error) {
    return fail(error.message);
  }
  const project = path.resolve(typeof flags.project === 'string' ? flags.project : '.');
  const globalFile = globalHistoryFile(typeof flags.history === 'string' ? flags.history : null);

  if (flags.list) {
    const lists = {
      kinds: () => Object.entries(data.kinds.kinds).map(([k, v]) => `${k}\t${v.note}`),
      styles: () => data.styles.map(s => `${s.id}\t${s.theme}\t${s.name}`),
      palettes: () => data.palettes.map(p => `${p.id}\t${p.accent}\t${p.name}`),
      fonts: () => data.fonts.map(f => `${f.id}\t${f.sans.family} + ${f.mono.family}`),
      radius: () => data.radius.map(r => `${r.id}\tpanel ${r.panel}, control ${r.control}`),
    };
    if (!lists[flags.list]) return fail('--list takes kinds, styles, palettes, fonts or radius');
    console.log(lists[flags.list]().join('\n'));
    return 0;
  }

  if (flags['write-default-tokens']) {
    const palette = data.palettes.find(p => p.id === 'sheet-blue');
    const body = `/* The default colour roles of the kit, from the palette "${palette.id}". A dealt look (tokens.css) replaces them. Generated by deal.mjs --write-default-tokens; do not edit. */\n@theme static {\n  --color-*: initial;\n${rolesToCss(deriveRoles(palette, 'light'))}\n}\n\n:root {\n  color-scheme: light;\n}\n\n:root[data-theme="dark"] {\n  color-scheme: dark;\n${rolesToCss(deriveRoles(palette, 'dark'))}\n}\n`;
    fs.writeFileSync(path.join(data.kit, 'tokens', 'roles.css'), body);
    console.log('wrote tokens/roles.css');
    return 0;
  }

  if (flags.pick !== undefined) {
    const deal = readJson(dealFile(project), null);
    if (!deal) return fail(`no deal in ${dealFile(project)}: deal the options first`);
    const n = Number(flags.pick);
    const option = deal.options.find(o => o.n === n);
    if (!option) return fail(`--pick takes one of 1 to ${deal.options.length}`);
    fs.mkdirSync(path.dirname(tokensFile(project)), { recursive: true });
    const block = tokenBlock(option, data);
    fs.writeFileSync(tokensFile(project), block);
    deal.pick = n;
    deal.tokensHash = crypto.createHash('sha256').update(block).digest('hex').slice(0, 20); // check_ui.mjs --project tells an edited tokens.css
    writeJson(dealFile(project), deal);
    const record = { at: new Date().toISOString(), kind: deal.kind, style: option.style, palette: option.palette, font: option.font, radius: option.radius, density: option.density, shell: option.shell };
    for (const file of [projectHistoryFile(project), globalFile]) {
      const history = readJson(file, { version: 1, deals: [] });
      history.deals = [...history.deals, record].slice(-KEEP);
      try {
        writeJson(file, history);
      } catch (error) {
        console.error(`deal: could not write ${file}: ${error.message}`);
      }
    }
    console.log(`${summary(option)}\nwrote ${path.relative(project, tokensFile(project))}`);
    console.log(`next: install ${option.fonts.packages.join(' ')}; import them in the root layout; set data-density="${option.density}" on <html> only if you mean it (the tokens file already starts ${option.density}).`);
    return 0;
  }

  if (!flags.kind || flags.kind === true) return fail('--kind is required (see --list kinds)');
  const theme = typeof flags.theme === 'string' ? flags.theme : 'either';
  if (!['light', 'dark', 'either'].includes(theme)) return fail('--theme is light, dark or either');
  const count = flags.options === undefined ? 3 : Number(flags.options);
  if (!Number.isInteger(count) || count < 1 || count > 5) return fail('--options is a whole number from 1 to 5');
  const screens = typeof flags.screens === 'string' ? flags.screens.split(',').map(s => s.trim()).filter(Boolean) : [];
  const unknown = screens.filter(s => !SCREENS.includes(s));
  if (unknown.length) return fail(`unknown screens: ${unknown.join(', ')} (${SCREENS.join(', ')})`);
  const seed = flags.seed === undefined ? crypto.randomInt(1, 2 ** 31) : Number(flags.seed);
  if (!Number.isFinite(seed)) return fail('--seed is a number');

  let options;
  try {
    options = dealOptions({ data, kind: flags.kind, theme, screens, count, random: rng(seed), used: recentParts(globalFile, project) });
  } catch (error) {
    return fail(error.message);
  }
  writeJson(dealFile(project), { version: 1, dealt: new Date().toISOString(), seed, kind: flags.kind, brief: typeof flags.brief === 'string' ? flags.brief : '', theme, screens, options, pick: null });
  console.log(options.map(summary).join('\n\n'));
  console.log(`\nseed ${seed}. Pick one with: node deal.mjs --pick <n> --project ${project}`);
  return 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) process.exit(main());
