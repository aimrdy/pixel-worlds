// The big event of a drawn world, second by second.
//   node tools/event.mjs <id>                     -> shots/event.png
//   node tools/event.mjs <id> --at=0.8,1.8,3,5    other moments
import { writeFileSync, mkdirSync } from 'node:fs';
import { first, launch, open } from './browser.mjs';
const args = process.argv.slice(2), arg = (n) => args.find((a) => a.startsWith(n))?.slice(n.length), world = args.find((a) => !a.startsWith('--')) || first();
const size = { width: 1280, height: 800 }, browser = await launch(), { page, errors } = await open(browser, world, { size }); mkdirSync('shots', { recursive: true });
await page.waitForTimeout(6500);
{
  const got = []; await page.evaluate(() => window.__garden.world.event()); const t0 = Date.now();
  for (const at of (arg('--at=') || '0.9,1.8,2.4,3,3.6,4.6').split(',').map(Number)) { await page.waitForTimeout(Math.max(0, at * 1000 - (Date.now() - t0))); const took = (Date.now() - t0) / 1000; got.push([took.toFixed(1), (await page.screenshot()).toString('base64')]); }
  const sheet = await browser.newPage({ viewport: { width: 1920, height: Math.ceil(got.length / 3) * 400 } });
  await sheet.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(3,640px);font:14px sans-serif;color:#fff">${got.map(([n, b]) => `<div style="position:relative;height:400px"><img width=640 src="data:image/png;base64,${b}"><span style="position:absolute;left:8px;top:6px;background:#000a;padding:2px 6px">${n} s</span></div>`).join('')}</body>`);
  await sheet.waitForTimeout(300); writeFileSync('shots/event.png', await sheet.screenshot()); await sheet.close();
}
if (errors.length) console.log('errors:\n' + errors.slice(0, 5).join('\n')); await browser.close();
