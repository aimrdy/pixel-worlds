// Where the time goes in a drawn world: hides one thing after another and measures the difference. Other programs only ever add time,
// so every variant takes turns with all the others for many short rounds and the quickest round counts.
//   node tools/profile.mjs <id>
import { first, launch, open } from './browser.mjs';
const id = process.argv[2] || first(), browser = await launch(['--disable-gpu-vsync', '--disable-frame-rate-limit']), { page, errors } = await open(browser, id, { size: { width: 1920, height: 1080 } });
await page.waitForTimeout(1000);
const out = await page.evaluate(async () => {
  const g = window.__garden, q = g.renderer.backend.device.queue, w = g.world, st = w.stage, res = []; g.renderer.setAnimationLoop(null); let now = performance.now();
  const count = (o) => { let t = 0; o.traverse((m) => { if (m.isMesh && m.visible) t += ((m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3) * (m.geometry.isInstancedBufferGeometry ? m.geometry.instanceCount : 1); }); return Math.round(t / 1000); };
  const tests = [['everything', []], ...w.root.children.map((o, i) => [`block ${i}, ${count(o)}k triangles`, [o]]), ['whole meadow', [st.meadow]], ...st.meadow.children.map((o, i) => [`meadow ${i} ${o.geometry?.type || 'group'}, ${count(o)}k`, [o]]), ...st.scene.children.filter((o) => o.isGroup || o.isMesh).map((o, i) => [`scene ${i}, ${count(o)}k`, [o]])];
  const ink = []; st.scene.traverse((o) => { if (o.isMesh && o.material.side === 1) ink.push(o); }); tests.push(['ink', ink]);
  const best = tests.map(() => [1e9, 1e9]);
  for (let r = 0; r < 14; r++) for (const [i, [, list]] of tests.entries()) { const was = list.map((o) => o.visible); list.forEach((o) => (o.visible = false)); await q.onSubmittedWorkDone(); const t = performance.now(); let cpu = 0; for (let k = 0; k < 4; k++) { const c = performance.now(); g.renderer._nodes.nodeFrame.update(); g.frame(now += 8); cpu += performance.now() - c; } await q.onSubmittedWorkDone(); if (r > 1) { best[i][0] = Math.min(best[i][0], (performance.now() - t) / 4); best[i][1] = Math.min(best[i][1], cpu / 4); } list.forEach((o, k) => (o.visible = was[k])); }
  let draws = 0; st.scene.traverseVisible((o) => { if (o.isMesh) draws++; });
  return { draws, rows: tests.map(([n], i) => ({ without: n, ms: +best[i][0].toFixed(2), saves: +(best[0][0] - best[i][0]).toFixed(2), script: +best[i][1].toFixed(2) })) };
});
console.log(`${out.draws} draw calls`); console.table(out.rows); if (errors.length) console.log(errors.slice(0, 4).join('\n')); await browser.close();
