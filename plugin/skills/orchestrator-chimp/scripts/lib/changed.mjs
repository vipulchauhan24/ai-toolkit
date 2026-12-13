// changed.mjs - which listed screens have to be checked again. The finish gate runs under a time limit, so a screen that passed and
// that nothing since could have changed is not opened again.
//
// A screen depends on every file of the project except those that plainly belong to another listed screen: the folder of that
// screen's route (app/<route>/, pages/<route>), its data contract (lib/contracts/<screen>.*), its own components
// (components/<screen>/, or components/screens/<screen>/ for one started from a template, less a *Layout.tsx frame that others
// share) and its copy (.agent/copy/<screen>.md). So a change to a shared part, a style, the logic or a package checks every
// screen again. When in doubt a screen is checked.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const PASSED = '.agent/gate/screens-passed.json';
const SKIP_DIRS = new Set(['node_modules', '.git', '.next', '.next-check', 'dist', 'build', 'out', 'coverage', 'test-results', '.agent', '.turbo', '.vercel']);
const SKIP_FILES = /(\.tsbuildinfo|\.log|^next-env\.d\.ts|\.(test|spec)\.[cm]?[jt]sx?)$/;

function walk(dir, base = dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) walk(path.join(dir, entry.name), base, out);
    } else if (entry.isFile() && !SKIP_FILES.test(entry.name)) {
      out.push(path.relative(base, path.join(dir, entry.name)).split(path.sep).join('/'));
    }
  }
  return out;
}

/** The files that belong to a screen alone: its route's own page folder, contract, components and copy. */
function owns(screen, file) {
  if (file === `.agent/copy/${screen.name}.md`) return true;
  if (new RegExp(`(^|/)(lib/contracts/${screen.name}\\.|components/${screen.name}/)`).test(file)) return true;
  if (new RegExp(`(^|/)components/screens/${screen.name}/(?![^/]*Layout\\.tsx$)`).test(file)) return true;
  const m = /^(?:src\/)?(app|pages)\/(.*)$/.exec(file);
  if (!m) return false;
  const route = screen.route.split(/[?#]/)[0].split('/').filter(Boolean);
  const parts = m[2].split('/').filter(p => !/^\(.*\)$/.test(p)); // route groups are not part of the address
  const matches = (segment, i) => segment === route[i] || /^\[.*\]$/.test(segment);
  if (m[1] === 'pages') {
    const page = parts.join('/').replace(/\.[cm]?[jt]sx?$/, '').replace(/(^|\/)index$/, '').split('/').filter(Boolean);
    return page.length === route.length && page.every(matches);
  }
  // the root route owns only the files directly in app/ that are its page: layout and styles are everyone's
  if (!route.length) return parts.length === 1 && /^page\./.test(parts[0]);
  const folders = parts.slice(0, -1);
  return folders.length >= route.length && folders.slice(0, route.length).every(matches) && !/^(layout|template)\./.test(parts.at(-1));
}

/** {screen name: a hash of everything it depends on}. */
export function fingerprints(project, screens) {
  const files = walk(project);
  const copy = path.join(project, '.agent', 'copy');
  if (fs.existsSync(copy)) files.push(...walk(copy, project));
  const hashes = new Map(files.sort().map(f => [f, crypto.createHash('sha1').update(fs.readFileSync(path.join(project, f))).digest('hex')]));
  return Object.fromEntries(
    screens.map(screen => {
      const others = screens.filter(s => s.name !== screen.name);
      const hash = crypto.createHash('sha1').update(JSON.stringify([screen.route, screen.states]));
      for (const [file, content] of hashes) {
        if (!owns(screen, file) && others.some(o => owns(o, file))) continue;
        hash.update(`${file}\0${content}\n`);
      }
      return [screen.name, hash.digest('hex')];
    }),
  );
}

export function readPassed(project) {
  try {
    return JSON.parse(fs.readFileSync(path.join(project, PASSED), 'utf8'));
  } catch {
    return {};
  }
}

/** Remembers the screens that passed, and forgets those that did not. */
export function recordPassed(project, prints, checked, failed) {
  const passed = readPassed(project);
  for (const name of checked) {
    if (failed.has(name)) delete passed[name];
    else passed[name] = prints[name];
  }
  fs.mkdirSync(path.dirname(path.join(project, PASSED)), { recursive: true });
  fs.writeFileSync(path.join(project, PASSED), `${JSON.stringify(passed, null, 2)}\n`);
}
