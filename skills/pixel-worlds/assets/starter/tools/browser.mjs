// A real Chrome or Edge with WebGPU, for the other tools.
import { chromium } from 'playwright-core';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
export const URL = `http://localhost:${readFileSync('package.json', 'utf8').match(/--port (\d+)/)[1]}/`; // the port is written in package.json only
// Linux needs to be told to draw through Vulkan; without this every picture is empty on a machine with no graphics card.
const LINUX = process.platform === 'linux' ? ['--use-angle=vulkan', '--use-vulkan=native'] : [];
export async function launch(extra = []) {
  for (const channel of ['chrome', 'msedge']) {
    try { return await chromium.launch({ channel, args: ['--enable-unsafe-webgpu', '--enable-features=Vulkan', '--ignore-gpu-blocklist', ...LINUX, ...extra] }); } catch (e) { if (channel === 'msedge') throw e; }
  }
}
export const first = () => readdirSync('src/worlds').find((d) => existsSync(`src/worlds/${d}/meta.js`)); // the world a tool takes when none is named
// opens a world and waits until it can be seen; `errors` fills with whatever the page complains about
export async function open(browser, world, { size = { width: 960, height: 800 }, dpr = 1, query = '' } = {}) {
  const page = await browser.newPage({ viewport: size, deviceScaleFactor: dpr }), errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text())); page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`${URL}${query}#${world}`);
  await page.waitForFunction(() => window.__garden?.ready, null, { timeout: 60000 });
  await page.evaluate(() => { window.__garden.skip(); window.__garden.hold(true); });
  return { page, errors };
}
