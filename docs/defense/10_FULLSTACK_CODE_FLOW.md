# Truy vết FE–API–BE–DB

Sơ đồ mỗi luồng đi từ thao tác qua API rồi phản ánh kết quả lên UI. Với thao tác đọc, bước dữ liệu là truy vấn. Với thao tác ghi, service kiểm tra quyền và trạng thái trước khi thay đổi dữ liệu.

## Thêm nhân viên

Form validate, lưu, invalidation danh sách. Kiểm tra mã/email và tạo định danh chuẩn hóa. `POST /api/v1/employees`.

```mermaid
sequenceDiagram
 participant U as EmployeesPage
 participant C as EmployeesController
 participant S as EmployeeService
 participant D as Employees
 U->>C: POST /api/v1/employees
 C->>S: CreateAsync
 S->>D: truy vấn hoặc lưu
 D-->>S: dữ liệu
 S-->>C: DTO hoặc lỗi
 C-->>U: render hoặc phản hồi lỗi
```

[EmployeesPage.tsx](../../frontend/src/features/employees/EmployeesPage.tsx) · [EmployeeService.cs · CreateAsync](../../backend/src/TalentHub.API/Services/EmployeeService.cs#L365) dòng 365

## Đổi Allocation

Form chọn ngày hiệu lực và %. Cắt hàng cũ, kiểm tra Allocation và tạo đoạn mới. Gọi POST /api/v1/project-assignments/{id:guid}/change.

```mermaid
sequenceDiagram
 participant U as ProjectDetailPage
 participant C as ProjectsController
 participant S as ProjectService
 participant D as ProjectAssignments
 U->>C: POST /api/v1/project-assignments/{id}/change
 C->>S: ChangeAssignmentAsync
 S->>D: truy vấn hoặc lưu
 D-->>S: dữ liệu
 S-->>C: DTO hoặc lỗi
 C-->>U: render hoặc phản hồi lỗi
```

[ProjectDetailPage.tsx](../../frontend/src/features/projects/ProjectDetailPage.tsx) · [ProjectService.cs · ChangeAssignmentAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L432) dòng 432

## Đổi nhiều vai trò

Submit batch và tải lại timeline. Tính các phân công sau thay đổi trước khi lưu cả nhóm. Gọi POST /api/v1/projects/{id:guid}/assignments/batch-transition.

```mermaid
sequenceDiagram
 participant U as ProjectDetailPage
 participant C as ProjectsController
 participant S as ProjectService
 participant D as ProjectAssignments
 U->>C: POST /api/v1/projects/{id}/assignments/batch-transition
 C->>S: BatchTransitionAssignmentsAsync
 S->>D: truy vấn hoặc lưu
 D-->>S: dữ liệu
 S-->>C: DTO hoặc lỗi
 C-->>U: render hoặc phản hồi lỗi
```

[ProjectDetailPage.tsx](../../frontend/src/features/projects/ProjectDetailPage.tsx) · [ProjectService.cs · BatchTransitionAssignmentsAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L498) dòng 498

## Đổi Mentor

Chọn mentor mới và ngày mốc. Kiểm tra đoạn giao và chu trình. Gọi POST /api/v1/mentor-assignments/{id:guid}/replace.

```mermaid
sequenceDiagram
 participant U as MentoringPage
 participant C as MentoringController
 participant S as MentoringService
 participant D as MentorAssignments
 U->>C: POST /api/v1/mentor-assignments/{id}/replace
 C->>S: ReplaceAsync
 S->>D: truy vấn hoặc lưu
 D-->>S: dữ liệu
 S-->>C: DTO hoặc lỗi
 C-->>U: render hoặc phản hồi lỗi
```

[MentoringPage.tsx](../../frontend/src/features/mentoring/MentoringPage.tsx) · [MentoringService.cs · ReplaceAsync](../../backend/src/TalentHub.API/Services/MentoringService.cs#L166) dòng 166

## Preview

Hiển thị dự kiến theo nguồn. Đọc dữ liệu hiện hành và dựng kế hoạch. Gọi GET /api/v1/cycles/{id:guid}/preview.

```mermaid
sequenceDiagram
 participant U as CycleSetupPage
 participant C as CyclesController
 participant S as CycleService
 participant D as ProjectAssignments, MentorAssignments, CycleParticipants
 U->>C: GET /api/v1/cycles/{id}/preview
 C->>S: PreviewCycleAsync
 S->>D: truy vấn hoặc lưu
 D-->>S: dữ liệu
 S-->>C: DTO hoặc lỗi
 C-->>U: render hoặc phản hồi lỗi
```

[CycleSetupPage.tsx](../../frontend/src/features/cycles/CycleSetupPage.tsx) · [CycleService.cs · PreviewCycleAsync](../../backend/src/TalentHub.API/Services/CycleService.cs#L363) dòng 363

## Mở kỳ

Xác nhận rồi refetch trạng thái. Serializable, snapshot, sinh phiếu. Gọi POST /api/v1/cycles/{id:guid}/open.

```mermaid
sequenceDiagram
 participant U as CycleSetupPage
 participant C as CyclesController
 participant S as CycleService
 participant D as AssessmentCycles, CycleParticipants, AssessmentTasks
 U->>C: POST /api/v1/cycles/{id}/open
 C->>S: OpenCycleAsync
 S->>D: truy vấn hoặc lưu
 D-->>S: dữ liệu
 S-->>C: DTO hoặc lỗi
 C-->>U: render hoặc phản hồi lỗi
```

[CycleSetupPage.tsx](../../frontend/src/features/cycles/CycleSetupPage.tsx) · [CycleService.cs · OpenCycleAsync](../../backend/src/TalentHub.API/Services/CycleService.cs#L466) dòng 466

## Đa nguồn và kiêm nhiệm

Gom theo participant, giữ từng phiếu. Lọc theo evaluator, nguồn tách biệt. Gọi GET /api/v1/assessment-tasks/my-grouped.

```mermaid
sequenceDiagram
 participant U as MyTasksPage
 participant C as AssessmentTasksController
 participant S as CycleService
 participant D as AssessmentTasks
 U->>C: GET /api/v1/assessment-tasks/my-grouped
 C->>S: ListMyGroupedTasksAsync
 S->>D: truy vấn hoặc lưu
 D-->>S: dữ liệu
 S-->>C: DTO hoặc lỗi
 C-->>U: render hoặc phản hồi lỗi
```

[MyTasksPage.tsx](../../frontend/src/features/tasks/MyTasksPage.tsx) · [CycleService.cs · ListMyGroupedTasksAsync](../../backend/src/TalentHub.API/Services/CycleService.cs#L792) dòng 792

## Lưu nháp

Gửi dữ liệu form và cập nhật trạng thái phiếu. Kiểm tra evaluator, thời gian, tiêu chí. Gọi PUT /api/v1/assessment-tasks/{id:guid}/response.

```mermaid
sequenceDiagram
 participant U as TaskFormPage
 participant C as AssessmentTasksController
 participant S as CycleService
 participant D as AssessmentResponses, AssessmentScores
 U->>C: PUT /api/v1/assessment-tasks/{id}/response
 C->>S: SaveTaskDraftAsync
 S->>D: truy vấn hoặc lưu
 D-->>S: dữ liệu
 S-->>C: DTO hoặc lỗi
 C-->>U: render hoặc phản hồi lỗi
```

[TaskFormPage.tsx](../../frontend/src/features/tasks/TaskFormPage.tsx) · [CycleService.cs · SaveTaskDraftAsync](../../backend/src/TalentHub.API/Services/CycleService.cs#L947) dòng 947

## Nộp phiếu

Kiểm tra lỗi và refetch phiếu. Yêu cầu nội dung, khóa bản đã nộp. Gọi POST /api/v1/assessment-tasks/{id:guid}/submit.

```mermaid
sequenceDiagram
 participant U as TaskFormPage
 participant C as AssessmentTasksController
 participant S as CycleService
 participant D as AssessmentTasks, AssessmentResponses
 U->>C: POST /api/v1/assessment-tasks/{id}/submit
 C->>S: SubmitTaskAsync
 S->>D: truy vấn hoặc lưu
 D-->>S: dữ liệu
 S-->>C: DTO hoặc lỗi
 C-->>U: render hoặc phản hồi lỗi
```

[TaskFormPage.tsx](../../frontend/src/features/tasks/TaskFormPage.tsx) · [CycleService.cs · SubmitTaskAsync](../../backend/src/TalentHub.API/Services/CycleService.cs#L1010) dòng 1010

## Chuyển tab phiếu

Chọn phiếu trong bundle; UI áp trạng thái từng phiếu. Tải bundle theo participant và evaluator. Gọi GET /api/v1/assessment-tasks/by-participant/{participantId:guid}.

```mermaid
sequenceDiagram
 participant U as TaskFormPage
 participant C as AssessmentTasksController
 participant S as CycleService
 participant D as AssessmentTasks
 U->>C: GET /api/v1/assessment-tasks/by-participant/{participantId}
 C->>S: GetMyTasksByParticipantAsync
 S->>D: truy vấn hoặc lưu
 D-->>S: dữ liệu
 S-->>C: DTO hoặc lỗi
 C-->>U: render hoặc phản hồi lỗi
```

[TaskFormPage.tsx](../../frontend/src/features/tasks/TaskFormPage.tsx) · [CycleService.cs · GetMyTasksByParticipantAsync](../../backend/src/TalentHub.API/Services/CycleService.cs#L848) dòng 848

## Thay người chấm

Nhập lý do rồi tải tiến độ. Tạo phiếu kế nhiệm và đánh dấu gốc Superseded. Gọi POST /api/v1/assessment-tasks/{id:guid}/replace.

```mermaid
sequenceDiagram
 participant U as CycleProgressPage
 participant C as AssessmentTasksController
 participant S as CycleService
 participant D as AssessmentTasks
 U->>C: POST /api/v1/assessment-tasks/{id}/replace
 C->>S: ReplaceTaskEvaluatorAsync
 S->>D: truy vấn hoặc lưu
 D-->>S: dữ liệu
 S-->>C: DTO hoặc lỗi
 C-->>U: render hoặc phản hồi lỗi
```

[CycleProgressPage.tsx](../../frontend/src/features/cycles/CycleProgressPage.tsx) · [CycleService.cs · ReplaceTaskEvaluatorAsync](../../backend/src/TalentHub.API/Services/CycleService.cs#L1070) dòng 1070

## Tổng hợp

Refetch tiến độ và trạng thái kỳ. Expire phiếu còn tồn và gọi calculator V1 hoặc V2. Gọi POST /api/v1/cycles/{id:guid}/start-review.

```mermaid
sequenceDiagram
 participant U as CycleProgressPage
 participant C as CyclesController
 participant S as CycleService
 participant D as AssessmentResults, AssessmentTasks
 U->>C: POST /api/v1/cycles/{id}/start-review
 C->>S: StartReviewAsync
 S->>D: truy vấn hoặc lưu
 D-->>S: dữ liệu
 S-->>C: DTO hoặc lỗi
 C-->>U: render hoặc phản hồi lỗi
```

[CycleProgressPage.tsx](../../frontend/src/features/cycles/CycleProgressPage.tsx) · [CycleService.cs · StartReviewAsync](../../backend/src/TalentHub.API/Services/CycleService.cs#L1193) dòng 1193

## Calibration

Form điểm và lý do, refetch detail. Giữ Raw, cập nhật Final, ghi log. Gọi POST /api/v1/results/{id:guid}/calibrate.

```mermaid
sequenceDiagram
 participant U as ResultReviewPage
 participant C as ResultsController
 participant S as ResultService
 participant D as AssessmentResults, CalibrationLogs
 U->>C: POST /api/v1/results/{id}/calibrate
 C->>S: CalibrateAsync
 S->>D: truy vấn hoặc lưu
 D-->>S: dữ liệu
 S-->>C: DTO hoặc lỗi
 C-->>U: render hoặc phản hồi lỗi
```

[ResultReviewPage.tsx](../../frontend/src/features/results/ResultReviewPage.tsx) · [ResultService.cs · CalibrateAsync](../../backend/src/TalentHub.API/Services/ResultService.cs#L271) dòng 271

## Duyệt cá nhân

Hiển thị trạng thái duyệt. Kiểm tra Head khác chủ kết quả, bắt buộc summary. Gọi POST /api/v1/results/{id:guid}/approve.

```mermaid
sequenceDiagram
 participant U as ResultReviewPage
 participant C as ResultsController
 participant S as ResultService
 participant D as AssessmentResults
 U->>C: POST /api/v1/results/{id}/approve
 C->>S: ApproveResultAsync
 S->>D: truy vấn hoặc lưu
 D-->>S: dữ liệu
 S-->>C: DTO hoặc lỗi
 C-->>U: render hoặc phản hồi lỗi
```

[ResultReviewPage.tsx](../../frontend/src/features/results/ResultReviewPage.tsx) · [ResultService.cs · ApproveResultAsync](../../backend/src/TalentHub.API/Services/ResultService.cs#L360) dòng 360

## Công bố

Cập nhật trạng thái rồi xem qua tài khoản nhân viên. Chỉ Approved mới đi Published. Gọi POST /api/v1/cycles/{cycleId:guid}/publish.

```mermaid
sequenceDiagram
 participant U as CycleProgressPage
 participant C as ResultsController
 participant S as ResultService
 participant D as AssessmentCycles
 U->>C: POST /api/v1/cycles/{cycleId}/publish
 C->>S: PublishCycleAsync
 S->>D: truy vấn hoặc lưu
 D-->>S: dữ liệu
 S-->>C: DTO hoặc lỗi
 C-->>U: render hoặc phản hồi lỗi
```

[CycleProgressPage.tsx](../../frontend/src/features/cycles/CycleProgressPage.tsx) · [ResultService.cs · PublishCycleAsync](../../backend/src/TalentHub.API/Services/ResultService.cs#L448) dòng 448

## Đổi kỳ tracking

cycleId thay đổi làm query đọc dữ liệu kỳ tương ứng. Lọc quyền đối tượng và trạng thái công bố. Gọi GET /api/v1/employees/{id:guid}/tracking.

```mermaid
sequenceDiagram
 participant U as EmployeeTrackingView
 participant C as EmployeesController
 participant S as EmployeeService
 participant D as AssessmentResults, CycleParticipants
 U->>C: GET /api/v1/employees/{id}/tracking
 C->>S: GetTrackingAsync
 S->>D: truy vấn hoặc lưu
 D-->>S: dữ liệu
 S-->>C: DTO hoặc lỗi
 C-->>U: render hoặc phản hồi lỗi
```

[EmployeeTrackingView.tsx](../../frontend/src/features/employees/EmployeeTrackingView.tsx) · [EmployeeService.cs · GetTrackingAsync](../../backend/src/TalentHub.API/Services/EmployeeService.cs#L211) dòng 211

## Ma trận 9-Box

Vẽ ô từ kết quả API và bộ lọc. Dùng kết quả đã lưu; trả dữ liệu theo query. Gọi GET /api/v1/cycles/{cycleId:guid}/nine-box.

```mermaid
sequenceDiagram
 participant U as NineBoxPage
 participant C as ResultsController
 participant S as ResultService
 participant D as AssessmentResults
 U->>C: GET /api/v1/cycles/{cycleId}/nine-box
 C->>S: GetNineBoxAsync
 S->>D: truy vấn hoặc lưu
 D-->>S: dữ liệu
 S-->>C: DTO hoặc lỗi
 C-->>U: render hoặc phản hồi lỗi
```

[NineBoxPage.tsx](../../frontend/src/features/results/NineBoxPage.tsx) · [ResultService.cs · GetNineBoxAsync](../../backend/src/TalentHub.API/Services/ResultService.cs#L81) dòng 81

## Kích hoạt IDP

Mutation tải lại plan. Tạo goal từ item và ghi Active. Gọi POST /api/v1/development-plans/{id:guid}/activate.

```mermaid
sequenceDiagram
 participant U as PlanDetailPage
 participant C as IdpController
 participant S as IdpService
 participant D as DevelopmentPlans, DevelopmentGoals
 U->>C: POST /api/v1/development-plans/{id}/activate
 C->>S: ActivateAsync
 S->>D: truy vấn hoặc lưu
 D-->>S: dữ liệu
 S-->>C: DTO hoặc lỗi
 C-->>U: render hoặc phản hồi lỗi
```

[PlanDetailPage.tsx](../../frontend/src/features/idp/PlanDetailPage.tsx) · [IdpService.cs · ActivateAsync](../../backend/src/TalentHub.API/Services/IdpService.cs#L196) dòng 196
