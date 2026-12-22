// Pictures of the menu, and a check that clicking, Esc, going back and scrolling work -> shots/menu*.png
//   node tools/menu-shot.mjs [--size=1920x1080] [--dpr=1.5] [--many=14]    many: pretend there are this many worlds, to see it scroll
import { mkdirSync } from 'node:fs';
import { launch, URL } from './browser.mjs';
const arg = (n, d) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split('=')[1] || d;
const [width, height] = arg('size', '1920x1080').split('x').map(Number), many = +arg('many', 0);
const browser = await launch(), page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: +arg('dpr', 1) }), errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text())); page.on('pageerror', (e) => errors.push(String(e)));
mkdirSync('shots', { recursive: true });
await page.goto(`${URL}${many ? `?many=${many}` : ''}`);
await page.waitForFunction(() => window.__garden, null, { timeout: 60000 }); await page.waitForTimeout(1500);
const state = () => page.evaluate(() => ({ hash: location.hash, menu: !document.getElementById('menu').hidden, world: !!window.__garden.world }));
const report = (what, ok, more = '') => console.log(`${ok ? 'ok  ' : 'FAIL'} ${what} ${more}`);
await page.screenshot({ path: 'shots/menu.png' });
let s = await state(); report('opens on the menu', s.menu && !s.world);
if (many) {
  const top = await page.evaluate(() => { const m = document.getElementById('menu'); m.scrollTo(0, 1e6); return [m.scrollTop, m.scrollHeight, m.clientHeight]; });
  await page.waitForTimeout(400); await page.screenshot({ path: 'shots/menu-scrolled.png' }); report('scrolls', top[0] > 0, top.join(' / '));
} else {
  const ids = await page.evaluate(() => [...document.querySelectorAll('a.card')].map((b) => b.dataset.id));
  for (const id of ids) {
    const t = page.locator(`[data-id=${id}]`); await t.hover(); await page.waitForTimeout(900); await page.screenshot({ path: `shots/menu-hover-${id}.png` });
    await t.click(); await page.waitForFunction(() => window.__garden.ready); await page.waitForTimeout(3500); s = await state(); report(`${id} opens`, !s.menu && s.world && s.hash === `#${id}`);
    await page.screenshot({ path: `shots/world-${id}.png` });
    await page.keyboard.press('Escape'); await page.waitForTimeout(1300); s = await state(); report(`Esc leaves ${id}`, s.menu && !s.world && !s.hash);
  }
  await page.screenshot({ path: 'shots/menu-after.png' });
  await page.goBack(); await page.waitForTimeout(2500); s = await state(); report('browser back returns to the last world', s.world && !s.menu);
  await page.keyboard.press('Escape'); await page.waitForTimeout(1300);
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('Enter'); await page.waitForTimeout(2500); s = await state(); report('arrow keys and Enter open a world', s.world, s.hash);
}
if (errors.length) console.log('errors:\n' + errors.slice(0, 5).join('\n'));
await browser.close();
