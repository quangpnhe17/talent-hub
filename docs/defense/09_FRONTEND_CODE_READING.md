# Hướng đọc Frontend

1. `index.html` tải `main.tsx`. Mở [main.tsx](../../frontend/src/main.tsx), [App.tsx](../../frontend/src/app/App.tsx), [package.json](../../frontend/package.json) và [vite.config.ts](../../frontend/vite.config.ts). Theo root render và provider của Query, theme, i18n, router, auth; xem cấu hình TS trong thư mục frontend. Theme ở [workspaceTheme.ts](../../frontend/src/app/workspaceTheme.ts).
2. `app/` điều phối session, route và shell. `features/` gom page và UI theo nghiệp vụ. `shared/` chứa component chung, kiểu API, hook, nhãn và HTTP client. Sửa tương tác UI ở feature; sửa tính hợp lệ ở backend.
3. [ProtectedRoute.tsx](../../frontend/src/app/ProtectedRoute.tsx) kiểm tra session/role và điều hướng. [workspaceAccess.ts](../../frontend/src/app/workspaceAccess.ts) và [MainLayout.tsx](../../frontend/src/app/MainLayout.tsx) điều phối workspace và mục menu. [AuthContext.tsx](../../frontend/src/app/AuthContext.tsx) khởi tạo và làm mới session. [http.ts](../../frontend/src/shared/api/http.ts) giữ access token trong bộ nhớ, gắn Bearer, xử lý làm mới và retry khi phù hợp. API thực thi quyền ngay cả khi request đến từ client khác.
4. Tại EmployeesPage, đọc form và handler → mutation → API → invalidation → query mới → render. Query Key mô tả phạm vi danh sách; khác bộ lọc có thể khác cache. Props chuyển dữ liệu từ cha, state giữ giá trị tương tác, effect đồng bộ khi phụ thuộc đổi, memo giữ kết quả tính cho cùng inputs. Ant Design Form quản lý trường và lỗi. Đọc nhánh loading/error/empty theo từng component, rồi nhánh success của mutation. [10_FULLSTACK_CODE_FLOW](10_FULLSTACK_CODE_FLOW.md).

## Màn hình và điểm đọc

### EmployeesPage

`/employees` · CRUD hồ sơ và thao tác trạng thái. [EmployeesPage.tsx](../../frontend/src/features/employees/EmployeesPage.tsx)

- Query key khai báo tại đây `['employees']`, `['users']`.
- API trực tiếp `/employees/${editing.id}`, `/employees`, `/employees/${emp.id}/${action}`, `/employees/${row.id}`.
- State cục bộ `modalOpen`, `editing`.
- Thành phần liên quan `@/shared/components/useWorkspaceFeedback`.

### HeadEmployeeDirectory

`/employees` · Danh bạ dành cho Head. [HeadEmployeeDirectory.tsx](../../frontend/src/features/employees/HeadEmployeeDirectory.tsx)

- Query key khai báo tại đây `['employees', 'head-directory', query]`, `['head-directory-projects']`.
- API trực tiếp xem component gọi hoặc dữ liệu truyền qua props.
- State cục bộ xem props và hook trong component.
- Thành phần liên quan `@/shared/components/WorkspaceAvatar`.

### EmployeeDetailPage

`/employees/:id` · Chi tiết hồ sơ. [EmployeeDetailPage.tsx](../../frontend/src/features/employees/EmployeeDetailPage.tsx)

- Query key khai báo tại đây xem component cha/con hoặc key động.
- API trực tiếp xem component gọi hoặc dữ liệu truyền qua props.
- State cục bộ xem props và hook trong component.
- Thành phần liên quan xem import ngay đầu tệp.

### EmployeeTrackingView

`/employees/:id` · Chọn kỳ và đọc breakdown, lịch sử, mục tiêu. [EmployeeTrackingView.tsx](../../frontend/src/features/employees/EmployeeTrackingView.tsx)

- Query key khai báo tại đây `['employee-tracking', employeeId, selectedCycleId ?? 'latest']`, `['employee-tracking']`.
- API trực tiếp `/employees/${employeeId}/tracking${qs}`, `/results/${result.id}/${action}`.
- State cục bộ `selectedCycleId`, `activeTab`.
- Thành phần liên quan `@/shared/components/useWorkspaceFeedback`, `@/shared/components/WorkspaceAvatar`, `@/shared/components/WorkspacePageHeader`, `@/shared/components/WorkspaceQueryError`, `@/shared/components/WorkspaceTable`, `@/shared/components/PersonalNineBoxMatrix`, `@/features/results/headReviewUtils`.

### PersonalNineBoxMatrix

`gắn trong màn cá nhân` · Điểm và ô của cá nhân. [PersonalNineBoxMatrix.tsx](../../frontend/src/shared/components/PersonalNineBoxMatrix.tsx)

- Query key khai báo tại đây xem component cha/con hoặc key động.
- API trực tiếp xem component gọi hoặc dữ liệu truyền qua props.
- State cục bộ xem props và hook trong component.
- Thành phần liên quan xem import ngay đầu tệp.

### MainLayout

`/` · Menu và header theo workspace. [MainLayout.tsx](../../frontend/src/app/MainLayout.tsx)

- Query key khai báo tại đây `['nav-cycles']`.
- API trực tiếp xem component gọi hoặc dữ liệu truyền qua props.
- State cục bộ `menuOpen`, `collapsed`, `passwordOpen`, `saving`, `openKeys`.
- Thành phần liên quan `@/shared/components/useWorkspaceFeedback`, `@/shared/components/AppLogo`.

### DashboardPage

`/` · Dashboard theo tài khoản. [DashboardPage.tsx](../../frontend/src/features/dashboard/DashboardPage.tsx)

- Query key khai báo tại đây `['dashboard', selectedCycleId ?? 'default']`.
- API trực tiếp xem component gọi hoặc dữ liệu truyền qua props.
- State cục bộ `selectedCycleId`.
- Thành phần liên quan `@/shared/components/WorkspacePageHeader`, `@/shared/components/WorkspaceQueryError`, `@/shared/components/WorkspaceMetricCard`.

### HeadDashboard

`/` · Chỉ số và việc cần xử lý của Head. [HeadDashboard.tsx](../../frontend/src/features/dashboard/HeadDashboard.tsx)

- Query key khai báo tại đây xem component cha/con hoặc key động.
- API trực tiếp xem component gọi hoặc dữ liệu truyền qua props.
- State cục bộ xem props và hook trong component.
- Thành phần liên quan xem import ngay đầu tệp.

### HrbpDashboard

`/` · Tiến độ vận hành cho HRBP. [HrbpDashboard.tsx](../../frontend/src/features/dashboard/HrbpDashboard.tsx)

- Query key khai báo tại đây `['hrbp-dashboard-projects']`, `['hrbp-dashboard-mentoring']`, `['hrbp-dashboard-cycles']`.
- API trực tiếp xem component gọi hoặc dữ liệu truyền qua props.
- State cục bộ xem props và hook trong component.
- Thành phần liên quan xem import ngay đầu tệp.

### ProjectDetailPage

`/projects/:id` · Quản lý phân công và chuyển vai trò. [ProjectDetailPage.tsx](../../frontend/src/features/projects/ProjectDetailPage.tsx)

- Query key khai báo tại đây `['project', id]`, `['employees-active-select']`, `['emp-alloc-summary', selectedAddEmpId]`, `['projects']`.
- API trực tiếp `/projects/${id}`, `/employees/${selectedAddEmpId}/allocation-summary`, `/projects/${id}/assignments`, `/projects/${id}/assignments/replace-role`, `/project-assignments/${changeTarget.id}/change`, `/projects/${id}/head-assignments/replace`, `/projects/${id}/head-assignments`, `/project-assignments/${endTarget.id}/end`.
- State cục bộ `addOpen`, `replaceOpen`, `manualEndTarget`, `changeTarget`, `headOpen`.
- Thành phần liên quan `@/shared/components/WorkspaceQueryError`, `@/shared/components/WorkspacePageHeader`, `@/shared/components/WorkspaceAvatar`, `@/shared/components/WorkspaceTable`, `@/shared/components/useWorkspaceFeedback`.

### MentoringPage

`/mentoring` · Danh sách cặp mentoring. [MentoringPage.tsx](../../frontend/src/features/mentoring/MentoringPage.tsx)

- Query key khai báo tại đây `['mentor-assignments', { activeOnly, page }]`, `['employees-active-select']`, `['mentor-assignments']`.
- API trực tiếp `/mentor-assignments`, `/mentor-assignments/${replaceTarget.id}/replace`, `/mentor-assignments/${endTarget.id}/end`.
- State cục bộ `createOpen`, `replaceTarget`, `endTarget`.
- Thành phần liên quan `@/shared/components/WorkspaceTable`, `@/shared/components/WorkspacePageHeader`, `@/shared/components/WorkspaceAvatar`, `@/shared/components/WorkspaceStatusPill`, `@/shared/components/useWorkspaceFeedback`.

### MentoringDetailPage

`/mentoring/:id` · Chi tiết quan hệ và feedback. [MentoringDetailPage.tsx](../../frontend/src/features/mentoring/MentoringDetailPage.tsx)

- Query key khai báo tại đây `['mentor-assignment', id]`.
- API trực tiếp `/mentor-assignments/${id}`, `/feedbacks`.
- State cục bộ xem props và hook trong component.
- Thành phần liên quan `@/shared/components/WorkspaceQueryError`, `@/shared/components/WorkspacePageHeader`, `@/shared/components/useWorkspaceFeedback`, `@/shared/components/WorkspaceTable`.

### CycleSetupPage

`/cycles/:id/setup` · Chỉnh kỳ và mở preview. [CycleSetupPage.tsx](../../frontend/src/features/cycles/CycleSetupPage.tsx)

- Query key khai báo tại đây `['cycle', id]`, `['cycle-preview', id]`, `['employees-active-select']`, `['cycles']`.
- API trực tiếp `/cycles/${id}`, `/cycles/${id}/preview`, `/cycles/${id}/participants`, `/cycles/${id}/participants/${participantId}`, `/cycles/${id}/participants/${excludeTarget.id}/exclude`, `/cycles/${id}/open`.
- State cục bộ `step`, `addOpen`, `selectedEmpIds`, `excludeTarget`.
- Thành phần liên quan `@/shared/components/WorkspaceQueryError`, `@/shared/components/WorkspaceMetricCard`, `@/shared/components/useWorkspaceFeedback`, `@/shared/components/WorkspaceTable`.

### CycleProgressPage

`/cycles/:id/progress` · Tiến độ và ngoại lệ. [CycleProgressPage.tsx](../../frontend/src/features/cycles/CycleProgressPage.tsx)

- Query key khai báo tại đây `['cycle-progress', id]`, `['employees-active-select']`, `['cycles']`.
- API trực tiếp `/cycles/${id}/progress`, `/assessment-tasks/${replaceTarget.id}/replace`, `/assessment-tasks/${waiveTarget.id}/waive`, `/cycles/${id}/start-review`.
- State cục bộ `replaceTarget`, `waiveTarget`.
- Thành phần liên quan `@/shared/components/WorkspaceQueryError`, `@/shared/components/useWorkspaceFeedback`.

### MyTasksPage

`/tasks` · Gom phiếu được giao theo participant. [MyTasksPage.tsx](../../frontend/src/features/tasks/MyTasksPage.tsx)

- Query key khai báo tại đây `['my-tasks-grouped', { source, status }]`.
- API trực tiếp `/assessment-tasks/my-grouped${q ? `.
- State cục bộ xem props và hook trong component.
- Thành phần liên quan `@/shared/components/WorkspacePageHeader`, `@/shared/components/WorkspaceTable`.

### TaskFormPage

`/tasks/:id hoặc /tasks/participant/:participantId` · Chọn phiếu, lưu nháp và nộp. [TaskFormPage.tsx](../../frontend/src/features/tasks/TaskFormPage.tsx)

- Query key khai báo tại đây `['task', id]`, `['participant-tasks-bundle', resolvedParticipantId]`, `['my-tasks-grouped']`, `['my-tasks']`, `['task', task.id]`.
- API trực tiếp `/assessment-tasks/${id}`, `/assessment-tasks/by-participant/${resolvedParticipantId}`, `/assessment-tasks/${task.id}/response`, `/assessment-tasks/${task.id}/submit`.
- State cục bộ `activeTaskId`, `scores`, `comment`, `evidenceLinksText`.
- Thành phần liên quan `@/shared/components/WorkspaceQueryError`, `@/shared/components/WorkspacePageHeader`, `@/shared/components/useWorkspaceFeedback`.

### ResultReviewPage

`/results/:id/review` · Rà soát và calibration. [ResultReviewPage.tsx](../../frontend/src/features/results/ResultReviewPage.tsx)

- Query key khai báo tại đây `['result', id]`.
- API trực tiếp `/results/${id}`.
- State cục bộ xem props và hook trong component.
- Thành phần liên quan `@/shared/components/WorkspacePageHeader`, `@/shared/components/WorkspaceQueryError`.

### HeadCycleReview

`/cycles/:id/results` · Bảng rà soát kỳ cho Head. [HeadCycleReview.tsx](../../frontend/src/features/results/HeadCycleReview.tsx)

- Query key khai báo tại đây `['dashboard', 'default']`.
- API trực tiếp `/dashboard`, `/results/${row.id}/approve`.
- State cục bộ `tab`, `search`, `grade`, `focusedId`, `checkedIds`, `page`, `pageSize`.
- Thành phần liên quan `@/shared/components/useWorkspaceFeedback`, `@/shared/components/WorkspaceAvatar`.

### NineBoxPage

`/cycles/:id/nine-box` · Ma trận và bộ lọc. [NineBoxPage.tsx](../../frontend/src/features/results/NineBoxPage.tsx)

- Query key khai báo tại đây `['nine-box', id, { projectId, grade }]`, `['projects-filter']`, `['cycles-all-report']`, `['nine-box', previousCycle?.id, { projectId, grade }]`.
- API trực tiếp `/cycles/${cycleId}/nine-box?${filters}`.
- State cục bộ `projectId`, `grade`, `selectedCell`, `showInsufficient`.
- Thành phần liên quan `@/shared/components/WorkspaceQueryError`, `@/shared/components/WorkspaceAvatar`.

### PlansPage

`/plans` · Danh sách IDP. [PlansPage.tsx](../../frontend/src/features/idp/PlansPage.tsx)

- Query key khai báo tại đây `['plans', { statusFilter, page }]`, `['idp-eligible-results']`, `['plans']`.
- API trực tiếp `/development-plans/eligible-results`, `/results/${vals.resultId}/development-plan`.
- State cục bộ `createOpen`.
- Thành phần liên quan `@/shared/components/WorkspaceTable`, `@/shared/components/WorkspacePageHeader`, `@/shared/components/useWorkspaceFeedback`.

### PlanDetailPage

`/plans/:id` · Chỉnh và kích hoạt IDP. [PlanDetailPage.tsx](../../frontend/src/features/idp/PlanDetailPage.tsx)

- Query key khai báo tại đây `['plan', id]`, `['plans']`, `['goals']`.
- API trực tiếp `/development-plans/${id}`, `/development-plans/${id}/activate`, `/development-plans/${id}/replacement-items`, `/development-plans/${id}/replacement-items/${itemId}/confirm`.
- State cục bộ `replaceItemId`.
- Thành phần liên quan `@/shared/components/WorkspaceQueryError`, `@/shared/components/WorkspacePageHeader`, `@/shared/components/WorkspaceTable`, `@/shared/components/useWorkspaceFeedback`.

### GoalDetailPage

`/goals/:id` · Tiến độ, minh chứng và nghiệm thu. [GoalDetailPage.tsx](../../frontend/src/features/goals/GoalDetailPage.tsx)

- Query key khai báo tại đây `['goal', id]`, `['goals']`, `['plans']`.
- API trực tiếp `/goals/${id}`, `/goals/${id}/${action}`, `/goals/${id}/updates`, `/goals/${id}/evidences`, `/goals/${id}/evidences/upload`, `/evidences/${e.id}/download`.
- State cục bộ `reasonModal`, `uploading`.
- Thành phần liên quan `@/shared/components/WorkspaceQueryError`, `@/shared/components/WorkspacePageHeader`, `@/shared/components/useWorkspaceFeedback`.

### MyResultsPage

`xem App.tsx` · Màn hình theo feature. [MyResultsPage.tsx](../../frontend/src/features/results/MyResultsPage.tsx)

- Query key khai báo tại đây xem component cha/con hoặc key động.
- API trực tiếp xem component gọi hoặc dữ liệu truyền qua props.
- State cục bộ xem props và hook trong component.
- Thành phần liên quan `@/features/employees/EmployeeTrackingView`.

### CycleResultsPage

`xem App.tsx` · Màn hình theo feature. [CycleResultsPage.tsx](../../frontend/src/features/results/CycleResultsPage.tsx)

- Query key khai báo tại đây `['cycle', id]`, `['cycle-results', id]`, `['cycles']`, `['cycle-progress', id]`, `['dashboard']`.
- API trực tiếp `/cycles/${id}`, `/cycles/${id}/results`, `/cycles/${id}/${action}`.
- State cục bộ xem props và hook trong component.
- Thành phần liên quan `@/shared/components/useWorkspaceFeedback`, `@/shared/components/WorkspaceQueryError`.

### ReportsPage

`xem App.tsx` · Màn hình theo feature. [ReportsPage.tsx](../../frontend/src/features/reports/ReportsPage.tsx)

- Query key khai báo tại đây `['cycles-all-report']`, `['projects-all-report']`, `['talent-report', { cycleId, grade, projectId }]`.
- API trực tiếp `/reports/talent?${qs.toString()}`.
- State cục bộ `localCycleId`, `grade`, `projectId`.
- Thành phần liên quan `@/shared/components/WorkspacePageHeader`, `@/shared/components/WorkspaceQueryError`, `@/shared/components/WorkspaceTable`, `@/shared/components/WorkspaceMetricCard`.

### ProjectsPage

`xem App.tsx` · Màn hình theo feature. [ProjectsPage.tsx](../../frontend/src/features/projects/ProjectsPage.tsx)

- Query key khai báo tại đây `['projects', { search, statusFilter, page }]`, `['projects']`, `['head-directory-projects']`, `['project', closeTarget?.id]`.
- API trực tiếp `/projects`, `/projects/${closeTarget.id}/close`.
- State cục bộ `createOpen`, `closeTarget`.
- Thành phần liên quan `@/shared/components/WorkspaceTable`, `@/shared/components/WorkspacePageHeader`, `@/shared/components/WorkspaceStatusPill`, `@/shared/components/WorkspaceAvatar`, `@/shared/components/useWorkspaceFeedback`.

### GoalsPage

`xem App.tsx` · Màn hình theo feature. [GoalsPage.tsx](../../frontend/src/features/goals/GoalsPage.tsx)

- Query key khai báo tại đây `['goals', { statusFilter, overdueOnly, page }]`, `['my-mentoring-active', user?.employeeId]`, `['goals']`.
- API trực tiếp `/goals`.
- State cục bộ `createOpen`.
- Thành phần liên quan `@/shared/components/WorkspaceTable`, `@/shared/components/WorkspacePageHeader`, `@/shared/components/useWorkspaceFeedback`.

### MyHistoryPage

`xem App.tsx` · Màn hình theo feature. [MyHistoryPage.tsx](../../frontend/src/features/history/MyHistoryPage.tsx)

- Query key khai báo tại đây xem component cha/con hoặc key động.
- API trực tiếp xem component gọi hoặc dữ liệu truyền qua props.
- State cục bộ xem props và hook trong component.
- Thành phần liên quan `@/features/employees/EmployeeTrackingView`.

### AuditLogsPage

`xem App.tsx` · Màn hình theo feature. [AuditLogsPage.tsx](../../frontend/src/features/audit/AuditLogsPage.tsx)

- Query key khai báo tại đây `['audit-logs', { search, entityType, page }]`.
- API trực tiếp xem component gọi hoặc dữ liệu truyền qua props.
- State cục bộ xem props và hook trong component.
- Thành phần liên quan `@/shared/components/WorkspaceTable`, `@/shared/components/WorkspacePageHeader`.

### CyclesPage

`xem App.tsx` · Màn hình theo feature. [CyclesPage.tsx](../../frontend/src/features/cycles/CyclesPage.tsx)

- Query key khai báo tại đây `['cycles']`, `['nav-cycles']`, `['dashboard']`.
- API trực tiếp `/cycles`.
- State cục bộ `createOpen`.
- Thành phần liên quan `@/shared/components/useWorkspaceFeedback`.

### AccountsPage

`xem App.tsx` · Màn hình theo feature. [AccountsPage.tsx](../../frontend/src/features/accounts/AccountsPage.tsx)

- Query key khai báo tại đây `['users', { search, page }]`, `['employees-without-account']`, `['users']`, `['employees']`.
- API trực tiếp `/employees/${vals.employeeId}/account`, `/users/${rolesTarget.id}/roles`, `/users/${resetTarget.id}/reset-password`.
- State cục bộ `createOpen`, `rolesTarget`, `resetTarget`.
- Thành phần liên quan `@/shared/components/WorkspaceTable`, `@/shared/components/WorkspacePageHeader`, `@/shared/components/WorkspaceAvatar`, `@/shared/components/WorkspaceStatusPill`, `@/shared/components/useWorkspaceFeedback`.

### LoginPage

`xem App.tsx` · Màn hình theo feature. [LoginPage.tsx](../../frontend/src/features/auth/LoginPage.tsx)

- Query key khai báo tại đây xem component cha/con hoặc key động.
- API trực tiếp xem component gọi hoặc dữ liệu truyền qua props.
- State cục bộ `submitting`, `errorMsg`.
- Thành phần liên quan `@/shared/components/useWorkspaceFeedback`, `@/shared/components/AppLogo`.
