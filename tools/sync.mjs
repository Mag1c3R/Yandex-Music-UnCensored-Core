#!/usr/bin/env node
// Copies the shared mod from this repository into a product repository, or checks
// that the product repository has exactly that copy. No dependencies: Node 18+.
//
//   node tools/sync.mjs apply <target> <repoDir>   copy files, write <repoDir>/core.lock
//   node tools/sync.mjs check <target> <repoDir>   exit 1 and list every difference
//   node tools/sync.mjs list                       show targets
//
// Targets and what they receive are described in targets.json.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const CORE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TARGETS = JSON.parse(fs.readFileSync(path.join(CORE, 'targets.json'), 'utf8'));
const IGNORED = new Set(['.DS_Store', 'Thumbs.db', 'desktop.ini']);
const [cmd, target, repoArg, ...flags] = process.argv.slice(2);

function usage(message) {
  if (message) console.error(message);
  console.error('usage: node tools/sync.mjs <apply|check> <' + Object.keys(TARGETS.targets).join('|') + '> <repoDir> [--force]');
  process.exit(2);
}
const posix = p => p.split(path.sep).join('/');
function walk(dir, base = dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    if (IGNORED.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isSymbolicLink()) throw Error('symbolic link is not allowed: ' + full);
    if (entry.isDirectory()) walk(full, base, out);
    else if (entry.isFile()) out.push(posix(path.relative(base, full)));
  }
  return out;
}
const same = (a, b) => fs.existsSync(b) && fs.readFileSync(a).equals(fs.readFileSync(b));

// One entry of targets.json → a list of {op, from, to} actions that make repoDir match.
function plan(entry, repo) {
  const src = path.join(CORE, entry.from), dst = path.join(repo, entry.to);
  const excluded = new Set(entry.exclude || []);
  const wanted = (entry.files || walk(src)).filter(f => !excluded.has(f));
  const actions = [];
  for (const f of wanted) {
    const a = path.join(src, f), b = path.join(dst, f);
    if (!fs.existsSync(a)) throw Error('targets.json names a missing file: ' + posix(path.join(entry.from, f)));
    if (!same(a, b)) actions.push({op: fs.existsSync(b) ? 'update' : 'add', from: a, to: b, show: posix(path.join(entry.to, f))});
  }
  if (entry.mode === 'mirror') {
    const keep = new Set(wanted);
    for (const f of walk(dst)) if (!keep.has(f) && !excluded.has(f)) actions.push({op: 'remove', to: path.join(dst, f), show: posix(path.join(entry.to, f))});
  }
  return actions;
}
function coreRevision() {
  const git = args => execFileSync('git', ['-C', CORE, ...args], {encoding: 'utf8'}).trim();
  const dirty = git(['status', '--porcelain']).length > 0;
  return {sha: git(['rev-parse', 'HEAD']), dirty};
}

if (cmd === 'list') {
  for (const [name, t] of Object.entries(TARGETS.targets)) console.log(name.padEnd(10), t.description);
  process.exit(0);
}
if (cmd !== 'apply' && cmd !== 'check') usage();
const t = TARGETS.targets[target];
if (!t) usage('unknown target: ' + target);
if (!repoArg) usage('repoDir is required');
const repo = path.resolve(repoArg);
if (!fs.existsSync(repo)) usage('no such directory: ' + repo);

const actions = t.map.flatMap(entry => plan(entry, repo));
if (cmd === 'check') {
  if (!actions.length) { console.log('core: ' + target + ' matches the shared mod'); process.exit(0); }
  console.error('core: ' + target + ' differs from the shared mod (Yandex-Music-UnCensored-Core):');
  for (const a of actions) console.error('  ' + a.op.padEnd(6) + ' ' + a.show);
  console.error('Make the change in Yandex-Music-UnCensored-Core, then run: node tools/sync.mjs apply ' + target + ' <this repo>');
  process.exit(1);
}

const rev = coreRevision();
if (rev.dirty && !flags.includes('--force')) usage('Core has uncommitted changes: commit them first (or pass --force for a local try).');
for (const a of actions) {
  if (a.op === 'remove') fs.rmSync(a.to);
  else { fs.mkdirSync(path.dirname(a.to), {recursive: true}); fs.copyFileSync(a.from, a.to); }
  console.log(a.op.padEnd(6) + ' ' + a.show);
}
if (!rev.dirty) fs.writeFileSync(path.join(repo, 'core.lock'), rev.sha + '\n');
console.log((actions.length ? actions.length + ' file(s) changed' : 'already up to date') + '; core.lock = ' + (rev.dirty ? '(not written: Core is dirty)' : rev.sha.slice(0, 12)));
