// Usage: node shoot-lists.mjs <before|after> [baseUrl]
import { chromium } from '@playwright/test';
import fs from 'node:fs';
const phase = process.argv[2] || 'before';
const base = process.argv[3] || 'http://localhost:5271';
const out = new URL(`../docs/screenshots/list-redesign/${phase}/`, import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
fs.mkdirSync(out, { recursive: true });
const users = {
  sysadmin: ['/accounts', '/audit-logs'],
  hrbp1: ['/employees', '/accounts', '/projects', '/cycles', '/reports', '/mentoring'],
  head1: ['/employees', '/projects', '/cycles', '/reports', '/mentoring'],
  giaphuc: ['/mentoring', '/goals', '/plans', '/tasks', '/projects', '/employees'],
  haiyen: ['/mentoring', '/goals', '/plans', '/tasks', '/my/results'],
  hoaian: ['/goals', '/plans', '/tasks', '/my/results', '/mentoring', '/projects'],
};
const browser = await chromium.launch();
const errors = [];
for (const [u, routes] of Object.entries(users)) {
  if (process.env.ONLY && !process.env.ONLY.split(',').includes(u)) continue;
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`${u} pageerror ${e.message}`));
  await page.goto(base + '/login');
  await page.getByPlaceholder('Nhập email công việc').fill(`${u}@dev8.example.test`);
  await page.getByPlaceholder('Nhập mật khẩu').fill('123456');
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
  await page.waitForURL(/\/$/, { timeout: 15000 }).catch(() => errors.push(`${u} login failed`));
  for (const r of routes) {
    await page.goto(base + r);
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.locator('.th-state-loading, .ant-spin-spinning').first().waitFor({ state: 'detached', timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(400);
    const f = `${out}${u}${r.replace(/\//g, '_')}.png`;
    await page.screenshot({ path: f });
    const m = await page.evaluate(() => ({ pageScroll: document.documentElement.scrollHeight > innerHeight + 2, h1: document.querySelector('h1')?.textContent }));
    console.log(u, r, JSON.stringify(m));
  }
  await ctx.close();
}
await browser.close();
console.log('errors', errors);
