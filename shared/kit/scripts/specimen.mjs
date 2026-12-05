#!/usr/bin/env node
/*
  specimen.mjs - puts a dealt look on the specimen screen, ready to open in a browser or to shoot.

    node specimen.mjs --tokens <styles/kit/tokens.css> --out <folder> [--theme light|dark] [--css <extra.css>]
         [--specimen <folder with specimen.html and specimen.css>]

  The specimen is one screen of the kit's key parts (a sidebar, a header, figures, tabs, a table, fields, buttons, badges,
  a progress bar) with the kit's default look. The tokens file that deal.mjs --pick writes is a Tailwind file, which a
  browser cannot read as it is: this turns its `@theme static` block into plain custom properties, which is all the
  specimen's stylesheet needs, and writes the result as look.css, linked after the specimen's own stylesheet.

  Writes <folder>/specimen.html, specimen.css and look.css. --theme chooses the light or the dark colours of the look.
  --css appends more CSS to look.css: the @font-face rules of the dealt typefaces, which the look names but does not load.

  Exit 0 done, 2 bad arguments or a tokens file that is not a dealt look. Standard library only. Node.js 22 or newer.
*/
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));

/** The dealt tokens as plain CSS: the `@theme static` block becomes `:root`, and the rest is already CSS. */
export function plainTokens(css) {
  const plain = css.replace(/@theme\s+static\s*\{/, ':root {');
  if (/@theme\b/.test(plain)) throw new Error('the tokens file has an @theme block that is not `@theme static`');
  if (!/--color-primary\s*:/.test(plain)) throw new Error('the tokens file sets no --color-primary: it is not a dealt look (deal.mjs --pick writes one)');
  return plain;
}

function parseArgs(args) {
  const flags = {};
  for (let i = 0; i < args.length; i++) {
    if (!args[i].startsWith('--')) continue;
    const next = args[i + 1];
    flags[args[i].slice(2)] = next !== undefined && !next.startsWith('--') ? (i++, next) : true;
  }
  return flags;
}

function main() {
  const flags = parseArgs(process.argv.slice(2));
  const fail = message => {
    console.error(`specimen: ${message}`);
    return 2;
  };
  if (typeof flags.tokens !== 'string' || typeof flags.out !== 'string') return fail('usage: specimen.mjs --tokens <tokens.css> --out <folder> [--theme light|dark] [--css <extra.css>]');
  const theme = typeof flags.theme === 'string' ? flags.theme : 'light';
  if (!['light', 'dark'].includes(theme)) return fail('--theme is light or dark');
  const candidates = [flags.specimen, path.join(HERE, '..', 'specimen'), path.join(HERE, '..', 'assets', 'specimen')].filter(c => typeof c === 'string').map(c => path.resolve(c));
  const source = candidates.find(dir => fs.existsSync(path.join(dir, 'specimen.html')) && fs.existsSync(path.join(dir, 'specimen.css')));
  if (!source) return fail(`cannot find the specimen (looked in ${candidates.join(', ')})`);
  for (const file of [flags.tokens, ...(typeof flags.css === 'string' ? [flags.css] : [])]) if (!fs.existsSync(file)) return fail(`${file} does not exist`);

  let look;
  try {
    look = plainTokens(fs.readFileSync(flags.tokens, 'utf8'));
  } catch (error) {
    return fail(error.message);
  }
  if (typeof flags.css === 'string') look += `\n${fs.readFileSync(flags.css, 'utf8')}`;

  const out = path.resolve(flags.out);
  fs.mkdirSync(out, { recursive: true });
  fs.copyFileSync(path.join(source, 'specimen.css'), path.join(out, 'specimen.css'));
  fs.writeFileSync(path.join(out, 'look.css'), look);
  const html = fs
    .readFileSync(path.join(source, 'specimen.html'), 'utf8')
    .replace(/data-theme="(?:light|dark)"/, `data-theme="${theme}"`)
    .replace('<link rel="stylesheet" href="specimen.css">', '<link rel="stylesheet" href="specimen.css"><link rel="stylesheet" href="look.css">');
  fs.writeFileSync(path.join(out, 'specimen.html'), html);
  console.log(`specimen: wrote ${path.join(out, 'specimen.html')} (${theme})`);
  return 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) process.exit(main());
