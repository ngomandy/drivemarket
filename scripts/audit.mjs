import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true });
const BASE = 'https://drivemarket-ecru.vercel.app';

async function shot(page, url, file, fullPage = false) {
  try {
    await page.goto(url, { waitUntil: 'load', timeout: 30000 });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: file, fullPage });
    console.log(`✓ ${url}`);
  } catch(e) { console.log(`✗ ${url}: ${e.message}`); }
}

// Desktop viewport
const desk = await browser.newPage();
await desk.setViewportSize({ width: 1440, height: 900 });
await shot(desk, BASE + '/', '/tmp/audit_home_desktop.png', true);
await shot(desk, BASE + '/vehicles', '/tmp/audit_vehicles_desktop.png', true);
await shot(desk, BASE + '/login', '/tmp/audit_login_desktop.png', false);
await shot(desk, BASE + '/register', '/tmp/audit_register_desktop.png', false);
await shot(desk, BASE + '/sell', '/tmp/audit_sell_desktop.png', false);

// Mobile viewport
const mob = await browser.newPage();
await mob.setViewportSize({ width: 390, height: 844 }); // iPhone 14
await shot(mob, BASE + '/', '/tmp/audit_home_mobile.png', false);
await shot(mob, BASE + '/vehicles', '/tmp/audit_vehicles_mobile.png', false);
await shot(mob, BASE + '/login', '/tmp/audit_login_mobile.png', false);

await browser.close();
