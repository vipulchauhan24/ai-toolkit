#!/usr/bin/env node
/*
  add.mjs - copies parts of the kit into a project: a component with every kit file it imports, and the token files.

    node add.mjs <part> [<part> ...] [--project <dir>] [--dry-run] [--force] [--no-tokens] [--json] [--kit <kit folder>]
    node add.mjs --list [--json]     prints every part, by group

  A part is the name of a component file, in any spelling: Button, button, app-shell, structure/AppShell. A name a file
  exports works too: StatusPill is in Badge, Grid and Container are in Layout (--list shows them). Everything
  the part imports comes with it (lib/cx.ts, the parts it is built from), so the relative imports keep working: the
  files go to <project>/components/kit/<group>/<File>.tsx, as they are in the kit. The token files go to
  <project>/styles/kit/*.css; the dealt look, styles/kit/tokens.css, is written by deal.mjs and not touched here.

  Files are copied unchanged. A file already in the project is left alone when it is the same, replaced when it is a
  kit file that the project never edited (the kit moved on), and refused when the project edited it, unless --force.
  <project>/components/kit/kit.json records the hash of every file copied, so `check_ui.mjs --project` can tell a kit
  file that was edited. Nothing is installed: the packages the parts need are printed as one command to run, for the
  project's own package manager (pnpm, yarn, bun or npm, by its lock file).

  A template is a whole screen to start from: overview-dashboard, list-table, record-detail, editor-workspace (--list shows
  them). Its folder (the template, contract.ts with the data types, sample.ts with words and data for each state) is copied
  into <project>/components/screens/<template>/ (or --to <dir>, for one template) as the project's own code, with
  screen-state.ts beside it and its imports pointed at components/kit/. It is not recorded in kit.json: a screen built from it
  is edited freely. A template file already in the project is kept as it is unless --force; the kit parts it uses come as
  for any part.

  Exit 0 done, 1 a file was refused because the project edited it, 2 bad arguments or an unknown part.
  Standard library only. Node.js 22 or newer.
*/
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hashOf, MANIFEST, normalise, stripComments } from './lib/integrity.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PARTS_DIR = 'components/kit';
const SCREENS_DIR = 'components/screens';
const KIT_IMPORT = '../../components/';
const STYLES_DIR = 'styles/kit';
const NOT_PACKAGES = new Set(['react', 'react-dom', 'next']); // the project's own

function findKit(flag) {
  const candidates = [flag, path.join(HERE, '..'), path.join(HERE, '..', 'assets', 'kit')].filter(Boolean).map(c => path.resolve(c));
  const found = candidates.find(dir => fs.existsSync(path.join(dir, 'components')) && fs.existsSync(path.join(dir, 'tokens')));
  if (!found) throw new Error(`cannot find the kit (looked in ${candidates.join(', ')})`);
  return found;
}

const posix = p => p.split(path.sep).join('/');
const squash = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');

/** Every part of the kit: the .tsx files of the component groups (not lib, which only holds what parts share), with the
    components each file exports besides its own name (Badge also exports StatusPill). */
export function listParts(kit) {
  const parts = [];
  const root = path.join(kit, 'components');
  for (const group of fs.readdirSync(root, { withFileTypes: true }).filter(e => e.isDirectory() && e.name !== 'lib').map(e => e.name).sort()) {
    for (const file of fs.readdirSync(path.join(root, group)).filter(f => f.endsWith('.tsx')).sort()) {
      const name = file.replace(/\.tsx$/, '');
      const text = stripComments(fs.readFileSync(path.join(root, group, file), 'utf8'));
      const also = [...text.matchAll(/^export function ([A-Z]\w*)/gm)].map(m => m[1]).filter(n => n !== name);
      parts.push({ group, name, also, file: path.join(root, group, file) });
    }
  }
  return parts;
}

/** Every screen template of the kit: a folder under templates/ with its main component, contract and sample. */
export function listTemplates(kit) {
  const root = path.join(kit, 'templates');
  if (!fs.existsSync(root)) return [];
  return fs
    .readdirSync(root, { withFileTypes: true })
    .filter(e => e.isDirectory())
    .map(e => e.name)
    .sort()
    .map(name => {
      const dir = path.join(root, name);
      const files = fs.readdirSync(dir).filter(f => /\.tsx?$/.test(f)).sort().map(f => path.join(dir, f));
      // its screens: every component but a frame they share (*Layout.tsx)
      const screens = files.filter(f => f.endsWith('.tsx') && !f.endsWith('Layout.tsx')).map(f => path.basename(f, '.tsx'));
      // a screen named like its folder (FirstRun in first-run) is found by the folder's name already
      return { group: 'templates', name, also: screens.filter(n => squash(n) !== squash(name)), screens, file: dir, files, template: true };
    });
}

function resolvePart(parts, query) {
  const [maybeGroup, rest] = query.includes('/') ? query.split('/') : [null, query];
  const inGroup = p => !maybeGroup || squash(p.group) === squash(maybeGroup);
  // a file's own name first; then a component that a file exports
  const byName = parts.filter(p => squash(p.name) === squash(rest) && inGroup(p));
  const hits = byName.length ? byName : parts.filter(p => inGroup(p) && p.also.some(n => squash(n) === squash(rest)));
  if (hits.length === 1) return hits[0];
  if (hits.length > 1) throw Object.assign(new Error(`"${query}" is in several groups (${hits.map(h => `${h.group}/${h.name}`).join(', ')}): say which`), { usage: true });
  const near = parts.filter(p => [p.name, ...p.also].some(n => squash(n).includes(squash(rest)) || squash(rest).includes(squash(n)))).slice(0, 5).map(p => `${p.group}/${p.name}`);
  throw Object.assign(new Error(`no part called "${query}"${near.length ? `; did you mean ${near.join(', ')}?` : ''} (--list shows every part)`), { usage: true });
}

/** The module names a file imports, and the ones among them that are other kit files. */
function importsOf(file) {
  const text = stripComments(fs.readFileSync(file, 'utf8'));
  const specs = [...text.matchAll(/(?:import|export)\s+(?:type\s+)?(?:[^'"]*?\sfrom\s*)?["']([^"']+)["']/g)].map(m => m[1]);
  // a module loaded later, such as the chart frame's import("./echarts-setup"), comes along too
  const later = [...text.matchAll(/\bimport\(\s*["']([^"']+)["']\s*\)/g)].map(m => m[1]);
  return [...specs, ...later];
}

const packageOf = spec => (spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0]);

function resolveRelative(from, spec, root) {
  const base = path.resolve(path.dirname(from), spec);
  for (const candidate of [base, `${base}.ts`, `${base}.tsx`, path.join(base, 'index.ts'), path.join(base, 'index.tsx')]) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile() && candidate.startsWith(root + path.sep)) return candidate;
  }
  return null;
}

/** The files a set of parts needs inside the kit's components, and the packages they import. */
export function needs(kit, partFiles) {
  const root = path.join(kit, 'components');
  const files = new Set();
  const packages = new Set();
  const queue = [...partFiles];
  while (queue.length) {
    const file = queue.shift();
    if (files.has(file)) continue;
    files.add(file);
    for (const spec of importsOf(file)) {
      if (spec.startsWith('.')) {
        const dep = resolveRelative(file, spec, root);
        if (!dep) throw new Error(`${path.relative(kit, file)} imports "${spec}", which is not in the kit`);
        queue.push(dep);
      } else if (!NOT_PACKAGES.has(packageOf(spec))) packages.add(packageOf(spec));
    }
  }
  return { files: [...files].sort(), packages: [...packages].sort() };
}

/** The other template folders a template imports, such as the settings frame (../settings/SettingsLayout): they come with it. */
function siblingsOf(kit, template, all) {
  const found = new Map();
  const queue = [template];
  while (queue.length) {
    const t = queue.shift();
    for (const file of t.files) {
      for (const spec of importsOf(file)) {
        const m = spec.match(/^\.\.\/([a-z0-9-]+)\//);
        if (!m || m[1] === template.name || found.has(m[1])) continue;
        const other = all.find(x => x.name === m[1]);
        if (other) {
          found.set(other.name, other);
          queue.push(other);
        }
      }
    }
  }
  return [...found.values()];
}

/** The kit component files a template imports, by its ../../components/ paths. */
function templateNeeds(kit, template) {
  const files = new Set();
  for (const file of [...template.files, path.join(kit, 'templates', 'screen-state.ts')].filter(f => fs.existsSync(f))) {
    for (const spec of importsOf(file)) {
      if (!spec.startsWith(KIT_IMPORT)) continue;
      const dep = resolveRelative(file, spec, path.join(kit, 'components'));
      if (!dep) throw new Error(`${path.relative(kit, file)} imports "${spec}", which is not in the kit`);
      files.add(dep);
    }
  }
  return [...files];
}

/** A template file as the project gets it: its kit imports pointed at components/kit/ from where it lands. */
function rewriteImports(text, destDir, project) {
  return text.replace(/(["'])\.\.\/\.\.\/components\/([^"']+)\1/g, (_, quote, rest) => {
    let rel = posix(path.relative(destDir, path.join(project, PARTS_DIR, rest)));
    if (!rel.startsWith('.')) rel = `./${rel}`;
    return `${quote}${rel}${quote}`;
  });
}

/** `pnpm add`, `yarn add`, `bun add` or `npm install`: the project's own package manager, from its lock file or its package.json. */
function installVerb(project, pkg) {
  const has = f => fs.existsSync(path.join(project, f));
  const named = String(pkg.packageManager || '').split('@')[0];
  if (has('pnpm-lock.yaml') || named === 'pnpm') return 'pnpm add';
  if (has('yarn.lock') || named === 'yarn') return 'yarn add';
  if (has('bun.lock') || has('bun.lockb') || named === 'bun') return 'bun add';
  return 'npm install';
}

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

const readJson = (file, fallback) => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
};

function main() {
  const { flags, positional } = parseArgs(process.argv.slice(2));
  const fail = message => {
    console.error(`add: ${message}`);
    return 2;
  };
  let kit;
  try {
    kit = findKit(typeof flags.kit === 'string' ? flags.kit : undefined);
  } catch (error) {
    return fail(error.message);
  }
  const parts = [...listParts(kit), ...listTemplates(kit)];

  if (flags.list) {
    if (flags.json) console.log(JSON.stringify(parts.map(p => ({ group: p.group, name: p.name, also: p.also })), null, 2));
    else for (const group of [...new Set(parts.map(p => p.group))]) console.log(`${group}: ${parts.filter(p => p.group === group).map(p => (p.also.length ? `${p.name} (also ${p.also.join(', ')})` : p.name)).join(', ')}`);
    return 0;
  }
  if (!positional.length) return fail('name a part to add, such as `add.mjs Button` (--list shows every part)');

  let chosen;
  try {
    chosen = [...new Map(positional.map(q => resolvePart(parts, q)).map(c => [c.file, c])).values()];
  } catch (error) {
    return fail(error.message);
  }
  const project = path.resolve(typeof flags.project === 'string' ? flags.project : '.');
  if (!fs.existsSync(project)) return fail(`${project} is not a folder`);

  const templates = chosen.filter(c => c.template);
  const allTemplates = parts.filter(p => p.template);
  // a template's frame (the settings frame) comes with it, beside it
  const siblings = new Map();
  for (const t of templates) for (const sib of siblingsOf(kit, t, allTemplates)) if (!templates.includes(sib)) siblings.set(sib.name, sib);
  if (flags.to && templates.length !== 1) return fail('--to takes one template');
  let plan;
  try {
    plan = needs(kit, [...chosen.filter(c => !c.template).map(c => c.file), ...[...templates, ...siblings.values()].flatMap(t => templateNeeds(kit, t))]);
  } catch (error) {
    return fail(error.message);
  }
  const copies = plan.files.map(file => ({ from: file, to: posix(path.join(PARTS_DIR, path.relative(path.join(kit, 'components'), file))) }));
  if (!flags['no-tokens']) {
    for (const f of fs.readdirSync(path.join(kit, 'tokens')).filter(f => f.endsWith('.css')).sort()) copies.push({ from: path.join(kit, 'tokens', f), to: posix(path.join(STYLES_DIR, f)) });
  }

  const manifestFile = path.join(project, MANIFEST);
  const manifest = readJson(manifestFile, { files: {} });
  const have = manifest.files || {};
  const results = [];
  for (const { from, to } of copies) {
    const source = fs.readFileSync(from, 'utf8');
    const want = hashOf(source);
    const dest = path.join(project, to);
    let status;
    if (!fs.existsSync(dest)) status = 'new';
    else {
      const current = hashOf(fs.readFileSync(dest, 'utf8'));
      if (current === want) status = 'same';
      else if (have[to] === current) status = 'updated'; // the project never edited it: the kit moved on
      else status = flags.force ? 'replaced' : 'edited';
    }
    if (status !== 'same' && status !== 'edited' && !flags['dry-run']) {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, normalise(source));
    }
    if (status !== 'edited') have[to] = want;
    results.push({ path: to, status });
  }
  // templates: the project's own code from here on, so a file it already has is kept unless --force
  const handled = new Set();
  const baseDir = typeof flags.to === 'string' ? path.dirname(path.resolve(project, flags.to)) : path.join(project, SCREENS_DIR);
  for (const t of [...templates, ...siblings.values()]) {
    const destDir = typeof flags.to === 'string' && templates.includes(t) ? path.resolve(project, flags.to) : path.join(baseDir, t.name);
    const own = [
      ...t.files.map(from => ({ from, dest: path.join(destDir, path.basename(from)) })),
      { from: path.join(kit, 'templates', 'screen-state.ts'), dest: path.join(path.dirname(destDir), 'screen-state.ts') },
    ];
    for (const { from, dest } of own) {
      if (handled.has(dest)) continue; // screen-state.ts is shared by every template added
      handled.add(dest);
      const text = normalise(rewriteImports(fs.readFileSync(from, 'utf8'), path.dirname(dest), project));
      let status;
      if (!fs.existsSync(dest)) status = 'new';
      else if (normalise(fs.readFileSync(dest, 'utf8')) === text) status = 'same';
      else status = flags.force ? 'replaced' : 'kept';
      if ((status === 'new' || status === 'replaced') && !flags['dry-run']) {
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.writeFileSync(dest, text);
      }
      results.push({ path: posix(path.relative(project, dest)), status, own: true });
    }
  }
  const sorted = Object.fromEntries(Object.entries(have).sort(([a], [b]) => a.localeCompare(b)));
  if (!flags['dry-run']) {
    fs.mkdirSync(path.dirname(manifestFile), { recursive: true });
    fs.writeFileSync(manifestFile, `${JSON.stringify({ files: sorted }, null, 2)}\n`);
  }

  // the packages the parts need, with the versions the kit was written for, less what the project already has
  const versions = readJson(path.join(kit, 'packages.json'), { packages: {} }).packages;
  const pkg = readJson(path.join(project, 'package.json'), {});
  const present = { ...pkg.dependencies, ...pkg.devDependencies };
  const missing = plan.packages.filter(p => !(p in present));
  const known = missing.filter(p => versions[p]).map(p => `${p}@${versions[p]}`);
  const unknown = missing.filter(p => !versions[p]);
  const install = known.length ? `${installVerb(project, pkg)} ${known.join(' ')}` : null;
  const refused = results.filter(r => r.status === 'edited').length;
  const firstTokens = results.some(r => r.path === `${STYLES_DIR}/index.css` && r.status === 'new');

  if (flags.json) {
    console.log(JSON.stringify({ parts: chosen.map(c => `${c.group}/${c.name}`), files: results, install, unknownPackages: unknown, refused, dryRun: Boolean(flags['dry-run']) }, null, 2));
  } else {
    console.log(`add: ${chosen.map(c => c.name).join(', ')}${flags['dry-run'] ? ' (dry run: nothing written)' : ''}`);
    for (const r of results.filter(x => x.status !== 'same')) console.log(`  ${r.status.padEnd(8)} ${r.path}`);
    const counts = ['new', 'updated', 'replaced', 'same', 'edited', 'kept'].map(s => [s, results.filter(r => r.status === s).length]).filter(([, n]) => n);
    console.log(counts.map(([s, n]) => `${n} ${s}`).join(', '));
    if (refused) console.log('edited files were left alone: a kit file is used as it is. Use --force to put the kit\'s version back.');
    if (install) console.log(`install: ${install}`);
    if (unknown.length) console.log(`also needs: ${unknown.join(', ')} (the kit has no version for it)`);
    if (results.some(r => r.status === 'kept')) console.log('kept: a template file the project already has stays as it is (--force puts the kit\'s back).');
    for (const t of templates) console.log(`next: render ${t.screens.map(n => `<${n} copy={...} state={...} />`).join(', ')} (the auth screens stand alone; the rest go in the AppShell's canvas); start from ${posix(path.relative(project, typeof flags.to === 'string' ? path.resolve(project, flags.to) : path.join(project, SCREENS_DIR, t.name)))}/sample.ts and replace its words and data with the product's own`);
    if (firstTokens) console.log(`next: in the stylesheet that imports tailwindcss, import ${STYLES_DIR}/index.css and then ${STYLES_DIR}/tokens.css (node deal.mjs --pick writes that one)`);
  }
  return refused ? 1 : 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) process.exit(main());
