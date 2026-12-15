# Báo cáo đối chiếu tích hợp bộ dữ liệu `TalentHub_Data_2026`

- **Ngày thực hiện:** 2026-12-14 (mốc dữ liệu `as_of: 2026-12-14`)
- **Cơ sở dữ liệu đích:** `PeopleCoreDemo2026` (SQL Server `.\NQUANG`)
- **Nguồn dữ liệu chuẩn duy nhất:** `TalentHub_Data_2026/TALENTHUB_DATA_2026.json` + `TalentHub_Data_2026/evidence_files/*`
- **Bản sao lưu trước khi import:** `C:\Program Files\Microsoft SQL Server\MSSQL16.NQUANG\MSSQL\Backup\PeopleCoreDemo2026_pre_import_20261214.bak`
- **Migration đã áp dụng:** `20261214092005_AddCuratedDataset2026Support`
- **Lệnh import idempotent:**
  ```powershell
  $env:ASPNETCORE_ENVIRONMENT='Development'
  dotnet run --project backend\src\TalentHub.API --no-launch-profile -- --import-dataset-2026 --dataset-dir=D:\FPT_HocTap\talent-hub\TalentHub_Data_2026
  ```

---

## 1. Đối chiếu số lượng thực tế (DB `PeopleCoreDemo2026`) vs `TALENTHUB_DATA_2026.json` / `VALIDATION.json`

### 1.1 Thực thể giữ nguyên (không ghi đè / không tạo lại)

| Hạng mục | JSON (`source_snapshot`) | DB thực tế | Kết quả |
|---|---:|---:|---|
| Nhân sự (`Employees`) | 60 | 60 | Khớp (chỉ cập nhật `CareerDirection`, `NoPlanReason`) |
| Tài khoản (`Users`) | 60 | 60 | Khớp (không đổi mật khẩu/quyền) |
| Dự án (`Projects`) | 8 | 8 | Khớp |
| Phân công dự án (`ProjectAssignments`) | 80 | 80 | Khớp |
| Kỳ đánh giá (`AssessmentCycles`) | 4 (Q1–Q3 `Closed`, Q4 `Draft`) | 4 | Khớp |
| Kết quả đánh giá (`AssessmentResults`) | 132 | 132 | Khớp 132/132 `Summary` từ `proposed_comment`; giữ nguyên điểm, ô 9-Box, trạng thái, calibration và phiếu gốc |

### 1.2 Thực thể phát triển & mentoring đã tích hợp

| Hạng mục | JSON / `VALIDATION.json` | DB thực tế | Chênh lệch |
|---|---:|---:|---:|
| Hồ sơ Mentor (`MentorProfiles`) | 19 (15 cũ + 4 mới) | 19 | 0 |
| Lượt phân công Mentor (`MentorAssignments`) | 77 (51 lịch sử + 26 mới/chuyển giao) | 77 | 0 |
| Mentee đang hiệu lực tại `2026-12-14` | 52 | 52 | 0 |
| Kế hoạch phát triển (`DevelopmentPlans`) | 63 (gồm 6 IDP `ResultId = NULL`) | 63 | 0 |
| Hạng mục IDP (`DevelopmentPlanItems`) | 121 | 121 | 0 |
| Mục tiêu phát triển (`DevelopmentGoals`) | 119 | 119 | 0 |
| Mục tiêu quá hạn tại `2026-12-14` | 7 | 7 | 0 |
| Cập nhật tiến độ (`GoalUpdates`) | 232 | 232 | 0 |
| Minh chứng (`Evidences`) | 86 (82 `Text` + 4 `File`) | 86 (82 `Text` + 4 `File`) | 0 |
| Phản hồi Mentor (`Feedbacks`) | 114 (15 `Accepted`) | 114 (15 `Accepted`) | 0 |

---

## 2. Đối chiếu phân bố trạng thái

### 2.1 Trạng thái IDP (`DevelopmentPlans.Status`)

| Trạng thái | JSON / `VALIDATION.json` | DB thực tế | Chênh lệch |
|---|---:|---:|---:|
| `Active` | 50 | 50 | 0 |
| `Completed` | 10 | 10 | 0 |
| `Cancelled` | 1 | 1 | 0 |
| `NeedsAttention` | 1 | 1 | 0 |
| `Draft` | 1 | 1 | 0 |
| **Tổng** | **63** | **63** | **0** |

### 2.2 Trạng thái mục tiêu (`DevelopmentGoals.Status`)

| Trạng thái logic (JSON) | Enum DB (`GoalStatus`) | JSON / `VALIDATION.json` | DB thực tế | Chênh lệch |
|---|---|---:|---:|---:|
| `InProgress` | `InProgress` | 98 | 98 | 0 |
| `Completed` | `Completed` | 15 | 15 | 0 |
| `PendingConfirmation` | `Pending` | 3 | 3 | 0 |
| `PendingAcceptance` | `InReview` | 2 | 2 | 0 |
| `Cancelled` | `Cancelled` | 1 | 1 | 0 |
| **Tổng** | | **119** | **119** | **0** |

### 2.3 Phân bổ Mentee hiện tại theo Mentor (`2026-12-14`)

Tất cả 19 Mentor đều nằm trong giới hạn `MaxMentees` (0 vi phạm sức chứa; tổng 52 Mentee hiện tại; `DEV8-008` có 0 Mentee; `DEV8-058` chưa có Mentor):

| Mentor | `MaxMentees` | Mentee hiện tại (JSON) | Mentee hiện tại (DB) |
|---|---:|---:|---:|
| `DEV8-001` | 3 | 3 | 3 |
| `DEV8-005` | 5 | 1 | 1 |
| `DEV8-006` | 4 | 1 | 1 |
| `DEV8-007` | 3 | 2 | 2 |
| `DEV8-008` | 3 | 0 | 0 |
| `DEV8-010` | 4 | 4 | 4 |
| `DEV8-011` | 5 | 4 | 4 |
| `DEV8-012` | 5 | 5 | 5 |
| `DEV8-013` | 5 | 5 | 5 |
| `DEV8-014` | 3 | 2 | 2 |
| `DEV8-015` | 3 | 1 | 1 |
| `DEV8-016` | 4 | 4 | 4 |
| `DEV8-017` | 3 | 2 | 2 |
| `DEV8-018` | 5 | 3 | 3 |
| `DEV8-019` | 3 | 3 | 3 |
| `DEV8-020` | 3 | 3 | 3 |
| `DEV8-034` | 3 | 3 | 3 |
| `DEV8-036` | 4 | 4 | 4 |
| `DEV8-041` | 3 | 2 | 2 |

---

## 3. Đối chiếu 4 tệp minh chứng đính kèm (`Kind = File`)

Cả 4 tệp `.md` từ `TalentHub_Data_2026/evidence_files/` đã được lưu qua `LocalFileStorage` vào `backend/src/TalentHub.API/storage/evidences` với `ContentType = text/markdown; charset=utf-8` và ánh xạ `StorageKey` hợp lệ trong bảng `Evidences`:

| `ExternalKey` | `FileName` | `Size` (bytes) | Trạng thái |
|---|---|---:|---|
| `EV-G-018-01-01` | `PHAN_TICH_SQL.md` | 615 | Khớp tệp trên đĩa & DB |
| `EV-G-022-01-01` | `BAI_LAB_XUNIT.md` | 522 | Khớp tệp trên đĩa & DB |
| `EV-G-026-02-01` | `LAB_OPENTELEMETRY.md` | 495 | Khớp tệp trên đĩa & DB |
| `EV-G-029-02-01` | `MO_HINH_HOAN_TIEN.md` | 622 | Khớp tệp trên đĩa & DB |

---

## 4. Kiểm tra ràng buộc nghiệp vụ, Idempotency & Kiểm thử

- **IDP Nháp (`IDP-059-01`) không sinh goal:** `DraftPlanGoals = 0` (Đạt).
- **Không trùng năng lực đang hoạt động theo nhân sự:** `DuplicateActiveCompetencies = 0` (Đạt).
- **Không vượt sức chứa Mentor:** `CapacityViolations = 0` (Đạt).
- **Liên kết thay thế (`DEV8-033`):** `IDP-033-02.PreviousPlanId -> IDP-033-01`, `G-033-02-01.ReplacesGoalId -> G-033-01-01`, `IsReplacement = true` (Đạt).
- **Hiển thị năng lực vs hoạt động thực hành:**
  - `DevelopmentGoals.Competency` lưu tên năng lực phát triển; `DevelopmentGoals.Title` lưu hoạt động thực hành (`GoalsWhereCompetencyEqualsActivity = 0`).
  - UI (`CompetencyCell.tsx`, `GoalsPage.tsx`, `GoalDetailPage.tsx`, `PlanDetailPage.tsx`, `DashboardPage.tsx`, `EmployeeTrackingView.tsx`, `MentoringDetailPage.tsx`) hiển thị `competency` là tên năng lực chính và `title` ở dòng phụ *"Hoạt động: ..."*.
- **Kiểm tra Idempotency (chạy lại lần 2):** `Result summaries updated: 0 / 132`, `MentorProfiles: 0 created, 19 updated`, `MentorAssignments: 0 created, 77 updated`, không phát sinh trùng lặp, tệp minh chứng cũ được dọn sạch.
- **Kiểm thử tự động & Build:**
  - Backend `UnitTests`: **28/28 passed** (0 failed).
  - Backend `IntegrationTests`: **15/15 passed** (0 failed).
  - Frontend `npm run build` (`tsc -b && vite build`): **Thành công** (0 lỗi).
