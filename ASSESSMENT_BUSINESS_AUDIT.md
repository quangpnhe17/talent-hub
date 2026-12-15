# BÁO CÁO AUDIT NGHIỆP VỤ ĐÁNH GIÁ — PEOPLECORE (AS-IS & ĐỀ XUẤT TO-BE)

> **Phạm vi audit:** Toàn bộ source code hiện tại của PeopleCore (`backend/`, `frontend/`, database schema, business rules, unit/integration tests) trước khi triển khai nghiệp vụ **đánh giá đa dự án, đa vai trò và tỷ lệ phân bổ (Allocation %)**.
>
> **Nguyên tắc thực hiện:** Chỉ đọc, kiểm chứng trên mã nguồn thực tế và bộ test hiện có (`ScoringCalculatorTests`, `CycleAndTaskTests`, `ReviewAndPublishTests`, `ProjectAndMentoringTests`). Không sửa source code, không chạy migration trong giai đoạn audit.
>
> **Kiến trúc mục tiêu:** Giữ nguyên **Single-project Layered Architecture** (`Controllers -> Services -> Repositories/UnitOfWork -> EF Core / SQL Server`) và React + Ant Design + React Query ở Frontend.

---

## 1. Tóm tắt kết quả Audit (Executive Summary)

Hệ thống PeopleCore hiện tại đã xây dựng nền tảng nghiệp vụ đánh giá tương đối chặt chẽ cho kịch bản **nhân viên đóng vai trò Member** (kể cả chuyển dự án giữa kỳ hoặc thay đổi PM/TL/Mentor giữa kỳ), với cơ chế:
- Sinh phiếu theo **lịch sử phân công** (`ProjectAssignments`, `MentorAssignments`) giao với kỳ quan sát `[ObservationStart, ObservationEndExclusive)`.
- Hỗ trợ **nhiều phiếu đánh giá** cho cùng một nhân viên theo từng dự án / người đánh giá / giai đoạn (`AssessmentTasks` với `AssignmentKey`).
- Trọng số theo `ObservedDays`, ngưỡng độ phủ `Coverage >= 70%`, không tự bịa điểm khi thiếu dữ liệu (`InsufficientData`), giữ nguyên mẫu số khi `Waived` (`TASK-10`), giữ nguyên ngày khi `Replaced` (`TASK-09`), bất biến sau khi `Approved`, lưu `CalibrationLogs` và `ApprovalSnapshotJson`.

Tuy nhiên, khi mở rộng sang **đa dự án đồng thời có tỷ lệ phân bổ khác nhau** và **đa vai trò (`Member` / `TL` / `PM` / đổi vai trò giữa kỳ)**, hệ thống đang có **5 khoảng trống nghiệp vụ cốt lõi và 4 lỗi tính điểm nghiêm trọng**:

1. **100% PM và TL khi tham gia đánh giá đều bị rơi vào `InsufficientData`:** `CycleService.ComputeParticipantPlan` vẫn cộng toàn bộ ngày dự án vào `ExpectedPmDays` và `ExpectedTlDays`, nhưng bỏ qua tự chấm (`pm.EmployeeId == emp.Id` / `tl.EmployeeId == emp.Id`) và đẩy số ngày đó sang `Uncovered*Days`. Không có nguồn `Head` để chấm Performance cho PM, và công thức `RawPerformance = (PmScore + TlScore) / 2` bắt buộc cả 2 nguồn PM & TL cho mọi vai trò.
2. **Không có bộ tiêu chí theo vai trò được đánh giá (`Member` vs `TL` vs `PM`):** `AssessmentTemplates` ràng buộc duy nhất theo `(CycleId, Source)`, chỉ có 4 mẫu (`PM`, `TL`, `Mentor`, `Self`) dùng chung cho mọi nhân sự.
3. **Chưa có `Allocation (%)` và lịch sử thay đổi tỷ lệ phân bổ:** Trọng số đa dự án đồng thời hiện tính thuần theo số ngày lịch (`ObservedDays`). Nhân sự làm song song 80% dự án A và 20% dự án B trong 90 ngày bị tính trọng số 50/50 (90 vs 90 ngày).
4. **Cho phép 1 nhân viên giữ đồng thời nhiều vai trò trong cùng 1 dự án:** `ProjectService.EnsureNoOverlapAsync` chỉ kiểm tra trùng `(ProjectId, EmployeeId, Role)` mà không kiểm tra trùng `(ProjectId, EmployeeId)` khác `Role`, dẫn đến dữ liệu phân công mâu thuẫn (`Member` + `TL` hoặc `TL` + `PM` cùng ngày trên cùng dự án).
5. **Chưa kiểm soát thời gian bench (không thuộc dự án):** `ExpectedPmDays`/`ExpectedTlDays` chỉ tính trên ngày có dự án. Nhân viên làm 90 ngày nhưng chỉ vào dự án 1 ngày (89 ngày bench) vẫn đạt `Coverage = 100%` và lên 9-Box bình thường.

---

## 2. Mô tả nghiệp vụ & luồng xử lý thực tế hiện tại (AS-IS)

### 2.1. Kiến trúc dữ liệu cốt lõi (Database Schema AS-IS)

Các bảng chính trong `backend/src/TalentHub.API/Data/AppDbContext.cs`:

| Bảng | Khóa & Ràng buộc chính | Ghi chú nghiệp vụ AS-IS |
|---|---|---|
| `Projects` | `UX_Projects_NormalizedCode`, `CK_Projects_Dates` (`EndExclusive > StartOn`) | Lưu khoảng thời gian nửa mở `[StartOn, EndExclusive)`. |
| `ProjectAssignments` | `IX_ProjectAssignments_Project_Emp_Role` (non-unique), `CK_ProjectAssignments_Role` (`PM`, `TL`, `Member`), `CK_ProjectAssignments_Dates` | Lưu lịch sử phân công theo `[StartOn, EndExclusive)`. **Không có cột `AllocationPercent`**. |
| `MentorAssignments` | `CK_MentorAssignments_NoSelf` (`MentorId <> MenteeId`), `CK_MentorAssignments_Dates` | 1 Mentor/Mentee tại mọi thời điểm; chống chu trình `A -> B -> A` ở Service. |
| `AssessmentCycles` | `CK_AssessmentCycles_Status`, `CK_AssessmentCycles_ObsDates`, `CK_AssessmentCycles_SubDates` | Vòng đời: `Draft -> Open -> Reviewing -> Approved -> Published -> Closed` (hoặc `Cancelled`). Không cho chồng lấn `ObservationStart..ObservationEndExclusive`. |
| `AssessmentTemplates` | **`UX_AssessmentTemplates_Cycle_Source` (`CycleId, Source`)**, `CK_AssessmentTemplates_Source` (`PM`, `TL`, `Mentor`, `Self`) | **Mỗi kỳ chỉ có đúng 1 template cho mỗi `Source`**. Chưa có `Head`, chưa có `TargetRole`/`EvaluateeRole`. |
| `AssessmentCriteria` | `UX_AssessmentCriteria_Template_Code`, `CK_AssessmentCriteria_Weight` (`0 < Weight <= 1`) | Tổng `Weight` mỗi template = `1.0000` (kiểm chứng ở `ScoringCalculatorTests.SCORE_01`). |
| `CycleParticipants` | `UX_CycleParticipants_Cycle_Employee`, `ExpectedPmDays`, `ExpectedTlDays`, `ExpectedMentorDays`, `Uncovered*Days`, `SnapshotJson` | Lưu tổng mẫu số ngày kỳ vọng và ngày chưa phủ của 3 nguồn `PM`, `TL`, `Mentor`. Không có `ExpectedHeadDays`, không phân rã theo dự án/vai trò. |
| `AssessmentTasks` | **`UX_AssessmentTasks_Participant_Source_Key`** (`ParticipantId, Source, AssignmentKey WHERE ReplacementOfId IS NULL`), `ObservedDays > 0`, `EffectiveStartOn`, `EffectiveEndExclusive`, `SnapshotJson` | Cho phép nhiều task cùng `(ParticipantId, Source)` nếu `AssignmentKey` khác nhau. **Không có `EvaluateeRole`, không có `AllocationPercent`, không có `EffectiveWeight`**. |
| `AssessmentResponses` & `AssessmentScores` | `1-1` với `AssessmentTask`; `Score` nguyên `1..5`; giải trình bắt buộc khi `Score == 1` hoặc `5` | `Self` task không lưu `AssessmentScores` (chỉ có `Comment` + `EvidenceLinksJson`). |
| `AssessmentResults` | `1-1` với `CycleParticipant`; `PmScore`, `TlScore`, `MentorScore`, `PmCoverage`, `TlCoverage`, `MentorCoverage`, `Raw*`, `Final*`, `ApprovalSnapshotJson` | Chỉ lưu 3 điểm nguồn đơn trị. **Không có `HeadScore`**, không lưu breakdown theo dự án/vai trò. |
| `CalibrationLogs` | `N-1` tới `AssessmentResult`; `Old*`, `New*`, `Reason` (20–2000 ký tự) | Bất biến (append-only), ghi lại mọi lần Head hiệu chỉnh. |

### 2.2. Sơ đồ luồng sinh phiếu, đánh giá và tổng hợp kết quả (AS-IS)

#### Luồng 1: Sinh phiếu khi mở kỳ (`POST /api/v1/cycles/{id}/open`)

```mermaid
flowchart TD
    A["HRBP gọi OpenCycleAsync (Serializable Tx)"] --> B{"Kiểm tra trạng thái Draft,<br/>IdempotencyKey, >= 1 Eligible,<br/>Sole BUHead check"}
    B -->|Lỗi| ERR["Trả về 409 / 422"]
    B -->|Hợp lệ| C["Snapshot Templates & Participants"]
    C --> D["Với mỗi Eligible Participant:<br/>empInterval = ObsWindow ∩ [JoinedOn, ∞)"]
    D --> E["1. Nguồn Mentor:<br/>ExpectedMentorDays = empInterval.Days<br/>Giao từng MentorAssignment với empInterval<br/>Sinh task MENTOR (skip self)"]
    D --> F["2. Nguồn PM & TL:<br/>Group ProjectAssignments của nhân viên theo ProjectId"]
    F --> G["MergeOverlapping tất cả khoảng ngày<br/>của nhân viên trong Project<br/>(KHÔNG phân biệt Role!)"]
    G --> H["ExpectedPmDays += projMemberDays<br/>ExpectedTlDays += projMemberDays"]
    H --> I["Giao mergedMembership với từng PM của Project<br/>Nếu pm.EmployeeId == emp.Id: SKIP -> tăng UncoveredPmDays!<br/>Ngược lại: Sinh task PM"]
    H --> J["Giao mergedMembership với từng TL của Project<br/>Nếu tl.EmployeeId == emp.Id: SKIP -> tăng UncoveredTlDays!<br/>Ngược lại: Sinh task TL"]
    D --> K["3. Nguồn Self:<br/>Sinh 1 task SELF (weight 0, narrative only)"]
    E --> L["Chuyển Cycle -> Open & Commit"]
    I --> L
    J --> L
    K --> L
```

#### Luồng 2: Thu thập đánh giá, tính điểm & phê duyệt (AS-IS)

```mermaid
flowchart TD
    T1["Cycle = Open<br/>Trong khung SubmissionStart..SubmissionEnd"] --> T2["Evaluator lưu nháp (PUT /response)<br/>& nộp phiếu (POST /submit)"]
    T1 --> T3["HRBP xử lý ngoại lệ:<br/>Replace Evaluator (TASK-09 giữ ObservedDays)<br/>hoặc Waive Task (TASK-10 giữ ExpectedDays)"]
    T2 --> T4["HRBP gọi StartReviewAsync<br/>(hết hạn nộp hoặc 0 phiếu bắt buộc Pending/Draft)"]
    T3 --> T4
    T4 --> T5["Expire toàn bộ Pending/Draft còn lại"]
    T5 --> T6["Với mỗi Eligible Participant:<br/>Tính Score từng task Submitted:<br/>TaskScore = RoundHalfUp(Σ score * weight, 4)"]
    T6 --> T7["Tính từng nguồn (PM, TL, Mentor):<br/>SubmittedDays = Σ ObservedDays<br/>Coverage = SubmittedDays / ExpectedDays<br/>SourceScore = Σ(TaskScore * ObservedDays) / SubmittedDays<br/>IsSufficient = (ExpectedDays > 0 && Coverage >= 0.70)"]
    T7 --> T8{"Cả 3 nguồn PM, TL, Mentor<br/>đều IsSufficient?"}
    T8 -->|Không| T9["Status = InsufficientData<br/>RawPerformance = null, RawPotential = null, RawBox = null"]
    T8 -->|Có| T10["RawPerformance = (PmScore + TlScore) / 2<br/>RawPotential = MentorScore<br/>RawBox = ComputeBox(RawPerf, RawPot)<br/>Status = Calculated"]
    T9 --> T11["Cycle -> Reviewing<br/>BU Head rà soát, viết Summary (≥10 ký tự)<br/>Calibrate (nếu đủ dữ liệu, lý do ≥20 ký tự)<br/>Approve từng Result (khóa + ApprovalSnapshotJson)"]
    T10 --> T11
    T11 --> T12["BU Head Approve Cycle -> HRBP Publish -> Close"]
```

---

## 3. Bảng đối chiếu từng yêu cầu nghiệp vụ (AS-IS Matrix)

> Quy ước trạng thái:
> - **Supported**: Đã triển khai đúng, có kiểm soát nghiệp vụ và/hoặc test phủ.
> - **Partial**: Đã có một phần nền tảng nhưng thiếu điều kiện/ngữ cảnh quan trọng.
> - **Missing**: Chưa có trong DB schema, Backend và Frontend.
> - **Incorrect**: Có xử lý nhưng cho kết quả sai nghiệp vụ hoặc gây lỗi tính điểm.

### 3.1. Audit 7 tình huống nghiệp vụ thực tế

| # | Yêu cầu / Tình huống nghiệp vụ | Trạng thái | Dẫn chứng mã nguồn (File, Class, Method, API, Table) | Phân tích thực tế AS-IS |
|---|---|---|---|---|
| 1 | Nhân viên tham gia **nhiều dự án** trong cùng kỳ (tuần tự & đồng thời) | **Partial** | `ProjectService.EnsureNoOverlapAsync` (`ProjectService.cs:414-445`), `CycleService.ComputeParticipantPlan` (`CycleService.cs:1071-1151`), `CycleAndTaskTests.cs:51-65`, `ProjectAndMentoringTests.cs:58-60` | Cho phép tham gia nhiều dự án tuần tự & đồng thời; sinh nhiều phiếu PM/TL theo từng dự án. **Thiếu:** Chưa có `Allocation (%)` nên 2 dự án chạy đồng thời có effort khác nhau bị chia trọng số theo ngày lịch (50/50 thay vì theo effort thực tế). |
| 2 | Nhân viên **thay đổi vai trò giữa kỳ** (`Member -> TL -> PM` hoặc ngược lại) | **Incorrect** | `ProjectService.EnsureNoOverlapAsync` (`ProjectService.cs:436`), `CycleService.ComputeParticipantPlan` (`CycleService.cs:1081-1150`) | 1) Cho phép 1 nhân viên giữ đồng thời nhiều vai trò trong cùng 1 dự án.<br>2) `ComputeParticipantPlan` gộp tất cả assignment của nhân viên trong dự án (`MergeOverlapping`) không phân biệt `Role`.<br>3) Khi lên `TL` hoặc `PM`, giai đoạn làm `TL`/`PM` vẫn cộng vào `ExpectedTlDays`/`ExpectedPmDays` nhưng bị skip self-scoring -> kéo tụt `Coverage` -> rơi vào `InsufficientData`.<br>4) Không tách phiếu hay đổi bộ tiêu chí theo giai đoạn vai trò. |
| 3 | Nhân viên là **TL ở dự án A**, **Member hoặc PM ở dự án B** | **Incorrect** | `CycleService.ComputeParticipantPlan` (`CycleService.cs:1076-1151`), `ScoringCalculator.ComputeParticipant` (`ScoringCalculator.cs:113-143`) | Dự án B (Member) sinh đủ phiếu PM/TL, nhưng dự án A (TL) vẫn cộng `projMemberDays` vào `ExpectedTlDays` mà skip self-scoring -> `UncoveredTlDays` tăng -> nếu dự án A chiếm > 30% tổng ngày dự án thì **toàn bộ kết quả kỳ bị `InsufficientData`**. Nếu làm PM ở dự án B thì `PmCoverage` tụt tương tự. |
| 4 | **Thay đổi PM, TL hoặc Mentor giữa kỳ** | **Supported** | `ProjectService.ReplaceRoleAsync` (`ProjectService.cs:328-392`), `MentoringService.ReplaceAsync` (`MentoringService.cs:166-241`), `CycleService.ComputeParticipantPlan` (`CycleService.cs:1044-1150`), `CycleService.ReplaceTaskEvaluatorAsync` (`CycleService.cs:787-863`), `ProjectAndMentoringTests.cs:62-75, 137-148` | Đóng bản ghi cũ tại `EffectiveOn`, tạo bản ghi mới kế thừa `EndExclusive`, bảo toàn lịch sử. Khi mở kỳ, sinh phiếu riêng cho từng evaluator theo đúng số ngày giao nhau. Nếu đổi sau khi mở kỳ, HRBP dùng `ReplaceTaskEvaluatorAsync` giữ nguyên `ObservedDays` (`TASK-09`). *Lưu ý nhỏ:* `ReplaceRoleAsync` chưa kiểm tra `newEmp` có đang giữ vai trò khác trong cùng dự án không. |
| 5 | Nhân viên **bắt đầu hoặc kết thúc dự án giữa kỳ** | **Supported** | `CycleService.ComputeParticipantPlan` (`CycleService.cs:1030, 1082-1089`), `CycleService.AddParticipantsAsync` (`CycleService.cs:208-220`), `ProjectService.EndAssignmentAsync` (`ProjectService.cs:295-326`), `ProjectService.CloseAsync` (`ProjectService.cs:199-244`) | Giao chính xác `[StartOn, EndExclusive)` với `empInterval`. Nhân viên vào công ty < 30 ngày trong kỳ tự động `Excluded` (`CYCLE-05`). Nhân viên không có dự án nào -> `ExpectedPmDays = 0` -> `InsufficientData`. |
| 6 | Nhân viên **không được phân bổ dự án một phần thời gian kỳ** (bench/gap) | **Partial** | `CycleService.ComputeParticipantPlan` (`CycleService.cs:1037, 1087-1092`), `ScoringCalculator.ComputeSource` (`ScoringCalculator.cs:77-111`) | Mentor tính trên toàn bộ `empInterval.Days` (kể cả ngày bench). Nhưng PM/TL **chỉ tính mẫu số trên ngày có dự án (`projMemberDays`)**, không có ngưỡng ngày dự án tối thiểu -> nhân viên bench 89/90 ngày và vào dự án 1 ngày vẫn đạt `Coverage = 100%` và lên 9-Box bình thường. |
| 7 | **Người đánh giá và người được đánh giá là cùng một người** | **Partial** | `CK_MentorAssignments_NoSelf` (`AppDbContext.cs:197`), `MentoringService.cs:119, 184`, `CycleService.cs:384-394, 813, 1049, 1106, 1135, 1154`, `ResultService.cs:217, 270, 297` | Mentor self bị chặn tuyệt đối. Self-assessment được tách riêng (`AssessmentSource.Self`, weight 0). Head tự review/calibrate/approve bị chặn tuyệt đối (và chặn mở kỳ nếu chỉ có 1 BU Head duy nhất nằm trong Eligible). **Tuy nhiên** PM/TL self-scoring bị skip nhưng **không loại khỏi mẫu số `Expected*Days`** -> gây lỗi `InsufficientData`. |

### 3.2. Audit logic sinh phiếu và tính điểm

| # | Hạng mục logic | Trạng thái | Dẫn chứng mã nguồn | Ghi chú chi tiết |
|---|---|---|---|---|
| 1 | Sinh phiếu dựa trên **lịch sử phân công** (không phải vai trò hiện tại) | **Supported** | `CycleService.ComputeParticipantPlan` (`CycleService.cs:1023-1169`), `POST /api/v1/cycles/{id}/open` | Đọc toàn bộ `ProjectAssignments` & `MentorAssignments`, giao với `[ObservationStart, ObservationEndExclusive)` và snapshot vào `AssessmentTasks`. |
| 2 | Hỗ trợ **nhiều phiếu đánh giá** cho cùng 1 nhân viên trong 1 kỳ | **Supported** | `UX_AssessmentTasks_Participant_Source_Key` (`AppDbContext.cs:393-397`), `CycleService.cs:1058, 1115, 1144` | `AssignmentKey` có dạng `{SOURCE}:{ProjectId}:{EvaluatorId}:{Start}:{End}`, cho phép nhiều phiếu theo dự án/evaluator/giai đoạn. *(Cần bổ sung `EvaluateeRole` vào `AssignmentKey` khi hỗ trợ đa vai trò).* |
| 3 | Phân biệt **bộ tiêu chí đánh giá Member, TL và PM** | **Missing** | `AssessmentTemplate.cs`, `DefaultTemplates.cs`, `UX_AssessmentTemplates_Cycle_Source` (`AppDbContext.cs:316-318`), `CycleService.CreateCycleAsync` (`CycleService.cs:113-135`) | Hiện chỉ có 4 template cố định theo `Source` (`PM`, `TL`, `Mentor`, `Self`), không phân biệt vai trò của người được đánh giá. |
| 4 | **Ai đánh giá Performance của PM? BU Head đã được hỗ trợ chưa?** | **Missing / Incorrect** | `Enums.cs:20-26`, `CK_AssessmentTasks_Source` (`AppDbContext.cs:399`), `CycleService.cs:1106`, `ScoringCalculator.cs:113-143` | `AssessmentSource` không có `Head`. Khi nhân viên là `PM`, hệ thống bỏ qua tự chấm PM (`PmCoverage = 0%`) -> **PM không bao giờ có điểm Performance hợp lệ**. BU Head hiện chỉ Review/Calibrate/Approve, chưa là Evaluator chấm phiếu cho PM. |
| 5 | Xác định **người đánh giá theo thời gian hiệu lực** | **Supported** | `DateInterval.Intersect` (`ScoringCalculator.cs:7-12`), `CycleService.cs:1046-1149` | Xử lý chuẩn khoảng nửa mở `[StartOn, EndExclusive)`, bao gồm trường hợp `EndExclusive == null` (đang hiệu lực). |
| 6 | Tính **trọng số khi tham gia nhiều dự án đồng thời** | **Partial / Incorrect** | `ScoringCalculator.ComputeSource` (`ScoringCalculator.cs:98-103`), `CycleService.cs:1065-1151` | Trọng số chỉ dùng `ObservedDays` (`Σ(TaskScore * ObservedDays) / Σ(ObservedDays)`). Chính xác cho dự án tuần tự (`SCORE_02`: 60 ngày + 30 ngày), nhưng **sai lệch** khi chạy đồng thời với tỷ lệ effort khác nhau (ví dụ 80%/20%). |
| 7 | Hỗ trợ **Allocation (%)** và lịch sử thay đổi tỷ lệ phân bổ | **Missing** | `ProjectAssignment.cs`, `ProjectService.cs`, `ProjectDetailPage.tsx` | Không có trường `AllocationPercent` trong DB, API, DTO và UI. |
| 8 | Xử lý **phiếu thiếu, độ phủ dữ liệu, trùng lặp, tự đánh giá** | **Supported** *(có bug mẫu số cho TL/PM)* | `ScoringCalculator.cs:62, 77-111`, `CycleService.cs:369, 835, 889, 924-935`, `CycleAndTaskTests.cs:174-210` | `MinCoverageThreshold = 0.70m`; `Waived` giữ nguyên mẫu số (`TASK-10`); `Replaced` giữ nguyên `ObservedDays` (`TASK-09`); `Expired` sau deadline (`REVIEW-01`); chống trùng bằng unique index + `OpenIdempotencyKey`; `Self` weight 0. |
| 9 | Tổng hợp **Performance, Potential và phân loại 9-Box** | **Incorrect** *(cho TL/PM)* | `ScoringCalculator.ComputeParticipant` (`ScoringCalculator.cs:113-157`), `ScoringCalculatorTests.cs` | Công thức cứng `RawPerformance = (PmScore + TlScore) / 2` chỉ đúng cho `Member`. Không hỗ trợ công thức theo vai trò (`TL` do PM chấm 100% hay PM+Head; `PM` do Head chấm). `RawPotential = MentorScore` và ngưỡng 9-Box (`2.5`, `3.75`) đã đúng và có unit test đầy đủ (`SCORE_10_11`). |
| 10 | **Snapshot, Calibration, Phê duyệt và bảo toàn lịch sử** | **Supported** *(cần mở rộng snapshot)* | `CycleService.OpenCycleAsync` (`CycleService.cs:408-464`), `ResultService.CalibrateAsync` (`ResultService.cs:194-250`), `ResultService.ApproveResultAsync` (`ResultService.cs:283-327`), `ReviewAndPublishTests.cs` | Đã có snapshot template/participant/task khi mở kỳ; bất biến `Raw*`; `CalibrationLogs` đầy đủ; khóa `Approved` (`REVIEW-09`); `ApprovalSnapshotJson`; giữ nguyên dữ liệu sau `Published`/`Closed`. *Cần mở rộng `ApprovalSnapshotJson` để lưu breakdown theo dự án/vai trò/trọng số.* |

---

## 4. Các lỗi nghiệp vụ, Edge Cases và rủi ro tính sai điểm

### Lỗi mức Critical (Gây sai điểm / chặn nghiệp vụ ngay lập tức)

1. **Bug-01 — PM và TL mặc định bị `InsufficientData` (100% trường hợp):**
   - **Vị trí:** `CycleService.cs:1091-1092, 1106, 1135` và `ScoringCalculator.cs:122`.
   - **Nguyên nhân:** `ComputeParticipantPlan` cộng toàn bộ `projMemberDays` vào cả `ExpectedPmDays` và `ExpectedTlDays` bất kể nhân viên giữ vai trò gì trong dự án. Khi nhân viên là `PM` (dòng 1106) hoặc `TL` (dòng 1135), vòng lặp `continue` để tránh tự chấm, khiến `coveredPmInProj = 0` hoặc `coveredTlInProj = 0`. Sau đó `ScoringCalculator.ComputeParticipant` yêu cầu `pm.IsSufficient && tl.IsSufficient && mentor.IsSufficient` (dòng 122) -> luôn trả về `IsSufficient = false`, `RawPerformance = null`, `RawBox = null`.
   - **Tác động:** Mọi nhân sự làm PM hoặc TL cả kỳ (hoặc làm TL/PM > 30% tổng ngày dự án trong kỳ) đều không thể có điểm Performance và không thể phân loại 9-Box hay hiệu chỉnh (`REVIEW-05` chặn calibrate khi `InsufficientData`).

2. **Bug-02 — Đổi vai trò giữa kỳ (`Member -> TL -> PM`) làm hỏng công thức và đánh sai bộ tiêu chí:**
   - **Vị trí:** `CycleService.cs:1082-1088` (`MergeOverlapping` bỏ qua `Role`) và `AppDbContext.cs:316` (`UX_AssessmentTemplates_Cycle_Source`).
   - **Nguyên nhân:** Hệ thống không tách phân công theo `Role`. Một nhân viên làm Member 45 ngày rồi lên TL 45 ngày bị gộp thành 90 ngày không phân biệt vai trò, chấm bằng bộ tiêu chí `Member` cho cả giai đoạn làm `TL`, đồng thời mất 50% `TlCoverage` -> `InsufficientData`.

3. **Bug-03 — Cho phép 1 nhân viên giữ đồng thời 2 vai trò trong cùng 1 dự án:**
   - **Vị trí:** `ProjectService.cs:436` (`existing.Any(a => a.EmployeeId == employeeId && a.Role == role && Overlaps(a))`).
   - **Nguyên nhân:** Chỉ chặn trùng cùng `Role`, không chặn trùng khác `Role` trong cùng dự án. HRBP có thể vô tình gán nhân viên vừa là `PM` vừa là `TL`, hoặc vừa là `Member` vừa là `TL` cùng ngày trên cùng 1 dự án (kể cả qua `ReplaceRoleAsync` dòng 371).
   - **Tác động:** Làm mơ hồ vai trò được đánh giá khi tách phiếu theo vai trò và gây trùng lặp khi tính `Allocation (%)`.

4. **Bug-04 — Sai trọng số khi tham gia nhiều dự án đồng thời khác effort:**
   - **Vị trí:** `ScoringCalculator.cs:98-103` (`weightedSum = list.Sum(t => t.TaskScore * t.ObservedDays)`).
   - **Nguyên nhân:** Không có `AllocationPercent`. Ví dụ nhân viên tham gia đồng thời Dự án A (80% effort, 90 ngày, điểm 4.5) và Dự án B (20% effort, 90 ngày, điểm 3.0):
     - **Đúng theo effort:** `(4.5 * 90 * 0.8 + 3.0 * 90 * 0.2) / (90 * 1.0) = 4.20` (High).
     - **AS-IS tính sai:** `(4.5 * 90 + 3.0 * 90) / 180 = 3.75` (tụt 0.45 điểm, sát ranh giới Medium/High!).

### Lỗi mức High / Medium (Edge cases & rủi ro vận hành)

5. **Edge-01 — Nhân viên bench gần như cả kỳ vẫn đạt `Coverage = 100%`:**
   - **Vị trí:** `CycleService.cs:1091-1092`.
   - **Mô tả:** Nhân viên làm 90 ngày trong kỳ nhưng chỉ được phân công vào dự án 5 ngày (85 ngày bench). `ExpectedPmDays = 5`, `SubmittedPmDays = 5` -> `PmCoverage = 100%` -> vẫn lên 9-Box bình thường dù thiếu căn cứ thực tế. Cần ngưỡng tối thiểu ngày/effort dự án trong kỳ (ví dụ tối thiểu 30 ngày hoặc >= 30% `empInterval.Days`).

6. **Edge-02 — Dự án không có PM hoặc không có TL trong một giai đoạn:**
   - **Vị trí:** `CycleService.cs:1121, 1150`.
   - **Mô tả:** Hiện tại nếu dự án có Member nhưng không gán TL trong kỳ (ví dụ team nhỏ chỉ có PM + Member), toàn bộ Member của dự án đó bị `UncoveredTlDays = 100%` -> `InsufficientData`. Cần quy định rõ: dự án thiếu TL thì có cho phép fallback 100% PM hay vẫn giữ `InsufficientData` để ép HRBP gán đủ vai trò.

7. **Edge-03 — Thay đổi phân công dự án hoặc tỷ lệ phân bổ *sau khi* mở kỳ (`CycleStatus.Open`):**
   - **Vị trí:** `CycleService.OpenCycleAsync` (`CycleService.cs:419-465`).
   - **Mô tả:** Phiếu được sinh 1 lần khi mở kỳ dựa trên lịch sử phân công trong kỳ quan sát (vì `SubmissionStart >= ObservationEndExclusive`, kỳ quan sát đã kết thúc trước khi nộp phiếu). Tuy nhiên, nếu HRBP sửa hồi tố (backdate) `ProjectAssignment` sau khi kỳ đã `Open` thì phiếu không tự đồng bộ. Đây là hành vi đúng với nguyên tắc snapshot, nhưng cần cảnh báo rõ trên UI nếu HRBP chỉnh sửa assignment rơi vào kỳ quan sát của 1 cycle đang `Open/Reviewing`.

8. **Edge-04 — BU Head tham gia chấm phiếu PM nhưng đồng thời là người Calibration/Approve:**
   - **Vị trí:** `ResultService.cs:194-327`, `MainLayout.tsx:130-137`.
   - **Mô tả:**
     - Nếu BU Head chấm phiếu Performance cho PM (nguồn `Head`), BU Head vẫn có quyền Review/Approve PM đó (điều này hợp lý vì Head là cấp quản lý trực tiếp của PM).
     - **Lưu ý UI:** Ở `MainLayout.tsx:130`, mục menu `/tasks` của Head/HRBP chỉ hiển thị khi `caps.pendingTasksCount > 0`. Khi Head nộp xong hết phiếu cho các PM, menu `/tasks` biến mất khiến Head không quay lại xem danh sách phiếu đã nộp được.

9. **Edge-05 — Lỗi kiểm tra tổng `Allocation (%)` của một nhân viên tại cùng thời điểm:**
   - Khi bổ sung `Allocation (%)`, nếu không ràng buộc tổng allocation trên tất cả dự án đang hoạt động tại bất kỳ ngày nào `<= 100%` (hoặc cảnh báo quá tải > 100%), nhân viên có thể bị gán 100% ở dự án A và 100% ở dự án B làm sai lệch trọng số.

---

## 5. Audit ảnh hưởng đến UI/UX & Đánh giá phương án gộp màn hình

### 5.1. Rà soát các màn hình hiện tại theo từng Role

| Nhóm màn hình | File Frontend hiện tại | Điểm thiếu / Bị ảnh hưởng khi triển khai đa dự án & đa vai trò |
|---|---|---|
| **HRBP — Phân bổ dự án** | `frontend/src/features/projects/ProjectDetailPage.tsx`, `ProjectsPage.tsx` | Form thêm phân công chưa có input `Allocation (%)`; chưa hiển thị tổng `%` hiện tại của nhân sự; bảng phân công chưa có cột `Allocation (%)` và nút "Đổi vai trò / Đổi %" (tách giai đoạn tự động). |
| **HRBP — Thiết lập kỳ & Sinh phiếu** | `frontend/src/features/cycles/CycleSetupPage.tsx`, `HrbpSetup.tsx` | Bước "Tiêu chí & thang điểm" và "Mẫu phiếu đánh giá" chỉ hiển thị 4 mẫu (`PM`, `TL`, `Mentor`, `Self`). Cần mở rộng hiển thị theo ma trận `(EvaluateeRole × AssessmentSource)` (ví dụ: Member-PM, Member-TL, TL-PM, PM-Head, Mentor, Self). Màn Preview cần hiển thị vai trò được đánh giá, `% Allocation`, trọng số hiệu dụng, và cảnh báo chính xác (không cảnh báo nhầm cho TL/PM). |
| **HRBP — Theo dõi tiến độ & Quản lý phiếu** | `frontend/src/features/cycles/HrbpProgress.tsx`, `HrbpTasks.tsx`, `taskProgress.ts` | `taskProgress.ts` hard-code 4 nguồn `PM, TL, Mentor, Self` -> cần thêm `Head`. Bảng phiếu cần bổ sung cột `Vai trò được đánh giá` (`Member`/`TL`/`PM`) và `Phân bổ (%)`. |
| **PM / TL / Mentor / Head — Danh sách & Form đánh giá** | `frontend/src/features/tasks/MyTasksPage.tsx`, `TaskFormPage.tsx`, `MainLayout.tsx` | 1) `MyTasksPage.tsx` liệt kê phẳng từng task; khi 1 PM chấm 1 nhân viên qua 2 dự án hoặc 2 vai trò sẽ bị tách thành nhiều dòng rời rạc.<br>2) `TaskFormPage.tsx` chỉ hiển thị 1 task đơn lẻ (`/tasks/:id`), chưa có ngữ cảnh `EvaluateeRole` và `Allocation (%)`.<br>3) `MainLayout.tsx:130` ẩn menu `/tasks` của Head khi `pendingTasksCount === 0`. |
| **Head — Rà soát, Hiệu chỉnh & Phê duyệt** | `frontend/src/features/results/HeadCycleReview.tsx`, `HeadReviewDetail.tsx`, `HrbpResults.tsx` | `HeadReviewDetail.tsx:113-118` hard-code bảng nguồn gồm 4 dòng (`PM`, `TL`, `Mentor`, `Self`) -> thiếu nguồn `Head`. Tab "Phiếu đánh giá" (`sources`) là bảng phẳng, chưa nhóm theo `Dự án -> Giai đoạn -> Vai trò` và chưa hiển thị công thức trọng số hiệu dụng (`ObservedDays × Allocation%`). |
| **Theo dõi nhân sự & Cá nhân** | `frontend/src/features/employees/EmployeeDetailPage.tsx`, `MyResultsPage.tsx`, `MyHistoryPage.tsx` | `EmployeeDetailPage.tsx` đã có 3 tab (Lịch sử dự án, Lịch sử Mentoring, Kết quả đã công bố), nhưng thiếu cột `Allocation (%)`, thiếu breakdown điểm thành phần theo dự án/vai trò (cho Head) và chưa có biểu đồ/ma trận 9-Box cá nhân theo các kỳ. |

### 5.2. Đánh giá khả năng gộp các phiếu của cùng 1 nhân viên thành 1 màn hình

**Kết luận: RẤT KHẢ THI và nên triển khai theo hướng "Gộp ở tầng Trình bày (UI/API View) — Giữ tách bạch ở tầng Dữ liệu (`AssessmentTask`)".**

- **Tại sao KHÔNG gộp thành 1 bản ghi `AssessmentTask` duy nhất trong DB?**
  - Một nhân viên trong cùng kỳ có thể vừa là `Member` ở dự án A (chấm bộ tiêu chí Member), vừa là `TL` ở dự án B (chấm bộ tiêu chí TL), hoặc có `ObservedDays` và `Allocation%` khác nhau ở từng giai đoạn.
  - Các nghiệp vụ `ReplaceTaskEvaluatorAsync` (thay PM dự án A nhưng giữ nguyên PM dự án B), `WaiveTaskAsync` (miễn trừ 1 phiếu nhưng vẫn chấm phiếu khác), `RowVersion` concurrency và audit log yêu cầu mỗi `(Participant, Source, Project, EvaluateeRole, Period)` là 1 bản ghi `AssessmentTask` độc lập.
- **Cách gộp tối ưu ở UI/UX (tránh tạo màn hình trùng lặp):**
  1. **Trên `MyTasksPage.tsx`:** Nhóm danh sách nhiệm vụ theo `(CycleId, EmployeeId)` (mỗi nhân viên 1 dòng/card chính, hiển thị badge số phiếu cần chấm, ví dụ `2 dự án · 1/2 đã nộp`). Click vào nhân viên sẽ mở **1 màn hình đánh giá hợp nhất** (`/tasks/participant/:participantId` hoặc giữ `/tasks/:id` tự động tải toàn bộ phiếu cùng `(cycleId, evaluatorId, employeeId)`).
  2. **Trên `TaskFormPage.tsx` (màn hợp nhất):**
     - Phần đầu trang hiển thị thông tin chung của nhân sự + tóm tắt các dự án/giai đoạn trong kỳ mà evaluator này phụ trách.
     - Phần thân chia thành **Tabs hoặc Accordion theo từng Dự án & Giai đoạn** (ví dụ: `Tab 1: Dự án Alpha · Member · 01/01–15/02 (46 ngày · 60%)` | `Tab 2: Dự án Beta · Team Leader · 16/02–31/03 (44 ngày · 100%)`).
     - Mỗi tab render đúng bộ tiêu chí (`Template`) tương ứng với `EvaluateeRole` của phiếu đó.
     - Hỗ trợ nút **"Lưu nháp"** cho từng phiếu và **"Nộp phiếu này"** / **"Nộp tất cả phiếu đã điền"** (gọi tuần tự hoặc batch API).
  3. **Trên `HeadReviewDetail.tsx`:** Gom `evaluatorBreakdown` theo từng `Dự án -> Giai đoạn -> Vai trò` kèm công thức quy đổi trọng số để Head nắm trọn bối cảnh đa dự án trong 1 màn duy nhất.

---

## 6. Đề xuất nghiệp vụ mục tiêu (TO-BE)

Giữ nguyên **Single-project Layered Architecture** và tận dụng tối đa cơ chế sẵn có (`DateInterval`, `AssessmentTask`, `SnapshotJson`, `ScoringCalculator`, `CalibrationLogs`).

### 6.1. Mô hình phân công dự án & Allocation (%)

1. **Bổ sung `AllocationPercent` (số nguyên `1..100`, mặc định `100`)** vào `ProjectAssignment`:
   - Ràng buộc DB: `CHECK (AllocationPercent >= 1 AND AllocationPercent <= 100)`.
   - **Chặn đa vai trò cùng lúc trong 1 dự án:** Sửa `ProjectService.EnsureNoOverlapAsync` thành chặn trùng `(ProjectId, EmployeeId)` bất kể `Role` (1 nhân viên tại 1 thời điểm trong 1 dự án chỉ giữ **1 vai trò duy nhất**: `Member`, `TL` hoặc `PM`).
   - **Kiểm soát tổng Allocation toàn hệ thống:** Tại mọi thời điểm giao nhau trên tất cả dự án đang `Active`, tổng `AllocationPercent` của 1 nhân viên `<= 100%` *(xem Câu hỏi xác nhận #1 về hard-block hay soft-warning khi > 100%)*.
   - **Thay đổi vai trò hoặc thay đổi Allocation (%) giữa kỳ:** Bổ sung 1 action `ChangeAssignmentAsync` (tương tự `ReplaceRoleAsync`): đóng bản ghi cũ tại `EffectiveOn` (`EndExclusive = EffectiveOn`), tạo bản ghi mới từ `EffectiveOn` với `Role` và/hoặc `AllocationPercent` mới, kế thừa `EndExclusive` cũ. Toàn bộ lịch sử thay đổi được bảo toàn nguyên vẹn.

### 6.2. Ma trận người đánh giá & Bộ tiêu chí theo vai trò (`EvaluateeRole`)

Mở rộng `AssessmentSource` thêm giá trị **`Head`** (`PM`, `TL`, `Mentor`, `Self`, `Head`), và mở rộng `AssessmentTemplate` thêm trường **`TargetRole`** (`ProjectRole?`: `Member`, `TL`, `PM`, hoặc `null` cho `Mentor`/`Self`).

| Vai trò nhân sự trong giai đoạn (`EvaluateeRole`) | Nguồn chấm Performance & Tỷ trọng nội bộ | Bộ tiêu chí sử dụng | Nguồn chấm Potential |
|---|---|---|---|
| **Member** | **PM (50%) + TL (50%)** *(giữ nguyên AS-IS)* | Template `(PM, Member)` & `(TL, Member)` | **Mentor (100%)** |
| **Team Leader (TL)** | **PM (100%)** *(không tự chấm TL; nếu dự án không có PM -> fallback BU Head)* | Template `(PM, TL)` — đánh giá năng lực dẫn dắt kỹ thuật, chất lượng team, review & mentoring kỹ thuật | **Mentor (100%)** *(hoặc tùy chọn theo cấp bậc — xem Câu hỏi #3)* |
| **Project Manager (PM)** | **BU Head (100%)** *(nguồn `AssessmentSource.Head`, evaluator là BU Head phụ trách)* | Template `(Head, PM)` — đánh giá delivery dự án, quản trị rủi ro/tiến độ/khách hàng, quản lý nguồn lực | **Mentor (100%)** *(hoặc BU Head chấm Potential — xem Câu hỏi #3)* |

> **Xử lý trường hợp tự đánh giá (Self-exclusion):**
> - Vì `TL` không yêu cầu nguồn `TL` và `PM` không yêu cầu nguồn `PM`, lỗi tự chấm biến mất tự nhiên.
> - Nếu 1 BU Head vừa là PM của dự án vừa là người được đánh giá: chỉ cho phép BU Head khác chấm (nếu chỉ có 1 BU Head duy nhất thì đã bị chặn ở bước `OpenCycleAsync` bởi rule `SOLE_HEAD_INCLUDED`).

### 6.3. Công thức tính trọng số & tổng hợp điểm (TO-BE)

#### Bước 1: Tính điểm từng phiếu (`TaskScore`)
Giữ nguyên: `TaskScore = RoundHalfUp(Σ (CriterionScore × CriterionWeight), 4)`.

#### Bước 2: Tính trọng số hiệu dụng của từng đoạn phân công (`EffectiveDays` / `EffortWeight`)
Với mỗi giai đoạn hợp lệ `(Project, EvaluateeRole, StartOn..EndExclusive, AllocationPercent)`:
- `ObservedDays = EndExclusive.DayNumber - StartOn.DayNumber`
- `EffectiveEffortDays = ObservedDays × (AllocationPercent / 100m)` *(lưu chính xác 2–4 chữ số thập phân, ví dụ 90 ngày × 80% = 72.00 effort-days)*.

#### Bước 3: Tính điểm Performance cho từng phân đoạn `(Project, EvaluateeRole)` và tổng hợp toàn kỳ
Thay vì gộp phẳng `PmScore` và `TlScore` tách rời nhau trên toàn kỳ (gây xung đột khi nhân viên vừa là `Member` ở dự án A vừa là `TL` ở dự án B), **tính điểm Performance theo từng phân đoạn vai trò rồi lấy trung bình có trọng số theo `EffectiveEffortDays`**:

- Với mỗi phân đoạn vai trò `k` (thuộc 1 dự án & 1 `EvaluateeRole`):
  - Nếu `EvaluateeRole == Member`:
    - `PmScore_k` = trung bình có trọng số theo `EffectiveEffortDays` của các phiếu `PM` đã nộp trong phân đoạn `k`.
    - `TlScore_k` = trung bình có trọng số theo `EffectiveEffortDays` của các phiếu `TL` đã nộp trong phân đoạn `k`.
    - `Perf_k = (PmScore_k + TlScore_k) / 2`.
  - Nếu `EvaluateeRole == TL`:
    - `Perf_k = PmScore_k` (từ phiếu `(PM, TL)`).
  - Nếu `EvaluateeRole == PM`:
    - `Perf_k = HeadScore_k` (từ phiếu `(Head, PM)`).
- **Tổng hợp `RawPerformance` toàn kỳ:**
  - `RawPerformance = RoundHalfUp(Σ (Perf_k × SubmittedEffortDays_k) / Σ SubmittedEffortDays_k, 4)`
- **Độ phủ dữ liệu (`Coverage >= 70%`):**
  - Tính trên `EffectiveEffortDays`:
    - `PerfCoverage = TotalSubmittedPerfEffortDays / TotalExpectedPerfEffortDays` (và kiểm tra từng nguồn bắt buộc của vai trò đó đạt `>= 70%`, tránh tình trạng Member chỉ có PM chấm 100% mà TL chấm 0% vẫn đạt 50% tổng).
    - `MentorCoverage = SubmittedMentorDays / ExpectedMentorDays >= 70%`.
  - **Ngưỡng tham gia dự án tối thiểu (xử lý bench):** Nếu tổng `TotalExpectedPerfEffortDays` trong kỳ `< MinProjectEffortDays` (đề xuất cấu hình mặc định `15` hoặc `30` ngày quy đổi) -> đánh dấu `InsufficientData` kèm lý do rõ ràng.

#### Bước 4: Potential & 9-Box
- Giữ nguyên công thức `RawPotential` từ nguồn Mentor (hoặc mở rộng theo quyết định Câu hỏi #3).
- Giữ nguyên ngưỡng 9-Box (`< 2.5`, `[2.5, 3.75)`, `>= 3.75`), cơ chế Calibration, Approval, `ApprovalSnapshotJson` (bổ sung mảng `RoleProjectBreakdown` vào JSON snapshot).

---

## 7. Phạm vi ảnh hưởng (Impact Analysis)

| Tầng hệ thống | Phạm vi thay đổi cụ thể | Mức độ ảnh hưởng |
|---|---|---|
| **Database Schema** | 1) `ProjectAssignments`: thêm `AllocationPercent INT NOT NULL DEFAULT 100` + `CHECK (1..100)`.<br>2) `AssessmentTemplates`: thêm `TargetRole NVARCHAR(20) NULL` (`Member`/`TL`/`PM`), đổi unique index từ `(CycleId, Source)` sang `(CycleId, Source, TargetRole)`, mở rộng `CK_AssessmentTemplates_Source` thêm `Head`.<br>3) `AssessmentTasks`: thêm `EvaluateeRole NVARCHAR(20) NULL`, `AllocationPercent INT NOT NULL DEFAULT 100`, `EffectiveEffortDays DECIMAL(9,4) NOT NULL`, mở rộng `CK_AssessmentTasks_Source` thêm `Head`.<br>4) `CycleParticipants`: thêm `ExpectedHeadDays`, `UncoveredHeadDays`, `ExpectedPerfEffortDays` (DECIMAL).<br>5) `AssessmentResults`: thêm `HeadScore DECIMAL(6,4) NULL`, `HeadCoverage DECIMAL(5,4) NOT NULL DEFAULT 0`, `BreakdownJson NVARCHAR(MAX) NULL` (hoặc lưu trong `ApprovalSnapshotJson`). | **Trung bình – Cao** (backward-compatible bằng default values cho dữ liệu cũ) |
| **Backend (`TalentHub.API`)** | 1) `Models/Enums.cs`: thêm `AssessmentSource.Head`.<br>2) `Services/DefaultTemplates.cs`: thêm bộ tiêu chí `(PM, TL)` và `(Head, PM)`.<br>3) `Services/ProjectService.cs`: validate `AllocationPercent`, chặn trùng `(ProjectId, EmployeeId)` khác role, kiểm tra tổng `% <= 100%`, thêm `ChangeAssignmentAsync`.<br>4) `Services/CycleService.cs`: viết lại `ComputeParticipantPlan` phân tách theo `(ProjectId, Role, AllocationPercent)`, sinh phiếu `Head` cho `PM`, cập nhật `PreviewCycleAsync`, `GetProgressAsync`, `StartReviewAsync`.<br>5) `Services/ScoringCalculator.cs`: thêm hàm tính theo `EffectiveEffortDays` và nhóm theo `(ProjectId, EvaluateeRole)`.<br>6) `Services/ResultService.cs`: trả về `HeadScore`/`HeadCoverage`, nhóm `evaluatorBreakdown` kèm `EvaluateeRole` và `AllocationPercent`, cập nhật `ApprovalSnapshotJson`.<br>7) `Controllers/ProjectsController.cs` & `DTOs/`: bổ sung field `allocationPercent`, `evaluateeRole`, `headScore`, endpoint đổi vai trò/allocation. | **Cao** (tập trung ở 4 service cốt lõi, giữ nguyên cấu trúc layered) |
| **Frontend (`frontend/src`)** | 1) `types/api.ts`, `utils/labels.ts`, `cycles/taskProgress.ts`: thêm `Head`, `EvaluateeRole`, `AllocationPercent`.<br>2) `projects/ProjectDetailPage.tsx`: thêm cột & form `Allocation (%)`, thao tác đổi vai trò/phân bổ.<br>3) `cycles/HrbpSetup.tsx`, `HrbpProgress.tsx`, `HrbpTasks.tsx`: hiển thị template theo vai trò, hỗ trợ nguồn `Head`, cột vai trò & `%`.<br>4) `tasks/MyTasksPage.tsx` & `TaskFormPage.tsx`: gộp phiếu cùng `(Cycle, Employee)` thành 1 màn hình theo Dự án & Giai đoạn.<br>5) `app/MainLayout.tsx`: luôn hiển thị `/tasks` cho Head (kể cả khi `pendingTasksCount === 0` nếu có phiếu đã nộp).<br>6) `results/HeadReviewDetail.tsx`: thêm dòng `BU Head` trong bảng nguồn, nhóm breakdown theo Dự án/Vai trò/Giai đoạn.<br>7) `employees/EmployeeDetailPage.tsx`: thêm cột `Allocation (%)`, ma trận 9-Box cá nhân & điểm thành phần (theo quyền). | **Trung bình – Cao** (tận dụng các shared components `WorkspaceTable`, `WorkspacePageHeader`, `WorkspaceStatusPill`) |
| **Dữ liệu hiện có** | Các kỳ đã `Published`/`Closed` phải được **bảo toàn 100%** (không tính lại điểm lịch sử). Các bản ghi `ProjectAssignments` cũ nhận mặc định `AllocationPercent = 100`. Các `AssessmentTemplates` cũ có `TargetRole = NULL` (hoặc `Member` cho PM/TL) để không gãy dữ liệu cũ. | **An toàn** (zero breaking change cho dữ liệu lịch sử) |

---

## 8. Phương án triển khai, Migration & Danh sách Test Cases cần bổ sung

### 8.1. Lộ trình triển khai đề xuất (4 Phase, cuốn chiếu)

1. **Phase 1 — Database Migration & Project Allocation:**
   - Tạo 1 EF Core migration duy nhất (`AddMultiRoleAndAllocationAssessment`):
     - Thêm cột mới với giá trị mặc định an toàn (`AllocationPercent = 100`, `HeadCoverage = 0`, `TargetRole = NULL`).
     - Cập nhật check constraints (`CK_AssessmentTemplates_Source`, `CK_AssessmentTasks_Source`) và unique index `UX_AssessmentTemplates_Cycle_Source_TargetRole`.
     - Chạy data backfill: với `AssessmentTemplates` đã tồn tại có `Source IN ('PM', 'TL')`, giữ nguyên không ảnh hưởng kỳ đã đóng; kỳ mới tạo sẽ seed đủ bộ template theo `(Source, TargetRole)`.
   - Triển khai logic `ProjectService` (Allocation %, chặn đa vai trò trong cùng dự án, kiểm tra tổng `%`, `ChangeAssignmentAsync`).
2. **Phase 2 — Core Engine (Task Generation & Scoring):**
   - Cập nhật `DefaultTemplates` với bộ tiêu chí riêng cho `Member`, `TL`, `PM`.
   - Nâng cấp `CycleService.ComputeParticipantPlan`, `PreviewCycleAsync`, `GetProgressAsync`, `StartReviewAsync` và `ScoringCalculator`.
   - Cập nhật `ResultService` (breakdown theo dự án/vai trò, `HeadScore`, `ApprovalSnapshotJson`).
3. **Phase 3 — Frontend UI/UX:**
   - Cập nhật HRBP (Project Allocation, Cycle Setup/Progress/Tasks).
   - Triển khai màn hình gộp phiếu theo `(Cycle, Employee)` cho Evaluator (`MyTasksPage` + `TaskFormPage`) và mở menu `/tasks` cho Head.
   - Cập nhật `HeadReviewDetail` (bảng nguồn có `Head`, breakdown theo Dự án/Giai đoạn/Vai trò) và `EmployeeDetailPage` (Allocation %, 9-Box cá nhân).
4. **Phase 4 — Automated Tests & Regression:**
   - Chạy toàn bộ test cũ (đảm bảo không regress `Member` flow) + bổ sung đầy đủ bộ Unit, Integration và E2E tests mới.

### 8.2. Danh sách Test Cases cần bổ sung

#### A. Unit Tests (`ScoringCalculatorTests`)
- `MULTI_01`: 2 dự án đồng thời khác Allocation (80% × 90d điểm 4.5 + 20% × 90d điểm 3.0 -> kết quả chính xác `4.2000`, không phải `3.7500`).
- `MULTI_02`: 1 dự án thay đổi Allocation giữa kỳ (45d @ 50% + 45d @ 100% -> trọng số 22.5 vs 45 effort-days).
- `ROLE_01`: Nhân viên là `TL` cả kỳ -> chỉ cần nguồn `PM` (100% Performance) + `Mentor`, không bị `InsufficientData` vì thiếu `TL`.
- `ROLE_02`: Nhân viên là `PM` cả kỳ -> chỉ cần nguồn `Head` (100% Performance) + `Mentor`, không bị `InsufficientData` vì thiếu `PM`/`TL`.
- `ROLE_03`: Nhân viên đổi vai trò giữa kỳ `Member (45d)` -> `TL (45d)` -> tính `Perf_Member` từ `(PM+TL)/2` và `Perf_TL` từ `PM`, sau đó lấy trung bình có trọng số theo effort-days.
- `ROLE_04`: Nhân viên đa vai trò đa dự án đồng thời (`TL` dự án A 60% + `Member` dự án B 40%) -> tính đúng điểm từng vai trò và tổng hợp đúng `RawPerformance`.
- `BENCH_01`: Nhân viên chỉ có 5 ngày dự án trong kỳ 90 ngày (< ngưỡng tối thiểu) -> trả về `InsufficientData`.
- `COV_01`: Độ phủ `>= 70%` tính theo `EffectiveEffortDays` (kể cả khi `Waived` giữ nguyên mẫu số và `Replaced` giữ nguyên effort-days).

#### B. Integration Tests (`ProjectAndMentoringTests`, `CycleAndTaskTests`, `ReviewAndPublishTests`)
- `PRJ_ALLOC_01`: Chặn gán `AllocationPercent <= 0` hoặc `> 100` (400).
- `PRJ_ALLOC_02`: Chặn 1 nhân viên giữ 2 vai trò đồng thời trong cùng 1 dự án (`Member` + `TL`) (409).
- `PRJ_ALLOC_03`: Kiểm tra tổng `AllocationPercent > 100%` trên nhiều dự án đồng thời (409 hoặc warning theo quyết định nghiệp vụ).
- `PRJ_ALLOC_04`: `ChangeAssignmentAsync` đổi `Member -> TL` hoặc đổi `50% -> 100%` giữa kỳ đóng bản ghi cũ và tạo bản ghi mới nối tiếp không hở ngày.
- `CYCLE_ROLE_01`: Mở kỳ với nhân sự gồm `Member`, `TL`, `PM`, và nhân sự đổi vai trò `Member -> TL` -> kiểm tra đúng số lượng task, đúng `TemplateId` (bộ tiêu chí theo vai trò), đúng `EvaluatorId` (Head chấm PM), đúng `AllocationPercent`.
- `CYCLE_ROLE_02`: Preview kỳ không báo cảnh báo sai "Thiếu nguồn TL/PM" cho nhân sự là `TL`/`PM`.
- `CYCLE_HEAD_EVAL_01`: BU Head lưu nháp & nộp phiếu `AssessmentSource.Head` cho PM -> `StartReviewAsync` tính ra `HeadScore` và `RawPerformance` hợp lệ -> BU Head Review & Approve thành công.
- `CYCLE_SELF_01`: Đảm bảo không bao giờ sinh phiếu mà `EvaluatorId == EmployeeId` (trừ `Self`), kể cả khi BU Head kiêm PM (phải do BU Head khác chấm hoặc chặn mở kỳ nếu chỉ có 1 BU Head).
- `HIST_01`: Dữ liệu kỳ `Published`/`Closed` cũ không bị thay đổi sau migration và vẫn truy vấn bình thường.

#### C. E2E Tests (Playwright)
- `E2E_HRBP_ALLOC`: HRBP phân bổ nhân sự vào 2 dự án đồng thời (60% / 40%), đổi vai trò giữa kỳ, mở kỳ và kiểm tra Preview.
- `E2E_EVAL_GROUPED`: PM/Head vào `/tasks`, mở màn hình gộp của 1 nhân viên có 2 dự án/giai đoạn, chấm điểm từng tab với bộ tiêu chí tương ứng và nộp phiếu.
- `E2E_HEAD_REVIEW`: Head xem `HeadReviewDetail` có đủ điểm nguồn `Head`/`PM`/`TL`/`Mentor`, breakdown theo dự án/vai trò, calibrate và approve.

---

## 9. Các vấn đề nghiệp vụ cần xác nhận trước khi triển khai

Để tránh giả định sai nghiệp vụ khi code, đề nghị xác nhận **6 điểm sau** trước khi bước vào Phase 1:

1. **Quy tắc tổng `Allocation (%)` của 1 nhân viên tại cùng một thời điểm:**
   - Nên **chặn cứng (Hard block — HTTP 409)** nếu tổng `Allocation (%) > 100%`, hay **cho phép vượt 100%** (ví dụ tối đa 120–150% khi kiêm nhiệm) kèm cảnh báo và tự chuẩn hóa (normalize) trọng số khi tính điểm?
2. **Ai là người chấm Performance cho `Team Leader (TL)`?**
   - Phương án A *(Đề xuất)*: **PM chấm 100%** bằng bộ tiêu chí riêng của TL (nếu dự án không có PM thì BU Head chấm).
   - Phương án B: **PM (50%) + BU Head (50%)**?
3. **Ai chấm Potential cho `PM` (và `TL` cấp cao) khi họ không có Mentor?**
   - Trong thực tế, PM thường là cấp Senior/Manager nên có thể không được gán Mentor. Nếu PM không có Mentor:
     - Phương án A *(Đề xuất)*: Nếu PM có Mentor thì dùng Mentor; nếu không có Mentor thì **BU Head chấm cả Potential** (hoặc dùng 1 phiếu Head gồm 2 phần Performance + Potential).
     - Phương án B: Bắt buộc mọi PM/TL phải có Mentor (giữ nguyên rule hiện tại: thiếu Mentor -> `InsufficientData`).
4. **Trường hợp hệ thống có nhiều BU Head, chọn BU Head nào làm Evaluator cho PM?**
   - Gán mặc định cho BU Head phụ trách (chọn trên màn hình Dự án / Thiết lập kỳ, hoặc mặc định BU Head đầu tiên nếu BU chỉ có 1 Head), và cho phép HRBP thay đổi trước khi mở kỳ?
5. **Ngưỡng tham gia dự án tối thiểu để đủ điều kiện tính Performance (xử lý thời gian bench):**
   - Đề xuất: Nhân viên cần có tổng thời gian tham gia dự án quy đổi `>= 30 ngày` (hoặc `>= 30%` số ngày làm việc trong kỳ) mới tính Performance; dưới ngưỡng này -> `InsufficientData`. Có áp dụng ngưỡng này hay giữ nguyên không giới hạn?
6. **Chính thức hóa bộ tiêu chí đánh giá mẫu cho `TL` và `PM`:**
   - Xác nhận danh sách tiêu chí, trọng số (tổng = 100%) và rubric thang 1–5 cho:
     - `(PM -> TL)` (ví dụ: Technical Leadership 35%, Code/Architecture Quality 25%, Team Delivery & Unblocking 20%, Coaching & Process 20%).
     - `(Head -> PM)` (ví dụ: Project Delivery & Scope/Schedule 35%, Risk & Stakeholder Management 25%, Resource & Team Leadership 20%, Business Impact & Ownership 20%).
