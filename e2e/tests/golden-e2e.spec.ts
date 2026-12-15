import { test, expect, type Page } from '@playwright/test';
import path from 'path';
import fs from 'fs';

const DEMO_PASSWORD = process.env.DEMO_PASSWORD || 'TalentHub@Demo2026!';
const SCREENSHOT_DIR = process.env.E2E_SCREENSHOT_DIR || path.resolve(__dirname, '../../docs/screenshots');

fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

async function loginAs(page: Page, email: string, password = DEMO_PASSWORD) {
  await page.goto('/login');
  await page.getByPlaceholder('Nhập email công việc').fill(email);
  await page.getByPlaceholder('Nhập mật khẩu').fill(password);
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('main')).toBeVisible({ timeout: 15000 });
}

test.describe('TalentHub Golden E2E & UI Verification', () => {
  for (const [email, hasAudit] of [
    ['hrbp@talenthub.test', false],
    ['head1@talenthub.test', false],
    ['an@talenthub.test', false],
    ['sysadmin@talenthub.test', true],
  ] as const) {
    test(`Audit navigation and direct access match the role for ${email}`, async ({ page }) => {
      await loginAs(page, email);
      const auditLink = page.getByRole('navigation', { name: 'Điều hướng chính' })
        .getByRole('menuitem', { name: 'Nhật ký hệ thống' });
      await expect(auditLink).toHaveCount(hasAudit ? 1 : 0);
      if (!hasAudit) {
        await page.getByTestId('account-menu-trigger').click();
        await expect(page.getByRole('menuitem', { name: 'Nhật ký hệ thống' })).toHaveCount(0);
      }
      await page.goto('/audit-logs');
      if (hasAudit) {
        await expect(page.getByRole('heading', { name: /Nhật ký hệ thống/i })).toBeVisible();
      } else {
        await expect(page.getByText('403 — Không có quyền truy cập')).toBeVisible();
      }
    });
  }

  test('UI-01..06 & AUTH-01/02/06: Invalid login, session persistence on reload, forbidden direct URL, logout', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    // Invalid login shows generic error
    await page.goto('/login');
    await page.getByPlaceholder('Nhập email công việc').fill('an@talenthub.test');
    await page.getByPlaceholder('Nhập mật khẩu').fill('WrongPassword123!');
    await page.getByRole('button', { name: 'Đăng nhập' }).click();
    await expect(page.getByText('Email hoặc mật khẩu không đúng.')).toBeVisible();

    // Valid login as Employee An
    await loginAs(page, 'an@talenthub.test');
    await expect(page.getByText('Xin chào, Nguyễn Văn An')).toBeVisible();

    // UI-05: Reload persists session via HttpOnly refresh cookie
    await page.reload();
    await expect(page.getByText('Xin chào, Nguyễn Văn An')).toBeVisible({ timeout: 15000 });

    // AUTH-06: Direct URL to HRBP/Head page shows 403 Forbidden
    await page.goto('/employees');
    await expect(page.getByText('403 — Không có quyền truy cập')).toBeVisible();

    // UI-06: Logout clears cache and redirects to /login
    await page.goto('/');
    await page.getByTestId('account-menu-trigger').click();
    await page.getByText('Đăng xuất').click();
    await expect(page).toHaveURL(/\/login$/);

    await context.close();
  });

  test('UI-07 Golden Multi-Role Journey: HRBP -> Head (9-Box & Report) -> Employee (My Results, History, IDP, Tasks) + Screenshots', async ({ browser }) => {
    // 1. HRBP Context: Employees, Projects, Mentoring, Cycles
    const hrbpCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const hrbpPage = await hrbpCtx.newPage();
    await loginAs(hrbpPage, 'hrbp@talenthub.test');
    await hrbpPage.screenshot({ path: path.join(SCREENSHOT_DIR, 'desktop-dashboard.png'), fullPage: true });

    // Check Employees list & search
    await hrbpPage.goto('/employees');
    await expect(hrbpPage.getByText('Nguyễn Văn An')).toBeVisible({ timeout: 15000 });

    // Create a new employee and verify persistence after reload
    const uniqueSuffix = Date.now().toString().slice(-4);
    const empCode = `E2E${uniqueSuffix}`;
    await hrbpPage.getByRole('button', { name: 'Thêm nhân sự' }).click();
    await hrbpPage.getByPlaceholder('VD: EMP045').fill(empCode);
    await hrbpPage.getByPlaceholder('Nguyễn Văn An').fill(`E2E Tester ${uniqueSuffix}`);
    await hrbpPage.getByPlaceholder('an@talenthub.test').fill(`e2e${uniqueSuffix}@talenthub.test`);
    await hrbpPage.getByPlaceholder('Software Engineer').fill('QA Automation');
    await hrbpPage.locator('.ant-modal .ant-select-selector').click();
    await hrbpPage.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option', { hasText: 'Middle' }).click();
    const dateInput = hrbpPage.locator('.ant-modal .ant-picker-input input');
    await dateInput.click();
    await dateInput.fill('01/01/2025');
    await dateInput.press('Enter');
    await hrbpPage.getByRole('button', { name: 'Tạo nhân sự' }).click();
    await expect(hrbpPage.getByText(`E2E Tester ${uniqueSuffix}`)).toBeVisible({ timeout: 10000 });

    await hrbpPage.reload();
    await hrbpPage.getByPlaceholder('Tìm theo mã, họ tên, email...').fill(empCode);
    await expect(hrbpPage.getByText(`E2E Tester ${uniqueSuffix}`)).toBeVisible({ timeout: 10000 });

    // Check Projects & Mentoring pages
    await hrbpPage.goto('/projects');
    await expect(hrbpPage.getByText('Core Banking API')).toBeVisible({ timeout: 10000 });
    await hrbpPage.setViewportSize({ width: 390, height: 844 });
    await hrbpPage.getByRole('link', { name: 'Core Banking API', exact: true }).click();
    await expect(hrbpPage.getByRole('tab', { name: 'Phân bổ nhân sự' })).toBeVisible();
    expect(await hrbpPage.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await hrbpPage.setViewportSize({ width: 1440, height: 900 });
    await hrbpPage.goto('/mentoring');
    await expect(hrbpPage.getByText('Phân công Mentoring')).toBeVisible();
    await hrbpCtx.close();

    // 2. BU Head Context: 9-Box Matrix (all 9 cells) + Talent Report
    const headCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const headPage = await headCtx.newPage();
    await loginAs(headPage, 'head1@talenthub.test');

    await headPage.goto('/cycles');
    await expect(headPage.getByText('Đánh giá Quý 3/2026')).toBeVisible({ timeout: 10000 });
    const q3Row = headPage.locator('tr', { hasText: 'Đánh giá Quý 3/2026' });
    await q3Row.getByRole('button', { name: /Hành động cho/ }).click();
    await headPage.getByRole('link', { name: '9-Box', exact: true }).click();

    await expect(headPage.getByRole('heading', { name: 'Ma trận nhân tài (9-Box)' })).toBeVisible({ timeout: 10000 });
    for (let b = 1; b <= 9; b++) {
      await expect(headPage.getByTestId(`nine-box-cell-${b}`)).toBeVisible();
    }
    await headPage.screenshot({ path: path.join(SCREENSHOT_DIR, 'desktop-nine-box.png'), fullPage: true });

    // Open the employee list for the selected box.
    await headPage.getByTestId('nine-box-cell-9').click();
    await headPage.getByRole('button', { name: 'Xem danh sách nhân viên' }).click();
    await expect(headPage.locator('.ant-drawer').getByText('EMP010 — Nguyễn Văn An')).toBeVisible();

    // View Talent Report
    await headPage.goto('/reports');
    await headPage.getByRole('tab', { name: 'Báo cáo' }).click();
    await expect(headPage.getByText('Phân bổ theo 9-Box')).toBeVisible({ timeout: 10000 });
    await headPage.screenshot({ path: path.join(SCREENSHOT_DIR, 'desktop-reports.png'), fullPage: true });
    await headCtx.close();

    // 3. Employee An Context: My Results (Published Box 9), History, IDP, Tasks
    const anCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const anPage = await anCtx.newPage();
    await loginAs(anPage, 'an@talenthub.test');

    await anPage.goto('/my/results');
    await expect(anPage.getByText('Đánh giá Quý 3/2026').first()).toBeVisible({ timeout: 10000 });
    await expect(anPage.getByText(/Ô 9 —/)).toBeVisible();

    await anPage.goto('/my/history');
    await expect(anPage.getByRole('tab', { name: /Lịch sử năng lực/, selected: true })).toBeVisible({ timeout: 10000 });
    await expect(anPage.locator('.recharts-responsive-container')).toBeVisible({ timeout: 10000 });

    await anPage.goto('/plans');
    await expect(anPage.getByText('IDP Q4/2026 — Lộ trình Tech Lead Backend')).toBeVisible({ timeout: 10000 });

    // Check My Tasks (Q4 2026 open cycle Self task) and save draft
    await anPage.goto('/tasks');
    await expect(anPage.getByText('Đánh giá Quý 4/2026 (Đang mở)')).toBeVisible({ timeout: 10000 });
    await anPage.getByRole('link', { name: 'Đánh giá' }).first().click();
    await expect(anPage.getByText('Nội dung tự đánh giá')).toBeVisible({ timeout: 10000 });
    await anPage.locator('textarea').first().fill('Hoàn thành tốt các hạng mục Core Banking trong Q4/2026.');
    await anPage.getByRole('button', { name: 'Lưu nháp' }).click();
    await expect(anPage.locator('.ant-tag', { hasText: 'Đang lưu nháp' }).first()).toBeVisible({ timeout: 10000 });
    await anPage.reload();
    await expect(anPage.locator('textarea').first()).toHaveValue('Hoàn thành tốt các hạng mục Core Banking trong Q4/2026.', { timeout: 10000 });
    await anCtx.close();

    // 4. UI-03: Mobile Viewport (390x844) layout verification + screenshot
    const mobileCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mobilePage = await mobileCtx.newPage();
    await loginAs(mobilePage, 'an@talenthub.test');
    await expect(mobilePage.getByRole('button', { name: 'Mở menu' })).toBeVisible();
    await mobilePage.screenshot({ path: path.join(SCREENSHOT_DIR, 'mobile-dashboard.png'), fullPage: true });
    await mobileCtx.close();
  });
});
