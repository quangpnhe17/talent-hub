import { test, expect } from '@playwright/test';
import path from 'node:path';

const DEMO_PASSWORD = process.env.DEMO_PASSWORD || 'TalentHub@Demo2026!';
const SHOT_DIR = path.resolve(__dirname, '../../docs/screenshots/demo2026');

test.describe('Resolve Allocation Conflicts UI E2E', () => {
  test.skip(process.env.RUN_CONFLICT_E2E !== '1', 'Requires PeopleCoreConflictTest database (RUN_CONFLICT_E2E=1)');

  test('HRBP resolves overlapping NeedsAllocationReview assignments via ProjectDetailPage modal', async ({ page }) => {
    await page.goto('/login');
    await page.getByPlaceholder('Nhập email công việc').fill('hrbp@conflict.test');
    await page.getByPlaceholder('Nhập mật khẩu').fill(DEMO_PASSWORD);
    await page.getByRole('button', { name: 'Đăng nhập' }).click();
    await expect(page).toHaveURL(/\/$/);

    await page.goto('/projects');
    await expect(page.getByText('Conflict Alpha')).toBeVisible({ timeout: 10000 });
    await page.getByText('Conflict Alpha').first().click();
    await page.waitForURL(/\/projects\//);

    await page.getByRole('tab', { name: 'Phân bổ nhân sự' }).click();
    await expect(page.getByRole('button', { name: 'Xử lý xung đột' })).toBeVisible({ timeout: 10000 });
    await page.getByRole('button', { name: 'Xử lý xung đột' }).click();

    await expect(page.getByText('Xử lý xung đột Allocation (%) dữ liệu cũ')).toBeVisible();
    await expect(page.getByText(/CONF-01/).first()).toBeVisible();

    const inputs = page.locator('.ant-modal .ant-input-number-input');
    await inputs.nth(0).fill('60');
    await inputs.nth(1).fill('40');
    await expect(page.getByText('Tổng xung đột nhập: 100%')).toBeVisible();
    await page.screenshot({ path: path.join(SHOT_DIR, 'hrbp-resolve-conflicts-modal.png') });

    await page.locator('.ant-modal .ant-btn-primary').click();
    await expect(page.getByText('Đã xác nhận tỷ lệ phân bổ cho các phân công xung đột.')).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole('button', { name: 'Xử lý xung đột' })).toHaveCount(0);
  });
});
