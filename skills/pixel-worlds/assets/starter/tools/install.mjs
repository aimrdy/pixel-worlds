// Puts the freshly built exe on the desktop. A running copy cannot be overwritten, but it can be renamed out of the way.
import { copyFileSync, existsSync, renameSync, rmSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const name = "Pixel Garden".replace(/[/:*?|]/g, ''); // what Windows allows in a file name
const to = join(homedir(), 'Desktop', `${name}.exe`), old = join(homedir(), 'Desktop', `${name} (old).exe`);
try { rmSync(old, { force: true }); } catch { /* still running */ }
try { copyFileSync('src-tauri/target/release/pixel-garden.exe', to); }
catch { if (existsSync(to)) renameSync(to, old); copyFileSync('src-tauri/target/release/pixel-garden.exe', to); console.log('The old window stays open until you close it.'); }
console.log('Installed:', to);
