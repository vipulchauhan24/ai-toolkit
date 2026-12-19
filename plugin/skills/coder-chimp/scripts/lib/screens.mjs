// screens.mjs - what `check_ui.mjs --gate` does: find the screens a project has built, start the built app, check each screen in
// the browser in each of its states, and stop the app again. The finish gate and the agent run the same command, so what blocks a
// finish is what the agent saw.
//
// The screens are listed in <project>/.agent/screens.json:
//   { "screens": [ { "name": "create", "route": "/", "states": ["empty", "loading", "error", "filled"] } ] }
// states may be left out: all four are checked.
// A screen may also carry "waive": [ { "check": "script-size", "reason": "the editor is the screen's job" } ]. A waiver hides a
// WARN of that check on that screen, needs a reason, never hides a FAIL, and is listed in the report so that it stays visible.
//
// The app is started by its own package.json script, `start` (or `preview`), with PORT set. It must have been built.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';

export const SCREENS_FILE = '.agent/screens.json';
const STATES = ['empty', 'loading', 'error', 'filled'];
const GATE_WIDTHS = [1440, 390];

export const HOW_SCREENS = {
  'screens-file': 'List each built screen in .agent/screens.json as {"name", "route", "states"}, and a waiver as {"check", "reason"}; see references or steps.md.',
  'app-start': 'The built app must start with its package.json `start` (or `preview`) script on the port in PORT. Build it, then run that script and read its error.',
  route: 'The route in .agent/screens.json does not answer. Fix the route, or the screen behind it.',
};

const readJson = file => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
};

/** The listed screens, or the faults of the list. Returns { screens, faults } with screens null when there is no list. */
export function readScreens(project) {
  const file = path.join(project, SCREENS_FILE);
  if (!fs.existsSync(file)) return { screens: null, faults: [] };
  const fault = what => ({ screens: [], faults: [{ level: 'FAIL', check: 'screens-file', where: SCREENS_FILE, what }] });
  const data = readJson(file);
  if (!data || !Array.isArray(data.screens)) return fault('is not JSON of the shape {"screens": [...]}');
  const screens = [];
  for (const [i, s] of data.screens.entries()) {
    if (!s || !/^[a-z0-9][a-z0-9-]*$/.test(s.name || '') || typeof s.route !== 'string' || !s.route.startsWith('/')) return fault(`screen ${i + 1} needs a kebab-case "name" and a "route" that starts with /`);
    const states = s.states ?? STATES;
    if (!Array.isArray(states) || !states.length || states.some(x => !STATES.includes(x))) return fault(`screen "${s.name}": "states" are ${STATES.join(', ')}`);
    const waive = s.waive ?? [];
    const badWaiver = w => !w || typeof w !== 'object' || !/^[a-z][a-z0-9-]*$/.test(w.check || '') || typeof w.reason !== 'string' || w.reason.trim().length < 5;
    if (!Array.isArray(waive) || waive.some(badWaiver)) return fault(`screen "${s.name}": each "waive" entry needs a "check" (such as "panel-void") and a "reason" of at least a few words`);
    screens.push({ name: s.name, route: s.route, states, waive: waive.map(w => ({ check: w.check, reason: w.reason.trim() })) });
  }
  return { screens, faults: [] };
}

/**
 * Takes the waived WARNs out of the faults of the checked screens. A fault belongs to a screen by its `where`
 * ("screen my-skills: ..."). Only a WARN is waived. Returns { kept, waived }, the waived ones with their reason.
 */
export function applyWaivers(faults, screens) {
  const kept = [];
  const waived = [];
  for (const f of faults) {
    const name = (/^screen ([a-z0-9-]+)(?::|$)/.exec(f.where || '') || [])[1];
    const waiver = f.level === 'WARN' && name ? (screens.find(s => s.name === name)?.waive || []).find(w => w.check === f.check) : null;
    if (waiver) waived.push({ ...f, screen: name, reason: waiver.reason });
    else kept.push(f);
  }
  return { kept, waived };
}

const freePort = () =>
  new Promise((resolve, reject) => {
    const server = net.createServer();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });

/** Starts the built app. Returns { base, stop } or throws with the last lines the app printed. */
export async function startApp(project, timeoutMs = 60000) {
  const pkg = readJson(path.join(project, 'package.json')) || {};
  const script = pkg.scripts?.start ? 'start' : pkg.scripts?.preview ? 'preview' : null;
  if (!script) throw new Error('package.json has no start or preview script');
  const has = f => fs.existsSync(path.join(project, f));
  const pm = has('pnpm-lock.yaml') ? 'pnpm' : has('yarn.lock') ? 'yarn' : has('bun.lock') || has('bun.lockb') ? 'bun' : 'npm';
  const port = await freePort();
  const extra = script === 'preview' ? [...(pm === 'npm' ? ['--'] : []), '--port', String(port), '--strictPort'] : [];
  // its own process group, so that stopping it stops the server the script started, and nothing else
  const child = spawn(pm, ['run', script, ...extra], { cwd: project, detached: true, env: { ...process.env, PORT: String(port), NO_COLOR: '1' }, stdio: ['ignore', 'pipe', 'pipe'] });
  let output = '';
  let exited = false;
  const keep = chunk => (output = (output + chunk).slice(-2000));
  child.stdout.on('data', keep);
  child.stderr.on('data', keep);
  child.on('exit', () => (exited = true));
  child.on('error', error => {
    keep(error.message);
    exited = true;
  });
  const stop = () => {
    try {
      process.kill(-child.pid, 'SIGKILL');
    } catch {
      // already gone
    }
  };
  process.on('exit', stop);
  const base = `http://127.0.0.1:${port}`;
  const end = Date.now() + timeoutMs;
  while (Date.now() < end && !exited) {
    try {
      await fetch(base, { signal: AbortSignal.timeout(5000) });
      return { base, stop };
    } catch {
      await new Promise(r => setTimeout(r, 250));
    }
  }
  stop();
  const lines = output.split('\n').filter(l => l.trim()).slice(-4).join(' | ');
  throw new Error(`the app did not answer${exited ? ' and stopped' : ''}${lines ? `: ${lines}` : ''}`);
}

/**
 * Checks every listed screen of a built app. `checkPage` and `browser` come from check_ui.mjs. With `full`, five widths are
 * checked instead of two. Returns faults as [{ level, check, where, what, at }].
 */
export async function checkScreens({ project, screens, checkPage, browser, full = false, shots }) {
  const faults = [];
  let app;
  try {
    app = await startApp(project);
  } catch (error) {
    return [{ level: 'FAIL', check: 'app-start', where: 'package.json', what: error.message, at: ['project'] }];
  }
  try {
    for (const screen of screens) {
      const target = app.base + screen.route;
      let status;
      try {
        status = (await fetch(target, { signal: AbortSignal.timeout(30000) })).status;
      } catch (error) {
        status = error.message;
      }
      if (status !== 200) {
        faults.push({ level: 'FAIL', check: 'route', where: `screen ${screen.name}`, what: `${screen.route} answers ${status}`, at: ['project'] });
        continue;
      }
      const result = await checkPage(browser, {
        target,
        widths: full ? [1440, 1024, 768, 390, 320] : GATE_WIDTHS,
        themes: ['light', 'dark'],
        screen: true,
        speed: true,
        states: screen.states,
        shots: shots ? path.resolve(shots) : undefined,
        slug: screen.name,
      });
      for (const f of result.faults) faults.push({ ...f, where: `screen ${screen.name}: ${f.where}` });
    }
  } finally {
    app.stop();
  }
  return faults;
}
