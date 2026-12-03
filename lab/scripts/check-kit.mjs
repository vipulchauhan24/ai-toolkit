#!/usr/bin/env node
/*
  check-kit.mjs - runs check_ui.mjs on every matrix page of the lab, in every look the kit promises to hold.

    node scripts/check-kit.mjs [--only <page>[,<page>]] [--quick] [--port 3611] [--json]

  Starts the built lab (next start) and stops it again; it is the only thing that starts a server. Build first
  (pnpm build); `pnpm check` does both. For each matrix page it checks:

    the default look   five widths (1440, 1024, 768, 390, 320) in light and dark
    compact density    1440 and 390, light and dark
    corner radius      sharp and round, 1440 and 390, light
    palettes           violet, safety-orange, ink and night-sky (a dark-on-light, a light-on-dark and a near-black
                       accent), 1440 and 390, light and dark

  --quick checks the default look only. Exit 0 when no page has a FAIL, 1 when one has, 2 when the lab did not start,
  3 when Playwright or Chromium is missing.
*/
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const lab = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = name => {
  const i = args.indexOf(`--${name}`);
  return i < 0 ? null : args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true;
};
const port = Number(flag('port') || 3611);
const base = `http://localhost:${port}`;

const looks = [
  { name: 'default', widths: [1440, 1024, 768, 390, 320], themes: ['light', 'dark'] },
  { name: 'compact', widths: [1440, 390], themes: ['light', 'dark'], query: 'density=compact' },
  { name: 'sharp', widths: [1440, 390], themes: ['light'], query: 'radius=sharp' },
  { name: 'round', widths: [1440, 390], themes: ['light'], query: 'radius=round' },
  ...['violet', 'safety-orange', 'ink', 'night-sky'].map(p => ({ name: p, widths: [1440, 390], themes: ['light', 'dark'], query: `palette=${p}` })),
];

async function loadChecker() {
  const kit = path.join(lab, 'kit', 'scripts');
  // check_ui.mjs and measure.mjs are not copied into lab/kit (they are tools, not components): use the originals
  const original = path.resolve(lab, '..', 'shared', 'kit', 'scripts');
  const dir = fs.existsSync(path.join(kit, 'check_ui.mjs')) ? kit : original;
  const ui = await import(pathToFileURL(path.join(dir, 'check_ui.mjs')).href);
  const measure = await import(pathToFileURL(path.join(dir, 'measure.mjs')).href);
  return { checkPage: ui.checkPage, resolvePlaywright: measure.resolvePlaywright };
}

async function waitFor(url, ms = 20000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try {
      const response = await fetch(url);
      if (response.ok) return await response.text();
    } catch {
      // not up yet
    }
    await new Promise(r => setTimeout(r, 300));
  }
  return null;
}

async function main() {
  if (!fs.existsSync(path.join(lab, '.next', 'BUILD_ID'))) {
    console.error('check-kit: the lab is not built. Run `pnpm build` first (or `pnpm check`, which builds and checks).');
    return 2;
  }
  const { checkPage, resolvePlaywright } = await loadChecker();
  const playwright = resolvePlaywright([lab]);
  if (!playwright) {
    console.error('check-kit: Playwright is not installed. Run `pnpm install` in the lab, or set it up first (setup-chimp lists the tools).');
    return 3;
  }
  const server = spawn(process.execPath, [path.join(lab, 'node_modules', 'next', 'dist', 'bin', 'next'), 'start', '-p', String(port)], { cwd: lab, detached: true, stdio: 'ignore' });
  const stop = () => {
    try {
      process.kill(-server.pid, 'SIGTERM');
    } catch {
      // already gone
    }
  };
  process.on('exit', stop);
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => process.exit(130));
  const index = await waitFor(`${base}/`);
  if (!index) {
    console.error(`check-kit: the lab did not start on port ${port}`);
    return 2;
  }
  let pages = [...new Set([...index.matchAll(/href="\/matrix\/([a-z0-9-]+)"/g)].map(m => m[1]))];
  const only = flag('only');
  if (typeof only === 'string') pages = pages.filter(p => only.split(',').includes(p));
  if (!pages.length) {
    console.error('check-kit: no matrix page to check');
    return 2;
  }
  let browser;
  try {
    browser = await playwright.chromium.launch({ headless: true });
  } catch (cause) {
    console.error(`check-kit: Chromium could not start: ${String(cause.message).split('\n')[0]}`);
    return 3;
  }
  const report = [];
  let failed = false;
  try {
    for (const page of pages) {
      const found = new Map();
      let runs = 0;
      for (const look of flag('quick') ? looks.slice(0, 1) : looks) {
        const result = await checkPage(browser, { target: `${base}/matrix/${page}`, widths: look.widths, themes: look.themes, query: look.query });
        runs += result.runs.length;
        for (const f of result.faults) {
          const key = `${f.level}|${f.check}|${f.where}|${f.what}`;
          if (!found.has(key)) found.set(key, { ...f, at: [] });
          found.get(key).at.push(...f.at.map(a => `${look.name} ${a}`));
        }
      }
      const faults = [...found.values()];
      const fails = faults.filter(f => f.level === 'FAIL').length;
      if (fails) failed = true;
      report.push({ page, runs, fails, warns: faults.length - fails, faults });
      console.log(`${fails ? 'FAIL' : 'ok  '} ${page.padEnd(16)} ${fails} FAIL, ${faults.length - fails} WARN (${runs} runs)`);
      for (const f of faults) console.log(`  ${f.level} ${f.check}: ${f.where} ${f.what}  [${f.at.slice(0, 6).join(', ')}${f.at.length > 6 ? `, +${f.at.length - 6}` : ''}]`);
    }
  } finally {
    await browser.close();
  }
  const totals = report.reduce((t, r) => ({ fails: t.fails + r.fails, warns: t.warns + r.warns, runs: t.runs + r.runs }), { fails: 0, warns: 0, runs: 0 });
  console.log(`SUMMARY ${totals.fails} FAIL, ${totals.warns} WARN on ${pages.length} pages (${totals.runs} runs)`);
  console.log(failed ? 'FAIL' : 'PASS');
  if (flag('json')) fs.writeFileSync(path.join(lab, '.next', 'check-kit.json'), JSON.stringify(report, null, 2));
  return failed ? 1 : 0;
}

process.exit(await main());
