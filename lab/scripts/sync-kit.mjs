#!/usr/bin/env node
/*
  sync-kit.mjs - copies the kit's components, tokens and colour scripts from ../shared/kit into lab/kit/.

  The lab behaves like a project that holds the kit's files: its own node_modules sits above them, so the
  components import react, Base UI and Lucide the way they will in a project. Edit ../shared/kit, never lab/kit.
  Runs before dev, build and typecheck.
*/
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const lab = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = path.resolve(lab, '..', 'shared', 'kit');
const target = path.join(lab, 'kit');

if (path.basename(target) !== 'kit' || path.dirname(target) !== lab) throw new Error(`refusing to replace ${target}`);
fs.rmSync(target, { recursive: true, force: true });
for (const part of ['components', 'tokens', 'scripts/lib']) {
  const from = path.join(source, part);
  if (fs.existsSync(from)) fs.cpSync(from, path.join(target, part), { recursive: true });
}
console.log('synced shared/kit into lab/kit');
