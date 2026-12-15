# PEOPLECORE — FINAL STABILIZATION REPORT

> **Ngày hoàn tất:** 2026-12-13  
> **Kiến trúc:** Single-project Layered Architecture (`TalentHub.API`) + React 19 / TypeScript / Ant Design 5  
> **Trạng thái:** **DEMO-READY** (0 lỗi P0/P1, 0 lỗi P2 tồn đọng, 100% Automated Tests PASS)

---

## 1. Danh sách lỗi & hạng mục đã xử lý (`ASSESSMENT_FINAL_ACCEPTANCE_AUDIT.md`)

| Mã lỗi | Mức độ | Mô tả vấn đề | Cách xử lý thực tế | Trạng thái |
|---|---|---|---|---|
| **AUD-BUG-01** | P1 | 3 Playwright E2E tests cũ (`full-role-sync.spec.ts`, `golden-e2e.spec.ts`) assert theo cấu trúc cũ trước khi hợp nhất `EmployeeTrackingView` | Cập nhật selector/assertion trong 3 test theo đúng 4 tab của `EmployeeTrackingView` (`Kết quả đánh giá`, `Lịch sử năng lực`, `Dự án & Mentoring`) và `.recharts-responsive-container`, giữ nguyên ý nghĩa kiểm thử RBAC & chuyển kỳ | **FIXED & PASS** |
| **AUD-BUG-02** | P2 | Bảng danh sách & lịch sử phân công tại `ProjectDetailPage` bị cắt cột ở viewport `1440px` | Bổ sung `scroll={{ x: 980 }}` cho bảng phân công trong `ProjectDetailPage.tsx` (cuộn ngang nội bộ trong card, không đẩy scroll toàn trang) | **FIXED & PASS** |
| **AUD-BUG-03** | P2 | `EmployeeTrackingView` và `PersonalNineBoxMatrix` bị tràn/chật trên mobile `390px` | Cập nhật `PersonalNineBoxMatrix.tsx` dùng `Grid.useBreakpoint()` (`58px repeat(3, minmax(0, 1fr))` trên mobile, `flexWrap: 'wrap'` cho badge `Hiện tại`/`Gốc`) và `EmployeeTrackingView.tsx` (`flexWrap: 'wrap'`, `maxWidth: 340` cho bộ chọn kỳ, `scroll={{ x: ... }}` cho các bảng con) | **FIXED & PASS** |
| **AUD-BUG-04** | P2 | 3 API Backend V2 đã có nhưng thiếu giao diện HRBP: Batch Transition, Chỉnh sửa Template (Draft), Resolve Allocation Conflicts | Hoàn thiện cả 3 giao diện trực tiếp trên Frontend dùng lại Design System & API hiện có (`ProjectDetailPage.tsx`, `CycleSetupPage.tsx`) | **FIXED & PASS** |
| **AUD-BUG-05** | P3 | Cảnh báo ở `CycleSetupPage` chưa liệt kê đủ `PM, TL, BU Head, Mentor` và ngưỡng `30%` ngày dự án quy đổi | Cập nhật thông báo cảnh báo trong `CycleSetupPage.tsx` thành `"Thiếu PM, TL, BU Head, Mentor hoặc ngày dự án quy đổi < 30%"` | **FIXED & PASS** |

### Chi tiết 3 chức năng Frontend đã hoàn thiện (AUD-BUG-04)

1. **Batch Transition (`ProjectDetailPage.tsx`):**
   - Nút **Chuyển đổi đồng loạt** mở modal cho phép HRBP chọn ngày hiệu lực (`EffectiveOn`), thêm/sửa nhiều dòng chuyển đổi đồng thời (VD: PM cũ rời dự án, TL lên PM, Member lên TL) trong **một** giao dịch nguyên tử (`POST /api/v1/projects/{id}/assignments/batch-transition`).
   - Hiển thị bảng xem trước **Hiện tại (Trước) → Sau thay đổi** trước khi xác nhận.
2. **Chỉnh sửa Assessment Template (`CycleSetupPage.tsx`):**
   - Nút **Chỉnh sửa biểu mẫu** cho từng trong 6 template `(AssessmentSource, EvaluateeRole)` ở Bước 3 (*Tiêu chí & thang điểm*).
   - Chỉ cho phép chỉnh sửa khi kỳ ở trạng thái `Draft`; tự động khóa khi kỳ chuyển sang `Open` trở đi.
   - Kiểm tra tổng trọng số tiêu chí `= 100%` (đối với template tính điểm) và đủ 5 mức rubric `1–5` trước khi gọi `PUT /api/v1/cycles/{id}/templates/{templateId}`.
3. **Resolve Allocation Conflicts (`ProjectDetailPage.tsx`):**
   - Hiển thị Alert cảnh báo khi dự án có bản ghi phân công gắn cờ `NeedsAllocationReview = true` (từ dữ liệu V1 chồng lấn sau migration).
   - Modal **Xử lý xung đột Allocation** tải tổng hợp phân bổ theo nhân viên (`GET /api/v1/employees/{id}/allocation-summary`), hiển thị dự án, vai trò, khoảng ngày giao nhau, tổng % phân bổ hiện tại và cho phép HRBP xác nhận tỷ lệ hợp lệ (`<= 100%`) qua `POST /api/v1/project-assignments/resolve-conflicts` (không tự chia đều hoặc ghi đè lịch sử).

---

## 2. Danh sách File & Component thay đổi

| File | Loại thay đổi | Mục đích |
|---|---|---|
| `frontend/src/shared/components/PersonalNineBoxMatrix.tsx` | Modified | Responsive grid 3×3 cho mobile `390px` và badge `Hiện tại` / `Gốc` không tràn |
| `frontend/src/features/employees/EmployeeTrackingView.tsx` | Modified | Responsive bộ chọn kỳ (`flexWrap`, `maxWidth: 340`) và `scroll={{ x }}` cho bảng lịch sử/dự án/mentoring |
| `frontend/src/features/projects/ProjectDetailPage.tsx` | Modified | `scroll={{ x: 980 }}` bảng phân công; Modal **Chuyển đổi đồng loạt**; Alert & Modal **Xử lý xung đột Allocation** |
| `frontend/src/features/cycles/CycleSetupPage.tsx` | Modified | Modal **Chỉnh sửa biểu mẫu** (Draft only, khóa khi Open+, validate tổng trọng số 100% & rubric 1–5); cập nhật text cảnh báo `PM, TL, BU Head, Mentor hoặc ngày dự án quy đổi < 30%` |
| `e2e/tests/full-role-sync.spec.ts` | Modified | Đồng bộ assertion theo `EmployeeTrackingView` (`AUD-BUG-01`) |
| `e2e/tests/golden-e2e.spec.ts` | Modified | Đồng bộ assertion theo `EmployeeTrackingView` + strict locator `.ant-tag` (`AUD-BUG-01`) |
| `e2e/tests/multi-role-golden.spec.ts` | Modified | Bổ sung `E2E-V2-05` kiểm thử UI Batch Transition, Template Editing (Draft) và chụp screenshot `1366x768`, `1440x900`, `1920x1080`, `390x844` vào `docs/screenshots/stabilization/` |
| `ASSESSMENT_IMPLEMENTATION_PLAN.md` | Modified | Đồng bộ `UT-11` (`SegmentCoverage = 0.6000`, `PerformanceCoverage = 0.0000`), phân biệt độ phủ thực tế vs độ phủ đủ điều kiện tính điểm, bổ sung Section 16 (hướng dẫn đọc Scoring Engine, câu hỏi phản biện & UI stabilization) |
| `ASSESSMENT_FINAL_STABILIZATION_REPORT.md` | Created | Báo cáo ổn định hóa & sẵn sàng bàn giao |

---

## 3. Bằng chứng kiểm thử (Test Evidence)

Tất cả kiểm thử dưới đây được chạy **sau lần chỉnh sửa code cuối cùng** trên máy thực tế với SQL Server `.\NQUANG`, Backend `http://localhost:5000` và Frontend `http://localhost:5173`:

| Bộ kiểm thử | Lệnh chạy | Kết quả | Ghi chú |
|---|---|---|---|
| **Frontend Build** | `npm run build` (`tsc -b && vite build`) | **PASS (0 errors)** | Bundle `dist/assets/index-CfnUohE1.js` |
| **Backend Unit Tests** | `dotnet test tests/UnitTests/UnitTests.csproj --verbosity normal` | **28 / 28 PASS** | 0 failed, 0 skipped (bao gồm `UT-01..UT-12` V2 & toàn bộ V1 regression) |
| **Backend Integration Tests** | `dotnet test tests/IntegrationTests/IntegrationTests.csproj --verbosity normal` | **13 / 13 PASS** | 0 failed, 0 skipped (bao gồm `IT-01..IT-10`, concurrency `Serializable`, `If-Match`, RBAC API) |
| **Playwright E2E Suite** | `npx playwright test --reporter=list` | **16 / 16 PASS** | `full-role-sync.spec.ts` (5/5), `golden-e2e.spec.ts` (6/6), `multi-role-golden.spec.ts` (5/5) |

---

## 4. Screenshot kiểm chứng đa độ phân giải (Relative Paths)

Toàn bộ ảnh chụp thực tế được lưu trong repository tại `docs/screenshots/stabilization/`:

- Desktop `1366×768` — Bảng phân công dự án (`ProjectDetailPage`): [`docs/screenshots/stabilization/hrbp-project-1366.png`](docs/screenshots/stabilization/hrbp-project-1366.png)
- Desktop `1440×900` — Bảng phân công dự án (`AUD-BUG-02` không cắt cột): [`docs/screenshots/stabilization/hrbp-project-1440.png`](docs/screenshots/stabilization/hrbp-project-1440.png)
- Modal **Chuyển đổi đồng loạt (Batch Transition)**: [`docs/screenshots/stabilization/hrbp-batch-transition-modal.png`](docs/screenshots/stabilization/hrbp-batch-transition-modal.png)
- Modal **Chỉnh sửa biểu mẫu đánh giá (Draft Template)**: [`docs/screenshots/stabilization/hrbp-edit-template-modal.png`](docs/screenshots/stabilization/hrbp-edit-template-modal.png)
- Desktop `1920×1080` — `EmployeeTrackingView` & Ma trận 9-Box 3×3: [`docs/screenshots/stabilization/tracking-1920.png`](docs/screenshots/stabilization/tracking-1920.png)
- Mobile `390×844` — `EmployeeTrackingView` & `PersonalNineBoxMatrix` (`AUD-BUG-03`): [`docs/screenshots/stabilization/tracking-mobile-390.png`](docs/screenshots/stabilization/tracking-mobile-390.png)

---

## 5. Kết quả Migration & Checksum Verification (Database độc lập `TalentHubMigAudit`)

Để không ảnh hưởng database demo `TalentHub`, toàn bộ quy trình kiểm thử migration được thực hiện trên database tách biệt `TalentHubMigAudit` trên SQL Server `.\NQUANG` (sau khi hoàn tất đã drop `TalentHubMigAudit`):

1. **Khởi tạo V1 (`20261212141642_AddProjectType`) & Seed dữ liệu V1:**
   - 3 nhân viên, 2 dự án `Client`, 3 phân công dự án trong đó `emp1` tham gia chồng lấn cả `P01` (`Member`) và `P02` (`TL`), `emp2` tham gia duy nhất `P01` (`Member`).
   - 1 kỳ `Closed` V1 với 2 `AssessmentResults` (`ApprovalSnapshotJson`, `Raw*`, `Final*`) và 1 `CalibrationLog`.
   - **Baseline Checksum V1:**
     - `AssessmentResults`: `ResultCount = 2`, `ResultsChecksum = -367805115`
     - `CalibrationLogs`: `CalibCount = 1`, `CalibChecksum = 1198380114`
2. **Nâng cấp V2 (`20261212175557_AddMultiRoleAllocationAndHeadAssessment`):**
   - `AssessmentResults`: `ResultCount = 2`, `ResultsChecksum = -367805115` (**khớp 100%**)
   - `CalibrationLogs`: `CalibCount = 1`, `CalibChecksum = 1198380114` (**khớp 100%**)
   - Backfill phân bổ: `emp1` (2 bản ghi chồng lấn) có `AllocationPercent = NULL` và `NeedsAllocationReview = 1`; `emp2` (1 bản ghi đơn) có `AllocationPercent = 100` và `NeedsAllocationReview = 0` — **không tự chia đều Allocation**.
   - `ProjectHeadAssignments`: `0` bản ghi — **không tự gán Head hồi tố**.
3. **Rollback `Down → Up` (`20261212175557 → 20261212141642 → 20261212175557`):**
   - Chạy sạch không lỗi constraint/index; sau khi `Up` lại, checksum giữ nguyên `-367805115` và `1198380114`.

---

## 6. Requirement Traceability Matrix (Cập nhật sau Stabilization)

| Nhóm yêu cầu | Yêu cầu cốt lõi | Trạng thái | Bằng chứng |
|---|---|---|---|
| Mô hình 3 vai trò & Kiêm nhiệm | System / Project / Mentoring tách biệt; đa dự án, đa vai trò, PM/TL/Member kiêm Mentor | **PASS** | `IT-04`, `E2E-V2-02` |
| Phân bổ nhân sự & Batch Transition | Allocation 1–100%, hard-block `<= 100%`, đơn vai trò/dự án, Batch Transition atomic từ UI | **PASS** | `IT-01`, `IT-02`, `IT-03`, `IT-09`, `E2E-V2-05` |
| Quy tắc người đánh giá & Chống trùng | Bảng trọng số Member/TL/PM, Head phụ trách rõ ràng, chống tự chấm & chu trình Mentor | **PASS** | `IT-04`, `IT-05`, `IT-06` |
| Sinh phiếu & Template Editing | Segment tách theo dự án/vai trò/Allocation/evaluator/ngày; 6 template; HRBP sửa khi `Draft`, khóa khi `Open` | **PASS** | `IT-07`, `IT-08`, `E2E-V2-01`, `E2E-V2-05` |
| Scoring Engine V2 & Coverage | `EffectiveEffortDays`, Member giao `PM ∩ TL`, `SegmentCoverage` vs `PerformanceCoverage`, `UT-11` (`60%` vs `0%`), Anti-Bench `>= 30%`, 9-Box | **PASS** | `UT-01..UT-12` (28/28 UnitTests) |
| Unified `EmployeeTrackingView` & RBAC | Gộp 4 màn detail, 4 tab, đổi kỳ, 9-Box 3×3, ẩn dữ liệu nhạy cảm với Employee | **PASS** | `IT-10`, `E2E-V2-03`, `E2E-V2-04`, `full-role-sync`, `golden-e2e` |
| Responsive & Viewport Tables | Bảng phân công `1440px` không cắt cột; `EmployeeTrackingView` & 9-Box hiển thị sạch trên mobile `390px` | **PASS** | `docs/screenshots/stabilization/hrbp-project-1440.png`, `tracking-mobile-390.png` |
| Migration & Bảo toàn dữ liệu V1 | Checksum V1/V2 khớp, backfill `NeedsAllocationReview`, rollback `Down → Up` sạch | **PASS** | `TalentHubMigAudit` verification |

---

## 7. Những hạn chế còn tồn tại (Báo cáo trung thực)

1. **Resolve Allocation Conflicts UI E2E:** Giao diện Alert & Modal xử lý xung đột đã được code hoàn chỉnh trong `ProjectDetailPage.tsx` và pass `tsc -b && vite build`, nhưng chưa có case Playwright click trực tiếp vào modal này trên DB demo `TalentHub` vì DB demo hiện tại được seed sạch V2 (không có bản ghi `NeedsAllocationReview = 1`). Luồng API `resolve-conflicts` và backfill migration đã được kiểm chứng qua `IntegrationTests` và `TalentHubMigAudit`.
2. **NuGet transitive advisories (`NU1902`, `NU1903`):** Cảnh báo từ `System.Security.Cryptography.Pkcs` 9.0.4 (dependency gián tiếp của `Microsoft.Data.SqlClient` / EF Core); giữ nguyên dependency theo phạm vi không nâng cấp thư viện ngoài kiểm soát.

---

## 8. Kết luận Demo-Ready

Hệ thống **PeopleCore** đã vượt qua toàn bộ kiểm thử tự động (**28/28 UnitTests**, **13/13 IntegrationTests**, **16/16 Playwright E2E**), build Frontend sạch **0 lỗi**, bảo toàn 100% dữ liệu lịch sử V1 qua kiểm thử migration/checksum trên database độc lập, và đồng bộ đầy đủ UI/UX trên desktop (`1366px`, `1440px`, `1920px`) lẫn mobile (`390px`). Phiên bản hiện tại **SẴN SÀNG DEMO VÀ BẢO VỆ ĐỒ ÁN (DEMO-READY)**.
