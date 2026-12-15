import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const password = process.env.DEMO_PASSWORD || '123456';

const base = process.env.DEMO_WEB_URL ?? 'http://localhost:5271';
const screenshots = fileURLToPath(new URL('../docs/demo-data/screenshots/', import.meta.url));
await mkdir(screenshots, { recursive: true });
const browser = await chromium.launch({
  ...(process.env.DEMO_BROWSER_CHANNEL ? { channel: process.env.DEMO_BROWSER_CHANNEL } : {}),
});

async function login(alias) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  const failures = new Set();
  let signedIn = false;
  page.on('pageerror', error => failures.add(error.message));
  page.on('console', msg => {
    if (signedIn && msg.type() === 'error') failures.add(msg.text());
  });
  page.on('response', res => {
    if (signedIn && res.url().includes('/api/v1/') && res.status() >= 400) {
      failures.add(`${res.status()} ${new URL(res.url()).pathname}`);
    }
  });
  await page.goto(`${base}/login`);
  await page.getByPlaceholder('Nhập email công việc').fill(`${alias}@dev8.example.test`);
  await page.getByPlaceholder('Nhập mật khẩu').fill(password);
  const loginResponse = page.waitForResponse(res => res.url().endsWith('/api/v1/auth/login'));
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
  const response = await loginResponse;
  assert.equal(response.status(), 200, alias);
  const { accessToken } = await response.json();
  signedIn = true;
  await page.waitForURL(`${base}/`);
  return {
    page,
    async api(path, status = 200) {
      const result = await fetch(`${base}/api/v1${path}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      assert.equal(result.status, status, `${alias} ${path}`);
      if (result.ok) return result.json();
    },
    async screen(path, name, check, action) {
      await page.goto(`${base}${path}`, { waitUntil: 'networkidle' });
      if (action) await action(page);
      await page.locator('main').first().waitFor({ state: 'visible' });
      if (check) assert.match(await page.locator('main').first().innerText(), check, name);
      assert(!page.url().endsWith('/login'), name);
      await page.screenshot({ path: `${screenshots}/${name}.png`, animations: 'disabled' });
      console.log(`${alias}: ${name}`);
    },
    async close() {
      await context.close();
      assert.deepEqual([...failures], [], `${alias} browser/API errors`);
    },
  };
}

try {
  const sys = await login('sysadmin');
  await sys.screen('/', '01-sysadmin-dashboard', /Quản trị hệ thống/);
  await sys.screen('/accounts', '02-sysadmin-accounts', /DEV8-|@dev8\.example\.test/);
  await sys.close();

  const hr = await login('hrbp1');
  const cycles = (await hr.api('/cycles?pageSize=20')).items.sort((a, b) => a.name.localeCompare(b.name));
  assert.deepEqual(cycles.map(cycle => cycle.status), ['Closed', 'Closed', 'Closed', 'Draft']);
  const [q1, q2, q3, q4] = cycles;
  for (const [cycle, classified, insufficient] of [[q1, 35, 5], [q2, 40, 4], [q3, 42, 6]]) {
    const result = await hr.api(`/cycles/${cycle.id}/nine-box`);
    assert.equal(result.cells.reduce((sum, cell) => sum + cell.count, 0), classified);
    assert.equal(result.insufficientCount, insufficient);
  }
  const dashboard = await hr.api('/dashboard');
  const directory = await hr.api('/employees?status=Active&pageSize=100');
  assert.equal(dashboard.totalActiveEmployees, 58);
  assert.equal(dashboard.totalActiveEmployees, directory.items.length);
  assert.equal(dashboard.activeProjectsCount, 6);
  assert.equal(dashboard.activeCycleId, q4.id);
  assert.equal(dashboard.latestPublishedCycleId, q3.id);
  assert.equal(dashboard.insufficientDataCount, 6);
  const progress = await hr.api(`/cycles/${q3.id}/progress`);
  assert.equal(progress.tasks.length, 197);
  assert.equal(progress.tasks.filter(task => task.status === 'Submitted').length, 188);
  const preview = await hr.api(`/cycles/${q4.id}/preview`);
  assert.equal(preview.eligibleCount, 52);
  assert.equal(preview.excludedCount, 1);
  assert.equal(preview.tasks.length, 216);
  const results = await hr.api(`/cycles/${q3.id}/results`);
  const calibrated = results.find(result => result.employeeCode === 'DEV8-032');
  assert.deepEqual([calibrated.rawBox, calibrated.finalBox], [6, 9]);
  assert.equal(results.find(result => result.employeeCode === 'DEV8-030').isInsufficientData, true);
  const projects = (await hr.api('/projects?pageSize=100')).items;
  assert.equal(projects.length, 8);
  const e = results.find(result => result.employeeCode === 'DEV8-023');
  console.log(`Q4 preview: ${preview.tasks.length} tasks for ${preview.eligibleCount} eligible participants`);

  await hr.screen('/', '03-hrbp-dashboard', /Mentoring|Phân bổ/);
  await hr.screen('/employees', '04-hrbp-directory', /DEV8-/);
  await hr.screen('/projects', '05-hrbp-projects', /ERP Portal|Banking Gateway/);
  await hr.screen('/projects', '06-hrbp-allocation', /Allocation|Phân bổ|ERP Portal/, p =>
    p.getByRole('tab', { name: 'Phân bổ nhân sự' }).click());
  await hr.screen('/mentoring', '07-hrbp-mentoring', /Mentor/);
  await hr.screen('/cycles', '08-hrbp-cycles', /Q[1-4]\/2026/);
  await hr.screen(`/cycles/${q4.id}/setup`, '09-hrbp-q4-preview', /Nhân sự|phiếu/, p =>
    p.getByRole('button', { name: /Kiểm tra phân công đánh giá/ }).click());
  await hr.screen(`/cycles/${q3.id}/progress`, '10-hrbp-q3-progress', /Q3\/2026/);
  await hr.screen('/reports', '11-hrbp-reports', /Báo cáo|Nhân tài/);
  await hr.screen(`/employees/${e.employeeId}`, '12-hrbp-tracking', /Lê Thị Hương/);
  await hr.close();

  const hr2 = await login('hrbp2');
  assert.equal((await hr2.api('/dashboard')).totalActiveEmployees, 58);
  await hr2.close();

  const head2 = await login('head2');
  assert.equal((await head2.api(`/cycles/${q3.id}/nine-box`)).insufficientCount, 6);
  await head2.close();

  const head = await login('head1');
  await head.screen('/', '13-head-dashboard', /Nhân sự|nhân sự/);
  await head.screen(`/cycles/${q3.id}/nine-box`, '14-head-nine-box', /9-Box/);
  await head.screen(`/cycles/${q3.id}/results`, '15-head-results', /Q3\/2026/);
  await head.screen(`/results/${calibrated.id}/review`, '16-head-calibration', /Trương Xuân Vinh/);
  await head.close();

  for (const [alias, name] of [
    ['quynhtrang', '25-pm-tasks'], ['quangminh', '26-team-leader-tasks'],
    ['ducanh', '17-pm-mentor-tasks'], ['thanhcong', '18-tl-mentor-tasks'],
    ['quochuy', '19-member-mentor-tasks'], ['haidang', '20-multi-role-tasks'],
  ]) {
    const account = await login(alias);
    await account.screen('/tasks', name, /Phiếu|phiếu|Đánh giá|đánh giá/);
    await account.close();
  }

  const member = await login('hoaian');
  await member.api(`/cycles/${q3.id}/results`, 403);
  await member.api('/employees/directory', 403);
  assert.equal((await member.api('/dashboard')).publishedResultsCount, 3);
  await member.screen('/', '21-member-dashboard');
  await member.screen('/my/results', '22-member-published', /Q3\/2026/);
  await member.screen('/my/history', '23-member-history', /Q3\/2026|Lịch sử/);
  await member.screen('/plans', '24-member-idp', /đối soát|khóa sổ/i);
  await member.close();
} finally {
  await browser.close();
}


