// Test helper: derives every palette in both themes with both primary rules and prints the contract problems as JSON.
// Run by test_kit.py. Usage: node palette-contract.mjs <kit folder>
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const kit = path.resolve(process.argv[2]);
const lib = f => import(pathToFileURL(path.join(kit, 'scripts', 'lib', f)).href);
const { contrast } = await lib('colour.mjs');
const { deriveRoles, ROLE_NAMES, STATUSES } = await lib('palette.mjs');
const { palettes } = JSON.parse(fs.readFileSync(path.join(kit, 'tokens', 'palettes.json'), 'utf8'));

const problems = [];
let derivations = 0;
for (const p of palettes) {
  for (const theme of ['light', 'dark']) {
    for (const primary of ['accent', 'ink']) {
      derivations++;
      const r = deriveRoles(p, theme, { primary });
      const where = `${p.id}/${theme}/${primary}`;
      const need = (what, value, min) => {
        if (value < min) problems.push(`${where}: ${what} is ${value}, needs ${min}`);
      };
      const grounds = [r.page, r.surface, r['surface-raised'], r['surface-active']];
      for (const g of grounds) {
        for (const t of ['text', 'text-muted', 'text-faint', 'link', ...STATUSES]) need(`${t} on ${g}`, contrast(r[t], g), 4.5);
      }
      need('accent-text on accent', contrast(r['accent-text'], r.accent), 4.5);
      need('primary-text on primary', contrast(r['primary-text'], r.primary), 4.5);
      need('primary-text on primary-hover', contrast(r['primary-text'], r['primary-hover']), 4);
      need('accent-soft-text on accent-soft', contrast(r['accent-soft-text'], r['accent-soft']), 4.5);
      for (const s of STATUSES) {
        need(`${s}-soft-text on ${s}-soft`, contrast(r[`${s}-soft-text`], r[`${s}-soft`]), 4.5);
        need(`${s}-text on ${s}`, contrast(r[`${s}-text`], r[s]), 4.5);
      }
      need('focus on page', contrast(r.focus, r.page), 3);
      need('focus on surface', contrast(r.focus, r.surface), 3);
      for (const c of ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-muted']) need(`${c} on surface`, contrast(r[c], r.surface), 3);
      const border = contrast(r.border, r.surface);
      const [low, high] = theme === 'light' ? [1.05, 1.45] : [1.1, 1.9];
      if (border < low || border > high) problems.push(`${where}: border contrast ${border} is outside ${low} to ${high}`);
      const steps = ['page', 'surface', 'surface-raised', 'surface-active'].map(n => r[n]);
      if (new Set(steps).size !== 4) problems.push(`${where}: two surfaces have the same colour`);
      for (const name of ROLE_NAMES) if (!/^#[0-9a-f]{6}$/.test(r[name] || '')) problems.push(`${where}: ${name} is ${r[name]}`);
    }
  }
}
console.log(JSON.stringify({ derivations, palettes: palettes.length, roles: ROLE_NAMES, problems }));
