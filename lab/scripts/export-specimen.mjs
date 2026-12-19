#!/usr/bin/env node
/*
  export-specimen.mjs - writes the specimen screen as a static page: shared/kit/specimen/specimen.html and specimen.css.

    node scripts/export-specimen.mjs [--out <folder>] [--port 3615]

  Starts the built lab (next start), opens /specimen in a browser, waits for the page to hydrate, and keeps its markup and its
  stylesheet; then it stops the server. The page is taken after hydration because that is when its controls are named and its
  tabs are placed. Build first (pnpm build); `pnpm specimen` does both. The page has no script: it is plain markup that a
  browser draws at once, so a dealt look can be applied to it (shared/kit/scripts/specimen.mjs) and shot. The lab's own font
  files are left out of the stylesheet: the typefaces of a look are the look's own.

  Run it after a change to a component, a token or the specimen page, and commit the two files it writes.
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
const out = path.resolve(typeof flag('out') === 'string' ? flag('out') : path.join(lab, '..', 'shared', 'kit', 'specimen'));
const port = Number(flag('port') || 3615);
const base = `http://localhost:${port}`;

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

/** The markup of the page without the framework's scripts and links, pointing at one stylesheet. */
export function staticPage(html) {
  return html
    .replace(/<script\b[\s\S]*?<\/script>/g, '')
    .replace(/<next-route-announcer\b[\s\S]*?<\/next-route-announcer>/g, '')
    .replace(/<link\b[^>]*\brel="(?:stylesheet|preload|modulepreload)"[^>]*>/g, '')
    .replace(/<meta\b[^>]*name="next-size-adjust"[^>]*>/g, '')
    .replace(/<html\b[^>]*>/, '<html lang="en" data-theme="light">')
    .replace('</head>', '<link rel="stylesheet" href="specimen.css"></head>');
}

/** The stylesheets of the page as one, without the font files of the lab. */
export const staticCss = sheets => `${sheets.join('\n').replace(/@font-face\s*\{[^}]*\}/g, '').replace(/\/\*#\s*sourceMappingURL=[^*]*\*\//g, '').trim()}\n`;

async function main() {
  if (!fs.existsSync(path.join(lab, '.next', 'BUILD_ID'))) {
    console.error('export-specimen: the lab is not built. Run `pnpm build` first (or `pnpm specimen`, which builds and exports).');
    return 2;
  }
  const { resolvePlaywright } = await import(pathToFileURL(path.resolve(lab, '..', 'shared', 'kit', 'scripts', 'measure.mjs')).href);
  const playwright = resolvePlaywright([lab]);
  if (!playwright) {
    console.error('export-specimen: Playwright is not installed. Run `pnpm install` in the lab first.');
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
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => process.exit(130)); // a timeout of the test that runs this stops the server too
  if (!(await waitFor(`${base}/`))) {
    console.error(`export-specimen: the lab did not answer on ${base}`);
    return 2;
  }
  const browser = await playwright.chromium.launch({ headless: true });
  let html;
  let hrefs;
  try {
    const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' })).newPage();
    await page.goto(`${base}/specimen`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts && document.fonts.ready);
    await page.waitForTimeout(500);
    html = `<!DOCTYPE html>${await page.evaluate(() => document.documentElement.outerHTML)}`;
    hrefs = await page.evaluate(() => [...document.querySelectorAll('link[rel="stylesheet"]')].map(l => l.href));
  } finally {
    await browser.close();
  }
  if (!hrefs.length) {
    console.error('export-specimen: the page links no stylesheet');
    return 2;
  }
  const sheets = [];
  for (const href of hrefs) sheets.push(await (await fetch(href)).text());
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'specimen.html'), `${staticPage(html).trim()}\n`);
  fs.writeFileSync(path.join(out, 'specimen.css'), staticCss(sheets));
  const kb = f => Math.round(fs.statSync(path.join(out, f)).size / 1024);
  console.log(`export-specimen: wrote ${path.relative(process.cwd(), out)}/specimen.html (${kb('specimen.html')} KB) and specimen.css (${kb('specimen.css')} KB)`);
  return 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) process.exit(await main());
