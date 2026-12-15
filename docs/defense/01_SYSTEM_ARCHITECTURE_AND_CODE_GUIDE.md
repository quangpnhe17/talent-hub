# 01 — KIẾN TRÚC HỆ THỐNG & HƯỚNG DẪN ĐỌC SOURCE CODE

---

## 1. Tổng quan kiến trúc

PeopleCore áp dụng **Single-project Layered Architecture** cho Backend và **Feature-based SPA** cho Frontend:

- **Backend:** 1 project ASP.NET Core Web API (`backend/src/TalentHub.API/TalentHub.API.csproj`, .NET 8, EF Core + SQL Server)
  - `Controllers/` — Nhận HTTP request, kiểm tra `[Authorize]`, `If-Match` / `Idempotency-Key`, ủy quyền xuống Service.
  - `Services/` — Toàn bộ business logic, validation, transaction `Serializable`, Scoring Engine, RBAC scope check.
  - `Repositories/` — `AppDbContext`, `IUnitOfWork` (quản lý transaction & optimistic concurrency `RowVersion`).
  - `Models/` & `DTOs/` — Entity domain, enum (`RolesMask`, `ProjectRole`, `AssessmentSource`, `CycleStatus`) và contract DTO tách biệt theo quyền.
  - `Data/Migrations/` — EF Core migrations (`AddMultiRoleAllocationAndHeadAssessment` cho V2).
- **Frontend:** React 19 + TypeScript + Ant Design 5 (`frontend/src/`)
  - `app/` — `AuthContext`, `CycleContext`, `MainLayout` (sidebar thống nhất, menu `/tasks` luôn hiển thị cho người có trách nhiệm đánh giá).
  - `features/` — `projects/`, `cycles/`, `tasks/`, `results/`, `employees/`, `idp/`, `reports/`.
  - `shared/` — `api/http.ts`, `components/PersonalNineBoxMatrix.tsx`, `types/api.ts`.

---

## 2. Bản đồ đọc Source Code theo luồng nghiệp vụ

### A. Phân bổ nhân sự, Allocation <= 100% & Head phụ trách
- **Service:** `backend/src/TalentHub.API/Services/ProjectService.cs`
  - Kiểm tra tổng `AllocationPercent <= 100` tại mọi điểm thời gian bằng sweep-line; hard-block `409 ALLOCATION_EXCEEDS_100`.
  - Kiểm tra đơn vai trò trên cùng dự án (`409 PROJECT_ROLE_OVERLAP`).
  - `ChangeAssignmentAsync`: đóng bản ghi cũ tại `EffectiveOn`, tạo bản ghi mới kế thừa `EndExclusive` (bảo toàn lịch sử).
  - `BatchTransitionAsync`: thực thi nhiều chuyển đổi (PM rời dự án + TL → PM + Member → TL) trong 1 `Serializable` transaction.
  - `ResolveAllocationConflictsAsync`: xử lý các bản ghi `NeedsAllocationReview = true` từ dữ liệu cũ.
- **UI:** `frontend/src/features/projects/ProjectDetailPage.tsx` (Tab *Phân bổ nhân sự*, Modal *Chuyển đổi đồng loạt*, Alert & Modal *Xử lý xung đột Allocation*).

### B. Thiết lập kỳ, 6 Templates & Sinh phiếu đánh giá V2
- **Templates mặc định:** `backend/src/TalentHub.API/Services/DefaultTemplates.cs` (6 cặp `(AssessmentSource, EvaluateeRole)` gồm cả `(PM, TeamLeader)` và `(Head, ProjectManager)` với rubric 1–5).
- **Service:** `backend/src/TalentHub.API/Services/CycleService.cs`
  - `ComputeParticipantPlanV2`: tách `AssessmentSegment` theo `(ProjectId, EvaluateeRole, AllocationPercent, Evaluator, StartOn, EndExclusive)` giao với `[ObservationStart, ObservationEndExclusive)`.
  - `PreviewCycleAsync`: cảnh báo thiếu PM, TL, BU Head, Mentor hoặc tỷ lệ ngày dự án quy đổi `< 30%`.
  - `OpenCycleAsync`: idempotent theo `Idempotency-Key`, snapshot template & sinh `AssessmentTasks` chống trùng theo khóa 7 thành phần `(Source, EvaluateeId, ProjectId, EvaluateeRole, EvaluatorId, StartOn, EndExclusive)`.
  - `UpdateTemplateAsync`: chỉ cho phép khi `CycleStatus.Draft`, khóa cứng khi `Open+`.
- **UI:** `frontend/src/features/cycles/CycleSetupPage.tsx` & `frontend/src/features/tasks/MyTasksPage.tsx` / `TaskFormPage.tsx` (gom theo nhân viên, mỗi nhân viên một màn hình nhiều tab theo nguồn/dự án).

### C. Scoring Engine V2 & Coverage
- **File cốt lõi:** `backend/src/TalentHub.API/Services/ScoringCalculator.cs` (`ComputeParticipantV2`)
  - Giữ nguyên `ComputeParticipantV1` cho các kỳ `ScoringVersion = 1`.
  - `ComputeParticipantV2`:
    1. Tính `EffectiveEffortDays = ObservedDays * AllocationPercent / 100`.
    2. Với `Member`: phân tách trục thời gian segment để tìm các khoảng giao thực tế `PM ∩ TL`; tính điểm `0.5 * PM + 0.5 * TL` trên từng khoảng giao; `SegmentCoverage = GiaoDays / SegmentExpectedDays`.
    3. Với `TL` / `PM`: `SegmentCoverage = SubmittedDays / SegmentExpectedDays`.
    4. Chỉ các segment đạt `SegmentCoverage >= 0.70` (`IsScorable = true`) mới đóng góp vào tử số `ScorableEffortDays`; mẫu số `ExpectedEffortDays` giữ nguyên toàn bộ segment (kể cả `Waived`, `Expired`).
    5. Kiểm tra `ProjectParticipationRatio >= 0.30`, `PerformanceCoverage >= 0.70`, `MentorCoverage >= 0.70` → tính `RawPerformance`, `RawPotential`, `RawBox` (`1..9`) hoặc trả `InsufficientData` kèm `InsufficientReasonsJson`.

### D. Rà soát, Calibration, Phê duyệt & Tracking hợp nhất
- **Service:** `backend/src/TalentHub.API/Services/ResultService.cs` & `EmployeeService.cs` (`GetTrackingAsync`)
  - Tách biệt `Raw*` và `Final*` + `CalibrationLogs` + `ApprovalSnapshotJson`.
  - Gắn cờ `isMultiSourceEvaluator` khi cùng một `EvaluatorId` đánh giá nhân viên ở nhiều nguồn (VD: `DEV8-005` vừa chấm `PM` vừa chấm `Mentor` cho `DEV8-023`).
  - RBAC tại DTO: Employee chỉ xem kết quả khi `Published`/`Closed` và không thấy breakdown nội bộ của người khác.
- **UI hợp nhất:** `frontend/src/features/employees/EmployeeTrackingView.tsx` + `frontend/src/shared/components/PersonalNineBoxMatrix.tsx` (4 tab: *Kết quả đánh giá*, *Lịch sử năng lực*, *Phát triển cá nhân*, *Dự án & Mentoring*).
