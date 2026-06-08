import { chromium } from 'playwright';
const browser = await chromium.launch({ headless: true });
const BASE = 'https://drivemarket-ecru.vercel.app';

async function shot(page, url, file, fullPage = false) {
  await page.goto(url, { waitUntil: 'load', timeout: 30000 });
  await page.waitForTimeout(3000);
  await page.screenshot({ path: file, fullPage });
  console.log(`✓ ${url}`);
}

const desk = await browser.newPage();
await desk.setViewportSize({ width: 1440, height: 900 });
await shot(desk, BASE + '/', '/tmp/after_home.png', false);
await shot(desk, BASE + '/vehicles', '/tmp/after_vehicles.png', false);
await shot(desk, BASE + '/sell', '/tmp/after_sell.png', false);
await shot(desk, BASE + '/nonexistent-page', '/tmp/after_404.png', false);

const mob = await browser.newPage();
await mob.setViewportSize({ width: 390, height: 844 });
await shot(mob, BASE + '/', '/tmp/after_home_mob.png', false);
await shot(mob, BASE + '/vehicles', '/tmp/after_vehicles_mob.png', false);

await browser.close();
