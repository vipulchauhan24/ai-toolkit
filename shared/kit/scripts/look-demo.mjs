#!/usr/bin/env node
/*
  look-demo.mjs - shows the dealt looks to a person in their own browser, then cleans up after itself.

    node look-demo.mjs start  --project <dir> [--idle-minutes 120]
    node look-demo.mjs stop   --project <dir>
    node look-demo.mjs status --project <dir>

  start reads <project>/.agent/kit/deal.json (what deal.mjs wrote), writes a small web page for it into a temporary folder
  outside the project, serves that folder on a free port of this machine (127.0.0.1 only), and prints the address. The page
  has one tab per look, a light and dark switch, a width switch (desktop, tablet, phone) and the sample screen drawn in the
  look. It tells the person what to say to pick one: "I pick option 2". Nothing is polled: the person says it in the chat.

  The typefaces of a look are loaded in the person's browser from a public font CDN, so nothing is installed in the project to
  preview them. The person needs internet access while looking.

  stop stops the server and deletes the temporary folder. The server also deletes its folder and exits by itself after
  --idle-minutes without a request (default 120), and when it is told to stop. A folder is deleted only if it is one this
  script made (its name and a marker file say so), inside the system's temporary folder.

  State is in <project>/.agent/kit/demo.json while a demo runs. Starting again stops the old demo first.
  Exit 0 done, 2 bad arguments or no deal to show. Standard library only. Node.js 22 or newer.
*/
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { findKit, loadData, tokenBlock } from './deal.mjs';
import { plainTokens } from './specimen.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PREFIX = 'ai-toolkit-look-demo-';
const MARKER = '.look-demo';
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml' };

const stateFile = project => path.join(project, '.agent', 'kit', 'demo.json');
const dealFile = project => path.join(project, '.agent', 'kit', 'deal.json');
const readJson = file => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
};
const alive = pid => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};

/** A folder this script made: named for it, marked, and inside the system's temporary folder. Nothing else is ever deleted. */
export function isDemoDir(dir) {
  if (typeof dir !== 'string' || !dir) return false;
  const real = path.resolve(dir);
  return path.basename(real).startsWith(PREFIX) && path.dirname(real) === fs.realpathSync(os.tmpdir()) && fs.existsSync(path.join(real, MARKER));
}

function removeDemoDir(dir) {
  if (isDemoDir(dir)) fs.rmSync(dir, { recursive: true, force: true });
}

// ------------------------------------------------------------------------------------------------ the page
function fontImports(option) {
  return option.fonts.packages.map(p => `@import url("https://cdn.jsdelivr.net/npm/${p}/index.css");`).join('\n');
}

function indexPage(options, deal) {
  const shown = options.map(o => ({
    n: o.n, style: o.style, theme: o.theme, shell: o.shell, palette: o.palette, accent: o.accent, sans: o.fonts.sans, mono: o.fonts.mono,
    radius: o.radius, density: o.density, budget: o.colourBudget, face: o.face,
  }));
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Choose a look</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; display: flex; flex-direction: column; height: 100vh; font: 14px/20px system-ui, sans-serif; color: #1a1a1a; background: #f4f4f5; }
  header { padding: 12px 16px; background: #ffffff; border-bottom: 1px solid #d4d4d8; display: flex; flex-direction: column; gap: 10px; }
  h1 { margin: 0; font-size: 16px; line-height: 24px; }
  .row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
  button { font: inherit; min-height: 36px; padding: 0 12px; border: 1px solid #a1a1aa; border-radius: 6px; background: #ffffff; color: #1a1a1a; cursor: pointer; }
  button[aria-pressed="true"] { background: #1a1a1a; color: #ffffff; border-color: #1a1a1a; }
  button:focus-visible { outline: 2px solid #1d4ed8; outline-offset: 2px; }
  .sep { width: 1px; height: 24px; background: #d4d4d8; margin: 0 4px; }
  dl { margin: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 4px 16px; }
  dt { color: #52525b; font-size: 12px; } dd { margin: 0; }
  .say { padding: 8px 12px; background: #f4f4f5; border-radius: 6px; }
  main { flex: 1; min-height: 0; display: flex; justify-content: center; padding: 12px; }
  iframe { height: 100%; width: 100%; max-width: 100%; border: 1px solid #d4d4d8; border-radius: 8px; background: #ffffff; transition: width 150ms ease; }
</style>
</head>
<body>
<header>
  <h1>Choose a look <span id="count"></span></h1>
  <div class="row" role="group" aria-label="Looks" id="tabs"></div>
  <div class="row">
    <div class="row" role="group" aria-label="Theme" id="themes"></div><span class="sep"></span>
    <div class="row" role="group" aria-label="Width" id="widths"></div>
  </div>
  <dl id="facts"></dl>
  <div class="say" id="say"></div>
</header>
<main><iframe id="frame" title="The sample screen in the chosen look"></iframe></main>
<script>
  const OPTIONS = ${JSON.stringify(shown)};
  const WIDTHS = [["Desktop", "100%"], ["Tablet", "768px"], ["Phone", "390px"]];
  const $ = id => document.getElementById(id);
  let current = OPTIONS[0], theme = current.theme === "dark" ? "dark" : "light";
  const make = (parent, items, pressed, onclick) => {
    parent.textContent = "";
    for (const [label, value] of items) {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = label; b.setAttribute("aria-pressed", String(pressed(value)));
      b.onclick = () => onclick(value); parent.append(b);
    }
  };
  function applyTheme() { try { frame.contentDocument.documentElement.dataset.theme = theme; } catch {} }
  const frame = $("frame");
  frame.addEventListener("load", applyTheme);
  function render() {
    make($("tabs"), OPTIONS.map(o => ["Option " + o.n + ": " + o.style, o]), o => o === current, o => { current = o; theme = o.theme === "dark" ? "dark" : "light"; frame.src = "specimen-" + o.n + ".html"; render(); });
    make($("themes"), [["Light", "light"], ["Dark", "dark"]], t => t === theme, t => { theme = t; applyTheme(); render(); });
    make($("widths"), WIDTHS, w => frame.style.width === w || (!frame.style.width && w === "100%"), w => { frame.style.width = w; render(); });
    const f = $("facts"); f.textContent = "";
    for (const [k, v] of [["Palette", current.palette + " (accent " + current.accent + ")"], ["Fonts", current.sans + " with " + current.mono], ["Corners", current.radius], ["Density", current.density], ["Layout", current.shell], ["Colour budget", current.budget], ["Its face", current.face]]) {
      const d = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd");
      dt.textContent = k; dd.textContent = v; d.append(dt, dd); f.append(d);
    }
    $("say").textContent = 'To choose this look, tell Claude: "I pick option ' + current.n + '". To see others, ask for another set.';
    $("count").textContent = "(" + OPTIONS.length + (OPTIONS.length === 1 ? " option)" : " options)");
  }
  frame.src = "specimen-" + current.n + ".html"; render();
</script>
</body>
</html>
`;
}

function writeDemo(dir, options, data, specimen) {
  fs.writeFileSync(path.join(dir, MARKER), 'made by look-demo.mjs\n');
  fs.copyFileSync(path.join(specimen, 'specimen.css'), path.join(dir, 'specimen.css'));
  const page = fs.readFileSync(path.join(specimen, 'specimen.html'), 'utf8');
  for (const o of options) {
    fs.writeFileSync(path.join(dir, `look-${o.n}.css`), `${fontImports(o)}\n${plainTokens(tokenBlock(o, data))}`);
    fs.writeFileSync(
      path.join(dir, `specimen-${o.n}.html`),
      page.replace(/data-theme="(?:light|dark)"/, `data-theme="${o.theme === 'dark' ? 'dark' : 'light'}"`).replace('<link rel="stylesheet" href="specimen.css">', `<link rel="stylesheet" href="specimen.css"><link rel="stylesheet" href="look-${o.n}.css">`),
    );
  }
  fs.writeFileSync(path.join(dir, 'index.html'), indexPage(options, data));
}

// ----------------------------------------------------------------------------------------------- the server
function serve({ dir, state, idleMinutes, tick }) {
  let last = Date.now();
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    removeDemoDir(dir);
    try {
      const current = readJson(state);
      if (current && current.pid === process.pid) fs.rmSync(state, { force: true });
    } catch {
      // nothing to remove
    }
    process.exit(0);
  };
  const server = http.createServer((request, response) => {
    last = Date.now();
    const url = new URL(request.url, 'http://localhost');
    const name = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
    const file = path.resolve(dir, `.${name}`);
    if (!file.startsWith(dir + path.sep) || path.basename(file) === MARKER || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      response.writeHead(404, { 'content-type': 'text/plain' });
      response.end('not found');
      return;
    }
    response.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
    fs.createReadStream(file).pipe(response);
  });
  server.listen(0, '127.0.0.1', () => {
    fs.mkdirSync(path.dirname(state), { recursive: true });
    fs.writeFileSync(state, `${JSON.stringify({ pid: process.pid, port: server.address().port, dir, started: new Date().toISOString(), idleMinutes }, null, 2)}\n`);
  });
  setInterval(() => Date.now() - last > idleMinutes * 60000 && finish(), tick).unref?.();
  process.on('SIGTERM', finish);
  process.on('SIGINT', finish);
}

// ----------------------------------------------------------------------------------------------- the commands
function stop(project) {
  const state = readJson(stateFile(project));
  if (!state) return 'no demo is running';
  if (typeof state.pid === 'number' && alive(state.pid)) {
    try {
      process.kill(state.pid, 'SIGTERM');
    } catch {
      // gone between the check and the signal
    }
    for (let i = 0; i < 50 && alive(state.pid); i++) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100);
  }
  removeDemoDir(state.dir);
  fs.rmSync(stateFile(project), { force: true });
  return `stopped the demo and deleted ${state.dir}`;
}

function parseArgs(args) {
  const flags = {};
  for (let i = 1; i < args.length; i++) {
    if (!args[i].startsWith('--')) continue;
    const next = args[i + 1];
    flags[args[i].slice(2)] = next !== undefined && !next.startsWith('--') ? (i++, next) : true;
  }
  return flags;
}

async function main() {
  const command = process.argv[2];
  const flags = parseArgs(process.argv.slice(2));
  const fail = message => {
    console.error(`look-demo: ${message}`);
    return 2;
  };
  if (command === 'serve') {
    serve({ dir: flags.dir, state: flags.state, idleMinutes: Number(flags['idle-minutes']), tick: Number(flags.tick || 30000) });
    return null;
  }
  if (!['start', 'stop', 'status'].includes(command)) return fail('usage: look-demo.mjs start|stop|status --project <dir> [--idle-minutes 120]');
  const project = path.resolve(typeof flags.project === 'string' ? flags.project : '.');

  if (command === 'status') {
    const state = readJson(stateFile(project));
    console.log(state && alive(state.pid) ? `running at http://127.0.0.1:${state.port}/` : 'not running');
    return 0;
  }
  if (command === 'stop') {
    console.log(stop(project));
    return 0;
  }

  const deal = readJson(dealFile(project));
  if (!deal || !Array.isArray(deal.options) || !deal.options.length) return fail(`no deal in ${dealFile(project)}: run deal.mjs first`);
  const idleMinutes = flags['idle-minutes'] === undefined ? 120 : Number(flags['idle-minutes']);
  if (!(idleMinutes > 0)) return fail('--idle-minutes is a number above 0');
  let data;
  let specimen;
  try {
    data = loadData(findKit(typeof flags.kit === 'string' ? flags.kit : null));
    specimen = [path.join(HERE, '..', 'specimen'), path.join(HERE, '..', 'assets', 'specimen')].find(d => fs.existsSync(path.join(d, 'specimen.html')));
    if (!specimen) throw new Error('cannot find the specimen page');
  } catch (error) {
    return fail(error.message);
  }
  stop(project);
  const dir = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), PREFIX));
  writeDemo(dir, deal.options, data, specimen);
  const child = spawn(process.execPath, [fileURLToPath(import.meta.url), 'serve', '--dir', dir, '--state', stateFile(project), '--idle-minutes', String(idleMinutes), ...(flags.tick ? ['--tick', String(flags.tick)] : [])], { detached: true, stdio: 'ignore' });
  child.unref();
  for (let i = 0; i < 100; i++) {
    const state = readJson(stateFile(project));
    if (state && state.pid === child.pid && state.port) {
      console.log(`look-demo: ${deal.options.length} look${deal.options.length === 1 ? '' : 's'} at http://127.0.0.1:${state.port}/`);
      console.log(`look-demo: stop it with: node look-demo.mjs stop --project ${project} (it also stops by itself after ${idleMinutes} minutes without a request)`);
      return 0;
    }
    await new Promise(r => setTimeout(r, 100));
  }
  removeDemoDir(dir);
  return fail('the server did not start');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const code = await main();
  if (code !== null) process.exit(code);
}
