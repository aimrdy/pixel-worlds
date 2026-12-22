// Finds what trembles: runs frames in a row, as on a real screen, and marks pixels that jump back and forth between them -> shots/jitter-<view>.png
//   node tools/jitter.mjs <id> [view ...] [--hz=60] [--held]     --held: without the floating, to tell the two apart
// Slow movement passes a pixel once; what trembles comes back again and again. Red: how often.
import { mkdirSync, writeFileSync } from 'node:fs';
import { launch, open } from './browser.mjs';
const args = process.argv.slice(2), [id, ...names] = args.filter((a) => !a.startsWith('--')), hz = +(args.find((a) => a.startsWith('--hz='))?.slice(5) || 60), held = args.includes('--held');
const VIEWS = { front: [0.785, 0.5, 1, 0, 0, 0], right: [2.36, 0.5, 1, 0, 0, 0], back: [3.93, 0.5, 1, 0, 0, 0], left: [5.5, 0.5, 1, 0, 0, 0], low: [0.6, 0.2, 1, 0, 0, 0], ...(await import(`../src/worlds/${id}/meta.js`)).default.views };
const browser = await launch(), { page, errors } = await open(browser, id, { size: { width: 1440, height: 900 } }); mkdirSync('shots', { recursive: true }); await page.waitForTimeout(1500);
for (const n of names.length ? names : ['front']) {
  await page.evaluate((v) => window.__garden.look(...v), VIEWS[n]); await page.waitForTimeout(600);
  const [share, data] = await page.evaluate(async ([hz, held]) => {
    const g = window.__garden, el = g.renderer.domElement, w = el.width, h = el.height, c = Object.assign(document.createElement('canvas'), { width: w, height: h }), x = c.getContext('2d', { willReadFrequently: true }), q = g.renderer.backend.device.queue;
    g.hold(held); g.renderer.setAnimationLoop(null); let now = performance.now(); const flips = new Uint8Array(w * h), way = new Int8Array(w * h); let last = null;
    for (let f = 0; f < 40; f++) {
      g.renderer._nodes.nodeFrame.update(); g.frame(now += 1000 / hz); x.drawImage(el, 0, 0); const d = x.getImageData(0, 0, w, h).data, o = new Float32Array(w * h);
      for (let k = 0; k < o.length; k++) o[k] = d[k * 4] * 0.3 + d[k * 4 + 1] * 0.59 + d[k * 4 + 2] * 0.11;
      if (last) for (let k = 0; k < o.length; k++) { const v = o[k] - last[k]; if (Math.abs(v) > 9) { const s = Math.sign(v); if (way[k] && s !== way[k]) flips[k]++; way[k] = s; } } last = o;
    }
    await q.onSubmittedWorkDone(); g.renderer.setAnimationLoop(g.frame); g.hold(true);
    const out = x.createImageData(w, h); let bad = 0; for (let k = 0; k < w * h; k++) { const v = flips[k], l = last[k] * 0.4; if (v > 5) bad++; out.data.set([Math.min(255, l + (v > 3 ? v * 14 : 0)), l, l, 255], k * 4); } x.putImageData(out, 0, 0);
    return [bad / (w * h), c.toDataURL('image/png').split(',')[1]];
  }, [hz, held]);
  writeFileSync(`shots/jitter-${n}.png`, Buffer.from(data, 'base64')); console.log(`${n}: ${(share * 100).toFixed(2)}% of the pixels tremble -> shots/jitter-${n}.png`);
}
if (errors.length) console.log('errors:\n' + errors.slice(0, 5).join('\n')); await browser.close();
