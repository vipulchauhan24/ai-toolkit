#!/usr/bin/env node
/*
  gate.mjs - the finish gate: while a build is armed, an agent may not finish with faults it can fix.

    node gate.mjs arm   [--mode auto|manual] [--rounds 3] [--folder <dir>] [--new]
        arms a build in the project folder: writes .agent/gate/build.json and copies this script and its
        neighbours (stacks.mjs, check_ui.mjs, measure.mjs, copy_lint.py, quality-bar.json, when present) into
        .agent/gate/, so the hook finds them whichever way the skill was installed. On a build that is still
        armed it only updates mode and rounds, unless --new.
    node gate.mjs stop
        the Stop hook: reads Claude Code's JSON message on stdin, answers on stdout (see "The hook").
    node gate.mjs run   [--fast | --full] [--folder <dir>]
        the same checks by hand: prints the faults, counts no round, blocks nothing. Last line is one of
        GATE: PASS | FAIL <n> | OPEN <n> | NOT-COVERED | ERROR | OFF   (a fast run says so after it)
    node gate.mjs reset [--tier fast|full] [--folder <dir>]
        a fresh round budget, and the tier the hook and a plain `run` use from now on: the orchestrator calls it at the start
        of a task. Without --tier the tier is full.
    node gate.mjs close --words "<what the user said>" [--folder <dir>]
        only when the user says to ship the build as it is: closes it with their words; every later stop is
        allowed. Refuses an empty --words.
    node gate.mjs status [--folder <dir>]   prints the build and the last result

  The hook, declared in the frontmatter of the skills that build:

    hooks:
      Stop:
        - hooks:
            - type: command
              timeout: 600
              command: 'test -f "$CLAUDE_PROJECT_DIR/.agent/gate/gate.mjs" || exit 0; exec node "$CLAUDE_PROJECT_DIR/.agent/gate/gate.mjs" stop'

  (Checked with Claude Code 2.1.334: a Stop hook in a plugin skill's frontmatter runs and can block; the
  variable ${CLAUDE_SKILL_DIR} is empty inside a hook command, $CLAUDE_PROJECT_DIR is set, so the command calls
  the copy that "arm" made in the project.)

  What the hook answers, always with exit 0:
    nothing                                     no build armed, build closed, or every check passed
    {"decision":"block","reason":"..."}         faults the agent can fix; the reason lists each with where and how
    {"systemMessage":"..."}                     allowed, with a note for the user: faults left after the last round,
                                                a stack the gate does not cover, manual mode, or a gate error

  Files, in <project>/.agent/gate/:
    build.json    the armed build: mode, rounds, rounds used, history of runs, the user's override
    result.json   the last run: run id, status, stages, faults, decision. Task records quote it
                  ("Gate: PASS g-20261203T120000-ab12"); the gate checks that quote against its history.

  The checks, in order:
    project   bash .agent/checks.sh, else the package.json scripts typecheck, lint, test, build (stops at the first
              failure). Its output is read for the file and line of a type error, the name of a failing test,
              the place of a lint error.
    ui        React and Next.js only: check_ui.mjs --gate, next to this script: the kit's files unchanged, the dealt tokens, no
              raw values, and on the built app every screen listed in .agent/screens.json that changed since it passed. When the script is not beside the gate
              the stage is "unavailable"; when Playwright or a browser is missing it is "error". Neither blocks.
    copy      React and Next.js only: copy_lint.py on the files in .agent/copy/.
    records   task records in .agent/build/<plan>/T-nnn.md and screen reports in .agent/screens/ written since the last pass: one that says "checks passed"
              while this run failed, or quotes a gate run that does not say what it claims, is a fault.

  Tiers: a full run is every check above. A fast run leaves out what takes minutes: in the project stage the build and the
  end-to-end tests (checks.sh is run with CHECKS_TIER=fast; without checks.sh the `build` script is skipped), and in the ui
  stage every screen in the browser (the project's files are still checked). It is for a task in the middle of a phase that is
  no screen and no wire-up; the last task of a phase, a screen, a wire-up and the release use the full tier. The tier is in
  result.json and in each entry of the history. A fast run is never quoted as a full one: a record that says "all checks
  passed" and quotes a fast run is a fault. With no tier set, the hook runs the full tier.

  Rounds: each blocked stop is one round. After --rounds blocks (default 3) the next stop is allowed, the faults
  still open go in the message and in result.json, and the gate keeps allowing until a run passes or "reset".
  Manual mode reports and never blocks. The gate never traps an agent: a crash, a timeout (570 s) or a
  missing bash allows the finish and says why.

  Exit codes of the commands other than "stop": 0 PASS, OFF, NOT-COVERED, ARMED; 1 FAIL or OPEN; 2 bad
  arguments or ERROR.

  Standard library only. Node.js 22 or newer, bash for the check script.
*/
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { detectStack } from './stacks.mjs';

const SELF = fileURLToPath(import.meta.url);
const GATE_DIR = path.join('.agent', 'gate');
const NEIGHBOURS = ['gate.mjs', 'stacks.mjs', 'check_ui.mjs', 'measure.mjs', 'lib/judge.mjs', 'lib/integrity.mjs', 'lib/screens.mjs', 'lib/changed.mjs', 'copy_lint.py', 'app-copy-rules.md', 'quality-bar.json'];
const DEFAULT_ROUNDS = 3;
const BUDGET_MS = 570_000; // under the 600 s a Stop hook may take
const LISTED = 12; // faults listed in one message
const KEEP_HISTORY = 200;

const HOW = {
  types: 'Fix the type error at the place named. Do not silence it with any, a cast or a ts-ignore comment.',
  tests: 'Fix the code under test, or the test if it is wrong. Do not skip, delete or loosen the test.',
  lint: 'Fix the lint error at the place named. Do not disable the rule.',
  build: 'Fix the build error shown, then build again.',
  format: 'Run the project formatter.',
  e2e: 'Fix the failing browser test.',
  checks: 'Fix the failing check, then run bash .agent/checks.sh.',
  record: "Run the check script, fix the faults, then correct the record so it quotes the gate's result.",
};

// ---------------------------------------------------------------------------------------------- helpers
const iso = () => new Date().toISOString();
const stripAnsi = s => s.replace(/\x1b\[[0-9;?]*[A-Za-z]/g, '');
const oneLine = (s, n = 200) => String(s).replace(/\s+/g, ' ').trim().slice(0, n);
const newRunId = () => `g-${iso().replace(/[-:]/g, '').replace(/\..*/, '')}-${crypto.randomBytes(2).toString('hex')}`;

function readJson(file, fallback = null) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
}

function writeJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, `${JSON.stringify(value, null, 2)}\n`);
  fs.renameSync(tmp, file);
}

const files = dir => ({
  build: path.join(dir, GATE_DIR, 'build.json'),
  result: path.join(dir, GATE_DIR, 'result.json'),
});

/** The folder that holds an armed build: the start folder or the first one above it. */
function findProject(start) {
  for (let dir = path.resolve(start); ; dir = path.dirname(dir)) {
    if (fs.existsSync(files(dir).build)) return dir;
    if (path.dirname(dir) === dir) return null;
  }
}

function gitHead(dir) {
  const r = spawnSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: dir, encoding: 'utf8' });
  return r.status === 0 ? r.stdout.trim() : null;
}

async function readStdin(ms = 2000) {
  if (process.stdin.isTTY) return '';
  return new Promise(resolve => {
    let data = '';
    const finish = () => {
      clearTimeout(timer);
      process.stdin.destroy();
      resolve(data);
    };
    const timer = setTimeout(finish, ms);
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', chunk => (data += chunk));
    process.stdin.on('end', finish);
    process.stdin.on('error', finish);
  });
}

// ------------------------------------------------------------------------------------------ run a command
function run(command, args, { cwd, timeoutMs, env: extra = {} }) {
  return new Promise(resolve => {
    const started = Date.now();
    const env = { ...process.env, CI: '1', NO_COLOR: '1', FORCE_COLOR: '0', ...extra };
    let child;
    try {
      child = spawn(command, args, { cwd, env, detached: true, stdio: ['ignore', 'pipe', 'pipe'] });
    } catch (error) {
      return resolve({ code: null, output: '', error: String(error), timedOut: false, seconds: 0 });
    }
    let output = '';
    let timedOut = false;
    const add = chunk => {
      if (output.length < 2_000_000) output += chunk;
    };
    child.stdout.on('data', add);
    child.stderr.on('data', add);
    const timer = setTimeout(() => {
      timedOut = true;
      try {
        process.kill(-child.pid, 'SIGKILL');
      } catch {
        child.kill('SIGKILL');
      }
    }, Math.max(1000, timeoutMs));
    const done = (code, error) => {
      clearTimeout(timer);
      resolve({ code, output, error, timedOut, seconds: Math.round((Date.now() - started) / 100) / 10 });
    };
    child.on('error', error => done(null, error.code === 'ENOENT' ? `${command} not found` : String(error)));
    child.on('close', code => done(code));
  });
}

// ------------------------------------------------------------------------------------ reading faults
const faultId = (check, where, what) =>
  `${check}:${crypto.createHash('sha1').update(`${where}|${what}`).digest('hex').slice(0, 8)}`;

function makeFault(check, where, what, how = HOW[check] || HOW.checks, level = 'FAIL') {
  return { id: faultId(check, where, what), level, check, where, what, how };
}

function checkKind(name) {
  const n = name.toLowerCase();
  if (/type/.test(n)) return 'types';
  if (/lint/.test(n)) return 'lint';
  if (/e2e|end to end|playwright/.test(n)) return 'e2e';
  if (/test/.test(n)) return 'tests';
  if (/build/.test(n)) return 'build';
  if (/format|prettier|fmt/.test(n)) return 'format';
  return 'checks';
}

/** Turns the output of one failed check into faults with a place and a reason. */
function parseFaults(name, raw) {
  const kind = checkKind(name);
  const lines = stripAnsi(raw).split('\n');
  const faults = [];
  const seen = new Set();
  const add = (check, where, what) => {
    const key = `${check}|${where}|${what}`;
    if (!seen.has(key)) {
      seen.add(key);
      faults.push(makeFault(check, where, what));
    }
  };
  let eslintFile = null;
  lines.forEach((line, i) => {
    let m = line.match(/^(.+?)\((\d+),(\d+)\): error (TS\d+): (.+)$/); // tsc, plain
    if (m) return add('types', `${m[1].trim()}:${m[2]}:${m[3]}`, oneLine(`${m[4]}: ${m[5]}`));
    m = line.match(/^(\S+?):(\d+):(\d+) - error (TS\d+): (.+)$/); // tsc, pretty
    if (m) return add('types', `${m[1]}:${m[2]}:${m[3]}`, oneLine(`${m[4]}: ${m[5]}`));
    m = line.match(/^\s*(?:FAIL|×|✗|✖)\s+(\S+\.(?:test|spec)\.[cm]?[jt]sx?)\s*(?:>|›)\s*(.+?)\s*$/); // vitest
    if (m) {
      const reason = lines.slice(i + 1, i + 6).find(l => /\S/.test(l) && !/^\s*(?:FAIL|[❯⎯])/.test(l));
      return add('tests', m[1], oneLine(`test "${m[2]}"${reason ? `: ${reason}` : ''}`));
    }
    m = line.match(/^\s*●\s+(.+?)\s*$/); // jest: "● suite › test"
    if (m && /›/.test(m[1])) {
      const file = lines.slice(0, i).reverse().map(l => l.match(/^\s*FAIL\s+(\S+)/)).find(Boolean);
      return add('tests', file ? file[1] : 'tests', oneLine(`test "${m[1]}"`));
    }
    m = line.match(/^\s*test at (\S+?):(\d+):(\d+)\s*$/); // node:test, "failing tests" summary
    if (m) {
      const named = lines.slice(i + 1, i + 3).map(l => l.match(/^\s*[✖×]\s+(.+?)(?:\s+\([\d.]+ms\))?\s*$/)).find(Boolean);
      return add('tests', `${m[1]}:${m[2]}:${m[3]}`, oneLine(`test "${named ? named[1] : 'unnamed'}"`));
    }
    m = line.match(/^\s*,-\[(.+?):(\d+):(\d+)\]/); // oxlint
    if (m) {
      const head = lines.slice(Math.max(0, i - 4), i).reverse().find(l => /^\s*[x×]\s/.test(l));
      return add('lint', `${m[1]}:${m[2]}:${m[3]}`, oneLine(head ? head.replace(/^\s*[x×]\s+/, '') : 'lint error'));
    }
    if (/^\S.*\.[cm]?[jt]sx?$/.test(line.trim()) && !/^\s/.test(line)) eslintFile = line.trim(); // eslint file header
    m = line.match(/^\s+(\d+):(\d+)\s+error\s+(.+?)\s{2,}(\S+)\s*$/); // eslint stylish
    if (m && eslintFile) add('lint', `${eslintFile}:${m[1]}:${m[2]}`, oneLine(`${m[4]}: ${m[3]}`));
  });
  if (!faults.length) {
    const text = lines.filter(l => /\S/.test(l)).slice(0, 4).join(' | ');
    faults.push(makeFault(kind, `check "${name}"`, oneLine(text || 'the check failed without output', 300)));
  }
  return faults;
}

// -------------------------------------------------------------------------------------------- the stages
async function projectStage(dir, stack, deadline, tier = 'full') {
  const script = path.join(dir, '.agent', 'checks.sh');
  const stage = { name: 'project', status: 'pass', seconds: 0, command: null, exit: 0, faults: [] };
  const fail = (name, result) => {
    stage.status = 'fail';
    stage.exit = result.code;
    stage.faults = parseFaults(name, result.output);
  };
  if (fs.existsSync(script)) {
    stage.command = 'bash .agent/checks.sh';
    const r = await run('bash', [script], { cwd: dir, timeoutMs: deadline - Date.now(), env: { CHECKS_TIER: tier } });
    stage.seconds = r.seconds;
    // a checks.sh from before the tiers ignores CHECKS_TIER and runs everything: say so, so the fast tier is not taken for faster
    if (tier === 'fast' && !/CHECKS_TIER/.test(fs.readFileSync(script, 'utf8'))) {
      stage.untiered = true;
      stage.note = 'checks.sh does not read CHECKS_TIER, so the fast tier ran all of it; add the fast and full split of the coder-chimp template to save the time';
    }
    if (r.error || r.timedOut) return { ...stage, status: 'error', exit: r.code, note: r.timedOut ? 'the check script ran out of time' : r.error };
    if (r.code !== 0) {
      const name = (stripAnsi(r.output).match(/^FAILED:\s*(.+)$/m) || [null, 'checks'])[1].trim();
      const after = stripAnsi(r.output).split('\n');
      const at = after.findIndex(l => /^FAILED:/.test(l));
      fail(name, { ...r, output: at < 0 ? r.output : after.slice(at + 1).join('\n') });
    }
    return stage;
  }
  // the fast tier leaves the build out
  const scripts = tier === 'fast' ? stack.scripts.filter(s => s !== 'build') : stack.scripts;
  if (!scripts.length) {
    return { ...stage, status: 'unavailable', note: `no .agent/checks.sh and no typecheck, lint, test${tier === 'fast' ? '' : ' or build'} script in package.json: nothing to run` };
  }
  const pm = stack.packageManager || 'npm';
  stage.command = scripts.map(s => `${pm} run ${s}`).join(' && ');
  for (const name of scripts) {
    const r = await run(pm, ['run', name], { cwd: dir, timeoutMs: deadline - Date.now() });
    stage.seconds += r.seconds;
    if (r.error || r.timedOut) return { ...stage, status: 'error', exit: r.code, note: r.timedOut ? `${name} ran out of time` : r.error };
    if (r.code !== 0) {
      fail(name, r);
      break;
    }
  }
  return stage;
}

/** ui and copy: a script that sits next to the gate. When it is not there, the stage is "unavailable". */
async function externalStage(name, dir, file, command, args, deadline) {
  const gateDir = path.join(dir, GATE_DIR);
  if (!fs.existsSync(path.join(gateDir, file))) {
    return { name, status: 'unavailable', seconds: 0, faults: [], note: `${file} is not beside the gate; this check did not run` };
  }
  const r = await run(command, [path.join(gateDir, file), ...args], { cwd: dir, timeoutMs: deadline - Date.now() });
  if (r.error || r.timedOut) return { name, status: 'error', seconds: r.seconds, faults: [], note: r.timedOut ? 'ran out of time' : r.error };
  if (r.code === 3) return { name, status: 'error', seconds: r.seconds, faults: [], note: oneLine(r.output, 300) }; // a tool is missing
  let faults = [];
  try {
    const json = r.output.slice(r.output.indexOf('{'), r.output.lastIndexOf('}') + 1); // a warning may be printed around it
    faults = (JSON.parse(json).faults || []).map(f => makeFault(f.check || name, f.where || '', f.what || '', f.how || HOW.checks, f.level || 'FAIL'));
  } catch {
    return { name, status: 'error', seconds: r.seconds, faults: [], note: `${file} printed something other than JSON` };
  }
  return { name, status: faults.some(f => f.level === 'FAIL') ? 'fail' : 'pass', seconds: r.seconds, faults };
}

// ---------------------------------------------------------------------------------------- task records
function readRecords(dir) {
  const root = path.join(dir, '.agent', 'build');
  const list = [];
  const ls = p => {
    try {
      return fs.readdirSync(p, { withFileTypes: true });
    } catch {
      return [];
    }
  };
  for (const plan of ls(root).filter(d => d.isDirectory())) {
    for (const f of ls(path.join(root, plan.name)).filter(d => d.isFile() && /^T-[\w.-]+\.md$/i.test(d.name))) {
      const file = path.join(root, plan.name, f.name);
      const text = fs.readFileSync(file, 'utf8');
      const status = (text.match(/^\|\s*Status\s*\|\s*([^|]+?)\s*\|/im) || [])[1];
      const result = (text.match(/^##\s+Result\s*\n([\s\S]*?)(?=^##\s|(?![\s\S]))/im) || [])[1] || '';
      const quote = text.match(/\bGate:\s*(PASS|FAIL|OPEN)\s+(g-[\w-]+)/i);
      list.push({
        id: f.name.replace(/\.md$/i, ''),
        file: path.relative(dir, file),
        status: (status || '').toLowerCase(),
        result,
        quote: quote ? { status: quote[1].toLowerCase(), runId: quote[2] } : null,
        mtimeMs: fs.statSync(file).mtimeMs,
      });
    }
  }
  for (const f of ls(path.join(dir, '.agent', 'screens')).filter(d => d.isFile() && d.name.endsWith('.md'))) {
    const file = path.join(dir, '.agent', 'screens', f.name);
    const text = fs.readFileSync(file, 'utf8');
    const quote = text.match(/\bGate:\s*(PASS|FAIL|OPEN)\s+(g-[\w-]+)/i);
    list.push({
      id: f.name.replace(/\.md$/i, ''),
      file: path.relative(dir, file),
      status: ((text.match(/^\|\s*Status\s*\|\s*([^|]+?)\s*\|/im) || [])[1] || '').toLowerCase(),
      result: (text.match(/^##\s+Result\s*\n([\s\S]*?)(?=^##\s|(?![\s\S]))/im) || [])[1] || '',
      quote: quote ? { status: quote[1].toLowerCase(), runId: quote[2] } : null,
      mtimeMs: fs.statSync(file).mtimeMs,
    });
  }
  return list;
}

/** A record written since the last pass must agree with the gate. Earlier records are settled. */
function recordFaults(dir, build, current) {
  const since = Date.parse(build.lastPassAt || build.armedAt) || 0;
  const faults = [];
  for (const r of readRecords(dir)) {
    if (r.mtimeMs <= since) continue;
    const claimsPass = ['done', 'built'].includes(r.status) && (/checks?\s+passed/i.test(r.result) || (r.quote && r.quote.status === 'pass'));
    if (current.failed && claimsPass) {
      faults.push(makeFault('record', r.file, `Record ${r.id} says checks passed, but that does not match the gate's result: this run failed (${current.runId}).`, HOW.record));
    } else if (r.quote) {
      const known = (build.history || []).find(h => h.runId === r.quote.runId);
      if (!known || known.status !== r.quote.status) {
        const said = known ? `that run's result was ${known.status}` : 'the gate has no such run';
        faults.push(makeFault('record', r.file, `Record ${r.id} quotes "Gate: ${r.quote.status.toUpperCase()} ${r.quote.runId}", but that does not match the gate's result: ${said}.`, HOW.record));
      } else if (known.tier === 'fast' && /all checks passed/i.test(r.result)) {
        faults.push(makeFault('record', r.file, `Record ${r.id} says all checks passed, but the run it quotes (${r.quote.runId}) was the fast tier: the build, the end-to-end tests and the screens were not checked.`, HOW.record));
      }
    }
  }
  return faults;
}

// -------------------------------------------------------------------------------------------- one run
async function evaluate(dir, build, stack, tier = 'full') {
  const deadline = Date.now() + BUDGET_MS;
  const runId = newRunId();
  const stages = [await projectStage(dir, stack, deadline, tier)];
  if (stack.ui) {
    const projectFailed = stages[0].status === 'fail';
    stages.push(projectFailed
      ? { name: 'ui', status: 'skipped', seconds: 0, faults: [], note: 'skipped: the project checks failed' }
      : await externalStage('ui', dir, 'check_ui.mjs', 'node', tier === 'fast' ? ['--gate', '--no-screens', '--json', '--project', dir] : ['--gate', '--changed', '--json', '--project', dir], deadline));
    stages.push(await externalStage('copy', dir, 'copy_lint.py', 'python3', ['--json', '--project', dir], deadline));
  }
  const broke = stages.some(s => s.status === 'error');
  let faults = stages.flatMap(s => s.faults);
  const failed = faults.some(f => f.level === 'FAIL') || stages.some(s => s.status === 'fail');
  const records = recordFaults(dir, build, { failed, runId });
  faults = faults.concat(records);
  const hasFail = faults.some(f => f.level === 'FAIL');
  return {
    runId,
    at: iso(),
    head: gitHead(dir),
    mode: build.mode,
    tier,
    stack: stack.stack,
    stages: stages.map(({ faults: _f, ...rest }) => rest),
    faults,
    status: hasFail ? 'fail' : broke ? 'error' : 'pass',
  };
}

function describe(faults) {
  const fails = faults.filter(f => f.level === 'FAIL');
  const warns = faults.filter(f => f.level !== 'FAIL');
  const lines = [];
  const entry = (f, i) => {
    lines.push(`${i}. ${f.level} ${f.check}${f.where ? ` - ${f.where}` : ''}`, `   ${f.what}`, `   Fix: ${f.how}`);
  };
  fails.slice(0, LISTED).forEach((f, i) => entry(f, i + 1));
  if (fails.length > LISTED) lines.push(`   ...and ${fails.length - LISTED} more FAILs.`);
  if (warns.length) {
    lines.push('Warnings (they never block):');
    warns.slice(0, LISTED).forEach((f, i) => entry(f, i + 1));
  }
  return lines.join('\n');
}

function notes(result) {
  return result.stages.filter(s => (['unavailable', 'error', 'skipped'].includes(s.status) || s.untiered) && s.note).map(s => `Stage ${s.name}: ${s.note}.`);
}

// ------------------------------------------------------------------------------------------ the answer
function say(object) {
  process.stdout.write(`${JSON.stringify(object)}\n`);
}

/** Records the run in build.json and result.json and works out what the hook answers. */
function settle(dir, build, result, { count }) {
  const failCount = result.faults.filter(f => f.level === 'FAIL').length;
  let decision = 'allow';
  let message = '';
  if (result.status === 'error') {
    message = `Build gate: a check could not run, so the finish is allowed. ${notes(result).join(' ')}`.trim();
  } else if (failCount === 0) {
    build.roundsUsed = 0;
    build.open = null;
    build.lastPassAt = result.at;
    const warns = result.faults.length;
    const fastNote = result.tier === 'fast' ? 'Build gate (fast tier): the build, the end-to-end tests and the screens were not checked; the full tier runs at the end of the phase.' : '';
    message = [warns ? `Build gate: pass, with ${warns} warning${warns === 1 ? '' : 's'}.\n${describe(result.faults)}` : '', fastNote, ...notes(result)].filter(Boolean).join('\n');
  } else if (build.mode === 'manual') {
    result.status = 'fail';
    message = `Build gate (manual mode, nothing blocked): ${failCount} fault${failCount === 1 ? '' : 's'}.\n${describe(result.faults)}`;
  } else if (build.roundsUsed >= build.roundsMax) {
    result.status = 'open';
    build.open = { at: result.at, runId: result.runId, faults: result.faults.map(f => f.id) };
    message = `Build gate: ${failCount} fault${failCount === 1 ? '' : 's'} still open after ${build.roundsMax} rounds. The finish is allowed; list them in the report.\n${describe(result.faults)}`;
  } else {
    if (count) build.roundsUsed += 1;
    decision = count ? 'block' : 'allow';
    message = `Build gate: ${failCount} fault${failCount === 1 ? '' : 's'} to fix (round ${build.roundsUsed} of ${build.roundsMax}).\n\n${describe(result.faults)}\n\nFix these and finish again. Do not skip, delete or loosen a test or a check just to get a pass; change a test only when the test itself is wrong, and say so. After round ${build.roundsMax} the gate lets you finish and lists what is still open.`;
  }
  result.round = build.roundsUsed;
  result.roundsMax = build.roundsMax;
  result.decision = decision;
  result.reason = message;
  build.history = [...(build.history || []), { runId: result.runId, at: result.at, status: result.status, decision, tier: result.tier }].slice(-KEEP_HISTORY);
  build.updatedAt = result.at;
  writeJson(files(dir).build, build);
  writeJson(files(dir).result, result);
  return { decision, message };
}

/** A stack the gate does not cover: write the result so a report can quote it, change nothing else. */
function recordNotCovered(dir, build, stack, text) {
  const result = { runId: newRunId(), at: iso(), head: gitHead(dir), mode: build.mode, stack: stack.stack, stages: [], faults: [], status: 'not-covered', decision: 'allow', reason: text };
  build.history = [...(build.history || []), { runId: result.runId, at: result.at, status: result.status, decision: 'allow' }].slice(-KEEP_HISTORY);
  writeJson(files(dir).build, build);
  writeJson(files(dir).result, result);
}

// ------------------------------------------------------------------------------------------- commands
async function stop() {
  let allowed = false;
  const bail = (text) => {
    if (allowed) return;
    allowed = true;
    say({ systemMessage: text });
    process.exit(0);
  };
  setTimeout(() => bail('Build gate: the checks ran out of time, so the finish is allowed.'), BUDGET_MS + 20_000);
  try {
    let input = {};
    try {
      input = JSON.parse(await readStdin()) || {};
    } catch {
      input = {};
    }
    const starts = [input.cwd, process.env.CLAUDE_PROJECT_DIR, process.cwd()].filter(Boolean);
    let dir = null;
    for (const s of starts) if ((dir = findProject(s))) break;
    if (!dir) return process.exit(0); // nothing armed: allow, do nothing

    const build = readJson(files(dir).build);
    if (!build || build.status !== 'armed') return process.exit(0);

    const stack = detectStack(dir);
    if (!stack.covered) {
      const text = `Build gate: this project's stack is not covered (${stack.reason}), so nothing was checked. The gate covers React, Next.js and Node.js projects.`;
      recordNotCovered(dir, build, stack, text);
      return bail(text);
    }
    const result = await evaluate(dir, build, stack, build.tier === 'fast' ? 'fast' : 'full');
    const { decision, message } = settle(dir, build, result, { count: true });
    if (decision === 'block') {
      allowed = true;
      say({ decision: 'block', reason: message });
      return process.exit(0);
    }
    if (message) return bail(message);
    process.exit(0);
  } catch (error) {
    bail(`Build gate: an error stopped the checks, so the finish is allowed (${oneLine(error && error.message ? error.message : error)}).`);
  }
}

async function runByHand(flags) {
  const dir = findProject(flags.folder || process.cwd());
  if (!dir) {
    console.log('GATE: OFF (no build is armed here)');
    return 0;
  }
  const build = readJson(files(dir).build);
  if (build.status !== 'armed') {
    console.log(`GATE: OFF (the build was closed: ${build.closed ? build.closed.words : 'no reason recorded'})`);
    return 0;
  }
  const stack = detectStack(dir);
  if (!stack.covered) {
    console.log(`GATE: NOT-COVERED (${stack.reason})`);
    return 0;
  }
  if (flags.fast && flags.full) {
    console.error('gate: run takes --fast or --full, not both');
    return 2;
  }
  const tier = flags.full ? 'full' : flags.fast ? 'fast' : build.tier === 'fast' ? 'fast' : 'full';
  const result = await evaluate(dir, build, stack, tier);
  settle(dir, build, result, { count: false });
  const fails = result.faults.filter(f => f.level === 'FAIL');
  const said = tier === 'fast' ? ' (fast tier: the build, the end-to-end tests and the screens were not checked)' : '';
  if (result.faults.length) console.log(describe(result.faults));
  notes(result).forEach(n => console.log(n));
  console.log(`run ${result.runId}${tier === 'fast' ? ' (fast)' : ''}`);
  if (result.status === 'error') return (console.log('GATE: ERROR (a check could not run)'), 2);
  if (result.status === 'open') return (console.log(`GATE: OPEN ${fails.length} (rounds used up)${tier === 'fast' ? ', fast tier' : ''}`), 1);
  if (fails.length) return (console.log(`GATE: FAIL ${fails.length}${tier === 'fast' ? ' (fast tier)' : ''}`), 1);
  console.log(`GATE: PASS${said}`);
  return 0;
}

function arm(flags) {
  const dir = path.resolve(flags.folder || process.cwd());
  const mode = flags.mode === true ? 'auto' : flags.mode || 'auto';
  const rounds = flags.rounds === undefined ? DEFAULT_ROUNDS : Number(flags.rounds);
  if (!['auto', 'manual'].includes(mode) || !Number.isInteger(rounds) || rounds < 1 || rounds > 10) {
    console.error('gate: --mode is auto or manual, --rounds is a whole number from 1 to 10');
    return 2;
  }
  const gateDir = path.join(dir, GATE_DIR);
  fs.mkdirSync(gateDir, { recursive: true });
  const from = path.dirname(SELF);
  if (path.resolve(from) !== path.resolve(gateDir)) {
    for (const name of NEIGHBOURS) {
      // beside the gate, or where a skill keeps its data and its reading
      const source = [path.join(from, name), path.join(from, '..', 'assets', name), path.join(from, '..', 'references', name)].find(f => fs.existsSync(f));
      if (!source) continue;
      fs.mkdirSync(path.dirname(path.join(gateDir, name)), { recursive: true });
      const dest = path.join(gateDir, name);
      if (!name.endsWith('.mjs')) fs.copyFileSync(source, dest);
      // the project's linter reads dot folders too; these copies are not the project's code
      else fs.writeFileSync(dest, fs.readFileSync(source, 'utf8').replace(/^(#!.*\n)?/, '$1/* eslint-disable */\n'));
    }
  }
  const stack = detectStack(dir);
  const existing = readJson(files(dir).build);
  let build;
  if (existing && existing.status === 'armed' && !flags.new) {
    build = { ...existing, mode, roundsMax: rounds };
  } else {
    build = { armedAt: iso(), status: 'armed', mode, roundsMax: rounds, roundsUsed: 0, lastPassAt: null, open: null, history: [] };
  }
  writeJson(files(dir).build, build);
  const covered = stack.covered ? `stack ${stack.stack}` : `stack not covered: ${stack.reason}; the hook will allow every finish`;
  console.log(`GATE: ARMED (${covered}, mode ${mode}, ${rounds} rounds) in ${dir}`);
  return 0;
}

function withBuild(flags, action) {
  const dir = findProject(flags.folder || process.cwd());
  if (!dir) {
    console.log('GATE: OFF (no build is armed here)');
    return 0;
  }
  return action(dir, readJson(files(dir).build));
}

function reset(flags) {
  const tier = flags.tier === undefined ? 'full' : flags.tier;
  if (!['fast', 'full'].includes(tier)) {
    console.error('gate: --tier is fast or full');
    return 2;
  }
  return withBuild(flags, (dir, build) => {
    build.roundsUsed = 0;
    build.open = null;
    if (tier === 'fast') build.tier = 'fast';
    else delete build.tier;
    writeJson(files(dir).build, build);
    console.log(`GATE: RESET (${build.roundsMax} rounds, ${tier} tier)`);
    return 0;
  });
}

function close(flags) {
  const words = typeof flags.words === 'string' ? flags.words.trim() : '';
  if (words.length < 3) {
    console.error("gate: close needs --words with what the user said, such as --words \"Ship it as it is\"");
    return 2;
  }
  return withBuild(flags, (dir, build) => {
    build.status = 'closed';
    build.closed = { at: iso(), words };
    writeJson(files(dir).build, build);
    const result = readJson(files(dir).result, {});
    writeJson(files(dir).result, { ...result, closed: build.closed });
    console.log(`GATE: CLOSED (${words})`);
    return 0;
  });
}

function status(flags) {
  return withBuild(flags, (dir, build) => {
    console.log(JSON.stringify({ folder: dir, build, result: readJson(files(dir).result) }, null, 2));
    return 0;
  });
}

function parseFlags(args) {
  const flags = {};
  for (let i = 0; i < args.length; i++) {
    if (!args[i].startsWith('--')) continue;
    const key = args[i].slice(2);
    const next = args[i + 1];
    flags[key] = next !== undefined && !next.startsWith('--') ? (i++, next) : true;
  }
  return flags;
}

const [command, ...rest] = process.argv.slice(2);
const flags = parseFlags(rest);
const table = { arm, run: runByHand, reset, close, status };
if (command === 'stop') {
  await stop();
} else if (table[command]) {
  process.exit(await table[command](flags));
} else {
  console.error('usage: gate.mjs arm | stop | run [--fast|--full] | reset [--tier fast|full] | close --words "<text>" | status   (see the header of this file)');
  process.exit(2);
}
