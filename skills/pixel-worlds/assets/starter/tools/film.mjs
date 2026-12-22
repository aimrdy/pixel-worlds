// Films the scene frame by frame along a looping camera path, so the result is smooth however fast the machine is.
//   node tools/film.mjs --stills     contact sheet of the path -> shots/film.png
//   node tools/film.mjs              the film -> shots/<world>.mp4 (1920x1080, 60 fps, H.264)
//   --world=<id>                     another world than the first; the film is named after it
//   --px 2|3                         size of an art pixel in the film (default 3)
// Needs the dev server and an installed Chrome or Edge.
import ffmpeg from 'ffmpeg-static';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { first, launch, open } from './browser.mjs';

const args = process.argv.slice(2), stills = args.includes('--stills');
const WORLD = args.find((a) => a.startsWith('--world='))?.slice(8) || first();
const PX = args.includes('--px') ? +args[args.indexOf('--px') + 1] : 3;
const W = 1920 / PX, H = 1080 / PX, FPS = 60, TURN = Math.PI * 2;

// time, yaw, pitch, zoom, focus x y z. Between keys the camera glides; the last key is the first one a full turn on.
const KEYS = [
  [0.0, 0.83, 0.38, 0.96, 0, -0.35, 0],
  [1.3, 0.77, 0.40, 1.0, 0, -0.35, 0],
  [3.9, 0.67, 0.80, 1.24, 0.2, -0.4, 0.4],     // high, over the ground
  [5.0, 0.60, 0.80, 1.3, 0.3, -0.45, 0.5],
  [7.6, 0.21, 0.22, 1.72, 0.2, -0.5, 1],      // low, along the front
  [8.8, 0.13, 0.22, 1.78, 0.1, -0.5, 1],
  [10.5, -1.25, 0.40, 1.06, 0, -0.35, 0],     // out and around the back
  [12.3, -3.45, 0.44, 0.99, 0, -0.35, 0],
  [13.7, -4.85, 0.41, 0.96, 0, -0.35, 0],
  [15.0, 0.83 - TURN, 0.38, 0.96, 0, -0.35, 0],
];
const LENGTH = KEYS.at(-1)[0], BLEND = 0.5; // the end melts into the moments before the start
const smooth = (x) => x * x * (3 - 2 * x);
function raw(t) { // eased from key to key; a whole loop later everything is the same but one turn on
  const lap = Math.floor(t / LENGTH), u = t - lap * LENGTH;
  let i = 0; while (i < KEYS.length - 2 && u >= KEYS[i + 1][0]) i++;
  const a = KEYS[i], b = KEYS[i + 1], x = (u - a[0]) / (b[0] - a[0]);
  const k = i >= 5 ? x : smooth(x); // the long turn keeps its pace
  const v = a.slice(1).map((p, j) => (j === 2 ? Math.exp(Math.log(p) + (Math.log(b[3]) - Math.log(p)) * smooth(x)) : p + (b[j + 1] - p) * (j ? smooth(x) : k)));
  v[0] -= lap * TURN;
  return v;
}
function pose(t) { // a wide running average takes every corner out of the path
  const s = 0.42, sum = [0, 0, 0, 0, 0, 0]; let w = 0;
  for (let i = -30; i <= 30; i++) { const d = i / 10, g = Math.exp(-d * d / 2); w += g; raw(t + d * s).forEach((v, j) => { sum[j] += v * g; }); }
  return sum.map((v) => v / w);
}

const browser = await launch(), { page } = await open(browser, WORLD, { size: { width: W, height: H } });
page.on('pageerror', (e) => console.log('error:', String(e)));
await page.evaluate(() => window.__garden.hold(false)); // the block floats in the film
await page.evaluate((fps) => {
  const g = window.__garden, src = g.renderer.domElement, c = document.createElement('canvas');
  g.renderer.setAnimationLoop(null); g.skip();
  c.width = src.width; c.height = src.height;
  const x = c.getContext('2d', { willReadFrequently: true });
  let now = performance.now() + 1000;
  window.shoot = (pose) => {
    g.renderer._nodes.nodeFrame.update();
    g.look(...pose); g.frame(now += 1000 / fps);
    x.drawImage(src, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height).data; let s = '';
    for (let i = 0; i < d.length; i += 32768) s += String.fromCharCode.apply(null, d.subarray(i, i + 32768));
    return btoa(s);
  };
}, FPS);
const size = await page.evaluate(() => [window.__garden.renderer.domElement.width, window.__garden.renderer.domElement.height]);
if (size[0] !== W || size[1] !== H) throw new Error(`canvas is ${size}, expected ${W}x${H}`);
const shoot = async (t) => Buffer.from(await page.evaluate((p) => window.shoot(p), pose(t)), 'base64');

mkdirSync('shots', { recursive: true });
const run = (a) => { const p = spawn(ffmpeg, ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-', ...a], { stdio: ['pipe', 'inherit', 'inherit'] }); p.done = new Promise((r, j) => p.on('close', (c) => (c ? j(new Error('ffmpeg ' + c)) : r()))); return p; };
const put = (p, b) => new Promise((r) => (p.stdin.write(b) ? r() : p.stdin.once('drain', r)));

for (let i = 0; i < 90; i++) await shoot(-BLEND - 1.5 + i / FPS); // let animals and light settle
if (stills) {
  const ff = run(['-vf', `scale=640:-1:flags=neighbor,tile=4x4`, '-frames:v', '1', 'shots/film.png']);
  for (let i = 0; i < 16; i++) { let b; for (let k = 0; k < 4; k++) b = await shoot((i / 16) * LENGTH); await put(ff, b); }
  ff.stdin.end(); await ff.done;
} else {
  const lead = Math.round(BLEND * FPS), total = Math.round(LENGTH * FPS), before = [];
  for (let i = 0; i < lead; i++) before.push(await shoot(-BLEND + i / FPS));
  const ff = run(['-vf', 'scale=1920:1080:flags=neighbor,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-maxrate', '18M', '-bufsize', '18M', '-profile:v', 'high', '-g', '60',
    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', `shots/${WORLD}.mp4`]);
  for (let i = 0; i < total; i++) {
    const b = await shoot(i / FPS), k = i - (total - lead);
    if (k >= 0) { const f = smooth((k + 1) / (lead + 1)), o = before[k]; for (let j = 0; j < b.length; j++) b[j] = b[j] * (1 - f) + o[j] * f; }
    await put(ff, b);
  }
  ff.stdin.end(); await ff.done;
}
await browser.close();
