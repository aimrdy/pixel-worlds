import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
export const SKILL = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// the project: --project=..., else the folder this is run from or one above it
export function project() {
  const given = process.argv.find((a) => a.startsWith('--project='))?.slice(10);
  for (let d = resolve(given || '.'); ; d = dirname(d)) { if (existsSync(join(d, 'src/engine/block.js')) && existsSync(join(d, 'src/worlds'))) return d; if (dirname(d) === d) break; }
  console.error('No pixel-worlds project here. Run this inside one, pass --project=<folder>, or start one with new-project.mjs.'); process.exit(1);
}
export const port = (dir) => readFileSync(join(dir, 'package.json'), 'utf8').match(/--port (\d+)/)?.[1] || 5173;
export async function needServer(dir) {
  try { await fetch(`http://localhost:${port(dir)}/`); } catch { console.error(`The dev server is not running: npm run dev in ${dir}`); process.exit(1); }
}
