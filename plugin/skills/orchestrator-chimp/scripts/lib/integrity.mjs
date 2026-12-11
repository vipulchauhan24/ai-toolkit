// integrity.mjs - what `check_ui.mjs --project <dir>` checks without a browser: the kit's files in the project are the
// kit's files, the tokens are the dealt ones, and no screen holds a raw colour, size, radius, shadow or font.
//
//   kit-manifest   components/kit/kit.json is missing (add.mjs writes it)
//   kit-missing    a file the manifest lists is gone
//   kit-changed    a kit file was edited in the project: a need the variants do not cover is a new variant in the kit
//   kit-unlisted   a file in components/kit or styles/kit that add.mjs did not copy
//   tokens         styles/kit/tokens.css is missing or is not what `deal.mjs --pick` wrote
//   raw-value      a screen holds a raw value; the kit's roles and sizes cover every case
//
// Also a small command line, used by the kit's own test: node integrity.mjs --raw <dir> [--json]
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const MANIFEST = 'components/kit/kit.json';
export const TOKENS = 'styles/kit/tokens.css';
const MAX_RAW = 25;

export const HOW_KIT = {
  'kit-manifest': 'Add kit parts with `node add.mjs <part>`: it copies them and writes components/kit/kit.json.',
  'kit-missing': 'Add the file again with add.mjs, or take it out of the manifest if the part is no longer used.',
  'kit-changed': 'Put the file back with `add.mjs --force <part>`. A need the variants do not cover becomes a new variant or token in the kit, never an edit in one project.',
  'kit-unlisted': 'Components of the kit come from add.mjs. A new component of this product goes outside components/kit.',
  tokens: 'Deal the look and pick one: `node deal.mjs --kind <kind>`, then `node deal.mjs --pick <n>`. Do not edit styles/kit/tokens.css by hand.',
  'raw-value': "Use the kit's roles and sizes: bg-surface, text-text-muted, rounded-panel, text-body, h-(--control-h-md). A raw colour, size, radius, shadow or font has no place in a screen.",
};

/** The text of a file as the check reads it: Windows line endings made Unix ones, so a checkout does not change a hash. */
export const normalise = text => text.replace(/\r\n/g, '\n');

/** The short hash that add.mjs records for a file and deal.mjs records for the dealt tokens. */
export const hashOf = text => crypto.createHash('sha256').update(normalise(text)).digest('hex').slice(0, 20);

// What a component or a screen must not hold. The tokens switch Tailwind's default colours, text sizes, radii and shadows
// off, and this catches what is left.
export const BANNED = [
  [/(?<![\w&/-])#[0-9a-fA-F]{3,8}\b/g, 'a hex colour'],
  [/\b(?:rgb|rgba|hsl|hsla|oklch|oklab)\(/g, 'a colour function'],
  [/\b(?:bg|text|border|ring|outline|fill|stroke|from|to|via|divide|decoration|accent|caret)-(?:red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|slate|gray|zinc|neutral|stone|black|white)\b/g, 'a Tailwind palette colour'],
  [/\btext-(?:xs|sm|base|lg|xl|[2-9]xl)\b/g, 'a Tailwind text size'],
  [/\brounded(?:-[a-z]+)?-(?:xs|sm|md|lg|xl|2xl|3xl|4xl)\b|\brounded-(?:xs|sm|md|lg|xl|2xl|3xl|4xl)\b/g, 'a Tailwind radius'],
  [/\bshadow-(?:xs|sm|md|lg|xl|2xl)\b/g, 'a Tailwind shadow'],
  [/-\[[0-9.]+(?:px|rem|em|%|vh|vw|dvh)\]/g, 'an arbitrary size'],
  // a style that only sets a custom property hands a runtime number to the stylesheet (a dragged width): allowed
  [/\bstyle=\{\{(?!\s*["']--)/g, 'an inline style'],
  [/\bfont-(?:bold|black|thin|light|extrabold)\b/g, 'a font weight outside regular, medium and semibold'],
];

/** The code of a file without its comments, with the line breaks kept so a finding names the right line. */
export const stripComments = text => text.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, m => m.replace(/[^\n]/g, ' '));

/** Every raw value in a source text: [{ line, what, match }]. */
export function scanRaw(text) {
  const code = stripComments(text);
  const found = [];
  for (const [pattern, what] of BANNED) {
    for (const m of code.matchAll(pattern)) found.push({ line: code.slice(0, m.index).split('\n').length, what, match: m[0] });
  }
  return found.sort((a, b) => a.line - b.line);
}

/** The files under a folder that match, as absolute paths, in order. Never goes into node_modules or a build folder. */
export function walk(dir, keep, skip = () => false) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (/^(node_modules|\.next|\.git|\.agent)$/.test(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (skip(full)) continue;
    if (entry.isDirectory()) out.push(...walk(full, keep, skip));
    else if (keep.test(entry.name)) out.push(full);
  }
  return out;
}

const posix = (project, file) => path.relative(project, file).split(path.sep).join('/');
const read = file => fs.readFileSync(file, 'utf8');

/** Checks a project folder. Returns [{ level, check, where, what }]. */
export function checkIntegrity(project) {
  const faults = [];
  const add = (level, check, where, what) => faults.push({ level, check, where, what });

  // 1. the kit's files are the kit's files
  const manifestFile = path.join(project, MANIFEST);
  let listed = {};
  if (!fs.existsSync(manifestFile)) {
    add('FAIL', 'kit-manifest', MANIFEST, 'is missing: the parts of the kit in this project were not added with add.mjs');
  } else {
    try {
      listed = JSON.parse(read(manifestFile)).files || {};
    } catch {
      add('FAIL', 'kit-manifest', MANIFEST, 'is not valid JSON');
    }
    for (const [rel, want] of Object.entries(listed)) {
      const file = path.join(project, rel);
      if (!fs.existsSync(file)) add('FAIL', 'kit-missing', rel, 'is listed in the kit manifest but is not in the project');
      else if (hashOf(read(file)) !== want) add('FAIL', 'kit-changed', rel, 'was edited in the project; kit files are used as they are');
    }
    const here = [...walk(path.join(project, 'components', 'kit'), /\.(tsx?|css)$/), ...walk(path.join(project, 'styles', 'kit'), /\.css$/)];
    for (const file of here) {
      const rel = posix(project, file);
      if (rel !== TOKENS && !(rel in listed)) add('FAIL', 'kit-unlisted', rel, 'is in a kit folder but add.mjs did not put it there');
    }
  }

  // 2. the tokens are the dealt ones: deal.mjs --pick wrote the file and recorded its hash
  const tokensFile = path.join(project, TOKENS);
  const dealFile = path.join(project, '.agent', 'kit', 'deal.json');
  if (!fs.existsSync(tokensFile)) {
    add('FAIL', 'tokens', TOKENS, 'is missing: no look has been dealt and picked for this product');
  } else if (!fs.existsSync(dealFile)) {
    add('WARN', 'tokens', TOKENS, 'cannot be compared with the dealt look: .agent/kit/deal.json is missing');
  } else {
    let deal = null;
    try {
      deal = JSON.parse(read(dealFile));
    } catch {
      // handled below
    }
    if (!deal || typeof deal.tokensHash !== 'string') add('WARN', 'tokens', TOKENS, 'cannot be compared with the dealt look: no look has been picked (deal.mjs --pick)');
    else if (hashOf(read(tokensFile)) !== deal.tokensHash) add('FAIL', 'tokens', TOKENS, 'is not what deal.mjs --pick wrote: it was edited, or another look was picked since');
  }

  // 3. no raw value in a screen: the project's own code, not the kit's files
  let raw = 0;
  const sources = ['app', 'src', 'pages', 'components', 'lib'].flatMap(dir => walk(path.join(project, dir), /\.(tsx?|jsx?|mjs)$/, full => posix(project, full) === 'components/kit'));
  for (const file of sources.filter(f => !/\.d\.ts$/.test(f))) {
    for (const f of scanRaw(read(file))) {
      raw++;
      if (raw <= MAX_RAW) add('FAIL', 'raw-value', `${posix(project, file)}:${f.line}`, `holds ${f.what}: ${f.match}`);
    }
  }
  if (raw > MAX_RAW) add('FAIL', 'raw-value', 'the project', `holds ${raw - MAX_RAW} more raw values`);
  return faults;
}

// ----------------------------------------------------------------------------------- the small command line
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const at = args.indexOf('--raw');
  if (at < 0 || !args[at + 1]) {
    console.error('usage: integrity.mjs --raw <folder> [--json]   lists the raw values in the .ts and .tsx files under a folder');
    process.exit(2);
  }
  const root = path.resolve(args[at + 1]);
  const problems = [];
  for (const file of walk(root, /\.tsx?$/)) {
    for (const f of scanRaw(read(file))) problems.push(`${path.relative(process.cwd(), file)}:${f.line}: ${f.what}: ${JSON.stringify(f.match)}`);
  }
  if (args.includes('--json')) console.log(JSON.stringify(problems));
  else console.log(problems.length ? problems.join('\n') : 'no raw values');
  process.exit(problems.length ? 1 : 0);
}
