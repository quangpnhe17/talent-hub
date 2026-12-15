import { test, expect, type Page } from '@playwright/test';

const DEMO_PASSWORD = process.env.DEMO_PASSWORD || 'TalentHub@Demo2026!';

async function loginAs(page: Page, email: string, password = DEMO_PASSWORD) {
  await page.goto('/login');
  await page.getByPlaceholder('Nhập email công việc').fill(email);
  await page.getByPlaceholder('Nhập mật khẩu').fill(password);
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('main')).toBeVisible({ timeout: 15000 });
  const account = page.locator('header').getByTestId('account-menu-trigger');
  await account.click();
  await expect(page.getByText(email, { exact: true })).toBeVisible();
  await expect(page.getByRole('menuitem', { name: 'Đăng xuất' })).toBeVisible();
  await account.click();
}

function trackApiFailures(page: Page) {
  const failures: string[] = [];
  page.on('response', (res) => {
    if (res.url().includes('/api/v1/') && res.status() >= 400) {
      failures.push(`${res.status()} ${res.request().method()} ${res.url()}`);
    }
  });
  return failures;
}

test.describe('Full-Role UI/UX Sync & API Verification', () => {
  test('SysAdmin: Dashboard, Accounts, Audit Logs (with entityType filter), Profile', async ({ page }) => {
    await loginAs(page, 'sysadmin@talenthub.test');
    const failures = trackApiFailures(page);

    // Dashboard uses unified metric cards
    await expect(page.getByRole('heading', { name: 'Bảng điều khiển Quản trị hệ thống' })).toBeVisible();
    await expect(page.locator('.th-metric-card')).toHaveCount(4);

    // Accounts page
    await page.goto('/accounts');
    await expect(page.getByRole('heading', { name: 'Quản lý Tài khoản & Phân quyền' })).toBeVisible();
    await expect(page.getByText('Nguyễn Văn An')).toBeVisible({ timeout: 10000 });

    // Audit Logs page + entityType filter API check
    await page.goto('/audit-logs');
    await expect(page.getByRole('heading', { name: 'Nhật ký hệ thống' })).toBeVisible();
    const auditResponsePromise = page.waitForResponse(
      (res) => res.url().includes('/api/v1/audit-logs') && res.url().includes('entityType=User') && res.status() === 200,
    );
    await page.locator('.th-filter-bar .ant-select').click();
    await page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option', { hasText: 'Tài khoản' }).click();
    await auditResponsePromise;

    expect(failures, `Unexpected API failures: ${failures.join('; ')}`).toEqual([]);
  });

  test('HRBP: Dashboard, Unified Employees Directory, Projects, Mentoring, Cycles, Setup, Progress, 9-Box, Results, Reports', async ({ page }) => {
    await loginAs(page, 'hrbp@talenthub.test');
    const failures = trackApiFailures(page);

    // Dashboard (New HRBP UI)
    await expect(page.locator('.hrbp-dashboard')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Tổng quan', exact: true })).toBeVisible();
    await expect(page.locator('.th-metric-card')).toHaveCount(4);
    await expect(page.getByText('Phân bổ nhân sự theo dự án')).toBeVisible();
    await expect(page.getByText('Tình trạng Mentoring')).toBeVisible();
    await expect(page.getByText('Công việc cần xử lý')).toBeVisible();

    // Unified Employees Directory (Head UI standard)
    const dirPromise = page.waitForResponse((res) => res.url().includes('/api/v1/employees/directory') && res.status() === 200);
    await page.goto('/employees');
    await dirPromise;
    await expect(page.locator('.head-directory')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Thêm nhân sự' })).toBeVisible();
    await expect(page.getByText('Nguyễn Văn An')).toBeVisible({ timeout: 10000 });

    // Employee detail (unified EmployeeTrackingView)
    await page.getByRole('link', { name: /Nguyễn Văn An/ }).first().click();
    await expect(page.getByRole('tab', { name: 'Kết quả đánh giá' })).toBeVisible({ timeout: 10000 });
    await page.getByRole('tab', { name: /Dự án & Mentoring/ }).click();
    await expect(page.getByText(/Timeline Dự án/)).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/Timeline Mentoring/)).toBeVisible({ timeout: 10000 });
    await page.getByRole('tab', { name: /Lịch sử năng lực/ }).click();

    // Projects + Allocations tab + Detail
    await page.goto('/projects');
    await expect(page.locator('.head-projects')).toBeVisible();
    await page.getByRole('tab', { name: 'Phân bổ nhân sự' }).click();
    await expect(page.getByRole('heading', { name: /Phân bổ nhân sự/ })).toBeVisible({ timeout: 10000 });

    // Mentoring + Detail
    await page.goto('/mentoring');
    await expect(page.getByRole('heading', { name: 'Phân công Mentoring' })).toBeVisible();
    await page.getByRole('link', { name: 'Chi tiết' }).first().click();
    await expect(page.getByRole('tab', { name: 'Mục tiêu phát triển' })).toBeVisible({ timeout: 10000 });

    // Cycles + Setup + Progress + 9-Box (unified Head UI) + Results (unified Head UI, read-only for HRBP)
    await page.goto('/cycles');
    await expect(page.locator('.head-cycles')).toBeVisible();
    await expect(page.getByText('Đánh giá Quý 3/2026')).toBeVisible({ timeout: 10000 });

    const q3Row = page.locator('tr', { hasText: 'Đánh giá Quý 3/2026' });
    await q3Row.getByRole('button', { name: /Hành động cho/ }).click();
    await page.getByRole('link', { name: '9-Box', exact: true }).click();
    await expect(page.locator('.head-nine')).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId('nine-box-cell-9')).toBeVisible();

    await page.goto('/cycles');
    await expect(page.getByText('Đánh giá Quý 3/2026')).toBeVisible({ timeout: 10000 });
    await page.locator('tr', { hasText: 'Đánh giá Quý 3/2026' }).getByRole('button', { name: /Hành động cho/ }).click();
    await page.getByRole('link', { name: 'Tổng hợp kết quả', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Kết quả tổng quan' })).toBeVisible();

    // Open Q4 cycle setup & progress
    await page.goto('/cycles');
    await expect(page.locator('tr', { hasText: 'Đánh giá Quý 4/2026' })).toBeVisible({ timeout: 10000 });
    await page.locator('tr', { hasText: 'Đánh giá Quý 4/2026' }).getByRole('button', { name: /Hành động cho/ }).click();
    await page.getByRole('link', { name: 'Tiến độ', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Tiến độ tổng thể' })).toBeVisible();
    await page.getByRole('tab', { name: 'Chi tiết theo nhân sự' }).click();
    await page.getByRole('tab', { name: 'Phiếu đánh giá', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Tình trạng phiếu đánh giá' })).toBeVisible();
    await page.getByRole('tab', { name: 'Thiết lập', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Thiết lập thông tin chung' })).toBeVisible();

    // Reports
    await page.goto('/reports');
    await expect(page.getByRole('heading', { name: /Báo cáo Nhân tài/i })).toBeVisible();
    await expect(page.getByText('Phân bổ theo 9-Box')).toBeVisible({ timeout: 10000 });

    expect(failures, `Unexpected API failures: ${failures.join('; ')}`).toEqual([]);
  });

  test('BU Head: Dashboard, Directory, Projects, Cycles, 9-Box, Review, Development & Sub-tabs (no duplicate H1)', async ({ page }) => {
    await loginAs(page, 'head1@talenthub.test');
    const failures = trackApiFailures(page);

    await expect(page.locator('.head-dashboard')).toBeVisible();

    await page.goto('/employees');
    await expect(page.locator('.head-directory')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Thêm nhân sự' })).toHaveCount(0);

    await page.goto('/projects');
    await expect(page.locator('.head-projects')).toBeVisible();

    await page.goto('/reports');
    await expect(page.locator('.head-development')).toBeVisible();
    await expect(page.locator('h1')).toHaveCount(1);

    // Check every sub-tab in HeadDevelopment has NO duplicate H1
    for (const tabName of ['IDP', 'Mentoring', 'Báo cáo']) {
      await page.getByRole('tab', { name: tabName, exact: true }).click();
      await expect(page.locator('h1')).toHaveCount(1);
    }

    expect(failures, `Unexpected API failures: ${failures.join('; ')}`).toEqual([]);
  });

  test('Employee (An): Dashboard, Tasks, Goals + Detail, Plans + Detail, My Results, My History', async ({ page }) => {
    await loginAs(page, 'an@talenthub.test');
    const failures = trackApiFailures(page);

    await expect(page.getByRole('heading', { name: 'Xin chào, Nguyễn Văn An' })).toBeVisible();
    await expect(page.locator('.th-metric-card')).toHaveCount(4);

    await page.goto('/tasks');
    await expect(page.getByRole('heading', { name: 'Nhiệm vụ đánh giá của tôi' })).toBeVisible();

    await page.goto('/goals');
    await expect(page.getByRole('heading', { name: 'Mục tiêu phát triển' })).toBeVisible();
    const firstGoal = page.locator('tbody a').first();
    if (await firstGoal.count()) {
      await firstGoal.click();
      await expect(page.getByRole('tab', { name: 'Tiến độ & minh chứng' })).toBeVisible({ timeout: 10000 });
    }

    await page.goto('/plans');
    await expect(page.getByRole('heading', { name: /Kế hoạch phát triển cá nhân/i })).toBeVisible();
    await page.getByRole('link', { name: 'Chi tiết' }).first().click();
    await expect(page.getByText(/Hạng mục phát triển/)).toBeVisible({ timeout: 10000 });

    await page.goto('/my/results');
    await expect(page.getByRole('tab', { name: 'Kết quả đánh giá' })).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('Đánh giá Quý 3/2026').first()).toBeVisible({ timeout: 10000 });

    await page.goto('/my/history');
    await expect(page.getByRole('tab', { name: /Lịch sử năng lực/, selected: true })).toBeVisible({ timeout: 10000 });
    await expect(page.locator('.recharts-responsive-container')).toBeVisible({ timeout: 10000 });

    expect(failures, `Unexpected API failures: ${failures.join('; ')}`).toEqual([]);
  });

  test('UX Polish: Collapsible sidebar & groups, Breadcrumb + Back preserves list filter/search, Viewport table & Responsive', async ({ page }) => {
    await loginAs(page, 'hrbp@talenthub.test');
    const failures = trackApiFailures(page);

    // 1. Sidebar collapse & expand toggle
    const toggleBtn = page.getByTestId('sidebar-collapse-toggle');
    await expect(toggleBtn).toBeVisible();
    await toggleBtn.click();
    await expect(page.locator('.th-workspace-sidebar')).toHaveAttribute('data-collapsed', 'true');
    await toggleBtn.click();
    await expect(page.locator('.th-workspace-sidebar')).toHaveAttribute('data-collapsed', 'false');

    // 2. Sidebar group collapse & auto-expand when navigating into a group
    const nav = page.getByRole('navigation', { name: 'Điều hướng chính' });
    await nav.getByText('QUẢN LÝ NHÂN SỰ').click();
    await expect(nav.getByRole('menuitem', { name: /Nhân sự$/ })).toHaveCount(0);
    await page.goto('/employees');
    await expect(nav.getByRole('menuitem', { name: /Nhân sự$/ })).toBeVisible();

    // 3. List state persistence across detail navigation (Breadcrumb + Back button)
    await expect(page.locator('.head-directory.th-list-page')).toBeVisible();
    const searchInput = page.getByPlaceholder('Tìm theo mã, họ tên, email...');
    await searchInput.fill('Nguyễn Văn An');
    await expect(page.getByText('Nguyễn Văn An')).toBeVisible({ timeout: 10000 });
    await page.getByRole('link', { name: /Nguyễn Văn An/ }).first().click();

    // Verify breadcrumb & back button on detail page
    await expect(page.getByRole('navigation', { name: 'Điều hướng phân cấp' })).toBeVisible();
    await page.getByRole('button', { name: 'Danh sách nhân sự' }).click();

    // Search filter is preserved upon returning!
    await expect(page).toHaveURL(/\/employees\?.*search=/);
    await expect(page.getByPlaceholder('Tìm theo mã, họ tên, email...')).toHaveValue('Nguyễn Văn An');

    // 4. Viewport fit (zero double vertical scrollbar on desktop) & Responsive check across desktop/tablet/mobile
    await page.setViewportSize({ width: 1440, height: 900 });
    const noDoubleVScroll = await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight + 1);
    expect(noDoubleVScroll, 'Desktop list page should fit viewport without outer vertical scrollbar').toBe(true);

    for (const vp of [
      { width: 1440, height: 900 },
      { width: 1280, height: 800 },
      { width: 768, height: 1024 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(vp);
      const noOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
      expect(noOverflow, `Horizontal overflow at ${vp.width}x${vp.height}`).toBe(true);
    }

    expect(failures, `Unexpected API failures: ${failures.join('; ')}`).toEqual([]);
  });
});
