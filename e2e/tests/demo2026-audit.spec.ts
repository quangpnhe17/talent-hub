import { test, expect, type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const DEMO_PASSWORD = process.env.DEMO_PASSWORD || '123456';
const DEMO_SHOT_DIR = path.resolve(__dirname, '../../docs/screenshots/demo2026');

async function loginAs(page: Page, email: string) {
  await page.goto('/login');
  await page.getByPlaceholder('Nhập email công việc').fill(email);
  await page.getByPlaceholder('Nhập mật khẩu').fill(DEMO_PASSWORD);
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('main')).toBeVisible({ timeout: 15000 });
}

test.describe('PeopleCoreDemo2026 Realistic Data & UI Consistency Audit', () => {
  test.beforeAll(() => {
    fs.mkdirSync(DEMO_SHOT_DIR, { recursive: true });
  });

  test('HRBP: Dashboard, 60 Employees, 8 Projects, Q1-Q4/2026 Cycles & Reports', async ({ page }) => {
    await loginAs(page, 'hrbp1@dev8.example.test');
    const apiErrors: string[] = [];
    page.on('response', (res) => {
      if (res.url().includes('/api/v1/') && res.status() >= 400) {
        apiErrors.push(`${res.status()} ${res.url()}`);
      }
    });
    await expect(page.getByRole('main')).toContainText(/60|58/); // Active employees
    await page.screenshot({ path: path.join(DEMO_SHOT_DIR, 'hrbp-dashboard-demo2026.png'), fullPage: true });

    await page.goto('/projects');
    await expect(page.getByText('Banking Gateway')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('ERP Portal')).toBeVisible();
    await page.screenshot({ path: path.join(DEMO_SHOT_DIR, 'hrbp-projects-8.png'), fullPage: true });

    await page.goto('/cycles');
    await expect(page.getByText('DEV8 · Q1/2026')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('DEV8 · Q2/2026')).toBeVisible();
    await expect(page.getByText('DEV8 · Q3/2026')).toBeVisible();
    await expect(page.getByText('DEV8 · Q4/2026')).toBeVisible();
    await page.screenshot({ path: path.join(DEMO_SHOT_DIR, 'hrbp-cycles-q1-q4.png'), fullPage: true });

    await page.goto('/reports');
    await expect(page.getByRole('main')).toBeVisible();
    await page.screenshot({ path: path.join(DEMO_SHOT_DIR, 'hrbp-reports-demo2026.png'), fullPage: true });

    expect(apiErrors).toEqual([]);
  });

  test('BU Head: 9-Box Q3/2026 & Multi-Project/Calibrated EmployeeTrackingView', async ({ page }) => {
    await loginAs(page, 'head1@dev8.example.test');

    await page.goto('/cycles');
    await expect(page.locator('tr', { hasText: 'DEV8 · Q3/2026' })).toBeVisible({ timeout: 10000 });
    await page.locator('tr', { hasText: 'DEV8 · Q3/2026' }).getByRole('button', { name: /Hành động cho/ }).click();
    await page.locator('.ant-dropdown').getByText('9-Box', { exact: true }).click();
    await expect(page.getByTestId('nine-box-cell-9')).toBeVisible({ timeout: 10000 });
    await page.getByTestId('nine-box-cell-9').click();
    await page.getByRole('button', { name: /Xem danh sách nhân viên/ }).click();
    await expect(page.getByText('Nguyễn Hoài An').first()).toBeVisible({ timeout: 10000 });
    await page.screenshot({ path: path.join(DEMO_SHOT_DIR, 'head-ninebox-q3.png'), fullPage: true });

    // Inspect Lê Thị Hương (DEV8-023: multi-project ERP + BNK with allocation change 80/20 -> 60/40)
    await page.goto('/employees?search=DEV8-023');
    await page.getByText('Lê Thị Hương').first().click();
    await expect(page.getByRole('tab', { name: 'Kết quả đánh giá' })).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('3.60').first()).toBeVisible();
    await page.screenshot({ path: path.join(DEMO_SHOT_DIR, 'tracking-thihuong-multiproject.png'), fullPage: true });

    // Inspect Nguyễn Đức Anh (DEV8-005: PM kiêm Mentor, calibrated Box 6 -> Box 9 in Q3)
    await page.goto('/employees?search=DEV8-005');
    await page.getByText('Nguyễn Đức Anh').first().click();
    await expect(page.getByText(/4\.10/).first()).toBeVisible({ timeout: 10000 });
    await page.screenshot({ path: path.join(DEMO_SHOT_DIR, 'tracking-ducanh-calibrated.png'), fullPage: true });
  });

  test('Employees: Nguyễn Hoài An (Box 1->5->9) & Phan Đức Long (InsufficientData < 30%)', async ({ page }) => {
    await loginAs(page, 'hoaian@dev8.example.test');
    await page.goto('/my/results');
    await expect(page.getByTestId('nine-box-cell-9')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('4.00').first()).toBeVisible();
    await page.screenshot({ path: path.join(DEMO_SHOT_DIR, 'employee-hoaian-results.png'), fullPage: true });

    await loginAs(page, 'duclong@dev8.example.test');
    await page.goto('/my/results');
    await expect(page.getByText('Chưa đủ dữ liệu để tính điểm & phân loại 9-Box')).toBeVisible({ timeout: 10000 });
    await page.screenshot({ path: path.join(DEMO_SHOT_DIR, 'employee-duclong-insufficient.png'), fullPage: true });
  });
});
