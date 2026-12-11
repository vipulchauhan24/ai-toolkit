#!/usr/bin/env node
/*
  icons.mjs - real app marks and file-type icons for a project, as local SVG files.

    node icons.mjs list [--tag <tag>] [--files] [--json]      the curated marks (or file types) by short name
    node icons.mjs find <words> [--json]                       which curated marks or file types match the words
    node icons.mjs fetch <id> [<id> ...] --out <dir> [--ext pdf,ts] [--cache <dir>] [--json]

  An id is a curated short name from `list`: an app (slack, google-drive, quickbooks) or a file type (pdf, docx).
  --ext adds the file type of each extension. Each icon is written to <dir>/<id>.svg with its own colours, cropped to
  its drawing, and <dir>/credits.json records its set, version and licence (merged with what is there). Point
  IntegrationRow's `mark` or TreeView's `icon` at the file. Nothing is fetched while the app runs.

  The marks come from three pinned sets on cdn.jsdelivr.net (see the kit's NOTICE.md): `logos` (full colour, CC0),
  `si` (one colour in the brand hex, CC0, only where `logos` has no colour mark) and `file` (file types, MIT). Downloads
  are cached in the system temp folder (or --cache), never inside --out. A brand mark is its owner's trademark: show it
  only to name a product the app really works with.

  Exit 0 done, 1 an icon could not be fetched (the rest are written), 2 bad arguments or an unknown id.
  Standard library only. Node.js 22 or newer.
*/
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CDN = 'https://cdn.jsdelivr.net/';

function findIndex() {
  const candidates = [path.join(HERE, '..', 'icons', 'index.json'), path.join(HERE, '..', 'assets', 'kit', 'icons', 'index.json')];
  const found = candidates.find(f => fs.existsSync(f));
  if (!found) throw new Error(`cannot find the icon list (looked in ${candidates.join(', ')})`);
  return JSON.parse(fs.readFileSync(found, 'utf8'));
}

const args = process.argv.slice(2);
const VALUE_FLAGS = new Set(['out', 'tag', 'ext', 'cache']);
const opt = name => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : null;
};
const has = name => args.includes(`--${name}`);
// the words after the command that are not flags or the values of flags
const positional = [];
for (let i = 1; i < args.length; i++) {
  if (!args[i].startsWith('--')) positional.push(args[i]);
  else if (VALUE_FLAGS.has(args[i].slice(2))) i++;
}

const squash = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');

/* ------------------------------------------------------------------ the sources */

function urlsFor(set, name, sets) {
  const v = sets[set].version;
  if (set === 'logos') return { svg: `${CDN}gh/gilbarbara/logos@${v}/logos/${name}.svg` };
  if (set === 'si') return { svg: `${CDN}npm/simple-icons@${v}/icons/${name}.svg`, data: `${CDN}npm/simple-icons@${v}/data/simple-icons.json` };
  if (set === 'file') return { json: `${CDN}npm/@iconify-json/vscode-icons@${v}/icons.json` };
  throw new Error(`unknown set "${set}"`);
}

function cacheDir(out) {
  const dir = path.resolve(opt('cache') || process.env.AI_TOOLKIT_ICON_CACHE || path.join(os.tmpdir(), 'ai-toolkit-icons-cache'));
  if (out && (dir === out || dir.startsWith(out + path.sep))) throw Object.assign(new Error('the cache may not sit inside --out: it would ship with the app'), { usage: true });
  return dir;
}

/** A download, kept in the cache by its URL, so each source file is fetched once per machine. */
async function fetchCached(url, cache) {
  fs.mkdirSync(cache, { recursive: true });
  const file = path.join(cache, url.replace(/^https:\/\//, '').replace(/[^a-z0-9.@-]+/gi, '_'));
  if (fs.existsSync(file)) return fs.readFileSync(file, 'utf8');
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} from ${url}`);
  const text = await res.text();
  fs.writeFileSync(file, text);
  return text;
}

/** An SVG file reduced to its inner markup and its box. Comments, metadata and scripts are dropped. */
function readSvg(text) {
  const t = text
    .replace(/<\?xml[\s\S]*?\?>|<!DOCTYPE[^>]*>|<!--[\s\S]*?-->|<metadata[\s\S]*?<\/metadata>|<title>[\s\S]*?<\/title>|<desc>[\s\S]*?<\/desc>|<script[\s\S]*?<\/script>/gi, '')
    .trim();
  const root = t.match(/<svg\b([^>]*)>/i);
  if (!root) throw new Error('not an SVG file');
  const attr = k => {
    const m = root[1].match(new RegExp(`\\s${k}="\\s*([-\\d.]+)`));
    return m ? Number(m[1]) : null;
  };
  const vbm = root[1].match(/viewBox="([^"]+)"/i);
  let vb = vbm ? vbm[1].trim().split(/[\s,]+/).map(Number) : null;
  if (!vb || vb.length !== 4 || vb.some(n => !Number.isFinite(n))) vb = [0, 0, attr('width') || 24, attr('height') || 24];
  return { body: t.slice(root.index + root[0].length, t.lastIndexOf('</svg>')).trim(), box: vb, xlink: /xlink:/.test(t) };
}

const siSlug = t => t.slug || t.title.toLowerCase().replace(/\+/g, 'plus').replace(/\./g, 'dot').replace(/&/g, 'and').normalize('NFD').replace(/[^a-z0-9]/g, '');

/** The drawing of one mark, as an SVG string with its own colours, cropped to the box measured for it. */
export async function draw(entry, index, cache) {
  const [set, name] = entry.icon.split(':');
  const urls = urlsFor(set, name, index.sets);
  let art;
  let fill = '';
  if (set === 'file') {
    const json = JSON.parse(await fetchCached(urls.json, cache));
    const key = [name, `file-type-${name}`, `default-${name}`].find(k => json.icons[k] || json.aliases?.[k]);
    const icon = key ? (json.icons[key] ?? json.icons[json.aliases[key].parent]) : null;
    if (!icon) throw new Error(`${entry.icon} is not in ${index.sets.file.source}`);
    art = { body: icon.body, box: [icon.left ?? 0, icon.top ?? 0, icon.width ?? json.width ?? 16, icon.height ?? json.height ?? 16], xlink: /xlink:/.test(icon.body) };
  } else {
    art = readSvg(await fetchCached(urls.svg, cache));
    if (set === 'si') {
      const data = JSON.parse(await fetchCached(urls.data, cache));
      const brand = (Array.isArray(data) ? data : data.icons).find(t => siSlug(t) === name);
      if (brand) fill = ` fill="#${brand.hex}"`;
    }
  }
  // crop to the measured drawing: a mark that leaves more than 6% of its box empty, or a wordmark in a squarer box
  let [x, y, w, h] = art.box;
  const measured = index.boxes[entry.icon];
  if (measured && set !== 'file') {
    const [bx, by, bw, bh] = measured;
    if (bw > 0 && bh > 0 && (bw < w * 0.94 || bh < h * 0.94 || (bw / bh > 1.8 && w / h < 1.8))) {
      const pad = Math.max(bw, bh) * 0.02;
      [x, y, w, h] = [bx - pad, by - pad, bw + 2 * pad, bh + 2 * pad];
    }
  }
  const n = v => +v.toFixed(3);
  const xmlns = `xmlns="http://www.w3.org/2000/svg"${art.xlink ? ' xmlns:xlink="http://www.w3.org/1999/xlink"' : ''}`;
  return `<svg ${xmlns} viewBox="${[x, y, w, h].map(n).join(' ')}" width="${n(w)}" height="${n(h)}"${fill}>${art.body}</svg>\n`;
}

/* ------------------------------------------------------------------ commands */

function entries(index) {
  return [...index.apps.map(a => ({ ...a, kind: 'app' })), ...index.files.map(f => ({ ...f, kind: 'file' }))];
}

function listCmd(index) {
  const tag = opt('tag');
  const files = has('files');
  const chosen = (files ? index.files : index.apps).filter(e => !tag || (e.tags ?? []).includes(tag) || (e.ext ?? []).includes(tag));
  if (has('json')) return console.log(JSON.stringify(chosen.map(({ id, name, tags, ext }) => ({ id, name, ...(tags ? { tags } : {}), ...(ext ? { ext } : {}) })), null, 1));
  for (const e of chosen) console.log(`${e.id.padEnd(28)} ${e.name}${e.ext ? `  (.${e.ext.join(', .')})` : ''}`);
}

function findCmd(index) {
  const words = positional.map(squash).filter(Boolean);
  if (!words.length) throw Object.assign(new Error('find what? Give a word: icons.mjs find slack'), { usage: true });
  const hits = entries(index).filter(e => words.every(w => [e.id, e.name, ...(e.tags ?? []), ...(e.ext ?? [])].some(t => squash(t).includes(w))));
  if (has('json')) return console.log(JSON.stringify(hits.map(({ id, name, kind }) => ({ id, name, kind })), null, 1));
  if (!hits.length) return console.log('no curated mark matches; give the product an IdentityTile instead');
  for (const e of hits) console.log(`${e.id.padEnd(28)} ${e.name}  [${e.kind}]`);
}

async function fetchCmd(index) {
  const outFlag = opt('out');
  if (!outFlag) throw Object.assign(new Error('say where the files go: --out <dir>, such as public/icons'), { usage: true });
  const out = path.resolve(outFlag);
  const cache = cacheDir(out);
  const all = entries(index);
  const ids = [...positional];
  for (const ext of (opt('ext') ?? '').split(',').map(e => e.trim().replace(/^\./, '').toLowerCase()).filter(Boolean)) {
    const file = index.files.find(f => f.ext.includes(ext));
    if (!file) throw Object.assign(new Error(`no file type for .${ext} (icons.mjs list --files)`), { usage: true });
    ids.push(file.id);
  }
  if (!ids.length) throw Object.assign(new Error('fetch what? Give ids from `icons.mjs list`, or --ext'), { usage: true });
  const chosen = [...new Set(ids)].map(id => {
    const e = all.find(x => x.id === id) ?? all.find(x => squash(x.id) === squash(id) || squash(x.name) === squash(id));
    if (!e) throw Object.assign(new Error(`"${id}" is not a curated mark or file type (icons.mjs find ${id.slice(0, 6)})`), { usage: true });
    return e;
  });

  fs.mkdirSync(out, { recursive: true });
  const creditsFile = path.join(out, 'credits.json');
  let credits = [];
  try {
    credits = JSON.parse(fs.readFileSync(creditsFile, 'utf8')).icons ?? [];
  } catch {
    // no credits yet
  }
  const results = [];
  for (const e of chosen) {
    const file = `${e.id}.svg`;
    try {
      fs.writeFileSync(path.join(out, file), await draw(e, index, cache));
      const [set] = e.icon.split(':');
      const s = index.sets[set];
      credits = credits.filter(c => c.file !== file);
      credits.push({ file, name: e.name, icon: e.icon, source: `${s.source}@${s.version}`, licence: s.licence, url: s.url, trademark: set !== 'file' });
      results.push({ id: e.id, file: path.join(out, file), ok: true });
    } catch (err) {
      results.push({ id: e.id, ok: false, error: err.message });
    }
  }
  credits.sort((a, b) => a.file.localeCompare(b.file));
  fs.writeFileSync(
    creditsFile,
    JSON.stringify({ note: 'Marks are the trademarks of their owners, shown only to name products this app works with.', icons: credits }, null, 2) + '\n',
  );
  if (has('json')) console.log(JSON.stringify({ icons: results, credits: creditsFile }, null, 2));
  else
    for (const r of results) console.log(r.ok ? `wrote ${path.relative(process.cwd(), r.file)}` : `FAILED ${r.id}: ${r.error}`);
  return results.every(r => r.ok) ? 0 : 1;
}

async function main() {
  const command = args[0];
  const index = findIndex();
  if (command === 'list') return listCmd(index) ?? 0;
  if (command === 'find') return findCmd(index) ?? 0;
  if (command === 'fetch') return fetchCmd(index);
  throw Object.assign(new Error('usage: icons.mjs list | find <words> | fetch <id> ... --out <dir>'), { usage: true });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().then(
    code => process.exit(code ?? 0),
    err => {
      console.error(`icons: ${err.message}`);
      process.exit(err.usage ? 2 : 1);
    },
  );
}
