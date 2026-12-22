// Health report of every world, compared with the last saved one.
//   node tools/analyze.mjs            measure and compare
//   node tools/analyze.mjs --save     ... and make this the state to compare with (tools/baseline.json)
//   ... --save --accept-speed         also when it became slower; otherwise the old speed stays the one to beat
//   node tools/analyze.mjs <id>       only this world
// Measures speed, size of the scene, flicker, errors, stale menu pictures, whether the backdrop is really shared, and how alike the worlds are built.
// Needs the dev server (npm run dev). Close heavy programs first: they show up in the speed.
import { existsSync, readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { launch, open, URL } from './browser.mjs';

const args = process.argv.slice(2), ids = readdirSync('src/worlds').filter((d) => existsSync(`src/worlds/${d}/meta.js`)), wanted = ids.filter((i) => args.includes(i)), list = wanted.length ? wanted : ids;
const FILE = 'tools/baseline.json', before = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : {};
const newest = (dir) => Math.max(...readdirSync(dir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => statSync(`${f.parentPath}/${f.name}`).mtimeMs));
const now = {}, warn = [], shapes = {};
const browser = await launch(['--disable-gpu-vsync', '--disable-frame-rate-limit']);

for (const id of list) {
  const { page, errors } = await open(browser, id, { size: { width: 1920, height: 1080 } });
  await page.waitForTimeout(1500);
  const r = await page.evaluate(async () => {
    const g = window.__garden, q = g.renderer.backend.device.queue, out = {}, n = 240;
    g.renderer.setAnimationLoop(null);
    const run = async (count, step) => { await q.onSubmittedWorkDone(); const t0 = performance.now(); let cpu = 0; for (let k = 0; k < count; k++) { const c = performance.now(); g.renderer._nodes.nodeFrame.update(); g.frame(now += step); cpu += performance.now() - c; if (k % 10 === 9) await q.onSubmittedWorkDone(); } await q.onSubmittedWorkDone(); return [(performance.now() - t0) / count, cpu / count]; };
    let now = performance.now(); await run(60, 8);
    const rounds = []; for (let k = 0; k < 3; k++) rounds.push(await run(n, 8)); // the quietest of three: other programs only ever add
    const [ms, cpu] = rounds.sort((a, b) => a[0] - b[0])[0]; out.fps = Math.round(1000 / ms); out.script = +cpu.toFixed(2);
    let tris = 0, meshes = 0; const mats = new Set(); (g.world.stage?.scene || g.world.root).traverse((o) => { if (!o.isMesh || o.userData.rigged) return; meshes++; mats.add(o.material); const geo = o.geometry; tris += ((geo.index?.count ?? geo.attributes.position.count) / 3) * (o.count > 1 ? o.count : geo.isInstancedBufferGeometry ? geo.instanceCount : 1); });
    Object.assign(out, { triangles: Math.round(tris), meshes, materials: mats.size, lamps: g.world.lamps?.length ?? 6 });
    // grass in the wind may change between moments, so in drawn worlds the eight pictures follow each other directly
    const gap = g.world.stage ? 1 : 15;
    // flicker: the same view at eight moments; a pixel that keeps jumping between light and dark is flicker
    const c = document.createElement('canvas'), w = (c.width = g.renderer.domElement.width), h = (c.height = g.renderer.domElement.height), x = c.getContext('2d', { willReadFrequently: true }), lum = [];
    for (let f = 0; f < 8; f++) { for (let k = 0; k < gap; k++) { g.renderer._nodes.nodeFrame.update(); g.frame(now += 16); } x.drawImage(g.renderer.domElement, 0, 0); const d = x.getImageData(0, 0, w, h).data, o = new Float32Array(w * h); for (let k = 0; k < o.length; k++) o[k] = d[k * 4] * 0.3 + d[k * 4 + 1] * 0.59 + d[k * 4 + 2] * 0.11; lum.push(o); }
    let bad = 0; for (let k = 0; k < w * h; k++) { let flips = 0, last = 0; for (let f = 1; f < 8; f++) { const d = lum[f][k] - lum[f - 1][k]; if (Math.abs(d) > 30) { const s = Math.sign(d); if (s !== last) flips++; last = s; } } if (flips > 2) bad++; }
    out.flicker = +((bad / (w * h)) * 100).toFixed(2);
    // what stands above the block, from eight sides: the outline of the composition
    const S = 5.75, H = 4.25, P = 0.52, W = 96, shape = [];
    c.width = c.height = W;
    for (let k = 0; k < 8; k++) {
      const yaw = Math.PI / 4 + (k / 8) * Math.PI * 2, unit = 17.2 / W; x.clearRect(0, 0, W, W); x.drawImage(g.cover({ w: W, h: W, unit, middle: 0, pitch: P, yaw }, 1), 0, 0);
      x.globalCompositeOperation = 'destination-out'; x.beginPath(); // cut the plain block away
      const at = (a, b, y) => { const r = a * Math.cos(yaw) - b * Math.sin(yaw), f = a * Math.sin(yaw) + b * Math.cos(yaw); return [W / 2 + r / unit, W / 2 - (y * Math.cos(P) - f * Math.sin(P)) / unit]; };
      for (const y of [0.35, -H]) { const pts = [[-S, -S], [S, -S], [S, S], [-S, S]].map(([a, b]) => at(a, b, y)); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; x.beginPath(); x.moveTo(...pts[0]); pts.slice(1).forEach((p) => x.lineTo(...p)); x.fill(); const [a, b] = [pts[i], pts[j]]; x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.lineTo(b[0], b[1] + (H * Math.cos(P)) / unit); x.lineTo(a[0], a[1] + (H * Math.cos(P)) / unit); x.fill(); } }
      x.globalCompositeOperation = 'source-over';
      const d = x.getImageData(0, 0, W, W).data; let s = ''; for (let i = 3; i < d.length; i += 4) s += d[i] > 128 ? 1 : 0; shape.push(s);
    }
    return [out, shape.join('')];
  });
  now[id] = r[0]; shapes[id] = r[1];
  if (errors.length) warn.push(`${id}: ${errors.length} errors in the console, first: ${errors[0]}`);
  if (r[0].lamps > 6) warn.push(`${id}: ${r[0].lamps} lamps, only 6 are lit`);
  if (r[0].fps < 120) warn.push(`${id}: ${r[0].fps} fps at 1080p is below 120`);
  if (r[0].flicker > 1.5) warn.push(`${id}: ${r[0].flicker}% of the picture flickers (look: node tools/shots.mjs --world=${id} --flicker front)`);
  const src = newest(`src/worlds/${id}`);
  for (const s of ['l', 's']) { const f = `public/covers/${id}-${s}.webp`; if (!existsSync(f)) warn.push(`${id}: no menu picture (node tools/covers.mjs ${id})`); else if (statSync(f).mtimeMs < src) { warn.push(`${id}: menu picture is older than the world (node tools/covers.mjs ${id})`); break; } }
  const old = before[id]; if (old && r[0].fps < old.fps * 0.8) warn.push(`${id}: slower than before, ${old.fps} -> ${r[0].fps} fps`); if (old && r[0].flicker > old.flicker + 0.4) warn.push(`${id}: flickers more than before, ${old.flicker} -> ${r[0].flicker}%`);
  await page.close();
}

// one backdrop for all: give studio.js another floor colour on its way to the browser and see whether every world and the menu follow
{
  const ctx = await browser.newContext({ viewport: { width: 960, height: 800 } }), page = await ctx.newPage();
  await page.route('**/src/studio.js*', async (r) => { const a = await r.fetch(); await r.fulfill({ response: a, body: (await a.text()).replace(/floor: '#\w+'/, "floor: '#804020'").replace(/far: '#\w+'/, "far: '#804020'") }); });
  const own = (id) => id && /drawn: true/.test(readFileSync(`src/worlds/${id}/meta.js`, 'utf8')); // drawn worlds take their floor from studio.js by themselves, or stand in a meadow
  for (const id of ['', ...list.filter((i) => !own(i))]) {
    await page.goto('about:blank'); await page.goto(`${URL}#${id}`); await page.waitForFunction((w) => window.__garden && (!w || window.__garden.ready), id, { timeout: 60000 }); await page.waitForTimeout(1800);
    const png = (await page.screenshot({ clip: id ? { x: 930, y: 20, width: 20, height: 20 } : { x: 2, y: 2, width: 6, height: 6 } })).toString('base64');
    const [r, , b] = await page.evaluate(async (s) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 1; const x = c.getContext('2d'); x.drawImage(i, 0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data]; }, png);
    if (r < b + 30) warn.push(`${id || 'menu'}: does not take its backdrop from src/studio.js`);
  }
}
await browser.close();

const show = (id, k) => { const v = now[id][k], o = before[id]?.[k]; return o === undefined || o === v ? `${v}` : `${v} (${o})`; };
console.table(Object.fromEntries(list.map((id) => [id, Object.fromEntries(Object.keys(now[id]).map((k) => [k, show(id, k)]))])));
const alike = (a, b) => { let both = 0, any = 0; for (let i = 0; i < a.length; i++) { const p = a[i] === '1', q = b[i] === '1'; both += p && q; any += p || q; } return both / any; };
list.forEach((a, i) => list.slice(i + 1).forEach((b) => { const v = alike(shapes[a], shapes[b]); console.log(`${a} / ${b}: ${(v * 100).toFixed(0)}% of the outline above the block is shared`); if (v > 0.45) warn.push(`${a} and ${b} are built alike: give the newer one its own composition`); }));
console.log(warn.length ? `\nto look at:\n${warn.map((w) => `- ${w}`).join('\n')}` : '\nnothing to complain about');
if (args.includes('--save') && warn.some((w) => /errors in the console|does not take its backdrop/.test(w))) console.log('not saved: fix the errors first');
else if (args.includes('--save')) {
  if (!args.includes('--accept-speed')) for (const id of list) if (before[id] && now[id].fps < before[id].fps * 0.8) { Object.assign(now[id], { fps: before[id].fps, script: before[id].script }); console.log(`${id}: kept the old speed to compare with. Measure again when the machine is quiet; if it really is slower for a good reason: --save --accept-speed`); } writeFileSync(FILE, JSON.stringify({ ...before, ...now }, null, 2)); console.log(`saved to ${FILE}`); }
