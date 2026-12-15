# BÁO CÁO KIỂM THỬ NGHIỆM THU CUỐI CÙNG (FINAL ACCEPTANCE AUDIT) — PEOPLECORE V2

> **Phạm vi kiểm thử:** Đối chiếu toàn bộ `ASSESSMENT_IMPLEMENTATION_PLAN.md` và `ASSESSMENT_IMPLEMENTATION_STATUS.md` với mã nguồn thực tế (`TalentHub.API`, `frontend/src`, `backend/tests`, `e2e/tests`) và vận hành thực tế trên SQL Server (`.\NQUANG`), ASP.NET Core Web API (`http://localhost:5000`) và Vite React (`http://localhost:5173`).
>
> **Nguyên tắc audit:** Không mặc định các Phase đã đánh dấu `Completed` là đã hoàn hảo; không sửa code trong giai đoạn audit; báo cáo trung thực mọi lỗi, độ lệch và phần chưa kiểm chứng.

---

## 1. Requirement Traceability Matrix (RTM)

| Mã yêu cầu | Yêu cầu nghiệp vụ / Kỹ thuật | Implementation (Backend / Frontend) | Test / Audit Evidence | Trạng thái |
|---|---|---|---|---|
| **BR-ROLE-01..04** | Phân tách System / Project / Mentoring Role; đa dự án, đa vai trò, đổi vai trò giữa kỳ, kiêm Mentor | `Enums.cs`, `ProjectAssignments`, `MentorAssignments` | `UT_04`, `UT_06`, `V2_MULTI_ROLE_01`, Live E2E Step 5–10 | **PASS** |
| **BR-ALLOC-01..04** | Allocation 1–100%, Hard-block tổng `<= 100%`, đơn vai trò/dự án, đơn PM/TL/Head | `ProjectService.cs` (`ValidateEmployeeTotalAllocation`, `EnsureProjectAssignmentInvariantsAsync`) | `PRJ_ALLOC_01`, Live E2E Step 3 & 4 (`409 ALLOCATION_EXCEEDS_100`) | **PASS** |
| **BR-ALLOC-05..06** | Mentoring độc lập Allocation; lưu lịch sử đổi vai trò / Allocation / PM / TL / Head (`[StartOn, EndExclusive)`) | `ProjectService.ChangeAssignmentAsync`, `ReplaceHeadAssignmentAsync`, `MentoringService.cs` | `PRJ_ALLOC_02`, `MEN_01_To_07` | **PASS** |
| **BR-ALLOC-08** | Hỗ trợ chuyển đổi nhiều phân công liên quan trong 1 `Serializable` transaction (`batch-transition`) | Backend `POST /projects/{id}/assignments/batch-transition` hoạt động đầy đủ; **Frontend chưa có modal UI** | `PRJ_ALLOC_02`, Live E2E Step 5 (API PASS) | **PARTIAL** *(Backend PASS, UI thiếu modal)* |
| **BR-EVAL-01..04** | Ma trận nguồn: Member (PM 50%+TL 50%), TL (PM 100%), PM (Head 100%), Potential (Mentor 100%); không self-score; không fallback | `CycleService.ComputeParticipantPlanV2`, `ScoringCalculator.ComputeParticipantV2` | `UT_01..03`, `UT_08`, `V2_MULTI_ROLE_01` | **PASS** |
| **BR-EVAL-05..07** | Head chấm PM & vẫn rà soát/calibrate/approve PM (lưu riêng Raw/Final); PM/TL/Member kiêm Mentor sinh phiếu độc lập & gắn cờ | `ResultService.cs`, `ScoringCalculator.cs` (`MultiSourceEvaluators`), `EmployeeTrackingView.tsx` | `UT_07`, `V2_MULTI_ROLE_01`, Live E2E Step 8–11, Screenshot `05` | **PASS** |
| **BR-SCORE-01** | 6 Templates `(Source × TargetRole)` + Rubric 1–5; HRBP sửa khi `Draft`, khóa khi `Open` | Backend `DefaultTemplates.cs`, `PUT /cycles/{id}/templates/{templateId}` hoạt động; **Frontend chưa có form sửa template** | `UT_00`, `V2_TEMPLATE_RETROACTIVE_AND_RBAC_TRACKING` | **PARTIAL** *(Backend PASS, UI read-only)* |
| **BR-SCORE-02..03** | `EffectiveEffortDays`, `PM ∩ TL` giao thực tế, Anti-bench `>= 30%`, Coverage `>= 70%`, `InsufficientData` kèm lý do | `ScoringCalculator.ComputeParticipantV2` | `UT_05`, `UT_08`, `UT_09`, `UT_11`, `UT_12` | **PASS** |
| **BR-CYCLE-01..02** | Vòng đời `Draft → Open → Reviewing → Approved → Published → Closed`; `ScoringVersion` 1/2; cảnh báo hồi tố giữ nguyên snapshot | `CycleService.cs`, `ProjectService.CheckRetroactiveCycleWarningAsync` | `V2_TEMPLATE_RETROACTIVE_AND_RBAC_TRACKING`, SQL DB Check | **PASS** |
| **UI-TASKS** | Sidebar không ẩn `/tasks` khi `pendingTasksCount === 0`; gom `MyTasksPage` 1 dòng/nhân viên; `TaskFormPage` hợp nhất theo tab | `MainLayout.tsx`, `MyTasksPage.tsx`, `TaskFormPage.tsx` | `E2E-V2-02`, `E2E-V2-03`, Screenshots `03`, `04` | **PASS** |
| **UI-TRACKING** | Hợp nhất `EmployeeDetailPage`, `HeadReviewDetail`, `MyResultsPage`, `MyHistoryPage` vào `EmployeeTrackingView` (4 tabs, 9-Box 3×3) | `EmployeeTrackingView.tsx`, `PersonalNineBoxMatrix.tsx` | `E2E-V2-03`, `E2E-V2-04`, Screenshots `05`, `06`, `07` *(có lỗi nhỏ responsive mobile & làm vỡ 3 test Playwright cũ)* | **PARTIAL** |
| **MIG-01..03** | Migration `Up → Down → Up`, unfiltered unique index SQL Server, backfill an toàn không bịa Allocation/Head, giữ nguyên kỳ V1 | `20261212175557_AddMultiRoleAllocationAndHeadAssessment.cs` | `ef database update` Up/Down/Up + SQL Query trên `TalentHub` | **PASS** |
| **SEC-RBAC** | Phân quyền chặt trên Backend & DTO (`/employees/{id}/tracking`, `/results/{id}`, `/assessment-tasks/{id}`) | `EmployeeService.GetTrackingAsync`, `ResultService.BuildResultDetailDto` | `V2_TEMPLATE_RETROACTIVE_AND_RBAC_TRACKING`, Live Audit API Checks 4/4 | **PASS** |

---

## 2. Kết quả đối chiếu dữ liệu & Công thức tính điểm (Làm rõ mâu thuẫn UT-11)

### 2.1. Làm rõ mâu thuẫn Section 7.2 vs UT-11
Trong `ASSESSMENT_IMPLEMENTATION_PLAN.md`:
- **Mục 7.2 (Bước 2 & 3)** quy định:
  - Độ phủ hợp lệ của từng segment: $\text{Cov}_s = \dfrac{\sum \text{OverlapEffort}_{i,j}}{E_s}$. Nếu $\text{Cov}_s < 0.70$ thì $\text{IsScorable}(s) = \text{false}$ và $W_s = 0$.
  - Độ phủ Performance toàn kỳ: $\text{PerfCoverage} = \dfrac{\sum_{s:\ \text{IsScorable}(s)} W_s}{E_{\text{perf}}}$.
- **Mục 13.1 (`UT-11`)** ban đầu ghi expected result `PerfCoverage = 0.6000` cho kịch bản 1 segment 100 ngày có PM nộp 80 ngày `[1..80]` và TL nộp 80 ngày `[21..100]` (giao nhau `[21..80]` = 60 ngày).

**Kết luận kiểm chứng trên code thực tế (`ScoringCalculator.cs:268-334`):**
Code triển khai **đúng theo công thức Mục 7.2**, phân biệt rạch ròi 2 chỉ số:
1. **`SegmentCoverage` (Độ phủ thực tế của segment) = `0.6000` (60%)** (`ValidEffortDays = 60m / ExpectedEffortDays = 100m`). Vì `0.6000 < 0.70`, segment bị đánh dấu `IsScorable = false` và `SegmentPerformanceScore = null`.
2. **`PerformanceCoverage` (Độ phủ đủ điều kiện tính điểm toàn kỳ) = `0.0000` (0%)** (`TotalScorablePerfEffortDays = 0m / TotalExpectedPerfEffortDays = 100m`).

> **Khuyến nghị tài liệu:** Cập nhật bảng `UT-11` trong `ASSESSMENT_IMPLEMENTATION_PLAN.md` ghi rõ `SegmentCoverage = 0.6000 (độ phủ thực tế)` và `PerformanceCoverage = 0.0000 (độ phủ đủ điều kiện tính điểm)` để đồng bộ 100% với công thức Mục 7.2.

### 2.2. Xác minh các bất biến tính điểm khác
- **Không tính trùng effort:** `PM` và `TL` trong segment `Member` tính trên khoảng giao $\Delta_{i,j} = I_{\text{PM},i} \cap I_{\text{TL},j}$ (không cộng `S_PM + S_TL`), và `ExpectedPerfEffortDays` chỉ cộng $E_s$ 1 lần cho mỗi segment.
- **Không tự chuyển trọng số:** Segment `Member` thiếu `TL` hoặc giao $< 70\%$ có `IsScorable = false`, `SegmentPerformanceScore = null`, nhưng vẫn giữ nguyên $E_s$ ở mẫu số `TotalExpectedPerfEffortDays`.
- **Bảo toàn dữ liệu V1 sau migration trên SQL Server (`TalentHub`):**
  - `AssessmentCycles`: `ScoringVersion = 1` (`Open`: 1, `Published`: 1) và `ScoringVersion = 2` (`Published`: 1 từ Live Golden E2E).
  - `AssessmentResults`: `ScoringVersion = 1` giữ nguyên 26 bản ghi `Approved` từ `DemoSeeder` Q3; `ScoringVersion = 2` có 2 bản ghi `Approved` mới.

---

## 3. Test Evidence & Kết quả thực tế

| Bộ kiểm thử | Phạm vi | Kết quả thực tế | Ghi chú |
|---|---|---|---|
| **Backend UnitTests** (`ScoringCalculatorTests` + `ScoringCalculatorV2Tests`) | 16 tests V1 + 12 tests V2 (`UT-00..12`) | **28/28 PASS** (0.68s) | Xác minh đầy đủ V1 regression, 6 templates, đa dự án 80/20, `Member → TL → PM`, `PM ∩ TL` 60% & 70%, Anti-bench 30%, `MultiSourceEvaluators`. |
| **Backend IntegrationTests** (SQL Server `TalentHubTest`) | `AuthAndEmployeeTests`, `GoalAndFeedbackTests`, `IdpAndSeedTests`, `ProjectAndMentoringTests`, `CycleAndTaskTests`, `ReviewAndPublishTests`, `MultiRoleAssessmentTests` | **13/13 PASS** (21.73s) | Xác minh API thực tế trên SQL Server: Allocation hard-block, `batch-transition`, `PM/TL/Member kiêm Mentor`, Head đánh giá & calibrate PM, khóa template khi `Open`, cảnh báo hồi tố, strict RBAC trên `/tracking`. |
| **Playwright E2E Suite (Cũ + Mới)** | 15 specs (`full-role-sync`, `golden-e2e`, `multi-role-golden`) | **12/15 PASS, 3 FAIL** | **4/4 mới (`multi-role-golden.spec.ts`) PASS**; **3 test cũ FAIL** do assert text UI cũ trước khi hợp nhất `EmployeeTrackingView`. |
| **Live Golden E2E V2 (Mới hoàn toàn, không dùng kết quả sẵn của DemoSeeder)** | `live_audit.mjs`: Tạo `AUD-1478` → gán Head2 → test hard-block 409 → test single role 409 → `batch-transition` `Member(80%) → TL(100%)` → Tạo kỳ V2 → Mở kỳ (idempotent) → `mentorA` (PM kiêm Mentor) mở màn gộp → Submit 5 phiếu (`PM`, `TL`, `Head`, `Mentor`) → `StartReview` (`Calculated: 4.0/4.0, Box 9`) → `Calibrate (4.5)` → `Review` → `Approve` → `Publish` | **11/11 bước PASS** | Thực thi live trên Backend (`:5000`) + Frontend (`:5173`) + SQL Server (`.\NQUANG`), không có HTTP 5xx nào. |
| **Direct Security API Checks** | 4 kịch bản truy cập trái phép trực tiếp qua HTTP API | **4/4 PASS** | Employee xem `/tracking` người khác → `403`; Employee gọi `/results/{id}` → `403`; HRBP gọi `/results/{id}` → `canViewPrivateDetails=false`, `evaluatorBreakdown=[]`. |
| **Chưa kiểm chứng trực tiếp (NOT TESTED)** | Checksum byte-for-byte trên production DB có sẵn dữ liệu chồng lấn trước migration | **NOT TESTED** | Môi trường hiện có là `TalentHub` / `TalentHubTest` sạch (đã seed lại qua `DemoSeeder`). Migration backfill cho bản ghi chồng lấn (`NeedsAllocationReview = 1`) mới được xác minh qua logic SQL và `ResolveAllocationConflictsAsync` code review, chưa chạy trên snapshot DB production cũ. |

---

## 4. Danh sách lỗi phát hiện (Phân loại P0 / P1 / P2 / P3)

| Mức độ | Mã lỗi | Mô tả chi tiết & Bằng chứng | Ảnh hưởng |
|---|---|---|---|
| **P0** | — | *Không phát hiện lỗi P0 (mất dữ liệu, sai công thức chấm điểm, lộ điểm riêng tư cho Employee/HRBP).* | — |
| **P1** | `AUD-BUG-01` | **3 Playwright E2E tests cũ bị FAIL** sau khi hợp nhất `EmployeeTrackingView`:<br>1) `full-role-sync.spec.ts:78` tìm tab `/Lịch sử dự án/` (nay là `Dự án & Mentoring`)<br>2) `full-role-sync.spec.ts:157` (`Employee (An)` flow)<br>3) `golden-e2e.spec.ts:159` tìm heading `'Xu hướng Hiệu suất & Tiềm năng qua các kỳ'` trên `/my/history`. | CI Playwright pipeline hiện tại sẽ exit code 1 cho đến khi cập nhật lại 3 test cũ theo UI mới. |
| **P2** | `AUD-BUG-02` | **Bảng phân công trong `ProjectDetailPage.tsx` bị cắt cột bên phải ở 1440px:** Thiếu `scroll={{ x: 960 }}` trên `WorkspaceTable`, khiến các cột `Hiệu lực`, `Ghi chú kết thúc`, `Thao tác` bị tràn/cắt mép phải (xem Screenshot `01`). | HRBP khó bấm nút `Đổi vai trò/%` và `Kết thúc` nếu màn hình không rộng hơn 1500px. |
| **P2** | `AUD-BUG-03` | **Responsive Mobile (`390×844`) của `EmployeeTrackingView` & `PersonalNineBoxMatrix`:**<br>1) `Select` chọn kỳ đánh giá (`minWidth: 260`) tràn nhẹ mép phải ở màn `390px`.<br>2) Nhãn `Hiện tại` trong ô `Ô 9` đè nhẹ lên chữ `Ô 9` khi chiều rộng ô thu hẹp trên mobile (xem Screenshot `07`). | Giảm trải nghiệm người dùng trên điện thoại. |
| **P2** | `AUD-BUG-04` | **3 tính năng Backend V2 đã hoạt động nhưng chưa có giao diện UI tương ứng:**<br>1) `POST /projects/{id}/assignments/batch-transition` (chưa có modal chuyển đổi đồng loạt trên `ProjectDetailPage.tsx`).<br>2) `PUT /cycles/{id}/templates/{templateId}` (màn `CycleSetupPage.tsx` chỉ hiển thị template read-only).<br>3) `POST /project-assignments/resolve-conflicts` (chưa có drawer/modal xác nhận Allocation cho bản ghi `NeedsAllocationReview = true`). | HRBP hiện phải gọi API trực tiếp cho 3 thao tác nâng cao này nếu cần dùng từ giao diện. |
| **P3** | `AUD-BUG-05` | **Copy & Console warnings nhỏ:**<br>1) `CycleSetupPage.tsx` card cảnh báo vẫn ghi `"Thiếu PM, TL hoặc Mentor"` (chưa nhắc tới `Head` và ngưỡng bench `30%`).<br>2) Console ghi nhận `401` ở lần probe `/auth/refresh` trước khi đăng nhập (hành vi bình thường của flow auth) và cảnh báo `antd v5` tương thích React 19. | Không ảnh hưởng chức năng, chỉ cần tinh chỉnh UX/copy. |

---

## 5. Screenshot thực tế các màn hình chính

1. **HRBP — Phân bổ nhân sự & Allocation % (`01_hrbp_project_allocation.png`):**
   ![HRBP Project Allocation](file:///C:/Users/quang/.gemini/antigravity/brain/b1c9b5d4-dc7d-4278-aac5-7404ff7d7f96/audit_screenshots/01_hrbp_project_allocation.png)
2. **HRBP — Thiết lập & Kích hoạt kỳ V2 (`02_hrbp_cycle_setup_v2.png`):**
   ![HRBP Cycle Setup V2](file:///C:/Users/quang/.gemini/antigravity/brain/b1c9b5d4-dc7d-4278-aac5-7404ff7d7f96/audit_screenshots/02_hrbp_cycle_setup_v2.png)
3. **Evaluator — Danh sách phiếu gom theo nhân viên (`03_evaluator_grouped_tasks.png`):**
   ![Evaluator Grouped Tasks](file:///C:/Users/quang/.gemini/antigravity/brain/b1c9b5d4-dc7d-4278-aac5-7404ff7d7f96/audit_screenshots/03_evaluator_grouped_tasks.png)
4. **Evaluator (PM kiêm Mentor) — Màn đánh giá hợp nhất theo Tab (`04_evaluator_unified_form.png`):**
   ![Evaluator Unified Form](file:///C:/Users/quang/.gemini/antigravity/brain/b1c9b5d4-dc7d-4278-aac5-7404ff7d7f96/audit_screenshots/04_evaluator_unified_form.png)
5. **BU Head — Rà soát & `EmployeeTrackingView` với cờ kiêm nguồn + 9-Box 3×3 (`05_head_unified_tracking_review.png`):**
   ![Head Unified Tracking Review](file:///C:/Users/quang/.gemini/antigravity/brain/b1c9b5d4-dc7d-4278-aac5-7404ff7d7f96/audit_screenshots/05_head_unified_tracking_review.png)
6. **Employee — `EmployeeTrackingView` Desktop với strict RBAC (`06_employee_tracking_desktop.png`):**
   ![Employee Tracking Desktop](file:///C:/Users/quang/.gemini/antigravity/brain/b1c9b5d4-dc7d-4278-aac5-7404ff7d7f96/audit_screenshots/06_employee_tracking_desktop.png)
7. **Employee — `EmployeeTrackingView` Mobile `390×844` (`07_employee_tracking_mobile.png`):**
   ![Employee Tracking Mobile](file:///C:/Users/quang/.gemini/antigravity/brain/b1c9b5d4-dc7d-4278-aac5-7404ff7d7f96/audit_screenshots/07_employee_tracking_mobile.png)

---

## 6. Rủi ro còn tồn tại & Kết luận mức độ sẵn sàng

### Rủi ro còn tồn tại
1. **Rủi ro CI/CD:** 3 test Playwright cũ chưa được cập nhật theo cấu trúc `EmployeeTrackingView` mới (`P1`).
2. **Rủi ro vận hành HRBP:** Nếu triển khai trên DB thật có dữ liệu chồng lấn cũ (`NeedsAllocationReview = 1`), HRBP chưa có modal UI để resolve hàng loạt mà phải gọi API (`P2`).
3. **Rủi ro hiển thị:** Cắt cột ngang trên bảng phân công `ProjectDetailPage` ở 1440px và tràn nhẹ ở mobile 390px (`P2`).

### Kết luận mức độ sẵn sàng
- **Sẵn sàng cho Demo nghiệp vụ cốt lõi (Core V2 Demo-Ready):** **CÓ.** Toàn bộ Backend V2 (Schema, Migration, Allocation 100% hard-block, Single Role/Project, Batch Transition, 6 Templates, Scoring Engine V2 với giao thực tế `PM ∩ TL`, Anti-bench 30%, Head đánh giá PM, PM/TL/Member kiêm Mentor, Strict Backend RBAC) và luồng UI chính (Gom phiếu, Màn chấm hợp nhất, `EmployeeTrackingView` 4 tabs + 9-Box 3×3) đã được chứng minh chạy thông suốt end-to-end trên SQL Server thực tế.
- **Sẵn sàng bàn giao Production (Production Handover-Ready):** **CHƯA (Cần 1 vòng fix ngắn)** để xử lý 1 lỗi **P1** (cập nhật 3 Playwright tests cũ) và 3 lỗi **P2** (`scroll={{ x }}` trên `ProjectDetailPage`, responsive mobile `EmployeeTrackingView`/`PersonalNineBoxMatrix`, và bổ sung UI modal cho `batch-transition`, `resolve-conflicts`, chỉnh sửa template `Draft`), đồng thời chạy kiểm tra checksum trên bản sao DB production thực tế trước khi go-live.
