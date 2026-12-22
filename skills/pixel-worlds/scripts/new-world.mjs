// A new, running world to build on: node new-world.mjs <id> "<Name>" [--project=<folder>] [--pixel]     --pixel: the pixel art look instead of the drawn one
import { cpSync, existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { SKILL, project } from './common.mjs';
const [id, name] = process.argv.slice(2).filter((a) => !a.startsWith('--')), dir = project();
if (!/^[a-z][a-z0-9-]*$/.test(id || '') || !name) { console.error('usage: node new-world.mjs <id> "<Name>" [--pixel]   (id: small letters, digits, -)'); process.exit(1); }
const to = join(dir, 'src/worlds', id);
if (existsSync(to)) { console.error(`${id} exists already`); process.exit(1); }
const order = readdirSync(join(dir, 'src/worlds'), { withFileTypes: true }).filter((d) => d.isDirectory()).length, f = join(to, 'meta.js');
cpSync(join(SKILL, process.argv.includes('--pixel') ? 'assets/world-pixel' : 'assets/world'), to, { recursive: true });
writeFileSync(f, readFileSync(f, 'utf8').replace('__ID__', id).replace("'__NAME__'", () => JSON.stringify(name)).replace('__ORDER__', order));
console.log(`${to}\nlook: node tools/shots.mjs --world=${id}\nmenu picture: node tools/covers.mjs ${id}`);
