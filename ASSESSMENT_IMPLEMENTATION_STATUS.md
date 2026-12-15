# TRẠNG THÁI TRIỂN KHAI NGHIỆP VỤ ĐÁNH GIÁ ĐA DỰ ÁN, ĐA VAI TRÒ & ĐA NGUỒN — PEOPLECORE

> **Trạng thái tổng thể:** **HOÀN TẤT TOÀN BỘ PHASE 1 → PHASE 5** (Backend, Database Migration, Frontend UI/UX, DemoSeeder, Unit Tests, Integration Tests, Live Playwright Golden E2E).

## 1. Tổng quan tiến độ theo Phase

| Phase | Phạm vi chính | Trạng thái | Kết quả Build & Automated Tests |
|---|---|---|---|
| **Prep** | Cập nhật `ASSESSMENT_IMPLEMENTATION_PLAN.md` theo các điều chỉnh chốt | **Completed** | Plan đã khóa đủ 15 mục + 6 điểm biên chốt |
| **Phase 1** | Schema, EF Core Migration (`AddMultiRoleAllocationAndHeadAssessment`), `ProjectHeadAssignments`, Allocation 1–100% Hard-Block, Single Role/Project, `ChangeAssignment`, `BatchTransition`, `ResolveConflicts` | **Completed** | Migration `Up → Down → Up` PASS trên SQL Server; `ProjectAndMentoringTests` 4/4 PASS |
| **Phase 2** | `AssessmentSource.Head`, 6 Templates + Rubric 1–5, `UpdateTemplate` (Draft only, khóa khi Open), `ComputeParticipantPlanV2`, `ScoringCalculator V2` (giao thực tế `PM ∩ TL`, Anti-bench 30%, Partial-segment) | **Completed** | `UnitTests` 28/28 PASS (16 V1 + 12 V2, gồm case PM 80% / TL 80% giao 60%) |
| **Phase 3** | Grouped MyTasks API (`my-grouped`, `by-participant`), `ResultService` Breakdown + cờ `isMultiSourceEvaluator` + Snapshot V2, `EmployeeService.GetTrackingAsync` (strict Backend RBAC & DTO filtering), `AuthService.TotalTasksCount` | **Completed** | `IntegrationTests` 13/13 PASS (zero regression + `MultiRoleAssessmentTests`) |
| **Phase 4** | Frontend UI/UX: Sidebar `/tasks` không ẩn khi `pendingTasksCount === 0`, HRBP Allocation/Head/Đổi vai trò-%, Cycle Setup 6 templates & Preview V2, Grouped `MyTasksPage` & Unified `TaskFormPage`, Hợp nhất `EmployeeDetailPage` / `HeadReviewDetail` / `MyResultsPage` / `MyHistoryPage` vào `EmployeeTrackingView` + `PersonalNineBoxMatrix` 3×3 | **Completed** | `tsc -b && vite build` 0 errors (14.64s) |
| **Phase 5** | Cập nhật `DemoSeeder` (2 BU Head, Allocation đa dự án 60%/40% & 50%/50% & 40%/35%/25%, PM/TL kiêm Mentor, kỳ Q3 V1 bất biến), chạy lại full Unit + Integration + Live Playwright Golden E2E | **Completed** | `UnitTests` 28/28 PASS; `IntegrationTests` 13/13 PASS; Playwright `multi-role-golden.spec.ts` 4/4 PASS (15.4s) |

---

## 2. Migration & Bảo toàn dữ liệu

- **Migration:** `backend/src/TalentHub.API/Data/Migrations/20261212175557_AddMultiRoleAllocationAndHeadAssessment.cs`
- **Kiểm chứng thực tế trên SQL Server (`.\NQUANG`):**
  - Đã kiểm tra thành công vòng `Up → Down → Up` trên `TalentHubTest` và áp dụng thành công trên `TalentHub`.
  - Unique index `IX_AssessmentTemplates_CycleId_Source_TargetRole` được tạo dạng **unfiltered unique index** (`HasFilter(null)`), đảm bảo `(CycleId, 'Mentor', NULL)` và `(CycleId, 'Self', NULL)` là duy nhất trên SQL Server.
  - Backfill an toàn: chỉ gán `AllocationPercent = 100` cho bản ghi không chồng lấn; bản ghi chồng lấn giữ `AllocationPercent = NULL, NeedsAllocationReview = 1` để HRBP xác nhận; **không** tự động gán Head hồi tố; giữ nguyên `ScoringVersion = 1` cho các kỳ cũ.

---

## 3. Danh sách File đã tạo mới & chỉnh sửa

### Backend (`backend/src/TalentHub.API/`)
- **Models:** `Enums.cs`, `ProjectHeadAssignment.cs` *(mới)*, `Project.cs`, `ProjectAssignment.cs`, `AssessmentCycle.cs`, `AssessmentTemplate.cs`, `CycleParticipant.cs`, `AssessmentTask.cs`, `AssessmentResult.cs`.
- **Data & Repositories:** `AppDbContext.cs`, `Migrations/20261212175557_AddMultiRoleAllocationAndHeadAssessment.cs` *(mới)*, `DemoSeeder.cs`, `IProjectHeadAssignmentRepository.cs` *(mới)*, `ProjectHeadAssignmentRepository.cs` *(mới)*, `IUnitOfWork.cs`, `UnitOfWork.cs`, `Program.cs`.
- **DTOs:** `AuthDtos.cs`, `ProjectDtos.cs`, `AssessmentDtos.cs`, `ResultDtos.cs`, `EmployeeDtos.cs`.
- **Services:** `DefaultTemplates.cs`, `ScoringCalculator.cs`, `ProjectService.cs`, `CycleService.cs`, `ResultService.cs`, `EmployeeService.cs`, `AuthService.cs`.
- **Controllers:** `ProjectsController.cs`, `CyclesController.cs`, `AssessmentTasksController.cs`, `EmployeesController.cs`.

### Frontend (`frontend/src/`)
- **Core & Navigation:** `shared/types/api.ts`, `shared/utils/labels.ts`, `app/MainLayout.tsx`, `app/App.tsx`.
- **Shared Components:** `shared/components/PersonalNineBoxMatrix.tsx` *(mới)*, `features/employees/EmployeeTrackingView.tsx` *(mới)*.
- **Unified Tracking Routes:** `features/employees/EmployeeDetailPage.tsx`, `features/results/HeadReviewDetail.tsx`, `features/results/MyResultsPage.tsx`, `features/history/MyHistoryPage.tsx`.
- **HRBP & Evaluator Screens:** `features/projects/ProjectDetailPage.tsx`, `features/cycles/CycleSetupPage.tsx`, `features/cycles/HrbpProgress.tsx`, `features/cycles/HrbpTasks.tsx`, `features/cycles/taskProgress.ts`, `features/dashboard/HeadDashboard.tsx`, `features/tasks/MyTasksPage.tsx`, `features/tasks/TaskFormPage.tsx`.

### Automated Tests (`backend/tests/` & `e2e/tests/`)
- `backend/tests/UnitTests/ScoringCalculatorV2Tests.cs` *(mới — 12 unit tests V2)*
- `backend/tests/IntegrationTests/ProjectAndMentoringTests.cs` *(bổ sung Allocation hard-block, Single role/project, ChangeAssignment, BatchTransition đồng thời, Head history)*
- `backend/tests/IntegrationTests/MultiRoleAssessmentTests.cs` *(mới — PM/TL/Member kiêm Mentor, đa dự án đa vai trò, Head chấm + Calibrate PM, Template Draft/Open lock, Backdate warning, Strict Backend RBAC trên Tracking API)*
- `backend/tests/IntegrationTests/TalentHubWebFactory.cs` *(bổ sung cleanup `ProjectHeadAssignments`)*
- `e2e/tests/multi-role-golden.spec.ts` *(mới — 4 kịch bản live E2E HRBP, PM kiêm Mentor, BU Head, Employee)*

---

## 4. Các lỗi phát hiện & đã xử lý trong quá trình triển khai

1. **Test cũ `PRJ_01_To_07` gán 2 dự án đồng thời không truyền `AllocationPercent`:** Mặc định 100% + 100% bị hard-block `409 ALLOCATION_EXCEEDS_100` đúng quy tắc mới → đã cập nhật test truyền `60%` và `40%`.
2. **TypeScript exhaustiveness check khi thêm `AssessmentSource.Head`:** Phát hiện 3 điểm hard-code 4 nguồn cũ (`HrbpProgress.tsx`, `HrbpTasks.tsx`, `HeadDashboard.tsx`) → đã bổ sung đầy đủ nguồn `Head`.
3. **E2E kiểm tra phân trang `/employees` và i18n `NAV.TASKS`:** Xác nhận menu sidebar BU Head luôn hiển thị `"Nhiệm vụ của tôi"` ngay cả khi `pendingTasksCount === 0`, và tìm `Nguyễn Văn An` qua `/employees?search=EMP010` mở đúng màn `EmployeeTrackingView` với `Phân bổ: 100% (2 dự án)` và ma trận 9-Box 3×3.
