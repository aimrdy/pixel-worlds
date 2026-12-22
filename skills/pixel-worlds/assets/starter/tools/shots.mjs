// Contact sheet of the scene from fixed angles, plus a flicker map.
//   node tools/shots.mjs                 every view  -> shots/sheet.png
//   node tools/shots.mjs front low       only these  -> shots/sheet.png (and one PNG each)
//   node tools/shots.mjs z07 z1 z15 z2 z3 z4   the same spot at every zoom, to compare pixel size and detail
//   ... --world=<id>                    another world than the first
//   ... --size=1440x860 --dpr=1.5        another window size or screen scale
//   node tools/shots.mjs --fps           frames per second with the frame limit off, at 1080p
//   node tools/shots.mjs --flicker front pixels that jump between lit and dark while time runs or the view turns
// Needs the dev server (npm run dev) and an installed Chrome or Edge.
import { mkdirSync, writeFileSync } from 'node:fs';
import { first, launch, open } from './browser.mjs';

const args = process.argv.slice(2), arg = (n) => args.find((a) => a.startsWith(n))?.slice(n.length);
const world = arg('--world=') || first();
const VIEWS = { // yaw, pitch, zoom, focus x y z. The first ones fit every world; each world adds its own in meta.js.
  front: [0.785, 0.56, 1, 0, -0.75, 0], right: [2.36, 0.5, 1, 0, -0.75, 0], back: [3.93, 0.5, 1, 0, -0.75, 0], left: [5.5, 0.5, 1, 0, -0.75, 0],
  top: [0.785, 1.2, 1, 0, 0, 0], low: [0.6, 0.2, 1, 0, -0.5, 0],
  z07: [0.785, 0.56, 0.7, 0, 0, 0], z1: [0.785, 0.56, 1, 0, 0, 0], z15: [0.785, 0.56, 1.5, 0, 0, 1], z2: [0.785, 0.56, 2.2, 0.2, 0.4, 1.6], z3: [0.785, 0.56, 3.1, 0.2, 0.4, 1.6], z4: [0.785, 0.56, 4, 0.2, 0.4, 1.6],
  ...(await import(`../src/worlds/${world}/meta.js`)).default.views,
};
const flicker = args.includes('--flicker'), fps = args.includes('--fps'), webgl = args.includes('--webgl');
const names = args.filter((a) => VIEWS[a]);
const list = names.length ? names : Object.keys(VIEWS).filter((n) => !/^z\d/.test(n)).slice(0, flicker ? 1 : 99);
const size = fps ? { width: 1920, height: 1080 } : { width: 960, height: 800 };

if (arg('--size=')) [size.width, size.height] = arg('--size=').split('x').map(Number);
const browser = await launch(fps ? ['--disable-gpu-vsync', '--disable-frame-rate-limit'] : []);
const { page, errors } = await open(browser, world, { size, dpr: +(arg('--dpr=') || 1), query: webgl ? '?webgl' : '' });
await page.waitForTimeout(1200);
console.log('backend:', await page.evaluate(() => window.__garden.renderer.backend.constructor.name));
mkdirSync('shots', { recursive: true });
const shot = async (v) => { await page.evaluate((a) => window.__garden.look(...a), v); await page.waitForTimeout(900); return (await page.screenshot()).toString('base64'); };

const sheet = await browser.newPage({ viewport: size });
if (fps) {
  for (const n of names.length ? names : ['front', 'z3']) {
    await page.evaluate((a) => window.__garden.look(...a), VIEWS[n]);
    await page.waitForTimeout(500);
    const r = await page.evaluate(async () => { // drive the frames by hand and wait for the GPU at the end: real work, no vsync
      const g = window.__garden, q = g.renderer.backend.device.queue, n = 300;
      g.renderer.setAnimationLoop(null);
      await q.onSubmittedWorkDone();
      const t0 = performance.now(); let cpu = 0, now = t0;
      for (let k = 0; k < n; k++) { const c = performance.now(); g.renderer._nodes.nodeFrame.update(); g.frame(now += 8); cpu += performance.now() - c; if (k % 10 === 9) await q.onSubmittedWorkDone(); }
      await q.onSubmittedWorkDone();
      const ms = (performance.now() - t0) / n;
      g.renderer.setAnimationLoop(g.frame);
      return [1000 / ms, cpu / n];
    });
    console.log(`${n}: ${r[0].toFixed(0)} fps, ${(1000 / r[0]).toFixed(2)} ms a frame, of which ${r[1].toFixed(2)} ms script`);
  }
} else if (!flicker) {
  const got = [];
  for (const n of list) { const b = await shot(VIEWS[n]); writeFileSync(`shots/${n}.png`, Buffer.from(b, 'base64')); got.push([n, b]); }
  const cols = got.length > 6 ? 4 : got.length > 1 ? 2 : 1;
  await sheet.setViewportSize({ width: cols * 640, height: Math.ceil(got.length / cols) * 533 });
  await sheet.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(${cols},640px);font:14px sans-serif;color:#fff">${got.map(([n, b]) => `<div style="position:relative;height:533px"><img width=640 src="data:image/png;base64,${b}"><span style="position:absolute;left:8px;top:6px;background:#000a;padding:2px 6px">${n}</span></div>`).join('')}</body>`);
  await sheet.waitForTimeout(300);
  await sheet.screenshot({ path: 'shots/sheet.png' });
} else {
  // Same view, eight moments: a pixel that keeps changing sides by a lot is flicker, slow drift is not.
  for (const n of list) {
    const frames = [];
    for (let i = 0; i < 8; i++) frames.push(await shot(VIEWS[n]));
    const share = await sheet.evaluate(async (fs) => {
      const imgs = await Promise.all(fs.map((b) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/png;base64,' + b; })));
      const w = imgs[0].width, h = imgs[0].height, c = document.createElement('canvas'); c.width = w; c.height = h;
      const x = c.getContext('2d', { willReadFrequently: true });
      const lum = imgs.map((i) => { x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, w, h).data, o = new Float32Array(w * h); for (let k = 0; k < o.length; k++) o[k] = d[k * 4] * 0.3 + d[k * 4 + 1] * 0.59 + d[k * 4 + 2] * 0.11; return o; });
      const out = x.createImageData(w, h); let bad = 0;
      for (let k = 0; k < w * h; k++) {
        let flips = 0, last = 0;
        for (let f = 1; f < lum.length; f++) { const d = lum[f][k] - lum[f - 1][k]; if (Math.abs(d) > 30) { const s = Math.sign(d); if (s !== last) flips++; last = s; } }
        if (flips > 2) bad++;
        const g = lum[0][k] * 0.35; out.data.set([Math.min(255, g + flips * 45), g, g, 255], k * 4);
      }
      x.putImageData(out, 0, 0); document.body.style.margin = 0; document.body.replaceChildren(c);
      return bad / (w * h);
    }, frames);
    await sheet.screenshot({ path: `shots/flicker-${n}.png` });
    console.log(`${n}: ${(share * 100).toFixed(2)}% of pixels flicker -> shots/flicker-${n}.png`);
  }
}
if (errors.length) console.log('errors:\n' + errors.slice(0, 5).join('\n'));
await browser.close();
