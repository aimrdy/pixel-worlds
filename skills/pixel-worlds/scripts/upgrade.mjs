// Newer libraries, kept only if every world still builds, runs without errors and is as fast as before.
//   node upgrade.mjs            within the allowed ranges (^)       --latest   newest of everything       --check   only list what is new
// Needs the dev server. It restarts by itself when the libraries change, or has to be restarted when told so.
import { execSync } from 'node:child_process';
import { copyFileSync, existsSync, readFileSync, mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { project, needServer } from './common.mjs';
const dir = project(), args = process.argv, run = (c, quiet) => execSync(c, { cwd: dir, encoding: 'utf8', stdio: quiet ? 'pipe' : 'inherit', maxBuffer: 1e8 });
let news = '{}'; try { news = run('npm outdated --json', true); } catch (e) { news = e.stdout || '{}'; } // npm ends with 1 when there is something new
const list = Object.entries(JSON.parse(news || '{}')).map(([n, v]) => ({ n, now: v.current, wanted: v.wanted, latest: v.latest }));
if (!list.length) { console.log('everything is up to date'); process.exit(0); }
console.table(list);
if (args.includes('--check')) process.exit(0);
const todo = list.filter((l) => (args.includes('--latest') ? l.latest : l.wanted) !== l.now);
if (!todo.length) { console.log('nothing new within the allowed ranges; --latest goes further'); process.exit(0); }
await needServer(dir);
const keep = mkdtempSync(join(tmpdir(), 'pixel-worlds-')), files = ['package.json', 'package-lock.json'].filter((f) => existsSync(join(dir, f)));
files.forEach((f) => copyFileSync(join(dir, f), join(keep, f)));
const report = (save = '') => { const t = run(`node tools/analyze.mjs ${save}`, true); console.log(t); return t; };
console.log('before:');
if (/not saved/.test(report('--save'))) { console.error('The worlds have errors already; fix them before upgrading.'); process.exit(1); }
try {
  run(`npm install ${todo.map((l) => `${l.n}@${args.includes('--latest') ? l.latest : l.wanted}`).join(' ')}`);
  run('npm run build', true);
  // the dev server must serve the new libraries: touching its config makes it start again
  const cfg = join(dir, 'vite.config.js'), { utimesSync } = await import('node:fs'); utimesSync(cfg, new Date(), new Date()); await new Promise((r) => setTimeout(r, 6000));
  console.log('after:'); const t = report();
  if (/errors in the console|slower than before|flickers more|below 120/.test(t)) throw new Error('worse than before');
  console.log('kept. Compare pictures of every world by eye too: node tools/shots.mjs --world=<id>');
} catch (e) {
  console.error(`undone: ${e.stderr || e.message}`);
  files.forEach((f) => copyFileSync(join(keep, f), join(dir, f))); run('npm install', true);
  process.exit(1);
}
