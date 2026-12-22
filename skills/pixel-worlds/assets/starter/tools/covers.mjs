// Takes the menu pictures: every world from the front with its shadow, on a clear background -> public/covers/<id>-l.webp and <id>-s.webp
//   node tools/covers.mjs              all worlds
//   node tools/covers.mjs <id>         only this one. Run it again whenever a world has changed.
// Needs the dev server (npm run dev).
import { mkdirSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { COVER } from '../src/covers.js';
import { launch, open } from './browser.mjs';

const all = readdirSync('src/worlds').filter((d) => existsSync(`src/worlds/${d}/meta.js`)), wanted = process.argv.slice(2).filter((a) => all.includes(a));
const browser = await launch();
mkdirSync('public/covers', { recursive: true });
for (const id of wanted.length ? wanted : all) {
  const { page, errors } = await open(browser, id);
  await page.waitForTimeout(2500); // everything has grown and the lamps burn
  const { drawn } = (await import(`../src/worlds/${id}/meta.js`)).default;
  for (const [name, size] of Object.entries(drawn ? COVER.drawn : COVER.sizes)) {
    const data = await page.evaluate(async ([C, { w, h }, drawn]) => {
      const sheet = Object.assign(document.createElement('canvas'), { width: w, height: h }), x = sheet.getContext('2d'), view = { w, h, unit: C.reach / w, middle: C.middle, pitch: C.pitch, yaw: Math.PI / 4 };
      window.__garden.cover(view, 1); await new Promise((r) => setTimeout(r, 400));
      for (const cut of drawn ? [1] : [2, 1]) x.drawImage(window.__garden.cover(view, cut), 0, 0); // the shadow, and the block on top
      const blob = await new Promise((r) => sheet.toBlob(r, 'image/webp', drawn ? 0.92 : 1));
      return new Promise((r) => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(blob); });
    }, [COVER, size, drawn]);
    const buf = Buffer.from(data, 'base64');
    writeFileSync(`public/covers/${id}-${name}.webp`, buf);
    console.log(`${id}-${name}.webp  ${(buf.length / 1024).toFixed(0)} kB`);
  }
  if (errors.length) console.log('errors:\n' + errors.slice(0, 5).join('\n'));
  await page.close();
}
await browser.close();
