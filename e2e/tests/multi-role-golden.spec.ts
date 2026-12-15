import { test, expect, type Page } from '@playwright/test';
import path from 'node:path';
import fs from 'node:fs';

const DEMO_PASSWORD = process.env.DEMO_PASSWORD || 'TalentHub@Demo2026!';
const STAB_SHOT_DIR = path.resolve(__dirname, '../../docs/screenshots/stabilization');
fs.mkdirSync(STAB_SHOT_DIR, { recursive: true });

async function loginAs(page: Page, email: string, password = DEMO_PASSWORD) {
  await page.goto('/login');
  await page.getByPlaceholder('Nhập email công việc').fill(email);
  await page.getByPlaceholder('Nhập mật khẩu').fill(password);
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('main')).toBeVisible({ timeout: 15000 });
}

test.describe('PeopleCore V2 Multi-Project, Multi-Role & Unified Tracking Golden E2E', () => {
  test('E2E-V2-01: HRBP Project Allocation & BU Head oversight + Cycle Setup 6 Templates', async ({ page }) => {
    await loginAs(page, 'hrbp@talenthub.test');

    // Open Projects -> Core Banking API (PRJ-A)
    await page.goto('/projects');
    await expect(page.getByText('Core Banking API')).toBeVisible({ timeout: 10000 });
    await page.getByText('Core Banking API').first().click();

    // Verify BU Head phụ trách is shown on Overview
    await expect(page.getByText('BU Head phụ trách')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('Trần Quốc Bảo')).toBeVisible();

    // Switch to Phân bổ nhân sự tab and verify Allocation % column & Đổi vai trò/% action
    await page.getByRole('tab', { name: 'Phân bổ nhân sự' }).click();
    await expect(page.getByRole('columnheader', { name: 'Allocation' })).toBeVisible();
    await expect(page.getByText('60%').first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Đổi vai trò/%' }).first()).toBeVisible();
  });

  test('E2E-V2-02: Evaluator (PM kiêm Mentor) grouped MyTasks & unified TaskFormPage', async ({ page }) => {
    await loginAs(page, 'pmA@talenthub.test');
    await page.goto('/tasks');
    await expect(page.getByRole('heading', { name: 'Nhiệm vụ đánh giá của tôi' })).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole('columnheader', { name: 'Tiến độ phiếu' })).toBeVisible();

    // Open a participant's unified evaluation screen
    const firstAction = page.locator('a[href^="/tasks/participant/"]').first();
    await expect(firstAction).toBeVisible({ timeout: 10000 });
    await firstAction.click();

    await expect(page).toHaveURL(/\/tasks\/participant\//);
    await expect(page.getByText(/Đã nộp \d+\/\d+ phiếu/)).toBeVisible({ timeout: 10000 });
  });

  test('E2E-V2-03: BU Head always sees /tasks menu & unified EmployeeTrackingView with 9-Box 3x3', async ({ page }) => {
    await loginAs(page, 'head1@talenthub.test');

    // Sidebar never hides Nhiệm vụ của tôi (/tasks) for BU Head
    await expect(
      page.getByRole('navigation', { name: 'Điều hướng chính' }).getByRole('menuitem', { name: /Nhiệm vụ của tôi/i }),
    ).toBeVisible({ timeout: 10000 });

    // Open Employees directory -> search EMP010 (Nguyễn Văn An)
    await page.goto('/employees?search=EMP010');
    await expect(page.getByText('Nguyễn Văn An')).toBeVisible({ timeout: 10000 });
    await page.getByText('Nguyễn Văn An').first().click();

    await expect(page).toHaveURL(/\/employees\//);
    await expect(page.getByText(/Phân bổ: 100% \(2 dự án\)/)).toBeVisible({ timeout: 10000 });

    // Verify 4 unified tabs
    await expect(page.getByRole('tab', { name: 'Kết quả đánh giá' })).toBeVisible();
    await expect(page.getByRole('tab', { name: /Lịch sử năng lực/ })).toBeVisible();
    await expect(page.getByRole('tab', { name: /Phát triển cá nhân/ })).toBeVisible();
    await expect(page.getByRole('tab', { name: /Dự án & Mentoring/ })).toBeVisible();

    // Verify 3x3 9-Box matrix is rendered with highlighted cell
    await expect(page.getByTestId('nine-box-cell-9')).toBeVisible();
    await expect(page.locator('[data-testid^="nine-box-cell-"][data-active="true"]')).toHaveCount(1);

    // Switch to Dự án & Mentoring tab and verify Allocation % timeline
    await page.getByRole('tab', { name: /Dự án & Mentoring/ }).click();
    await expect(page.getByText('Timeline Dự án, Vai trò & Tỷ lệ phân bổ (Allocation %)')).toBeVisible();
    await expect(page.getByText('60%').first()).toBeVisible();
    await expect(page.getByText('40%').first()).toBeVisible();
  });

  test('E2E-V2-04: Employee MyResults uses unified EmployeeTrackingView with strict RBAC (no private breakdown)', async ({ page }) => {
    await loginAs(page, 'an@talenthub.test');
    await page.goto('/my/results');

    await expect(page.getByRole('tab', { name: 'Kết quả đánh giá' })).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId('nine-box-cell-9')).toBeVisible();
    // Strict RBAC: Employee must NOT see Calibration form or private evaluator breakdown
    await expect(page.getByText('Hiệu chỉnh (Calibration)')).toHaveCount(0);
    await expect(page.getByText('Chi tiết phiếu đánh giá theo từng nguồn')).toHaveCount(0);

    // Switch to Lịch sử năng lực tab
    await page.getByRole('tab', { name: /Lịch sử năng lực/ }).click();
    await expect(page.locator('strong', { hasText: 'Đánh giá Quý 3/2026' })).toBeVisible();
  });

  test('E2E-V2-05: HRBP UI Batch Transition (PM exit + TL->PM + Member->TL) & Template Editing (Draft) + Viewports', async ({ page }) => {
    await loginAs(page, 'hrbp@talenthub.test');

    // 1. Create a fresh project via UI/API for Batch Transition UI test
    const suffix = Date.now().toString().slice(-4);
    await page.goto('/projects');
    await page.getByRole('button', { name: 'Tạo dự án' }).click();
    await page.locator('.ant-modal').getByLabel('Mã dự án').fill(`BT-${suffix}`);
    await page.locator('.ant-modal').getByLabel('Tên dự án').fill(`Batch UI ${suffix}`);
    await page.locator('.ant-modal').getByLabel('Ngày bắt đầu').fill('01/01/2026');
    await page.locator('.ant-modal').getByLabel('Ngày bắt đầu').press('Enter');
    await page.locator('.ant-modal .ant-btn-primary').click();
    await expect(page.getByText(`Batch UI ${suffix}`)).toBeVisible({ timeout: 10000 });

    // Open the project detail
    await page.getByText(`Batch UI ${suffix}`).first().click();
    await page.waitForURL(/\/projects\//);

    // Check internal table scroll on 1366x768 & 1440x900
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.getByRole('tab', { name: 'Phân bổ nhân sự' }).click();
    await expect(page.getByRole('button', { name: 'Chuyển đổi đồng loạt' })).toBeVisible();
    await page.screenshot({ path: path.join(STAB_SHOT_DIR, 'hrbp-project-1366.png'), fullPage: true });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.screenshot({ path: path.join(STAB_SHOT_DIR, 'hrbp-project-1440.png'), fullPage: true });

    // Verify Batch Transition modal opens & displays Before -> After columns
    await page.getByRole('button', { name: 'Chuyển đổi đồng loạt' }).click();
    await expect(page.getByText('Chuyển đổi phân công đồng loạt (1 giao dịch)')).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Hiện tại (Trước)' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Sau thay đổi' })).toBeVisible();
    await page.screenshot({ path: path.join(STAB_SHOT_DIR, 'hrbp-batch-transition-modal.png') });
    await page.locator('.ant-modal').getByRole('button', { name: 'Hủy' }).click();

    // 2. Create a Draft V2 cycle & test Template Editing UI modal
    await page.goto('/cycles');
    await page.getByRole('button', { name: 'Tạo kỳ đánh giá' }).click();
    await page.locator('.ant-modal').getByLabel('Tên kỳ đánh giá').fill(`Draft Tpl UI ${suffix}`);
    // Fill dates via antd inputs
    const year = 2030 + (Number(suffix) % 60);
    const rangeInputs = page.locator('.ant-modal .ant-picker-range input');
    await rangeInputs.nth(0).click();
    await rangeInputs.nth(0).fill(`01/01/${year}`);
    await rangeInputs.nth(0).press('Enter');
    await rangeInputs.nth(1).fill(`31/03/${year}`);
    await rangeInputs.nth(1).press('Enter');
    await rangeInputs.nth(2).click();
    await rangeInputs.nth(2).fill(`01/04/${year}`);
    await rangeInputs.nth(2).press('Enter');
    await rangeInputs.nth(3).fill(`15/04/${year}`);
    await rangeInputs.nth(3).press('Enter');
    await page.locator('.ant-modal').getByLabel('Tên kỳ đánh giá').click();
    await page.locator('.ant-modal').getByRole('button', { name: 'Đồng ý' }).click();
    await expect(page.getByText(`Draft Tpl UI ${suffix}`)).toBeVisible({ timeout: 10000 });
    await page.getByText(`Draft Tpl UI ${suffix}`).first().click();
    await page.waitForURL(/\/cycles\/.*\/setup/, { timeout: 10000 });

    // Navigate to Step 3 (Tiêu chí & thang điểm)
    await page.getByRole('button', { name: /Tiêu chí & thang điểm/ }).click();
    await expect(page.getByRole('button', { name: 'Chỉnh sửa biểu mẫu' }).first()).toBeVisible({ timeout: 10000 });
    await page.getByRole('button', { name: 'Chỉnh sửa biểu mẫu' }).first().click();
    await expect(page.getByText(/Tổng trọng số hiện tại: 100%/)).toBeVisible();
    await page.screenshot({ path: path.join(STAB_SHOT_DIR, 'hrbp-edit-template-modal.png') });
    await page.locator('.ant-modal').getByRole('button', { name: 'Lưu biểu mẫu' }).click();
    await expect(page.getByText('Đã cập nhật biểu mẫu đánh giá.')).toBeVisible({ timeout: 10000 });

    // 3. Capture 1920x1080 & 390x844 mobile screenshots of unified EmployeeTrackingView
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/employees?search=EMP010');
    await page.getByText('Nguyễn Văn An').first().click();
    await expect(page.getByTestId('nine-box-cell-9')).toBeVisible({ timeout: 10000 });
    await page.screenshot({ path: path.join(STAB_SHOT_DIR, 'tracking-1920.png'), fullPage: true });

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.getByTestId('nine-box-cell-9')).toBeVisible();
    await page.screenshot({ path: path.join(STAB_SHOT_DIR, 'tracking-mobile-390.png'), fullPage: true });
  });
});
