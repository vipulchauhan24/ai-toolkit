#!/usr/bin/env node
/*
  stacks.mjs - reads a project's package.json and says which stack the finish gate covers.

    node stacks.mjs [project folder]      prints the answer as JSON

  The gate covers three stacks:
    next   a project with "next" in its dependencies          project checks, browser checks, copy lint
    react  a project with "react" and no Next.js              project checks, browser checks, copy lint
    node   a package.json with no UI framework                project checks only
  Everything else is "none": no package.json (Python, Go, Rust, ...), or a UI framework the gate has no
  checks for (Vue, Svelte, Angular, Solid, Astro). The gate allows the finish and says so.

  Standard library only. Node.js 22 or newer.
*/
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// UI frameworks the gate has no browser checks for. React wrappers (Remix, Gatsby) list react too.
const OTHER_UI = ['vue', 'nuxt', 'svelte', '@sveltejs/kit', '@angular/core', 'solid-js', 'astro', 'preact', 'lit', 'ember-source'];
// package.json scripts the gate falls back to when a project has no .agent/checks.sh, in this order.
export const FALLBACK_SCRIPTS = ['typecheck', 'lint', 'test', 'build'];

function readPackage(dir) {
  try {
    return JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
  } catch {
    return null;
  }
}

function packageManager(dir, pkg) {
  const has = f => fs.existsSync(path.join(dir, f));
  if (has('pnpm-lock.yaml')) return 'pnpm';
  if (has('yarn.lock')) return 'yarn';
  if (has('bun.lock') || has('bun.lockb')) return 'bun';
  if (has('package-lock.json')) return 'npm';
  const declared = String((pkg && pkg.packageManager) || '').split('@')[0];
  return ['pnpm', 'yarn', 'bun', 'npm'].includes(declared) ? declared : 'npm';
}

/** @returns {{stack: 'next'|'react'|'node'|'none', covered: boolean, ui: boolean, reason: string, packageManager: string|null, scripts: string[]}} */
export function detectStack(dir) {
  const pkg = readPackage(dir);
  if (!pkg) {
    const other = ['pyproject.toml', 'requirements.txt', 'go.mod', 'Cargo.toml', 'pom.xml', 'build.gradle', 'Gemfile', 'composer.json']
      .find(f => fs.existsSync(path.join(dir, f)));
    const reason = other ? `${other} found and no package.json` : 'no package.json';
    return { stack: 'none', covered: false, ui: false, reason, packageManager: null, scripts: [] };
  }
  const deps = { ...pkg.peerDependencies, ...pkg.devDependencies, ...pkg.dependencies };
  const scripts = FALLBACK_SCRIPTS.filter(s => pkg.scripts && pkg.scripts[s]);
  const manager = packageManager(dir, pkg);
  const make = (stack, ui, reason) => ({ stack, covered: stack !== 'none', ui, reason, packageManager: manager, scripts });
  if (deps.next) return make('next', true, 'next in package.json');
  if (deps.react) return make('react', true, 'react in package.json');
  const other = OTHER_UI.find(name => deps[name]);
  if (other) return { ...make('none', false, `${other} in package.json: the gate has no checks for it`), covered: false };
  return make('node', false, 'package.json without a UI framework');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const dir = path.resolve(process.argv[2] || '.');
  console.log(JSON.stringify(detectStack(dir), null, 2));
}
