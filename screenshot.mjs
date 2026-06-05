import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
await page.setViewportSize({ width: 1440, height: 900 });
const BASE = 'http://localhost:3001';

// Full-page homepage
await page.goto(BASE + '/', { waitUntil: 'load', timeout: 30000 });
await page.waitForTimeout(2000);
await page.screenshot({ path: '/tmp/dm_home_full.png', fullPage: true });
console.log('✓ homepage full');

// Sell new listing page
await page.goto(BASE + '/sell/new', { waitUntil: 'load', timeout: 30000 });
await page.waitForTimeout(2000);
await page.screenshot({ path: '/tmp/dm_sell.png', fullPage: false });
console.log('✓ sell page');

await browser.close();
