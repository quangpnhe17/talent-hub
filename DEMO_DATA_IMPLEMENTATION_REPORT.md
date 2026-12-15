# PEOPLECORE — REALISTIC DEMO DATA 2026 IMPLEMENTATION REPORT

> **Ngày hoàn tất:** 2026-12-13  
> **Baseline:** `ASSESSMENT_FINAL_STABILIZATION_REPORT.md` (không thay đổi Scoring Engine hoặc business rules)  
> **Database demo độc lập:** `PeopleCoreDemo2026` (bảo toàn nguyên vẹn database `TalentHub` hiện tại)  
> **Database kiểm thử xung đột tách biệt:** `PeopleCoreConflictTest` (tạo từ `scripts/seed-allocation-conflicts.sql`, đã drop sau khi E2E pass)

---

## 1. Tổng quan dữ liệu `PeopleCoreDemo2026`

Dữ liệu được sinh hoàn toàn thông qua các service nghiệp vụ thật (`CycleService`, `ResultService`, `IdpService`, `GoalService`) trong `Demo2026Seeder` (`Demo2026Seeder.cs`, `Demo2026Organisation.cs`, `Demo2026Assessment.cs`), **không hardcode điểm tổng hợp hay số liệu biểu đồ**.

| Thực thể | Số lượng | Chi tiết |
|---|---|---|
| **Nhân sự (`Employees`)** | **60** | `DEV8-000`..`DEV8-059` (2 nhân sự nghỉ việc cuối Q2 & Q3 → **58 Active** tại `2026-12-13`) |
| **Dự án (`Projects`)** | **8** | `DEV8-BNK`, `DEV8-DAT`, `DEV8-DOC`, `DEV8-ERP`, `DEV8-MFG`, `DEV8-SUP` (**6 Active**); `DEV8-COM`, `DEV8-LRN` (**2 Closed**) |
| **Phân công dự án (`ProjectAssignments`)** | **80** | Đầy đủ đa dự án, thay đổi vai trò, thay đổi `AllocationPercent` giữ tổng `<= 100%` |
| **Quan hệ Mentoring (`MentorAssignments`)** | **51** | Bao gồm PM/TL/Member kiêm Mentor và Mentor đồng thời là Mentee |
| **Phân công BU Head (`ProjectHeadAssignments`)** | **9** | Phân rõ `head1` (`DEV8-001` Trần Quốc Bảo) & `head2` (`DEV8-002` Lê Hoàng Nam) |
| **Kỳ đánh giá (`AssessmentCycles`)** | **4** | `DEV8 · Q1/2026` (`Closed`), `DEV8 · Q2/2026` (`Closed`), `DEV8 · Q3/2026` (`Closed`), `DEV8 · Q4/2026` (`Draft`, 52 nhân sự preview) |
| **Phiếu đánh giá (`AssessmentTasks`)** | **508** | Bao gồm `PM`, `TL`, `Head`, `Mentor`, `Self` |
| **Nhật ký Calibration (`CalibrationLogs`)** | **2** | Q3/2026: `DEV8-005` (Nguyễn Đức Anh) & `DEV8-032` (Trương Xuân Vinh), Box 6 → Box 9 |
| **Kế hoạch phát triển (`DevelopmentPlans` / `DevelopmentGoals`)** | **30 / 22** | Gắn trực tiếp với kết quả đánh giá từng quý |

---

## 2. Nhân vật minh họa trọng tâm & Số liệu kiểm chứng thực tế (Q1–Q3/2026)

| Mã NV | Họ tên (`Email`) | Kịch bản nghiệp vụ minh họa | Kết quả thực tế trong `PeopleCoreDemo2026` |
|---|---|---|---|
| `DEV8-005` | **Nguyễn Đức Anh** (`ducanh@dev8.example.test`) | PM `DEV8-ERP` (Q1–Q3) → Member `DEV8-MFG` (Q4); **kiêm Mentor** của `DEV8-023`; được Head **Calibrate** Q3 | Q1: `3.9000 / 2.9500` (Box 6); Q2: `4.3500 / 3.0000` (Box 6); Q3: Raw `3.8000 / 2.9000` (Box 6) → Final `3.8000 / 4.1000` (**Box 9**) |
| `DEV8-012` | **Bùi Hải Đăng** (`haidang@dev8.example.test`) | **Đa dự án + đa vai trò + Mentor đồng thời là Mentee**: Q3 làm Member 35% `DEV8-ERP` + TL 65% `DEV8-BNK`; Q4 thêm PM 25% `DEV8-DAT`; vừa được `DEV8-001` mentor vừa mentor 4 người | Q1: `3.9910 / 3.9000` (Box 9); Q2: `3.9413 / 4.1500` (Box 9); Q3: **`3.9788 / 4.0000` (Box 9)** |
| `DEV8-023` | **Lê Thị Hương** (`thihuong@dev8.example.test`) | **Đa dự án + đổi Allocation + 1 người đánh giá đa nguồn**: Q1–Q2 (80% ERP / 20% BNK) → Q3 (60% ERP / 40% BNK); `DEV8-005` vừa chấm PM vừa chấm Mentor | Q1: `3.8072 / 3.0000` (Box 6); Q2: `3.8000 / 3.0000` (Box 6); Q3: **`3.6000 / 3.0000` (Box 5)** + cờ `isMultiSourceEvaluator` |
| `DEV8-021` | **Trần Quang Minh** (`quangminh@dev8.example.test`) | **Thăng tiến vai trò giữa kỳ**: Member 100% `DEV8-ERP` → TL 100% `DEV8-ERP` từ `2026-08-17` | Phản ánh đúng 2 segment/TL trong Q3 trên `DEV8-ERP` |
| `DEV8-022` | **Nguyễn Hoài An** (`hoaian@dev8.example.test`) | **Tăng trưởng liên tục qua 3 quý** + IDP | Q1: `2.0000 / 2.0000` (Box 1) → Q2: `3.0000 / 3.0000` (Box 5) → Q3: **`4.0000 / 4.0000` (Box 9)** |
| `DEV8-029` | **Lương Khánh Duy** (`khanhduy@dev8.example.test`) | **Suy giảm hiệu suất** qua các dự án | Q1: `4.1250` (Box 6) → Q2: `3.0750` (Box 5) → Q3: **`1.9000` (Box 4)** |
| `DEV8-030` | **Phan Đức Long** (`duclong@dev8.example.test`) | **InsufficientData do dưới ngưỡng 30% ngày dự án** trong Q3 (`19/92` ngày = `20.65%`) | Q1–Q2 Box 5; Q3: `InsufficientData` (`INSUFFICIENT_PROJECT_PARTICIPATION`) |
| `DEV8-031` | **Nguyễn Mỹ Duyên** (`myduyen@dev8.example.test`) | **InsufficientData do thiếu phiếu Mentor** trong Q3 (`0/92` ngày = `0%`) | Q1–Q2 Box 5; Q3: `InsufficientData` (`INSUFFICIENT_MENTOR_COVERAGE`) |
| `DEV8-032` | **Trương Xuân Vinh** (`xuanvinh@dev8.example.test`) | **Calibration Q3** | Q3: Raw `4.1250 / 3.0000` (Box 6) → Final `4.1250 / 4.1000` (**Box 9**) |
| `DEV8-033` | **Hà Ngọc Anh** (`ngocanh@dev8.example.test`) | Tiềm năng cao, hiệu suất thấp cần kèm cặp | Q1–Q3: `2.0000 / 4.0000` (**Box 7**) |

---

## 3. Bộ dữ liệu kiểm thử Resolve Allocation Conflicts & E2E bổ sung

- **Script tái lập độc lập:** [`scripts/seed-allocation-conflicts.sql`](scripts/seed-allocation-conflicts.sql) tạo HRBP (`hrbp@conflict.test`), nhân sự (`CONF-01`) và 2 dự án chồng lấn (`Conflict Alpha`, `Conflict Beta`) với `AllocationPercent = NULL`, `NeedsAllocationReview = 1`.
- **Playwright E2E mới:** [`e2e/tests/resolve-conflicts.spec.ts`](e2e/tests/resolve-conflicts.spec.ts) (`RUN_CONFLICT_E2E=1`) xác minh toàn bộ luồng mở modal **Xử lý xung đột Allocation (%) dữ liệu cũ**, nhập `60%` + `40%`, xác nhận `Tổng xung đột nhập: 100%`, lưu thành công và Alert xung đột biến mất.
- **Playwright Audit trên `PeopleCoreDemo2026`:** [`e2e/tests/demo2026-audit.spec.ts`](e2e/tests/demo2026-audit.spec.ts) xác minh Dashboard (`58` Active / `60` tổng, `6` Active / `8` dự án), 4 kỳ Q1–Q4/2026, Ma trận 9-Box Q3 (`Box 9 = 4`, `Box 8 = 4`, `Box 7 = 1`, `Box 6 = 2`, `Box 5 = 27`, `Box 4 = 1`, `Box 3 = 1`, `Box 2 = 0`, `Box 1 = 2`, `Insufficient = 6`), `EmployeeTrackingView` của `Lê Thị Hương`, `Nguyễn Đức Anh`, `Nguyễn Hoài An`, `Phan Đức Long`.

---

## 4. Bằng chứng kiểm thử & Screenshot

- `demo2026-audit.spec.ts` trên `PeopleCoreDemo2026`: **3 / 3 PASS** (0 lỗi API `>= 400`).
- `resolve-conflicts.spec.ts` trên `PeopleCoreConflictTest`: **1 / 1 PASS** (4.9s).
- Baseline regression suite (từ `ASSESSMENT_FINAL_STABILIZATION_REPORT.md`, không thay đổi code nghiệp vụ): `UnitTests` **28 / 28 PASS**, `IntegrationTests` **13 / 13 PASS**, `Playwright` baseline **16 / 16 PASS**.
- Screenshot thực tế lưu tại `docs/screenshots/demo2026/`:
  - [`hrbp-dashboard-demo2026.png`](docs/screenshots/demo2026/hrbp-dashboard-demo2026.png)
  - [`hrbp-projects-8.png`](docs/screenshots/demo2026/hrbp-projects-8.png)
  - [`hrbp-cycles-q1-q4.png`](docs/screenshots/demo2026/hrbp-cycles-q1-q4.png)
  - [`head-ninebox-q3.png`](docs/screenshots/demo2026/head-ninebox-q3.png)
  - [`tracking-thihuong-multiproject.png`](docs/screenshots/demo2026/tracking-thihuong-multiproject.png)
  - [`tracking-ducanh-calibrated.png`](docs/screenshots/demo2026/tracking-ducanh-calibrated.png)
  - [`employee-hoaian-results.png`](docs/screenshots/demo2026/employee-hoaian-results.png)
  - [`employee-duclong-insufficient.png`](docs/screenshots/demo2026/employee-duclong-insufficient.png)
  - [`hrbp-resolve-conflicts-modal.png`](docs/screenshots/demo2026/hrbp-resolve-conflicts-modal.png)
