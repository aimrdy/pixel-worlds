// A new project with the engine, the menu, the tools, the desktop shell and the two example worlds:
//   node new-project.mjs <new or empty folder> ["<Name>"] [--port=5199] [--empty]     --empty leaves out the examples
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { SKILL } from './common.mjs';
const args = process.argv.slice(2), [folder, given] = args.filter((a) => !a.startsWith('--')), port = args.find((a) => a.startsWith('--port='))?.slice(7), to = folder && resolve(folder);
if (!to || (existsSync(to) && readdirSync(to).length) || (port && !/^\d+$/.test(port))) { console.error('usage: node new-project.mjs <new or empty folder> ["<Name>"] [--port=5199] [--empty]'); process.exit(1); }
const name = given || 'Pixel Garden';
if (/["\\<>&]/.test(name) || !name.trim()) { console.error('The name cannot hold " \\ < > &'); process.exit(1); }
// The name may be in any language; files and packages get a plain one: Çöl -> col, 2D Worlds -> world-2d-worlds, 庭の世界 -> pixel-worlds
const plain = name.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replaceAll('ı', 'i').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const slug = /^[a-z]/.test(plain) ? plain : plain ? `world-${plain}` : 'pixel-worlds';
cpSync(join(SKILL, 'assets/starter'), to, { recursive: true });
for (const d of ['src/worlds', 'public/covers', 'notes']) mkdirSync(join(to, d), { recursive: true });
cpSync(join(SKILL, 'assets/worlds-index.js'), join(to, 'src/worlds/index.js')); cpSync(join(SKILL, 'assets/notes'), join(to, 'notes'), { recursive: true });
if (!args.includes('--empty')) { for (const w of ['lighthouse', 'garden']) cpSync(join(SKILL, 'assets/example', w), join(to, 'src/worlds', w), { recursive: true }); cpSync(join(SKILL, 'assets/example/covers'), join(to, 'public/covers'), { recursive: true }); }
writeFileSync(join(to, '.gitignore'), 'node_modules/\ndist/\nshots/\nsrc-tauri/target/\nsrc-tauri/gen/\n');
for (const f of ['package.json', 'index.html', 'vite.config.js', 'src/main.js', 'tools/install.mjs', 'src-tauri/tauri.conf.json', 'src-tauri/Cargo.toml', 'src-tauri/Cargo.lock', 'src-tauri/src/main.rs']) {
  const p = join(to, f); let t = readFileSync(p, 'utf8').replaceAll('app.pixelgarden.desktop', `app.${slug.replaceAll('-', '')}.desktop`).replaceAll('pixel-garden', slug).replaceAll('Pixel Garden', () => name);
  if (port && f === 'package.json') t = t.replace(/--port \d+/, `--port ${port}`);
  writeFileSync(p, t);
}
console.log(`${to}\nnext, in that folder: npm install, npm run dev`);
