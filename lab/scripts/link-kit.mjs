#!/usr/bin/env node
/*
  link-kit.mjs - lets the kit's files find the lab's packages, so the lab can import ../shared/kit without a copy.

  Node, TypeScript and Turbopack look for a package in the node_modules folders above the file that imports it, and
  no folder above shared/kit has one. This makes shared/node_modules a link to lab/node_modules (ignored by git), so
  react, Base UI and the rest resolve to the lab's single copy of each. Safe to run again.

  Runs after `pnpm install` and before dev, build and typecheck.
*/
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const lab = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const link = path.resolve(lab, '..', 'shared', 'node_modules');
const windows = process.platform === 'win32';
const absolute = path.join(lab, 'node_modules');
const target = windows ? absolute : path.relative(path.dirname(link), absolute);

let present = null;
try {
  present = fs.lstatSync(link);
} catch {
  // no link yet
}
if (present) {
  if (!present.isSymbolicLink()) {
    console.error(`link-kit: ${link} exists and is not a link. Remove it, then run this again.`);
    process.exit(1);
  }
  if (path.resolve(path.dirname(link), fs.readlinkSync(link)) === absolute) process.exit(0);
  fs.unlinkSync(link);
}
fs.symlinkSync(target, link, windows ? 'junction' : 'dir');
console.log('link-kit: shared/node_modules -> lab/node_modules');
