# Live coding và walkthrough

## Truy vết trực tiếp

### 1. Thêm nhân viên

Mở [EmployeesPage.tsx](../../frontend/src/features/employees/EmployeesPage.tsx) trước. Tìm call hoặc handler của thao tác, sau đó nhìn handler success và error. Form validate, lưu, invalidation danh sách. Theo EmployeesController.cs đến CreateAsync, kiểm tra Employees. Kiểm tra mã/email và tạo định danh chuẩn hóa. Tiếp tục tại [EmployeeService.cs](../../backend/src/TalentHub.API/Services/EmployeeService.cs). Để chứng minh, dùng fixture đầu vào tương ứng ở [case nghiệp vụ](04_BUSINESS_EDGE_CASES.md) hoặc [sequence](10_FULLSTACK_CODE_FLOW.md), rồi đối chiếu DTO, trạng thái hoặc hàng dữ liệu thay đổi.

### 2. Đổi Allocation

Mở [ProjectDetailPage.tsx](../../frontend/src/features/projects/ProjectDetailPage.tsx) trước. Tìm call hoặc handler của thao tác, sau đó nhìn handler success và error. Form chọn ngày hiệu lực và %. Theo ProjectsController.cs đến ChangeAssignmentAsync, kiểm tra ProjectAssignments. Cắt hàng cũ, kiểm tra Allocation và tạo đoạn mới. Tiếp tục tại [ProjectService.cs](../../backend/src/TalentHub.API/Services/ProjectService.cs). Để chứng minh, dùng fixture đầu vào tương ứng ở [case nghiệp vụ](04_BUSINESS_EDGE_CASES.md) hoặc [sequence](10_FULLSTACK_CODE_FLOW.md), rồi đối chiếu DTO, trạng thái hoặc hàng dữ liệu thay đổi.

### 3. Đổi nhiều vai trò

Mở [ProjectDetailPage.tsx](../../frontend/src/features/projects/ProjectDetailPage.tsx) trước. Tìm call hoặc handler của thao tác, sau đó nhìn handler success và error. Submit batch và tải lại timeline. Theo ProjectsController.cs đến BatchTransitionAssignmentsAsync, kiểm tra ProjectAssignments. Tính các phân công sau thay đổi trước khi lưu cả nhóm. Tiếp tục tại [ProjectService.cs](../../backend/src/TalentHub.API/Services/ProjectService.cs). Để chứng minh, dùng fixture đầu vào tương ứng ở [case nghiệp vụ](04_BUSINESS_EDGE_CASES.md) hoặc [sequence](10_FULLSTACK_CODE_FLOW.md), rồi đối chiếu DTO, trạng thái hoặc hàng dữ liệu thay đổi.

### 4. Đổi Mentor

Mở [MentoringPage.tsx](../../frontend/src/features/mentoring/MentoringPage.tsx) trước. Tìm call hoặc handler của thao tác, sau đó nhìn handler success và error. Chọn mentor mới và ngày mốc. Theo MentoringController.cs đến ReplaceAsync, kiểm tra MentorAssignments. Kiểm tra đoạn giao và chu trình. Tiếp tục tại [MentoringService.cs](../../backend/src/TalentHub.API/Services/MentoringService.cs). Để chứng minh, dùng fixture đầu vào tương ứng ở [case nghiệp vụ](04_BUSINESS_EDGE_CASES.md) hoặc [sequence](10_FULLSTACK_CODE_FLOW.md), rồi đối chiếu DTO, trạng thái hoặc hàng dữ liệu thay đổi.

### 5. Preview

Mở [CycleSetupPage.tsx](../../frontend/src/features/cycles/CycleSetupPage.tsx) trước. Tìm call hoặc handler của thao tác, sau đó nhìn handler success và error. Hiển thị dự kiến theo nguồn. Theo CyclesController.cs đến PreviewCycleAsync, kiểm tra ProjectAssignments, MentorAssignments, CycleParticipants. Đọc dữ liệu hiện hành và dựng kế hoạch. Tiếp tục tại [CycleService.cs](../../backend/src/TalentHub.API/Services/CycleService.cs). Để chứng minh, dùng fixture đầu vào tương ứng ở [case nghiệp vụ](04_BUSINESS_EDGE_CASES.md) hoặc [sequence](10_FULLSTACK_CODE_FLOW.md), rồi đối chiếu DTO, trạng thái hoặc hàng dữ liệu thay đổi.

### 6. Mở kỳ

Mở [CycleSetupPage.tsx](../../frontend/src/features/cycles/CycleSetupPage.tsx) trước. Tìm call hoặc handler của thao tác, sau đó nhìn handler success và error. Xác nhận rồi refetch trạng thái. Theo CyclesController.cs đến OpenCycleAsync, kiểm tra AssessmentCycles, CycleParticipants, AssessmentTasks. Serializable, snapshot, sinh phiếu. Tiếp tục tại [CycleService.cs](../../backend/src/TalentHub.API/Services/CycleService.cs). Để chứng minh, dùng fixture đầu vào tương ứng ở [case nghiệp vụ](04_BUSINESS_EDGE_CASES.md) hoặc [sequence](10_FULLSTACK_CODE_FLOW.md), rồi đối chiếu DTO, trạng thái hoặc hàng dữ liệu thay đổi.

### 7. Đa nguồn và kiêm nhiệm

Mở [MyTasksPage.tsx](../../frontend/src/features/tasks/MyTasksPage.tsx) trước. Tìm call hoặc handler của thao tác, sau đó nhìn handler success và error. Gom theo participant, giữ từng phiếu. Theo AssessmentTasksController.cs đến ListMyGroupedTasksAsync, kiểm tra AssessmentTasks. Lọc theo evaluator, nguồn tách biệt. Tiếp tục tại [CycleService.cs](../../backend/src/TalentHub.API/Services/CycleService.cs). Để chứng minh, dùng fixture đầu vào tương ứng ở [case nghiệp vụ](04_BUSINESS_EDGE_CASES.md) hoặc [sequence](10_FULLSTACK_CODE_FLOW.md), rồi đối chiếu DTO, trạng thái hoặc hàng dữ liệu thay đổi.

### 8. Lưu nháp

Mở [TaskFormPage.tsx](../../frontend/src/features/tasks/TaskFormPage.tsx) trước. Tìm call hoặc handler của thao tác, sau đó nhìn handler success và error. Gửi dữ liệu form và cập nhật trạng thái phiếu. Theo AssessmentTasksController.cs đến SaveTaskDraftAsync, kiểm tra AssessmentResponses, AssessmentScores. Kiểm tra evaluator, thời gian, tiêu chí. Tiếp tục tại [CycleService.cs](../../backend/src/TalentHub.API/Services/CycleService.cs). Để chứng minh, dùng fixture đầu vào tương ứng ở [case nghiệp vụ](04_BUSINESS_EDGE_CASES.md) hoặc [sequence](10_FULLSTACK_CODE_FLOW.md), rồi đối chiếu DTO, trạng thái hoặc hàng dữ liệu thay đổi.

### 9. Nộp phiếu

Mở [TaskFormPage.tsx](../../frontend/src/features/tasks/TaskFormPage.tsx) trước. Tìm call hoặc handler của thao tác, sau đó nhìn handler success và error. Kiểm tra lỗi và refetch phiếu. Theo AssessmentTasksController.cs đến SubmitTaskAsync, kiểm tra AssessmentTasks, AssessmentResponses. Yêu cầu nội dung, khóa bản đã nộp. Tiếp tục tại [CycleService.cs](../../backend/src/TalentHub.API/Services/CycleService.cs). Để chứng minh, dùng fixture đầu vào tương ứng ở [case nghiệp vụ](04_BUSINESS_EDGE_CASES.md) hoặc [sequence](10_FULLSTACK_CODE_FLOW.md), rồi đối chiếu DTO, trạng thái hoặc hàng dữ liệu thay đổi.

### 10. Chuyển tab phiếu

Mở [TaskFormPage.tsx](../../frontend/src/features/tasks/TaskFormPage.tsx) trước. Tìm call hoặc handler của thao tác, sau đó nhìn handler success và error. Chọn phiếu trong bundle; UI áp trạng thái từng phiếu. Theo AssessmentTasksController.cs đến GetMyTasksByParticipantAsync, kiểm tra AssessmentTasks. Tải bundle theo participant và evaluator. Tiếp tục tại [CycleService.cs](../../backend/src/TalentHub.API/Services/CycleService.cs). Để chứng minh, dùng fixture đầu vào tương ứng ở [case nghiệp vụ](04_BUSINESS_EDGE_CASES.md) hoặc [sequence](10_FULLSTACK_CODE_FLOW.md), rồi đối chiếu DTO, trạng thái hoặc hàng dữ liệu thay đổi.

### 11. Thay người chấm

Mở [CycleProgressPage.tsx](../../frontend/src/features/cycles/CycleProgressPage.tsx) trước. Tìm call hoặc handler của thao tác, sau đó nhìn handler success và error. Nhập lý do rồi tải tiến độ. Theo AssessmentTasksController.cs đến ReplaceTaskEvaluatorAsync, kiểm tra AssessmentTasks. Tạo phiếu kế nhiệm và đánh dấu gốc Superseded. Tiếp tục tại [CycleService.cs](../../backend/src/TalentHub.API/Services/CycleService.cs). Để chứng minh, dùng fixture đầu vào tương ứng ở [case nghiệp vụ](04_BUSINESS_EDGE_CASES.md) hoặc [sequence](10_FULLSTACK_CODE_FLOW.md), rồi đối chiếu DTO, trạng thái hoặc hàng dữ liệu thay đổi.

### 12. Tổng hợp

Mở [CycleProgressPage.tsx](../../frontend/src/features/cycles/CycleProgressPage.tsx) trước. Tìm call hoặc handler của thao tác, sau đó nhìn handler success và error. Refetch tiến độ và trạng thái kỳ. Theo CyclesController.cs đến StartReviewAsync, kiểm tra AssessmentResults, AssessmentTasks. Expire phiếu còn tồn và gọi calculator V1 hoặc V2. Tiếp tục tại [CycleService.cs](../../backend/src/TalentHub.API/Services/CycleService.cs). Để chứng minh, dùng fixture đầu vào tương ứng ở [case nghiệp vụ](04_BUSINESS_EDGE_CASES.md) hoặc [sequence](10_FULLSTACK_CODE_FLOW.md), rồi đối chiếu DTO, trạng thái hoặc hàng dữ liệu thay đổi.

### 13. Calibration

Mở [ResultReviewPage.tsx](../../frontend/src/features/results/ResultReviewPage.tsx) trước. Tìm call hoặc handler của thao tác, sau đó nhìn handler success và error. Form điểm và lý do, refetch detail. Theo ResultsController.cs đến CalibrateAsync, kiểm tra AssessmentResults, CalibrationLogs. Giữ Raw, cập nhật Final, ghi log. Tiếp tục tại [ResultService.cs](../../backend/src/TalentHub.API/Services/ResultService.cs). Để chứng minh, dùng fixture đầu vào tương ứng ở [case nghiệp vụ](04_BUSINESS_EDGE_CASES.md) hoặc [sequence](10_FULLSTACK_CODE_FLOW.md), rồi đối chiếu DTO, trạng thái hoặc hàng dữ liệu thay đổi.

### 14. Duyệt cá nhân

Mở [ResultReviewPage.tsx](../../frontend/src/features/results/ResultReviewPage.tsx) trước. Tìm call hoặc handler của thao tác, sau đó nhìn handler success và error. Hiển thị trạng thái duyệt. Theo ResultsController.cs đến ApproveResultAsync, kiểm tra AssessmentResults. Kiểm tra Head khác chủ kết quả, bắt buộc summary. Tiếp tục tại [ResultService.cs](../../backend/src/TalentHub.API/Services/ResultService.cs). Để chứng minh, dùng fixture đầu vào tương ứng ở [case nghiệp vụ](04_BUSINESS_EDGE_CASES.md) hoặc [sequence](10_FULLSTACK_CODE_FLOW.md), rồi đối chiếu DTO, trạng thái hoặc hàng dữ liệu thay đổi.

### 15. Công bố

Mở [CycleProgressPage.tsx](../../frontend/src/features/cycles/CycleProgressPage.tsx) trước. Tìm call hoặc handler của thao tác, sau đó nhìn handler success và error. Cập nhật trạng thái rồi xem qua tài khoản nhân viên. Theo ResultsController.cs đến PublishCycleAsync, kiểm tra AssessmentCycles. Chỉ Approved mới đi Published. Tiếp tục tại [ResultService.cs](../../backend/src/TalentHub.API/Services/ResultService.cs). Để chứng minh, dùng fixture đầu vào tương ứng ở [case nghiệp vụ](04_BUSINESS_EDGE_CASES.md) hoặc [sequence](10_FULLSTACK_CODE_FLOW.md), rồi đối chiếu DTO, trạng thái hoặc hàng dữ liệu thay đổi.

### 16. Đổi kỳ tracking

Mở [EmployeeTrackingView.tsx](../../frontend/src/features/employees/EmployeeTrackingView.tsx) trước. Tìm call hoặc handler của thao tác, sau đó nhìn handler success và error. cycleId thay đổi làm query đọc dữ liệu kỳ tương ứng. Theo EmployeesController.cs đến GetTrackingAsync, kiểm tra AssessmentResults, CycleParticipants. Lọc quyền đối tượng và trạng thái công bố. Tiếp tục tại [EmployeeService.cs](../../backend/src/TalentHub.API/Services/EmployeeService.cs). Để chứng minh, dùng fixture đầu vào tương ứng ở [case nghiệp vụ](04_BUSINESS_EDGE_CASES.md) hoặc [sequence](10_FULLSTACK_CODE_FLOW.md), rồi đối chiếu DTO, trạng thái hoặc hàng dữ liệu thay đổi.

### 17. Ma trận 9-Box

Mở [NineBoxPage.tsx](../../frontend/src/features/results/NineBoxPage.tsx) trước. Tìm call hoặc handler của thao tác, sau đó nhìn handler success và error. Vẽ ô từ kết quả API và bộ lọc. Theo ResultsController.cs đến GetNineBoxAsync, kiểm tra AssessmentResults. Dùng kết quả đã lưu; trả dữ liệu theo query. Tiếp tục tại [ResultService.cs](../../backend/src/TalentHub.API/Services/ResultService.cs). Để chứng minh, dùng fixture đầu vào tương ứng ở [case nghiệp vụ](04_BUSINESS_EDGE_CASES.md) hoặc [sequence](10_FULLSTACK_CODE_FLOW.md), rồi đối chiếu DTO, trạng thái hoặc hàng dữ liệu thay đổi.

### 18. Kích hoạt IDP

Mở [PlanDetailPage.tsx](../../frontend/src/features/idp/PlanDetailPage.tsx) trước. Tìm call hoặc handler của thao tác, sau đó nhìn handler success và error. Mutation tải lại plan. Theo IdpController.cs đến ActivateAsync, kiểm tra DevelopmentPlans, DevelopmentGoals. Tạo goal từ item và ghi Active. Tiếp tục tại [IdpService.cs](../../backend/src/TalentHub.API/Services/IdpService.cs). Để chứng minh, dùng fixture đầu vào tương ứng ở [case nghiệp vụ](04_BUSINESS_EDGE_CASES.md) hoặc [sequence](10_FULLSTACK_CODE_FLOW.md), rồi đối chiếu DTO, trạng thái hoặc hàng dữ liệu thay đổi.

### 19. Tổng Allocation

Mở [ProjectService.cs · EnsureProjectAssignmentInvariantsAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L878) dòng 878 trước. Tìm `EnsureProjectAssignmentInvariantsAsync` và đọc từ định nghĩa. Giải thích tổng theo phần giao và thử 70% + 40%. Tiếp tục tại [ProjectAndMentoringTests.cs](../../backend/tests/IntegrationTests/ProjectAndMentoringTests.cs). Để chứng minh, dùng fixture đầu vào tương ứng ở [case nghiệp vụ](04_BUSINESS_EDGE_CASES.md) hoặc [sequence](10_FULLSTACK_CODE_FLOW.md), rồi đối chiếu DTO, trạng thái hoặc hàng dữ liệu thay đổi.

### 20. Chặn chu trình Mentor

Mở [MentoringService.cs · EnsureNoMenteeOverlapAndNoCycleAsync](../../backend/src/TalentHub.API/Services/MentoringService.cs#L273) dòng 273 trước. Tìm `EnsureNoMenteeOverlapAndNoCycleAsync` và đọc từ định nghĩa. Giải thích vì sao phải mang phần giao qua từng cạnh. Tiếp tục tại [ProjectAndMentoringTests.cs](../../backend/tests/IntegrationTests/ProjectAndMentoringTests.cs). Để chứng minh, dùng fixture đầu vào tương ứng ở [case nghiệp vụ](04_BUSINESS_EDGE_CASES.md) hoặc [sequence](10_FULLSTACK_CODE_FLOW.md), rồi đối chiếu DTO, trạng thái hoặc hàng dữ liệu thay đổi.

### 21. Chống tự chấm

Mở [CycleService.cs · GenerateProjectEvaluatorTasks](../../backend/src/TalentHub.API/Services/CycleService.cs#L1575) dòng 1575 trước. Tìm `GenerateProjectEvaluatorTasks` và đọc từ định nghĩa. Chỉ guard loại evaluator trùng người được đánh giá. Tiếp tục tại [MultiRoleAssessmentTests.cs](../../backend/tests/IntegrationTests/MultiRoleAssessmentTests.cs). Để chứng minh, dùng fixture đầu vào tương ứng ở [case nghiệp vụ](04_BUSINESS_EDGE_CASES.md) hoặc [sequence](10_FULLSTACK_CODE_FLOW.md), rồi đối chiếu DTO, trạng thái hoặc hàng dữ liệu thay đổi.

### 22. Công thức Performance

Mở [ScoringCalculator.cs · public static ParticipantScoreCalculationV2](../../backend/src/TalentHub.API/Services/ScoringCalculator.cs#L240) dòng 240 trước. Tìm `public static ParticipantScoreCalculationV2` và đọc từ định nghĩa. Theo segment, phần giao Member, effort và coverage tổng. Tiếp tục tại [ScoringCalculatorV2Tests.cs](../../backend/tests/UnitTests/ScoringCalculatorV2Tests.cs). Để chứng minh, dùng fixture đầu vào tương ứng ở [case nghiệp vụ](04_BUSINESS_EDGE_CASES.md) hoặc [sequence](10_FULLSTACK_CODE_FLOW.md), rồi đối chiếu DTO, trạng thái hoặc hàng dữ liệu thay đổi.

### 23. Công thức Potential

Mở [ScoringCalculator.cs · submittedMentorDays](../../backend/src/TalentHub.API/Services/ScoringCalculator.cs#L401) dòng 401 trước. Tìm `submittedMentorDays` và đọc từ định nghĩa. Theo SubmittedDays và mẫu số EligibleDays. Tiếp tục tại [ScoringCalculatorV2Tests.cs](../../backend/tests/UnitTests/ScoringCalculatorV2Tests.cs). Để chứng minh, dùng fixture đầu vào tương ứng ở [case nghiệp vụ](04_BUSINESS_EDGE_CASES.md) hoặc [sequence](10_FULLSTACK_CODE_FLOW.md), rồi đối chiếu DTO, trạng thái hoặc hàng dữ liệu thay đổi.

### 24. Chỉ số 9-Box

Mở [ScoringCalculator.cs · public static int ComputeBox](../../backend/src/TalentHub.API/Services/ScoringCalculator.cs#L474) dòng 474 trước. Tìm `public static int ComputeBox` và đọc từ định nghĩa. Giải thích hai ngưỡng và thứ tự trục. Tiếp tục tại [ScoringCalculatorTests.cs](../../backend/tests/UnitTests/ScoringCalculatorTests.cs). Để chứng minh, dùng fixture đầu vào tương ứng ở [case nghiệp vụ](04_BUSINESS_EDGE_CASES.md) hoặc [sequence](10_FULLSTACK_CODE_FLOW.md), rồi đối chiếu DTO, trạng thái hoặc hàng dữ liệu thay đổi.

### 25. Chống xung đột

Mở [CommonDtos.cs · VerifyIfMatch](../../backend/src/TalentHub.API/DTOs/CommonDtos.cs#L54) dòng 54 trước. Tìm `VerifyIfMatch` và đọc từ định nghĩa. Đọc 428 và 412, sau đó xem IsRowVersion. Tiếp tục tại [AppDbContext.cs](../../backend/src/TalentHub.API/Data/AppDbContext.cs). Để chứng minh, dùng fixture đầu vào tương ứng ở [case nghiệp vụ](04_BUSINESS_EDGE_CASES.md) hoặc [sequence](10_FULLSTACK_CODE_FLOW.md), rồi đối chiếu DTO, trạng thái hoặc hàng dữ liệu thay đổi.

### 26. Giữ lịch sử

Mở [ResultService.cs · ApprovalSnapshotJson =](../../backend/src/TalentHub.API/Services/ResultService.cs#L385) dòng 385 trước. Tìm `ApprovalSnapshotJson =` và đọc từ định nghĩa. Chỉ thời điểm chốt dữ liệu Open và Approve. Tiếp tục tại [CycleService.cs](../../backend/src/TalentHub.API/Services/CycleService.cs). Để chứng minh, dùng fixture đầu vào tương ứng ở [case nghiệp vụ](04_BUSINESS_EDGE_CASES.md) hoặc [sequence](10_FULLSTACK_CODE_FLOW.md), rồi đối chiếu DTO, trạng thái hoặc hàng dữ liệu thay đổi.

### 27. Chống trùng phiếu

Mở [AppDbContext.cs · x.ParticipantId, x.Source, x.AssignmentKey](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L418) dòng 418 trước. Tìm `x.ParticipantId, x.Source, x.AssignmentKey` và đọc từ định nghĩa. Đọc unique filter rồi theo luồng supersede. Tiếp tục tại [CycleService.cs](../../backend/src/TalentHub.API/Services/CycleService.cs). Để chứng minh, dùng fixture đầu vào tương ứng ở [case nghiệp vụ](04_BUSINESS_EDGE_CASES.md) hoặc [sequence](10_FULLSTACK_CODE_FLOW.md), rồi đối chiếu DTO, trạng thái hoặc hàng dữ liệu thay đổi.

### 28. Route bảo vệ

Mở [ProtectedRoute.tsx · function ProtectedRoute](../../frontend/src/app/ProtectedRoute.tsx#L13) dòng 13 trước. Tìm `function ProtectedRoute` và đọc từ định nghĩa. Chỉ nhánh chuyển trang, rồi mở guard backend. Tiếp tục tại [App.tsx](../../frontend/src/app/App.tsx). Để chứng minh, dùng fixture đầu vào tương ứng ở [case nghiệp vụ](04_BUSINESS_EDGE_CASES.md) hoặc [sequence](10_FULLSTACK_CODE_FLOW.md), rồi đối chiếu DTO, trạng thái hoặc hàng dữ liệu thay đổi.

### 29. Menu theo workspace

Mở [MainLayout.tsx · function MainLayout](../../frontend/src/app/MainLayout.tsx#L29) dòng 29 trước. Tìm `function MainLayout` và đọc từ định nghĩa. Tìm chỗ chọn menu theo roles và scope. Tiếp tục tại [workspaceAccess.ts](../../frontend/src/app/workspaceAccess.ts). Để chứng minh, dùng fixture đầu vào tương ứng ở [case nghiệp vụ](04_BUSINESS_EDGE_CASES.md) hoặc [sequence](10_FULLSTACK_CODE_FLOW.md), rồi đối chiếu DTO, trạng thái hoặc hàng dữ liệu thay đổi.

### 30. Thêm Allocation qua migration

Mở [20261212175557_AddMultiRoleAllocationAndHeadAssessment.cs · protected override void Up](../../backend/src/TalentHub.API/Data/Migrations/20261212175557_AddMultiRoleAllocationAndHeadAssessment.cs#L12) dòng 12 trước. Tìm `protected override void Up` và đọc từ định nghĩa. Đối chiếu Up với mapping và xử lý dữ liệu cũ. Tiếp tục tại [AppDbContext.cs](../../backend/src/TalentHub.API/Data/AppDbContext.cs). Để chứng minh, dùng fixture đầu vào tương ứng ở [case nghiệp vụ](04_BUSINESS_EDGE_CASES.md) hoặc [sequence](10_FULLSTACK_CODE_FLOW.md), rồi đối chiếu DTO, trạng thái hoặc hàng dữ liệu thay đổi.


## Bài thay đổi giả lập

Các đoạn dưới là mã mẫu hoặc biểu thức thay thế tại điểm được chỉ ra. Khi thực hành, dùng một bản sao và ghép các biến cục bộ theo method đang mở, sau đó build và kiểm tra fixture. Phạm vi Backend dùng `dotnet build backend/TalentHub.sln`; Frontend dùng `npm run typecheck` tại `frontend`.

### Bài 1. Thêm trường hồ sơ tùy chọn

**Điểm sửa và phạm vi.** [Employee.cs](../../backend/src/TalentHub.API/Models/Employee.cs). DepartmentNote qua entity, DTO, mapping/migration, form.

```csharp
public string? DepartmentNote { get; set; }
```

**Kiểm tra.** Tạo nhân viên cũ và mới, kiểm tra null round-trip. **Lỗi thường gặp.** Quên mapping chiều đọc.

### Bài 2. Giới hạn chiều dài input mới

**Điểm sửa và phạm vi.** [EmployeeService.cs](../../backend/src/TalentHub.API/Services/EmployeeService.cs). Service, DTO, form và max length DB.

```csharp
if (note?.Length > 120) throw AppException.Validation("departmentNote", "Tối đa 120 ký tự.");
```

**Kiểm tra.** Gửi 120 và 121 ký tự. **Lỗi thường gặp.** Frontend và backend khác ngưỡng.

### Bài 3. Đổi giới hạn từng Allocation

**Điểm sửa và phạm vi.** [ProjectService.cs](../../backend/src/TalentHub.API/Services/ProjectService.cs). ValidateAllocationPercent, check DB và ô nhập.

```csharp
if (allocationPercent is < 1 or > 80) throw AppException.Validation(fieldName, "Allocation từ 1 đến 80.");
```

**Kiểm tra.** Thử 80 và 81; kiểm tra dữ liệu cũ trước migration. **Lỗi thường gặp.** Đồng nhất giới hạn từng hàng với tổng 100.

### Bài 4. Đổi Coverage riêng cho kỳ tương lai

**Điểm sửa và phạm vi.** [ScoringCalculator.cs](../../backend/src/TalentHub.API/Services/ScoringCalculator.cs). Tham số hoặc scoring version mới, test, DTO nếu cần.

```csharp
const decimal futureCoverage = 0.75m;
```

**Kiểm tra.** Fixture 74% và 75% trên kỳ mới, replay kỳ cũ. **Lỗi thường gặp.** Sửa trực tiếp hằng dùng chung của V1/V2.

### Bài 5. Đổi ngưỡng High cho phiên bản mới

**Điểm sửa và phạm vi.** [ScoringCalculator.cs](../../backend/src/TalentHub.API/Services/ScoringCalculator.cs). Calculator, phiên bản snapshot, legend UI.

```csharp
if (score < highThreshold) return 1;
```

**Kiểm tra.** Thử 3.74, 3.75 và ngưỡng mới. **Lỗi thường gặp.** Đổi legend mà giữ công thức cũ.

### Bài 6. Bộ lọc mã dự án

**Điểm sửa và phạm vi.** [ProjectsPage.tsx](../../frontend/src/features/projects/ProjectsPage.tsx). State bộ lọc, query key và endpoint khi cần.

```tsx
const [codeFilter, setCodeFilter] = useState('');
```

**Kiểm tra.** Thử đổi từ PRJ-A sang PRJ-B rồi xóa lọc. **Lỗi thường gặp.** Lọc client chỉ trên một trang dữ liệu.

### Bài 7. API tìm mã dự án chính xác

**Điểm sửa và phạm vi.** [ProjectService.cs](../../backend/src/TalentHub.API/Services/ProjectService.cs). DTO query, controller và truy vấn EF.

```csharp
query = query.Where(p => p.NormalizedCode == normalizedCode);
```

**Kiểm tra.** Gọi với mã viết thường và mã thiếu. **Lỗi thường gặp.** Bỏ chuẩn hóa hoặc materialize quá sớm.

### Bài 8. Thêm cột mã nhân viên

**Điểm sửa và phạm vi.** [EmployeesPage.tsx](../../frontend/src/features/employees/EmployeesPage.tsx). Chỉ table nếu DTO đã có code.

```tsx
{ title: 'Mã nhân viên', dataIndex: 'code', key: 'code' }
```

**Kiểm tra.** Kiểm tra màn hẹp và sort nếu khai báo. **Lỗi thường gặp.** Dùng dataIndex khác JSON.

### Bài 9. Đổi quyền cập nhật giả lập

**Điểm sửa và phạm vi.** [ProjectService.cs](../../backend/src/TalentHub.API/Services/ProjectService.cs). Guard service và visibility giao diện.

```csharp
if (!_currentUser.IsHrbp) throw AppException.Forbidden();
```

**Kiểm tra.** Thử HRBP và Employee trên DB thử. **Lỗi thường gặp.** Chỉ ẩn nút.

### Bài 10. Thêm tiêu chí Draft qua API

**Điểm sửa và phạm vi.** [CycleService.cs](../../backend/src/TalentHub.API/Services/CycleService.cs). Rubric đủ mức, weight, form template.

```csharp
var weightSum = req.Criteria.Sum(x => x.Weight);
```

**Kiểm tra.** Thêm một tiêu chí rồi cân tổng 1, kiểm thử Draft/Open. **Lỗi thường gặp.** Quên mô tả mức 5.

### Bài 11. Đổi thông báo xung đột

**Điểm sửa và phạm vi.** [CycleService.cs](../../backend/src/TalentHub.API/Services/CycleService.cs). Thông báo AppException và i18n nếu UI ánh xạ code.

```csharp
throw AppException.Conflict("CYCLE_NOT_DRAFT", "Kỳ đã khóa biểu mẫu.");
```

**Kiểm tra.** Gửi action ở Open và đối chiếu mã lỗi. **Lỗi thường gặp.** Đổi machine code làm UI vỡ.

### Bài 12. Thêm trạng thái trình bày

**Điểm sửa và phạm vi.** [WorkspaceStatusPill.tsx](../../frontend/src/shared/components/WorkspaceStatusPill.tsx). Nhãn và style phía FE.

```tsx
const label = isExpired ? 'Đã hết hạn' : statusLabel;
```

**Kiểm tra.** Mở các dòng Pending và Expired. **Lỗi thường gặp.** Tự thêm enum DB cho nhãn suy ra.

### Bài 13. Test tham gia 29/30

**Điểm sửa và phạm vi.** [ScoringCalculatorV2Tests.cs](../../backend/tests/UnitTests/ScoringCalculatorV2Tests.cs). Test đơn vị và fixture effort.

```csharp
Assert.False(calc.IsSufficient);
```

**Kiểm tra.** Chạy unit cho 29 ngày rồi thêm mốc 30 ngày. **Lỗi thường gặp.** Mentor coverage thiếu làm test đi sai nhánh.

### Bài 14. Sửa mẫu số hiển thị coverage

**Điểm sửa và phạm vi.** [ScoringCalculator.cs](../../backend/src/TalentHub.API/Services/ScoringCalculator.cs). Tách tỷ số display, DTO và UI; giữ nguyên business gate nếu yêu cầu sửa nhãn.

```csharp
var displayCoverage = expected > 0 ? submitted / expected : 0m;
```

**Kiểm tra.** Quan sát trường hợp expected 0 và 100. **Lỗi thường gặp.** Dùng số phiếu thay effort.

### Bài 15. Xử lý mạng lỗi ở form

**Điểm sửa và phạm vi.** [TaskFormPage.tsx](../../frontend/src/features/tasks/TaskFormPage.tsx). Mutation onError và thông báo, giữ nội dung form.

```tsx
onError: (error: Error) => message.error(error.message)
```

**Kiểm tra.** Mô phỏng request thất bại rồi thử lại. **Lỗi thường gặp.** Reset form trước khi ghi thành công.

### Bài 16. Thêm lọc kỳ ở danh bạ Head

**Điểm sửa và phạm vi.** [HeadEmployeeDirectory.tsx](../../frontend/src/features/employees/HeadEmployeeDirectory.tsx). Selector, query key và tracking API khi cần.

```tsx
queryKey: ['employee-tracking', employeeId, cycleId]
```

**Kiểm tra.** Đổi hai kỳ có kết quả khác nhau. **Lỗi thường gặp.** Dùng key chỉ có employeeId.

### Bài 17. Đổi tối thiểu số ngày đủ điều kiện

**Điểm sửa và phạm vi.** [CycleService.cs](../../backend/src/TalentHub.API/Services/CycleService.cs). MinEmployedDays và case kiểm thử.

```csharp
public const int MinEmployedDays = 45;
```

**Kiểm tra.** Thêm người có 44, 45 ngày vào kỳ mới. **Lỗi thường gặp.** Nhầm EligibleDays với ObservedDays của dự án.

### Bài 18. Thêm cột coverage trong tiến độ

**Điểm sửa và phạm vi.** [CycleProgressPage.tsx](../../frontend/src/features/cycles/CycleProgressPage.tsx). Đọc DTO và component HRBP đang render.

```tsx
const display = coverage == null ? '—' : formatPercent(coverage);
```

**Kiểm tra.** Kiểm trường null và 0. **Lỗi thường gặp.** Đổi tiêu chí đủ dữ liệu để phục vụ cột.

### Bài 19. Giới hạn lý do thay evaluator

**Điểm sửa và phạm vi.** [CycleService.cs](../../backend/src/TalentHub.API/Services/CycleService.cs). Validation ở ReplaceTaskEvaluatorAsync, form và test.

```csharp
if (reason.Length > 500) throw AppException.Validation("reason", "Tối đa 500 ký tự.");
```

**Kiểm tra.** Thử 500 và 501 ký tự. **Lỗi thường gặp.** Đếm trước trim khác form.

### Bài 20. Hiển thị V1/V2 trên header kỳ

**Điểm sửa và phạm vi.** [CycleProgressPage.tsx](../../frontend/src/features/cycles/CycleProgressPage.tsx). DTO scoringVersion, kiểu TS và nhãn giao diện.

```tsx
const label = scoringVersion === 2 ? 'Scoring V2' : 'Scoring V1';
```

**Kiểm tra.** So kỳ seed và kỳ mới. **Lỗi thường gặp.** Suy version từ tên kỳ.
