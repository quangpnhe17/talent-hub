# TalentHub --- Master Implementation Specification

Version 1.0 \| Baseline đề xuất để triển khai \| PRN232

## 0. Chỉ thị cho Coding Agent

Đọc toàn bộ tài liệu trước khi sửa code. Kiểm tra repository, giữ các chức năng hiện có tương thích; nếu repo trống thì scaffold. Triển khai tuần tự theo vertical slice, không dừng ở việc lập kế hoạch. Mỗi slice phải có migration, API, React UI, kiểm thử và dữ liệu thật. Không dùng mock trong runtime, không để TODO thay cho nghiệp vụ. Chạy build, migration, unit/integration/E2E; sửa lỗi trước khi chuyển phase. Không tuyên bố pass nếu chưa chạy. Ghi IMPLEMENTATION_STATUS.md gồm task, file thay đổi, lệnh chạy, kết quả, blocker. Không tự ý xóa dữ liệu hoặc ghi đè cấu hình secrets. Nếu gặp quyết định chưa quy định, chọn giải pháp đơn giản nhất, ghi ADR và tiếp tục nếu không phá dữ liệu hoặc bảo mật.

## 1. Phạm vi và stack

Một BU công ty phần mềm. Quản lý nhân sự, dự án, mentoring, mục tiêu, đánh giá đa nguồn, 9-Box, calibration, công bố, IDP và lịch sử. Không tuyển dụng, lương, chấm công, task/sprint, AI, thanh toán, multi-tenant. - Backend .NET 8 LTS ASP.NET Core Web API, EF Core 8, SQL Server 2022 (xem ADR-001). - React 19, TypeScript strict, Vite, React Router, Ant Design, TanStack Query, React Hook Form hoặc Ant Form (chọn Ant Form thống nhất), Recharts. Node 22 LTS hoặc bản LTS tương thích. Pin dependencies và commit lockfile. - JWT access token 15 phút, refresh token xoay vòng 7 ngày, lưu hash server; refresh cookie HttpOnly Secure SameSite=Lax, kiểm tra Origin cho refresh/logout. Access token trong memory; không lưu localStorage. Dev HTTP chỉ localhost. PasswordHasher ASP.NET Identity; không tự viết crypto. - xUnit, WebApplicationFactory với SQL Server test riêng, Playwright Chromium, Docker Compose. Không dùng EF InMemory thay thế kiểm thử constraint SQL. - Monorepo: backend sử dụng Single-project Layered Architecture duy nhất `backend/src/TalentHub.API/TalentHub.API.csproj`, phân tầng bằng thư mục `Controllers`, `Services`, `Repositories`, `Models`, `DTOs`, `Data` (và `Middleware`) theo Controller – Service – Repository Pattern và Dependency Injection; không tách BLL/DAL/Domain/Infrastructure thành project riêng và không dùng Clean Architecture, DDD, CQRS hay Microservices; backend/tests/UnitTests, IntegrationTests; frontend/src/{app,features,shared}; e2e; docs; .env.example; README.md.

## 2. Actors và quyền

RolesMask Employee=1, HRBP=2, BUHead=4; mọi tài khoản nhân sự có bit Employee. PM/TL/Mentor là quan hệ có hiệu lực, không phải bit toàn cục. HRBP quản lý hồ sơ, dự án, phân công, kỳ đánh giá, công bố; Head đọc toàn BU, calibration, approve; PM/TL chỉ đánh giá task được giao; Mentor chỉ quản lý mentee hiện tại và task snapshot; Employee chỉ dữ liệu cá nhân. HRBP không tự cấp bit Head hoặc sửa quyền chính mình; Head cấp/thu hồi HRBP và Head, không được loại bỏ Head cuối cùng. Không tự đánh giá có tính điểm, không calibration/phê duyệt kết quả bản thân: Head bị đánh giá thì Head khác xử lý; nếu không có Head khác, loại Head khỏi kỳ với lý do trước khi mở. HRBP không xem nội dung feedback riêng ngoài dữ liệu tổng hợp; Head xem minh chứng liên quan đánh giá. Backend kiểm tra cả bit và resource; menu chỉ là UX. Tài khoản inactive bị từ chối cả token còn hạn bằng kiểm tra trạng thái/version mỗi request. 401 chưa xác thực, 403 thiếu quyền, 404 resource ngoài phạm vi nếu cần tránh lộ tồn tại.

## 3. Quy ước dữ liệu và API

ID UUID, UTC datetime2, ngày nghiệp vụ DateOnly theo Asia/Ho_Chi_Minh; khoảng ngày \[start,endExclusive), UI ngày kết thúc inclusive chuyển +1 ngày. Tiền không có. Điểm decimal(9,4), trọng số decimal(9,4) dạng 0..1; round half-up 2 chữ số chỉ khi hiển thị, phân loại theo điểm lưu 4 chữ số. Tất cả entity mutable có CreatedAt, UpdatedAt, RowVersion SQL rowversion; actor từ token. Unique index và FK restrict; không cascade xóa lịch sử. Dùng transaction serializable hoặc lock phù hợp cho phân công chồng lấn, mở kỳ, submit, approve, publish. If-Match rowversion base64 cho cập nhật/chuyển trạng thái; 412 stale, 428 thiếu precondition. POST tạo trả 201 Location; action trả 200 DTO; GET list {items,page,pageSize,total}; mặc định page=1,size=20,max=100; sort allowlist, search trim. JSON camelCase, enum string. RFC7807 ProblemDetails có code, traceId, errors; 400 validation, 409 conflict/state, 422 insufficient data. Không trả stacktrace, password hash, token hash. Audit append-only: actor, action, entity, before/after đã lọc secrets, reason, UTC, correlationId. Không log JWT hoặc minh chứng nhạy cảm. API prefix /api/v1. Swagger dev only.

## 4. Schema vật lý tối thiểu

Các cột dưới đây ngoài ID và audit timestamps; FK có index. NOT NULL mặc định, dấu ? nullable. Text length phải được validate cả API và DB. Các enum được lưu string có check constraint hoặc validation tương đương.

  -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  Table                   Fields                                                                                                                                                                                        Constraints
  ----------------------- --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- ---------------------------------------------------------------------------
  Employees               code varchar(30), fullName nvarchar(150), email nvarchar(254), title nvarchar(100), grade nvarchar(30), joinedOn date, status Active/Inactive                                                 unique normalized code/email

  Users                   employeeId, passwordHash, rolesMask int, active bool, tokenVersion int                                                                                                                        unique employeeId; mask 1..7 có bit 1

  RefreshTokens           userId, tokenHash, expiresAt, revokedAt?, replacedById?                                                                                                                                       unique hash

  Projects                code, name nvarchar(150), description?, startOn, endExclusive?, status Active/Closed                                                                                                          unique code

  ProjectAssignments      projectId, employeeId, role PM/TL/Member, startOn, endExclusive?                                                                                                                              no overlap same employee/project/role; one PM and one TL per project/date

  MentorAssignments       mentorId, menteeId, startOn, endExclusive?, reason                                                                                                                                            no self; one active mentor per mentee/date

  DevelopmentGoals        employeeId, createdById, title nvarchar(200), description, successCriteria, startOn, dueOn, progress int, status, planItemId?                                                                 progress 0..100; unique planItemId when nonnull

  GoalUpdates             goalId, authorId, progress, note                                                                                                                                                              append-only

  Evidences               goalId, authorId, kind Link/Text/File, content?, storageKey?, fileName?, size?                                                                                                                validate by kind

  Feedbacks               goalId?, mentorAssignmentId, authorId, content nvarchar(4000)                                                                                                                                 append-only

  AssessmentCycles        name, observationStart, observationEndExclusive, submissionStart, submissionEndExclusive, status, publishedAt?, cancellationReason?                                                           dates ordered; no overlapping observation cycles in MVP

  AssessmentTemplates     cycleId, source PM/TL/Mentor/Self, version                                                                                                                                                    unique cycle/source

  AssessmentCriteria      templateId, code, label, weight, rubricJson                                                                                                                                                   unique template/code

  CycleParticipants       cycleId, employeeId, eligibilityStatus, reason?                                                                                                                                               unique cycle/employee

  AssessmentTasks         participantId, evaluatorId, templateId, source, projectId?, assignmentKey, observedDays, status, waiverReason?, replacementOfId?                                                              unique participant/source/assignmentKey for original tasks; days \>0

  AssessmentResponses     taskId, comment, submittedAt?                                                                                                                                                                 unique taskId

  AssessmentScores        responseId, criterionId, score int, comment?                                                                                                                                                  unique response/criterion; score 1..5

  AssessmentResults       participantId, pmCoverage, tlCoverage, mentorCoverage, rawPerformance?, rawPotential?, finalPerformance?, finalPotential?, rawBox?, finalBox?, status, summary?, approvedById?, approvedAt?   unique participantId; box 1..9

  CalibrationLogs         resultId, actorId, oldPerformance, newPerformance, oldPotential, newPotential, reason                                                                                                         append-only

  DevelopmentPlans        resultId, employeeId, mentorId, title, status, dueOn                                                                                                                                          unique resultId

  DevelopmentPlanItems    planId, title, successCriteria, dueOn                                                                                                                                                         linked goal generated once

  AuditLogs               actorId?, action, entityType, entityId, beforeJson?, afterJson?, reason?, correlationId                                                                                                       append-only
  -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

Add immutable snapshot JSON to CycleParticipants (employee name/code/grade), AssessmentTasks (evaluator name, assignment interval, project name), templates and result approval snapshot. Store effective intervals as intersection of observation window, employment and assignment intervals. Historical name changes must not alter published result. Files private storage volume; max 10 MB, PDF/PNG/JPEG only, verify signature, random storage key, authorized download, no executable serving; links HTTPS only and no server fetching. Clean orphan files on failed DB transaction.

## 5. Detailed workflows and endpoints

All paths below relative to /api/v1. Standard list/detail endpoints use pagination conventions. Action payloads include reason when specified. Actor IDs always derived server-side. For every write validate active actor, permission, state, FK, rowversion and audit.

### 5.1 Authentication and organization

-   POST /auth/login {email,password}; return {accessToken,expiresIn,user}; set refresh cookie. Rate limit 5 failed attempts/minute per account/IP; generic error. POST /auth/refresh rotates token; reuse revokes family. POST /auth/logout revokes refresh. GET /auth/me returns roles and capability hints. POST /auth/change-password {oldPassword,newPassword} revokes sessions. Password min 12 chars, max 128.
-   GET/POST /employees; GET/PATCH /employees/{id}; POST /employees/{id}/deactivate, /activate. Create {code,fullName,email,title,grade,joinedOn}; HRBP. Deactivate closes current/future assignments (future assignments cancel or remove if no history), revokes login, preserves history; reject if employee has unresolved required assessment tasks until reassigned/waived. Reactivate does not restore old assignments.
-   POST /employees/{id}/account {temporaryPassword}; PATCH /users/{id}/roles {rolesMask}; POST /users/{id}/reset-password {temporaryPassword}; force change on first login/reset. Never expose password in list.
-   GET/POST /projects; GET/PATCH /projects/{id}; POST /projects/{id}/close {endOn,reason}. POST /projects/{id}/assignments {employeeId,role,startOn,endOn?}; GET same; POST /project-assignments/{id}/end {endOn,reason}. PM/TL can also be Member but evaluator cannot score self. Require PM and TL before project eligible for complete assessment. Assignments within project/employment dates. Close project ends open assignments; retain history. Replacement is atomic end-old/start-new, no gap if same boundary. No hard delete after usage.

### 5.2 Mentoring and goals

-   GET/POST /mentor-assignments {mentorId,menteeId,startOn,endOn?}; POST /mentor-assignments/{id}/replace {newMentorId,effectiveOn,reason}; POST /mentor-assignments/{id}/end. HRBP only. Active mentor and mentee; reject self and overlapping intervals; reject active cycles in mentoring graph (A mentors B mentors A). Goals owned by employee, not assignment; new mentor takes over open goals, old mentor loses write permission. No mentor: employee can view/update active goals but cannot obtain approval until assigned.
-   GET/POST /goals {employeeId,title,description,successCriteria,startOn,dueOn}; GET/PATCH /goals/{id}. Mentor or owner creates Draft; only creator edits Draft. POST /goals/{id}/submit: Draft→Pending; POST /confirm: Pending→InProgress by other party; POST /return: Pending→Draft by other party with reason. InProgress terms immutable; changes require cancel and replacement goal. POST /updates {progress,note}: employee only InProgress, 0..100, may decrease with reason. POST /evidences multipart or JSON: owner InProgress; GET /evidences/{id}/download authorized owner/current mentor. POST /request-review: owner, progress=100 and at least one evidence, InProgress→InReview. POST /complete: current mentor, InReview→Completed; POST /request-changes {reason}: InReview→InProgress. POST /cancel {reason}: current mentor, any nonterminal state. Completed/Cancelled immutable. Overdue derived today\>dueOn and nonterminal. POST /feedbacks {goalId?,mentorAssignmentId,content}: current mentor only; employee/current mentor read history. Feedback append-only.

### 5.3 Assessment cycles

-   GET/POST /cycles {name,observationStart,observationEnd,submissionStart,submissionEnd}; GET/PATCH /cycles/{id}; draft only edits. Observation end before submission start. POST /cycles/{id}/participants {employeeIds}; DELETE /cycles/{id}/participants/{id} draft only. GET /cycles/{id}/preview returns eligible, insufficient, excluded and task previews. HRBP selects employees; minimum 30 calendar days employed in observation; below threshold excluded with reason. No project or mentor does not exclude otherwise eligible employee, instead insufficient source.
-   POST /cycles/{id}/open: HRBP, Draft→Open, transaction snapshots participants/templates/tasks; idempotent on duplicate with same request key. Generate one PM/TL task per evaluator/project/continuous intersection segment, one Mentor task per assignment segment, one optional Self task. If PM/TL changes split intervals; intersect employee membership and evaluator assignment; deduplicate overlapping membership intervals. Skip self-scoring and record uncovered days. Expected coverage denominator includes project membership days for each required PM/TL source even when evaluator missing; Mentor denominator is eligible employed days in observation. Overlapping projects intentionally count independently. Snapshot expected days per source on participant. Self task weight zero.
-   GET /cycles/{id}/progress returns task counts and coverage; GET /assessment-tasks?mine=true; GET /assessment-tasks/{id}. PUT /assessment-tasks/{id}/response {scores:\[{criterionId,score,comment}\],comment}: assigned evaluator only, cycle Open and within submission window, task Pending/Draft; partial draft allowed. POST /assessment-tasks/{id}/submit: all required criteria, integer 1..5, overall comment mandatory, criterion comment required for 1/5; task Submitted immutable. Self response uses narrative and optional evidence links, no numeric criteria. POST /assessment-tasks/{id}/replace {evaluatorId,reason}: HRBP, Open, unresolved only; replacement must have observed employee or documented delegated reviewer from relevant project, preserve original days and mark old Superseded; no self. POST /waive {reason}: HRBP Open unresolved only; Waived does not reduce denominator. No automatic zero score.
-   POST /cycles/{id}/start-review: HRBP after deadline or all required tasks resolved; Open→Reviewing; remaining drafts become Expired; calculate results atomically. POST /cycles/{id}/cancel {reason}: HRBP Draft/Open only; preserve data and disable writes. GET /cycles/{id}/results and /results/{id}: HRBP/Head, private details Head only; HRBP summary/coverage. No reopening in MVP. Missing data remains explicit.

### 5.4 Scoring and rubric

Templates fixed per cycle snapshot; weight sums exactly 1. PM: delivery .35, timeliness .25, ownership .20, collaboration .20. TL: quality .35, problem solving .25, independence .20, process .20. Mentor: learning .30, adaptability .20, initiative .20, responsibility growth .15, feedback application .15. Generic rubric 1 fails expectations, 2 partially meets, 3 meets, 4 exceeds, 5 consistently exceeds. Criterion-specific anchors below; each ordered 1→5. - **delivery**: Không hoàn thành phần lớn cam kết \| Hoàn thành một phần \| Hoàn thành cam kết \| Vượt phạm vi hợp lý \| Liên tục tạo giá trị vượt kỳ vọng. - **timeliness**: Thường xuyên trễ không báo \| Trễ cần nhắc \| Đúng hạn hoặc báo sớm \| Chủ động xử lý rủi ro \| Cải thiện tiến độ cả nhóm. - **ownership**: Bỏ trách nhiệm \| Cần nhắc thường xuyên \| Chịu trách nhiệm phần việc \| Chủ động xử lý phát sinh \| Dẫn dắt giải quyết vấn đề chung. - **collaboration**: Cản trở phối hợp \| Phối hợp thiếu ổn định \| Phối hợp hiệu quả \| Chủ động hỗ trợ \| Nâng hiệu quả phối hợp nhóm. - **quality**: Lỗi nghiêm trọng lặp lại \| Cần sửa nhiều \| Đạt tiêu chuẩn \| Ít lỗi và có cải tiến \| Nâng chuẩn chất lượng nhóm. - **problem solving**: Không xác định vấn đề \| Cần hướng dẫn sát \| Giải quyết vấn đề thông thường \| Xử lý vấn đề phức tạp \| Giải quyết vấn đề hệ thống. - **independence**: Không thể làm độc lập \| Cần hỗ trợ thường xuyên \| Độc lập đúng cấp bậc \| Chủ động xử lý việc khó \| Hỗ trợ người khác tự chủ. - **process**: Bỏ qua quy trình \| Tuân thủ không đều \| Tuân thủ đầy đủ \| Chủ động cải tiến \| Cải tiến được nhóm áp dụng. - **learning**: Không áp dụng kiến thức mới \| Học cần thúc đẩy \| Học và áp dụng đúng mục tiêu \| Học nhanh và chia sẻ \| Chuyển kiến thức thành giá trị bền vững. - **adaptability**: Không thích nghi \| Cần hỗ trợ nhiều \| Thích nghi phù hợp \| Chủ động thích nghi \| Giúp nhóm thích nghi. - **initiative**: Thụ động \| Chỉ làm khi nhắc \| Chủ động đúng phạm vi \| Đề xuất cải tiến \| Dẫn dắt cải tiến có kết quả. - **responsibility growth**: Không đáp ứng trách nhiệm hiện tại \| Chưa sẵn sàng mở rộng \| Sẵn sàng bước tiếp phù hợp \| Đảm nhận trách nhiệm lớn hơn \| Chứng minh năng lực ở phạm vi cao hơn. - **feedback application**: Không tiếp nhận \| Tiếp nhận nhưng ít áp dụng \| Áp dụng và cải thiện \| Chủ động xin phản hồi \| Cải thiện nhất quán và lan tỏa.

Formula: taskScore=sum(score*weight). SourceScore=sum(submittedTaskScore*observedDays)/sum(submittedObservedDays). Coverage= submittedObservedDays/expectedDays; expectedDays=0 means missing, not 100%. Required each PM/TL/Mentor coverage \>=0.70; compare unrounded ratios. If any fails, result INSUFFICIENT_DATA, no final box; retain available source scores for review. Performance=(PM+TL)/2, Potential=Mentor. Quantize final axis scores to 4 decimals half-up. Low \[1,2.5), Medium \[2.5,3.75), High \[3.75,5\]. box=potentialLevel*3+performanceLevel+1, levels 0..2. Example PM A 4.0*60 + B 3.4*30 /90 =3.8; TL A 4.2*60 + B 3.6\*30 /90=4.0; performance=3.9; potential=3.6 =\> box6; calibration potential 4.0 =\> box9. No ranking forced distribution. Evaluate relative to job grade, not personality or protected attributes.

### 5.5 Review, approval and publication

-   GET /cycles/{id}/nine-box returns nine cells {box,count,employees}, insufficient count separately; filters project/grade; count unique participants. GET /results/{id}/calibrations. POST /results/{id}/calibrate {performance,potential,reason}: Head, Reviewing, sufficient data, range 1..5, reason 20..2000 chars; retain raw, append old/new, recalculate final box. POST /results/{id}/review {summary}: Head, required for every eligible result including insufficient, summary 10..2000 chars, employee-visible. POST /results/{id}/approve: Head, Reviewing, reviewed summary present; insufficient result approved as insufficient without scores/box; cannot approve own. Lock approved result. POST /cycles/{id}/approve: Head, all eligible results individually approved, Reviewing→Approved. POST /cycles/{id}/publish: HRBP Approved→Published atomically. GET /me/results and /me/results/{id}: only published/closed own summary, final scores and box; no individual evaluator scores or private comments. POST /cycles/{id}/close: HRBP Published→Closed; IDP remains editable independently. No edit or unpublish after approval in MVP.

### 5.6 IDP and reporting

-   POST /results/{id}/development-plan {title,dueOn,items:\[{title,successCriteria,dueOn}\]}: current mentor, published sufficient or insufficient result, one plan per result. GET /development-plans and /{id}; PATCH draft only. POST /development-plans/{id}/activate: employee confirms; atomically create InProgress goals linked to items, no duplicate; plan Active. Mentor changes do not transfer ownership of employee plan; current mentor manages. Plan Completed when all linked goals completed; if cancelled goals exist show NeedsAttention until replacement plan item created by mentor and confirmed by employee; retain old items. Plan Cancelled only Draft, with reason. IDP suggestions per box 1 support, 2 skills, 3 specialist, 4 investigate performance, 5 strengthen core, 6 advanced expertise, 7 suitable challenge, 8 larger responsibility, 9 leadership/expert path; no automatic promotion.
-   GET /dashboard: scoped counts, tasks due, goal progress, cycle status; GET /reports/talent?cycleId: HRBP/Head, counts, coverage, distribution; GET /me/history: published results chronological, no fabricated scores for missing data. CSV export optional after core pass, escape formula injection. No external notification service required; in-app task badges derived from DB.

## 6. Frontend implementation contract

Enterprise UI, Vietnamese labels, restrained blue/gray, white surfaces, compact tables, no excessive rounded cards or gradients. Desktop 1440px, responsive 768px, mobile 390px. Sidebar collapsible, header breadcrumb/account, page title/actions, table filters and pagination, accessible keyboard focus, modal confirmations, toast success/error, loading skeleton, empty and retry states. All data from API. React Router protected routes; 401 refresh once then logout, 403 dedicated page, 412 prompt reload. Query keys include resource and filters; invalidate after mutation; clear cache on logout. Forms show field errors from ProblemDetails. No client-side authoritative scoring. Use Ant Design Table, Form, Modal, Drawer, Steps, Tag, Tabs. Dates display dd/MM/yyyy, decimal 2 digits. Never expose private data via hidden DOM or API response.

  ------------------------------------------------------------------------------------------------------
  Route                   Screen                  Required interactions
  ----------------------- ----------------------- ------------------------------------------------------
  /login                  Đăng nhập               email/password, error, forced password change

  /                       Tổng quan               role-specific cards, tasks due, links

  /employees              Nhân sự                 search/filter/create/edit/deactivate

  /employees/:id          Hồ sơ                   info, assignment history, authorized results

  /accounts               Tài khoản               create/reset/roles according to policy

  /projects               Dự án                   list/create/filter/close

  /projects/:id           Chi tiết dự án          members, PM/TL, add/end/replace, timeline

  /mentoring              Phân công Mentor        HRBP list, create/replace/end

  /mentoring/:id          Chi tiết mentoring      goals, feedback, history scoped

  /goals                  Mục tiêu                filters/status/create

  /goals/:id              Chi tiết mục tiêu       timeline, evidence, state actions

  /cycles                 Kỳ đánh giá             list/create/status

  /cycles/:id/setup       Thiết lập               dates, participants, preview, open

  /cycles/:id/progress    Tiến độ                 coverage, missing, replace/waive/start review

  /tasks                  Nhiệm vụ của tôi        source, due, status filters

  /tasks/:id              Phiếu đánh giá          rubric, draft, submit confirmation

  /cycles/:id/results     Tổng hợp                scores, coverage, review/approve

  /cycles/:id/nine-box    Ma trận 9-Box           3x3, clickable cells, filters, insufficient separate

  /results/:id/review     Calibration             raw/final, reason, history, approve

  /my/results             Kết quả cá nhân         published only, details

  /plans                  IDP                     list/create from result

  /plans/:id              Chi tiết IDP            items, confirm, linked goals

  /my/history             Lịch sử                 axis trends, missing gaps

  /reports                Báo cáo                 cycle/grade/project filters
  ------------------------------------------------------------------------------------------------------

## 7. Seed data and demo

Development-only idempotent seed, password from environment DEMO_PASSWORD, never seed production. Accounts: head1, head2, hrbp, pmA, tlA, pmB, tlB, mentorA, mentorB, an, minh, huong (all @talenthub.test). 30--50 fictional employees, 5 projects, all nine boxes represented via valid submitted responses (not fabricated result rows). Include one missing mentor, one missing PM, one new hire \<30 days, one multi-project, one mentor change. Seed historical published cycle and current open cycle; use injectable clock for deterministic tests and demo dates relative to current date or explicit DEMO_DATE. Example An 60/30 day projects and raw box6 → calibrated box9. Provide separate clean scenario seed for live demo. Seed must use same scoring service and state rules or explicitly validate invariants. README lists accounts, password setup, demo reset command guarded to dev/test only.

## 8. Acceptance test matrix

Each row is executable acceptance intent; implement unit tests for formulas/state rules, integration tests for API authorization/SQL constraints, Playwright for user journeys. Use separate DB, isolated test data, no fixed sleeps, assert persisted state via API or reload. Capture screenshot/trace on failure. - \[ \] AUTH-01: Login valid. - \[ \] AUTH-02: invalid password generic error. - \[ \] AUTH-03: inactive denied. - \[ \] AUTH-04: refresh rotation/reuse. - \[ \] AUTH-05: logout. - \[ \] AUTH-06: direct URL forbidden. - \[ \] AUTH-07: role change invalidates token. - \[ \] AUTH-08: last Head protected. - \[ \] EMP-01: Create valid. - \[ \] EMP-02: duplicate email/code. - \[ \] EMP-03: invalid dates. - \[ \] EMP-04: deactivate closes assignments. - \[ \] EMP-05: unresolved task blocks deactivate. - \[ \] EMP-06: reactivate no old assignments. - \[ \] PRJ-01: Create project. - \[ \] PRJ-02: assign PM/TL/member. - \[ \] PRJ-03: overlapping PM rejected. - \[ \] PRJ-04: invalid interval. - \[ \] PRJ-05: multi-project allowed. - \[ \] PRJ-06: replace PM history. - \[ \] PRJ-07: close preserves snapshot. - \[ \] MEN-01: Assign mentor. - \[ \] MEN-02: self rejected. - \[ \] MEN-03: overlap rejected. - \[ \] MEN-04: cycle rejected. - \[ \] MEN-05: replace transfers open goals. - \[ \] MEN-06: old mentor write denied. - \[ \] MEN-07: inactive mentor rejected. - \[ \] GOAL-01: Create draft. - \[ \] GOAL-02: submit. - \[ \] GOAL-03: creator cannot confirm own. - \[ \] GOAL-04: return. - \[ \] GOAL-05: confirm. - \[ \] GOAL-06: update. - \[ \] GOAL-07: evidence. - \[ \] GOAL-08: review without evidence rejected. - \[ \] GOAL-09: review at \<100 rejected. - \[ \] GOAL-10: request changes. - \[ \] GOAL-11: complete. - \[ \] GOAL-12: terminal immutable. - \[ \] GOAL-13: overdue derived. - \[ \] GOAL-14: cancel reason. - \[ \] CYCLE-01: Create valid. - \[ \] CYCLE-02: invalid dates. - \[ \] CYCLE-03: overlap rejected. - \[ \] CYCLE-04: preview. - \[ \] CYCLE-05: new hire excluded. - \[ \] CYCLE-06: open snapshot. - \[ \] CYCLE-07: double open. - \[ \] CYCLE-08: changed assignment does not mutate tasks. - \[ \] CYCLE-09: self task no score. - \[ \] CYCLE-10: missing source retained. - \[ \] TASK-01: Assigned evaluator only. - \[ \] TASK-02: partial draft. - \[ \] TASK-03: invalid score. - \[ \] TASK-04: missing criterion. - \[ \] TASK-05: extreme score comment. - \[ \] TASK-06: submit. - \[ \] TASK-07: duplicate submit. - \[ \] TASK-08: expired denied. - \[ \] TASK-09: replacement preserves days. - \[ \] TASK-10: waiver retains denominator. - \[ \] SCORE-01: Weighted criteria. - \[ \] SCORE-02: 60/30 project example. - \[ \] SCORE-03: overlapping project days. - \[ \] SCORE-04: split evaluator. - \[ \] SCORE-05: mentor change. - \[ \] SCORE-06: coverage exactly 70%. - \[ \] SCORE-07: below 70%. - \[ \] SCORE-08: zero denominator. - \[ \] SCORE-09: no score for missing. - \[ \] SCORE-10: threshold 2.4999/2.5/3.7499/3.75. - \[ \] SCORE-11: all nine cells. - \[ \] REVIEW-01: Start review locks tasks. - \[ \] REVIEW-02: calibration reason required. - \[ \] REVIEW-03: raw preserved. - \[ \] REVIEW-04: recalculation. - \[ \] REVIEW-05: insufficient cannot calibrate. - \[ \] REVIEW-06: Head own result forbidden. - \[ \] REVIEW-07: approve individual. - \[ \] REVIEW-08: cycle approval blocked until all reviewed. - \[ \] REVIEW-09: immutable approved. - \[ \] PUBLISH-01: HRBP cannot publish before approval. - \[ \] PUBLISH-02: Head cannot publish unless HRBP bit. - \[ \] PUBLISH-03: employee cannot see before publish. - \[ \] PUBLISH-04: own result visible after publish. - \[ \] PUBLISH-05: other employee denied. - \[ \] PUBLISH-06: evaluator details absent. - \[ \] PUBLISH-07: close preserves history. - \[ \] IDP-01: Create after publish. - \[ \] IDP-02: duplicate plan rejected. - \[ \] IDP-03: employee confirm creates goals once. - \[ \] IDP-04: mentor replacement. - \[ \] IDP-05: all goals completed closes plan. - \[ \] IDP-06: cancelled goal needs attention. - \[ \] IDP-07: next cycle history. - \[ \] SEC-01: IDOR on goals/tasks/results/files. - \[ \] SEC-02: stale rowversion. - \[ \] SEC-03: simultaneous submit. - \[ \] SEC-04: simultaneous assignment overlap. - \[ \] SEC-05: invalid upload. - \[ \] SEC-06: oversized upload. - \[ \] SEC-07: audit secrets absent. - \[ \] SEC-08: SQL injection search. - \[ \] SEC-09: XSS text escaped. - \[ \] UI-01: Loading/empty/error states. - \[ \] UI-02: filters/pagination. - \[ \] UI-03: mobile layout. - \[ \] UI-04: keyboard form. - \[ \] UI-05: refresh persists session. - \[ \] UI-06: logout clears cache. - \[ \] UI-07: full multi-role journey.

### Golden E2E scenario

1.  HRBP logs in, creates An, projects A/B and assignments, assigns mentor. Verify lists after reload.
2.  Mentor creates goal, An confirms, updates 100%, uploads PDF, requests review; mentor returns then completes. Verify history and permissions.
3.  HRBP opens cycle; PM/TL/Mentor log in separately and submit valid rubric scores. Self assessment submitted by An. Verify task counts and snapshot.
4.  HRBP starts review; assert expected raw scores and box using deterministic fixture. Missing-source employee remains insufficient. Head calibrates An, reviews all, approves individually and cycle.
5.  HRBP publishes. An sees only own final result and summary. Mentor creates IDP, An activates, linked goals appear. Next cycle shows historical result unchanged.
6.  Attempt unauthorized access and invalid state transitions at each step; assert error code and no DB mutation. Use multiple browser contexts for roles.

## 9. Implementation order and gates

  --------------------------------------------------------------------------------------------------------------------
  Phase                   Work                                                      Gate
  ----------------------- --------------------------------------------------------- ----------------------------------
  P0                      inspect repo, scaffold, compose, config, migrations, CI   clean checkout builds, DB health

  P1                      auth, roles, employees, accounts, layout                  AUTH/EMP tests pass

  P2                      projects, assignments, mentoring                          PRJ/MEN tests pass

  P3                      goals, evidence, feedback                                 GOAL tests pass

  P4                      cycles, templates, tasks, scoring                         CYCLE/TASK/SCORE tests pass

  P5                      results, nine-box, calibration, approval/publication      REVIEW/PUBLISH tests pass

  P6                      IDP, history, dashboards, seed                            IDP/UI tests pass

  P7                      security, E2E, deployment, demo                           golden E2E and SEC pass
  --------------------------------------------------------------------------------------------------------------------

Run dotnet restore/build/test, npm ci, npm run lint, npm run typecheck, npm run build, npx playwright test. Provide scripts and actual paths in README. Docker Compose SQL Server with persistent volume and healthcheck, API migration as explicit one-shot service (not multiple replicas auto-migrating), frontend static build served by reverse proxy /api; local dev proxy. Secrets env only; CORS explicit origin; HTTPS production; health endpoints /health/live and /health/ready. CI uses isolated DB and no production credentials. Provide OpenAPI JSON and generated TS types or typed client kept synchronized. No public demo with default passwords.

## 10. Definition of Done and handoff

Every endpoint implemented, UI wired to real API, migration reproducible, authorization tested at resource level, state transitions atomic, validation/error/loading/empty states, audit for critical writes, seed and README usable, tests executed with counts and failures recorded. Deliver source code, compose, migrations, API spec, screenshots desktop/mobile, Playwright report, implementation status, known limitations. No claim of production readiness without security review.

## 11. 50-minute presentation

5 min problem and scope; 5 min actors and authorization; 8 min end-to-end workflow; 12 min mentoring/scoring/coverage/9-box/calibration; 15 min live multi-role demo; 5 min architecture and value. Prepare backup screenshots and deterministic seed. Explain missing data and privacy; no need to open source code. Distinguish implemented from planned features.

## 12. Decisions and limitations

This is a proposed implementation baseline, not an official HR policy. Quarterly cycles, 30-day eligibility, 70% per-source coverage, equal PM/TL weights, rubric thresholds, one mentor and one PM/TL at a time, day-based weights, separate publication, no reopen, React/Ant Design and SQL Server are defaults selected for MVP. Concurrent project allocation is not measured; potential is not a prediction of future success. Calibration must have evidence and audit. No automated employment decisions. Existing DOC-01..04 and repository were not re-read for this consolidated version; if conflicts exist, report them and preserve working code while applying this baseline to new functionality. No implementation or tests have been run by the author of this specification.

## 13. Final agent command

Implement P0 through P7 now. Do not return only a plan or prototype. Start by inspecting repo and writing implementation status, then implement and test each vertical slice. Keep the UI consistent with any supplied TalentHub prototype; where absent use the design rules above. Do not introduce unrelated modules. At completion provide exact startup commands, demo credentials setup, test results, screenshots and blockers. If infrastructure prevents tests, report the actual error and leave reproducible commands; never fabricate success.
