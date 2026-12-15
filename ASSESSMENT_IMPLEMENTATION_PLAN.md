# KẾ HOẠCH TRIỂN KHAI NGHIỆP VỤ ĐÁNH GIÁ ĐA DỰ ÁN, ĐA VAI TRÒ & ĐA NGUỒN — PEOPLECORE

> **Trạng thái tài liệu:** Implementation Plan (Chưa chỉnh sửa source code, chưa chạy migration).
>
> **Kiến trúc mục tiêu:** Giữ nguyên **Single-project Layered Architecture** (`TalentHub.API`: `Controllers → Services → Repositories/UnitOfWork → EF Core / SQL Server`) và **Frontend React + TypeScript + Ant Design + React Query**.
>
> **Cơ sở đối chiếu:** Kiểm chứng trực tiếp với `ASSESSMENT_BUSINESS_AUDIT.md`, `backend/src/TalentHub.API/`, `backend/tests/`, và `frontend/src/`.

---

## Mục lục

1. [Tóm tắt kết quả Audit hiện tại](#1-tóm-tắt-kết-quả-audit-hiện-tại)
2. [Business Rules hoàn chỉnh](#2-business-rules-hoàn-chỉnh)
3. [Ma trận vai trò, quyền hạn và người đánh giá](#3-ma-trận-vai-trò-quyền-hạn-và-người-đánh-giá)
4. [Sơ đồ nghiệp vụ AS-IS và TO-BE](#4-sơ-đồ-nghiệp-vụ-as-is-và-to-be)
5. [Mô hình dữ liệu và ERD](#5-mô-hình-dữ-liệu-và-erd)
6. [Thuật toán sinh phiếu đánh giá](#6-thuật-toán-sinh-phiếu-đánh-giá)
7. [Công thức Scoring Engine và Coverage](#7-công-thức-scoring-engine-và-coverage)
8. [Ví dụ tính điểm đầy đủ (Golden Calculation Examples)](#8-ví-dụ-tính-điểm-đầy-đủ-golden-calculation-examples)
9. [API Contracts](#9-api-contracts)
10. [Migration và Rollback Strategy](#10-migration-và-rollback-strategy)
11. [Danh sách file, class, service và component bị ảnh hưởng](#11-danh-sách-file-class-service-và-component-bị-ảnh-hưởng)
12. [Thiết kế UI/UX theo từng Role](#12-thiết-kế-uiux-theo-từng-role)
13. [Test Matrix và Acceptance Criteria](#13-test-matrix-và-acceptance-criteria)
14. [Implementation Phases theo thứ tự phụ thuộc](#14-implementation-phases-theo-thứ-tự-phụ-thuộc)
15. [Rủi ro, vấn đề còn thiếu và các quyết định nghiệp vụ cần xác nhận](#15-rủi-ro-vấn-đề-còn-thiếu-và-các-quyết-định-nghiệp-vụ-cần-xác-nhận)

---

## 1. Tóm tắt kết quả Audit hiện tại

Đối chiếu `ASSESSMENT_BUSINESS_AUDIT.md` với mã nguồn thực tế của `TalentHub.API` và `frontend/src`, hệ thống hiện tại phân thành 3 nhóm rõ rệt:

### 1.1. Nghiệp vụ đã hỗ trợ tốt (Giữ nguyên & kế thừa)

| Hạng mục | Vị trí mã nguồn thực tế | Ghi chú kế thừa |
|---|---|---|
| Sinh phiếu theo lịch sử phân công nửa mở `[StartOn, EndExclusive)` | `CycleService.ComputeParticipantPlan` (`CycleService.cs:1023-1169`), `DateInterval` (`ScoringCalculator.cs:3-40`) | Kế thừa cơ chế giao khoảng thời gian nửa mở và `OpenIdempotencyKey`. |
| Nhiều phiếu độc lập theo `AssignmentKey` & `RowVersion` | `AppDbContext.cs:376-378` (`UX_AssessmentTasks_Participant_Source_Key`), `AssessmentTask.cs` | Mở rộng `AssignmentKey` thêm `EvaluateeRole` và `AllocationPercent`. |
| Vòng đời kỳ đánh giá chặt chẽ | `AssessmentCycle.cs`, `CycleService.cs`, `ResultService.cs` | Giữ nguyên `Draft → Open → Reviewing → Approved → Published → Closed` (và `Cancelled`). |
| Ngoại lệ `Waived` (giữ mẫu số) & `Replaced` (giữ ngày/trọng số gốc) | `CycleService.WaiveTaskAsync` (`:865-898`), `ReplaceTaskEvaluatorAsync` (`:787-863`) | Mở rộng `ReplaceTaskEvaluatorAsync` kế thừa thêm `EvaluateeRole`, `AllocationPercent`, `EffectiveEffortDays`, `SegmentKey`. |
| Chống tự hướng dẫn & chống chu trình Mentoring | `CK_MentorAssignments_NoSelf` (`AppDbContext.cs:181`), `MentoringService.EnsureNoMenteeOverlapAndNoCycleAsync` (`:273-325`) | Giữ nguyên, bổ sung kiểm tra theo từng lát cắt thời gian. |
| Quy tắc `RawScore`, `CalibrationLogs`, `ApprovalSnapshotJson`, 9-Box (`2.5`, `3.75`) | `ScoringCalculator.ComputeBox` (`:145-157`), `ResultService.cs:194-327` | Giữ nguyên bất biến và mở rộng `ApprovalSnapshotJson` + `BreakdownJson`. |
| Giao dịch `Serializable` chống race condition | `IUnitOfWork.ExecuteInSerializableTransactionAsync` | Áp dụng nhất quán cho thêm/đổi phân công Allocation, mở kỳ, nộp phiếu và bắt đầu rà soát. |

### 1.2. Nghiệp vụ hiện đang sai / thiếu (Cần sửa & bổ sung)

| # | Vấn đề cốt lõi đã kiểm chứng trên code | Bằng chứng mã nguồn | Trạng thái |
|---|---|---|---|
| 1 | **100% PM và TL rơi vào `InsufficientData`** | `CycleService.cs:1091-1092, 1106, 1135`; `ScoringCalculator.cs:122` | **Cần sửa** |
| 2 | **Không tách giai đoạn theo vai trò (`Member → TL → PM`)** | `CycleService.cs:1082-1088` (`MergeOverlapping` gộp bỏ qua `Role`) | **Cần sửa** |
| 3 | **Cho phép 1 nhân viên giữ 2 vai trò đồng thời trong cùng 1 dự án** | `ProjectService.cs:436` (chỉ kiểm tra `a.Role == role`) | **Cần sửa** |
| 4 | **Chưa có `Allocation (%)` & kiểm soát tổng `<= 100%`** | `ProjectAssignment.cs`, `ScoringCalculator.cs:98-103` | **Cần bổ sung** |
| 5 | **Chưa có nguồn `Head` và lịch sử BU Head phụ trách dự án** | `Enums.cs:68-74`, `Project.cs`, `DemoSeeder.cs:89-90` (có sẵn `head1`, `head2` nhưng không gắn vào dự án) | **Cần bổ sung** |
| 6 | **Template khóa cứng 1-1 theo `(CycleId, Source)`** | `AppDbContext.cs:316`, `DefaultTemplates.cs` (thiếu `(PM, TL)` và `(Head, PM)`) | **Cần sửa & bổ sung** |
| 7 | **Chưa có ngưỡng tối thiểu thời gian dự án quy đổi (bench 30%)** | `CycleService.cs:1091-1092` (bench 89/90 ngày vẫn đạt `Coverage = 100%`) | **Cần bổ sung** |
| 8 | **Ẩn menu `/tasks` của Head/HRBP khi `pendingTasksCount === 0`** | `MainLayout.tsx:130-137`, `AuthService.cs:289-301` | **Cần sửa** |
| 9 | **Danh sách phiếu phẳng, tách nhiều màn chi tiết cho cùng nhân viên** | `MyTasksPage.tsx`, `TaskFormPage.tsx` | **Cần nâng cấp** |
| 10 | **Trùng lặp màn chi tiết nhân sự & kết quả cá nhân, thiếu 9-Box 3×3 cá nhân** | `EmployeeDetailPage.tsx`, `MyResultsPage.tsx`, `MyHistoryPage.tsx` | **Cần hợp nhất** |

### 1.3. Chốt các quyết định nghiệp vụ từ Audit

So với 6 câu hỏi mở trong Section 9 của `ASSESSMENT_BUSINESS_AUDIT.md`, kế hoạch này chốt theo yêu cầu nghiệp vụ chính thức:

1. **Tổng Allocation > 100%:** **Hard-block (`409 Conflict`)** tại mọi thời điểm.
2. **Performance của Team Leader:** **PM 100%** (không fallback sang Head).
3. **Potential của Member, TL và PM:** **Mentor 100%** (không tự động chuyển sang Head khi thiếu Mentor).
4. **Nhiều BU Head:** Bắt buộc gán **Head phụ trách theo dự án có lịch sử thời gian** (`ProjectHeadAssignments`), không chọn ngẫu nhiên hoặc lấy người đầu tiên.
5. **Ngưỡng bench:** Tổng ngày dự án quy đổi tối thiểu đạt **30% số ngày đủ điều kiện** trong kỳ (`TotalExpectedPerfEffortDays >= 0.30 × EligibleDays`).
6. **Bộ tiêu chí `(PM, TL)` và `(Head, PM)`:** Áp dụng đúng 4 tiêu chí + trọng số (35%/25%/20%/20%) kèm rubric chi tiết thang 1–5.

---

## 2. Business Rules hoàn chỉnh

### 2.1. Phân tách 3 tầng vai trò (BR-ROLE)

- **BR-ROLE-01 (System Role):** Lưu tại `User.RolesMask` (`Employee=1`, `HRBP=2`, `BUHead=4`, `SysAdmin=8`). Mọi tài khoản luôn có bit `Employee`. Một tài khoản có thể có tổ hợp quyền hệ thống hợp lệ.
- **BR-ROLE-02 (Project Role):** Phát sinh từ `ProjectAssignments` theo thời gian hiệu lực `[StartOn, EndExclusive)`: `Member`, `TL`, `PM`. Không lưu cố định trên bảng `Users` hay `Employees`.
- **BR-ROLE-03 (Mentoring Role):** Phát sinh từ `MentorAssignments` theo `[StartOn, EndExclusive)`: `Mentor`, `Mentee`. Độc lập hoàn toàn với System Role và Project Role.
- **BR-ROLE-04 (Đa vai trò & đa dự án):** Một nhân viên đồng thời có thể:
  - Tham gia nhiều dự án cùng lúc với các `ProjectRole` khác nhau (VD: `TL` dự án A, `Member` dự án B, `PM` dự án C).
  - Thay đổi `ProjectRole` nhiều lần trong cùng một dự án và trong cùng một kỳ đánh giá.
  - Vừa là `PM`/`TL`/`Member`, vừa là `Mentor` của người khác, vừa là `Mentee` của một Mentor khác.
  - Đánh giá cùng một nhân viên dưới nhiều danh nghĩa khác nhau (VD: vừa là `PM` chấm Performance vừa là `Mentor` chấm Potential) nếu có quan hệ phân công hợp lệ.

### 2.2. Phân bổ nhân sự & lịch sử (BR-ALLOC)

- **BR-ALLOC-01 (Phạm vi Allocation):** Mỗi `ProjectAssignment` có `AllocationPercent` nguyên trong khoảng `1..100`.
- **BR-ALLOC-02 (Trần 100% Hard-Block):** Tại bất kỳ ngày dương lịch `d` nào, tổng `AllocationPercent` trên toàn bộ `ProjectAssignments` đang hiệu lực (`StartOn <= d < EndExclusive`) của một nhân viên trên tất cả các dự án **không được vượt quá 100%**. Vi phạm bị chặn cứng (`HTTP 409 ALLOCATION_EXCEEDS_100`).
- **BR-ALLOC-03 (Đơn vai trò trong cùng dự án):** Trong cùng một dự án, tại bất kỳ ngày `d` nào, một nhân viên chỉ được giữ **tối đa 1 `ProjectRole`** (`Member` hoặc `TL` hoặc `PM`). Vi phạm bị chặn cứng (`HTTP 409 PROJECT_ROLE_OVERLAP`).
- **BR-ALLOC-04 (Đơn PM / Đơn TL / Đơn Head phụ trách mỗi dự án):** Tại bất kỳ ngày `d` nào, mỗi dự án chỉ có tối đa 1 `PM`, tối đa 1 `TL` (trong `ProjectAssignments`) và tối đa 1 `Responsible Head` (trong `ProjectHeadAssignments`).
- **BR-ALLOC-05 (Mentoring độc lập Allocation):** `MentorAssignment` không có `AllocationPercent` và không cộng vào tổng Allocation 100%.
- **BR-ALLOC-06 (Bảo toàn lịch sử, không ghi đè):** Mọi thay đổi về vai trò, tỷ lệ phân bổ, PM/TL hoặc Head phụ trách phải đóng bản ghi cũ tại `EffectiveOn` (`EndExclusive = EffectiveOn`) và tạo bản ghi mới bắt đầu từ `EffectiveOn` kế thừa `EndExclusive` cũ.
- **BR-ALLOC-07 (Chống tự hướng dẫn & chu trình Mentoring):** Chặn `MentorId == MenteeId` (DB Check + Service) và chặn mọi chu trình có hướng `A → B → ... → A` tại bất kỳ lát cắt thời gian giao nhau nào.
- **BR-ALLOC-08 (Nhất quán đồng thời):** Mọi thao tác thêm mới, thay thế PM/TL/Head, thay đổi vai trò/Allocation đều chạy trong `Serializable` transaction và hỗ trợ optimistic concurrency (`If-Match` / `RowVersion`).

### 2.3. Người đánh giá & Chống tự chấm (BR-EVAL)

- **BR-EVAL-01 (Ma trận nguồn bắt buộc):**
  - `Member`: Performance = `PM (50%) + TL (50%)`; Potential = `Mentor (100%)`.
  - `TL`: Performance = `PM (100%)`; Potential = `Mentor (100%)`.
  - `PM`: Performance = `BU Head phụ trách dự án (100%)`; Potential = `Mentor (100%)`.
- **BR-EVAL-02 (Self-assessment):** Tách biệt hoàn toàn (`Source = Self`), trọng số `0`, chỉ lưu nhận xét & minh chứng tham khảo, không chấm điểm tiêu chí và không đóng góp vào điểm chính thức.
- **BR-EVAL-03 (Cấm tự chấm):** Không bao giờ sinh phiếu đánh giá chính thức có `EvaluatorId == EmployeeId` (kể cả PM, TL, Head, Mentor). Cấm HRBP dùng `ReplaceTaskEvaluatorAsync` gán `EvaluatorId == EmployeeId`.
- **BR-EVAL-04 (Không tự động fallback / không chuyển trọng số):** Nếu thiếu người đánh giá bắt buộc (VD: dự án thiếu TL, thiếu PM, thiếu Head phụ trách, hoặc nhân viên thiếu Mentor), hệ thống **không** tự chuyển trọng số sang nguồn khác; phần ngày/effort thiếu giữ nguyên trong mẫu số kỳ vọng và cảnh báo ở màn Preview.
- **BR-EVAL-05 (Head vừa chấm PM vừa rà soát/Calibration):** BU Head phụ trách dự án được phép chấm phiếu Performance cho PM, và vẫn được rà soát, Calibration và phê duyệt kết quả của PM đó (vì không phải tự duyệt bản thân), với điều kiện hệ thống lưu riêng `RawPerformance/RawPotential/RawBox` và `FinalPerformance/FinalPotential/FinalBox` cùng `CalibrationLogs`. BU Head vẫn bị chặn tuyệt đối tự rà soát/Calibration/phê duyệt kết quả của **chính mình**.
- **BR-EVAL-06 (Mentor được đánh giá như nhân viên bình thường):** Mentor được đánh giá Performance theo `ProjectRole` thực tế (`Member`/`TL`/`PM`) và Potential theo Mentor của chính họ. Hoạt động Mentoring được hiển thị trong tab Dự án & Mentoring như minh chứng năng lực, không tạo trục thứ 3 trong 9-Box.
- **BR-EVAL-07 (Kiêm nhiệm nhiều nguồn đánh giá):** Khi 1 người giữ nhiều vai trò đánh giá đối với cùng 1 nhân viên (VD: PM dự án A kiêm Mentor của nhân viên B), hệ thống sinh **2 phiếu độc lập** (1 phiếu Performance `PM`, 1 phiếu Potential `Mentor`) với bộ tiêu chí, nhận xét, trạng thái riêng; không loại bỏ vì trùng `EvaluatorId`, không gộp điểm; gắn cờ nhận diện `isMultiSourceEvaluator` khi Head rà soát.

### 2.4. Bộ tiêu chí, Scoring, Coverage & Vòng đời (BR-SCORE & BR-CYCLE)

- **BR-SCORE-01 (Template theo `(Source, EvaluateeRole)`):** Mỗi kỳ sở hữu bộ 6 template độc lập được snapshot vào `AssessmentTemplate.SnapshotJson` khi mở kỳ. Chỉnh sửa cấu hình ở kỳ sau không ảnh hưởng kỳ đã mở/đóng.
- **BR-SCORE-02 (Đơn vị trọng số):** Performance tổng hợp theo `EffectiveEffortDays = ObservedDays × AllocationPercent / 100`. Potential tổng hợp theo `ObservedDays` hướng dẫn thực tế.
- **BR-SCORE-03 (Ngưỡng Coverage & Bench):**
  - Độ phủ tối thiểu cho từng nguồn bắt buộc trong segment và toàn kỳ Performance: `>= 70%` (`0.70m`).
  - Độ phủ tối thiểu cho Potential (Mentor): `>= 70%` (`0.70m`) trên `EligibleDays`.
  - Ngưỡng tham gia dự án tối thiểu: `TotalExpectedPerfEffortDays >= 30% × EligibleDays`.
  - Thiếu bất kỳ điều kiện nào → `Status = InsufficientData`, điểm `null` (không gán `0`), lưu danh sách nguyên nhân cụ thể (`InsufficientReasonsJson`).
- **BR-SCORE-04 (Duy nhất 1 kết quả chính thức/nhân viên/kỳ):** Dù sinh nhiều `AssessmentTask` ở Backend, mỗi `(CycleId, EmployeeId)` chỉ có **duy nhất 1 `AssessmentResult`** (1 Performance, 1 Potential, 1 vị trí 9-Box).
- **BR-CYCLE-01 (Vòng đời bất biến):** Giữ nguyên `Draft → Open → Reviewing → Approved → Published → Closed` (chỉ được `Cancel` từ `Draft`/`Open`). Không cho nhảy cóc hay quay ngược trạng thái.
- **BR-CYCLE-02 (`ScoringVersion`):** Kỳ cũ giữ `ScoringVersion = 1` và nguyên vẹn snapshot; kỳ mới dùng `ScoringVersion = 2`. Không tự tính lại kỳ đã tồn tại.

---

## 3. Ma trận vai trò, quyền hạn và người đánh giá

### 3.1. Ma trận nguồn đánh giá & bộ tiêu chí

| Vai trò được đánh giá (`EvaluateeRole`) | Nguồn Performance | Trọng số nội bộ Performance | Template Performance | Nguồn Potential | Template Potential | Tự đánh giá |
|---|---|---|---|---|---|---|
| **Member** | `PM` + `TL` | `PM 50%` + `TL 50%` | `(PM, Member)` & `(TL, Member)` | `Mentor (100%)` | `(Mentor, null)` | `(Self, null)` (0%) |
| **Team Leader (`TL`)** | `PM` | `PM 100%` | `(PM, TL)` | `Mentor (100%)` | `(Mentor, null)` | `(Self, null)` (0%) |
| **Project Manager (`PM`)** | `BU Head` phụ trách dự án | `Head 100%` | `(Head, PM)` | `Mentor (100%)` | `(Mentor, null)` | `(Self, null)` (0%) |

### 3.2. Bộ tiêu chí & Rubric thang 1–5 bổ sung

Giữ nguyên 4 template hiện tại trong `DefaultTemplates.cs`: `(PM, Member)`, `(TL, Member)`, `(Mentor, null)`, `(Self, null)`. Bổ sung 2 template mới:

#### A. Template `(Source = PM, TargetRole = TL)` — PM đánh giá Team Leader

| Code | Tiêu chí | Trọng số | Mức 1 | Mức 2 | Mức 3 | Mức 4 | Mức 5 |
|---|---|---|---|---|---|---|---|
| `technical_leadership` | Dẫn dắt kỹ thuật | **35%** (`0.3500`) | Không định hướng được giải pháp kỹ thuật; nhóm thường xuyên bế tắc | Định hướng kỹ thuật thiếu nhất quán, còn phụ thuộc nhiều vào PM/người khác | Đưa ra giải pháp kỹ thuật phù hợp, dẫn dắt nhóm hoàn thành yêu cầu | Chủ động thiết kế kiến trúc tốt, tối ưu giải pháp cho các bài toán phức tạp | Định chuẩn kỹ thuật vượt trội, tạo tác động tích cực rộng hơn phạm vi nhóm |
| `technical_quality` | Chất lượng kỹ thuật | **25%** (`0.2500`) | Sản phẩm/code nhóm nhiều lỗi nghiêm trọng, không kiểm soát review | Chất lượng đầu ra thiếu ổn định, bỏ sót nhiều lỗi khi review | Đảm bảo chuẩn chất lượng, review kỹ và giữ tỷ lệ lỗi trong ngưỡng cho phép | Chủ động áp dụng best practices, giảm rõ rệt lỗi tái diễn và nợ kỹ thuật | Nâng tầm chuẩn chất lượng và công cụ kiểm soát cho toàn dự án/đơn vị |
| `delivery_unblocking` | Tiến độ và hỗ trợ nhóm | **20%** (`0.2000`) | Trễ mốc thường xuyên, không phát hiện hoặc không tháo gỡ vướng mắc của nhóm | Hỗ trợ nhóm bị động, thường chỉ xử lý khi đã xảy ra trễ hạn | Bám sát tiến độ, phối hợp tốt với PM và tháo gỡ vướng mắc kịp thời | Dự báo sớm rủi ro kỹ thuật, điều phối hiệu quả giúp nhóm đạt/vượt tiến độ | Tối ưu quy trình giao việc và năng suất nhóm bền vững qua nhiều giai đoạn |
| `member_development` | Phát triển thành viên | **20%** (`0.2000`) | Không kèm cặp hay phản hồi cho thành viên; làm thay hoặc bỏ mặc | Chỉ hướng dẫn khi được hỏi, phản hồi còn chung chung | Hướng dẫn kỹ thuật rõ ràng, phản hồi mang tính xây dựng giúp thành viên tiến bộ | Chủ động kèm cặp, phân quyền hợp lý giúp thành viên nâng bậc năng lực rõ rệt | Xây dựng đội ngũ tự chủ, đào tạo thành công nhân sự kế cận kỹ thuật |

#### B. Template `(Source = Head, TargetRole = PM)` — BU Head đánh giá Project Manager

| Code | Tiêu chí | Trọng số | Mức 1 | Mức 2 | Mức 3 | Mức 4 | Mức 5 |
|---|---|---|---|---|---|---|---|
| `project_delivery` | Kết quả bàn giao | **35%** (`0.3500`) | Dự án trễ hạn nghiêm trọng, sai phạm vi hoặc không đạt cam kết bàn giao | Hoàn thành một phần mục tiêu, còn trễ mốc hoặc phát sinh lỗi bàn giao | Bàn giao đúng phạm vi, tiến độ và chất lượng theo cam kết dự án | Vượt kỳ vọng về tiến độ/chất lượng trong bối cảnh dự án có độ phức tạp cao | Liên tục bàn giao xuất sắc, tạo chuẩn mực vận hành dự án cho toàn đơn vị |
| `risk_client_management` | Quản lý rủi ro và khách hàng | **25%** (`0.2500`) | Không nhận diện rủi ro; gây mất niềm tin hoặc xung đột với khách hàng/stakeholder | Xử lý rủi ro bị động khi sự cố đã xảy ra; giao tiếp khách hàng thiếu chủ động | Nhận diện, theo dõi rủi ro đầy đủ và duy trì giao tiếp minh bạch với stakeholder | Chủ động phòng ngừa rủi ro lớn, xử lý tốt thay đổi phạm vi và tạo sự tin cậy cao | Quản trị rủi ro xuất sắc ở dự án trọng điểm, mở rộng uy tín và cơ hội hợp tác |
| `resource_management` | Quản lý nguồn lực | **20%** (`0.2000`) | Phân bổ nguồn lực bất hợp lý, gây quá tải/lãng phí hoặc mâu thuẫn kéo dài | Theo dõi phân bổ chưa sát, phản ứng chậm khi biến động nhân sự | Phân bổ và điều phối đúng năng lực, giữ ổn định hiệu suất và tinh thần đội ngũ | Tối ưu hóa nguồn lực đa kỹ năng, phối hợp chặt với HRBP/TL phát triển đội ngũ | Điều phối xuất sắc quy mô lớn/đa luồng, xây dựng đội ngũ gắn kết hiệu suất cao |
| `value_ownership` | Giá trị và trách nhiệm | **20%** (`0.2000`) | Né tránh trách nhiệm khi phát sinh vấn đề; không bám mục tiêu kinh doanh | Làm đúng phần việc được giao nhưng thiếu chủ động với kết quả cuối cùng | Chịu trách nhiệm trọn vẹn về kết quả dự án và tuân thủ kỷ luật báo cáo | Chủ động đề xuất cải tiến quy trình, tối ưu chi phí và gia tăng giá trị kinh doanh | Thể hiện tinh thần làm chủ cấp lãnh đạo, tạo giá trị chiến lược cho BU |

### 3.3. Ma trận phân quyền truy cập (RBAC + Relationship-based Scope)

| Nghiệp vụ / Chức năng | Employee | PM / TL (theo dự án) | Mentor (theo phân công) | HRBP | BU Head | SysAdmin |
|---|---|---|---|---|---|---|
| Quản lý Dự án, Phân bổ Allocation %, Gán Head phụ trách | Xem dự án mình tham gia | Xem dự án mình tham gia | Không (trừ khi tham gia) | **Full CRUD** | Xem toàn BU | Không |
| Quản lý Mentoring (Gán / Thay / Kết thúc) | Xem cặp của mình | Xem cặp của mình | Xem cặp của mình + viết Feedback | **Full CRUD** (không xem nội dung Feedback riêng) | Xem toàn BU + Feedback | Không |
| Thiết lập kỳ, Preview, Mở kỳ, Replace/Waive phiếu, Start Review, Publish, Close | Không | Không | Không | **Thực thi** | Xem (Read-only) | Không |
| Chấm phiếu được giao (`PM`/`TL`/`Mentor`/`Head`/`Self`) | Chỉ phiếu `Self` của mình | Phiếu `PM`/`TL` được giao (+ `Self`) | Phiếu `Mentor` được giao (+ `Self`) | Chỉ phiếu được giao (nếu có) | Phiếu `Head` chấm PM (+ phiếu khác nếu được giao) | Chỉ phiếu được giao (nếu có) |
| Xem điểm & nhận xét chi tiết phiếu của người khác | Không | Không | Không | **Không** (chỉ xem metadata & trạng thái) | **Có** (trừ phiếu đánh giá chính mình) | Không |
| Rà soát, Calibration, Phê duyệt kết quả & Phê duyệt kỳ | Không | Không | Không | Xem kết quả tổng hợp | **Thực thi** (trừ kết quả của chính mình) | Không |
| Màn **Theo dõi nhân sự** (`/employees/:id`) | Chỉ xem hồ sơ & kết quả đã công bố của **chính mình** | Chỉ xem chính mình | Xem chính mình + Mentee hiện tại (kết quả đã công bố & IDP) | Xem toàn bộ nhân sự (không thấy điểm/nhận xét riêng từng phiếu evaluator) | Xem toàn bộ nhân sự (gồm breakdown theo dự án/vai trò, trừ điểm chi tiết phiếu của chính mình) | Không |
| Quản trị tài khoản & Audit Logs | Không | Không | Không | Quản lý tài khoản (trừ Head/SysAdmin) | Phân quyền (trừ SysAdmin) | **Full** |

---

## 4. Sơ đồ nghiệp vụ AS-IS và TO-BE

### 4.1. Sơ đồ AS-IS (Hiện trạng & điểm gãy)

```mermaid
flowchart TD
    A1["ProjectAssignments<br/>(Không có Allocation %, cho phép trùng Role khác nhau)"] --> A2["CycleService.OpenCycleAsync"]
    A2 --> A3["MergeOverlapping theo ProjectId<br/>(GỘP BỎ QUA ROLE)"]
    A3 --> A4["ExpectedPmDays += projDays<br/>ExpectedTlDays += projDays"]
    A4 --> A5["PM/TL tự chấm bị SKIP<br/>-> đẩy vào UncoveredDays"]
    A5 --> A6["ScoringCalculator:<br/>Bắt buộc PM>=70% AND TL>=70% AND Mentor>=70%"]
    A6 --> A7["LỖI: 100% PM/TL -> InsufficientData<br/>Đa dự án khác % bị tính 50/50<br/>Bench 89/90 ngày vẫn đạt 100%"]
```

### 4.2. Sơ đồ TO-BE (Đa dự án, đa vai trò, Allocation % & Head Evaluation)

```mermaid
flowchart TD
    B1["ProjectAssignments (Allocation 1..100%, tổng <= 100%, 1 Role/dự án/ngày)<br/>+ ProjectHeadAssignments (Head phụ trách theo ngày hiệu lực)<br/>+ MentorAssignments (độc lập Allocation, DAG không chu trình)"] --> B2["HRBP: Preview & OpenCycleAsync (Serializable, ScoringVersion = 2)"]
    B2 --> B3["Snapshot 6 Templates (Source × TargetRole)<br/>+ Snapshot Participants"]
    B3 --> B4["Với mỗi Eligible Participant:<br/>Tách Performance Segments theo (Project, EvaluateeRole, Allocation%)"]
    B4 --> B5{"EvaluateeRole của Segment?"}
    B5 -->|Member| B6["Sinh task PM (Template PM-Member)<br/>+ task TL (Template TL-Member)"]
    B5 -->|TL| B7["Sinh task PM (Template PM-TL)"]
    B5 -->|PM| B8["Sinh task Head (Template Head-PM)<br/>từ ProjectHeadAssignments"]
    B3 --> B9["Sinh task Mentor từ MentorAssignments<br/>(độc lập dự án) + task Self (weight 0)"]
    B6 --> B10["Evaluator chấm trên màn Hợp nhất theo Nhân viên<br/>(Lưu nháp / Nộp độc lập từng phiếu)"]
    B7 --> B10
    B8 --> B10
    B9 --> B10
    B10 --> B11["HRBP: StartReviewAsync (Expire phiếu tồn)<br/>-> ScoringCalculator V2"]
    B11 --> B12{"Kiểm tra:<br/>1. Effort dự án >= 30% EligibleDays<br/>2. OverallPerfCoverage >= 70%<br/>3. MentorCoverage >= 70%"}
    B12 -->|Không đạt| B13["InsufficientData<br/>+ InsufficientReasonsJson (không gán 0)"]
    B12 -->|Đạt| B14["Tính Perf từng Segment -> Tổng hợp theo EffectiveEffortDays<br/>+ RawPotential từ Mentor -> RawBox (9-Box)"]
    B13 --> B15["BU Head: Rà soát Breakdown đa dự án/vai trò<br/>+ Flag kiêm nhiều nguồn + Calibration + Approve"]
    B14 --> B15
    B15 --> B16["HRBP: Publish -> Close<br/>-> Màn Theo dõi nhân sự dùng chung (4 tabs + 9-Box 3x3)"]
```

---

## 5. Mô hình dữ liệu và ERD

### 5.1. Thay đổi Schema chi tiết (Giữ tương thích ngược)

#### 1. Bảng mới: `ProjectHeadAssignments`
Lưu lịch sử BU Head phụ trách dự án theo khoảng thời gian nửa mở `[StartOn, EndExclusive)`, tránh ghi đè khi đổi Head giữa kỳ và đảm bảo xác định rõ Head khi có nhiều BU Head.

| Cột | Kiểu dữ liệu SQL Server | Ràng buộc | Mô tả |
|---|---|---|---|
| `Id` | `uniqueidentifier` PK | Default new guid | Kế thừa `MutableEntity` |
| `ProjectId` | `uniqueidentifier` FK | `ON DELETE RESTRICT` | Dự án được phụ trách |
| `HeadEmployeeId` | `uniqueidentifier` FK | `ON DELETE RESTRICT` | Nhân sự có quyền `BUHead` phụ trách dự án |
| `StartOn` | `date` NOT NULL | | Ngày bắt đầu hiệu lực |
| `EndExclusive` | `date` NULL | `CK_ProjectHeadAssignments_Dates` (`IS NULL OR > StartOn`) | Ngày kết thúc nửa mở |
| `EndReason` | `nvarchar(500)` NULL | | Lý do kết thúc/thay đổi |
| `CreatedAt`, `UpdatedAt`, `RowVersion` | `datetime2`, `rowversion` | | Kế thừa `MutableEntity` |

- Index: `IX_ProjectHeadAssignments_Project_Dates (ProjectId, StartOn)`, `IX_ProjectHeadAssignments_HeadEmployeeId (HeadEmployeeId)`.

#### 2. Mở rộng `ProjectAssignments`
- Thêm `AllocationPercent INT NULL` *(giai đoạn chuyển tiếp migration; mọi bản ghi mới qua API bắt buộc `1..100`)* + Check Constraint `CK_ProjectAssignments_Allocation`: `([AllocationPercent] IS NULL OR ([AllocationPercent] >= 1 AND [AllocationPercent] <= 100))`.
- Thêm `NeedsAllocationReview BIT NOT NULL DEFAULT 0`: đánh dấu các bản ghi cũ bị xung đột chồng lấn đa dự án/đa vai trò để HRBP xác nhận trước khi mở kỳ v2.
- Thêm index `IX_ProjectAssignments_Employee_Dates (EmployeeId, StartOn, EndExclusive)` để tối ưu kiểm tra tổng Allocation `<= 100%`.

#### 3. Mở rộng `AssessmentCycles`
- Thêm `ScoringVersion INT NOT NULL DEFAULT 1` (Check `IN (1, 2)`). Các kỳ đã tồn tại giữ `1`; các kỳ mới tạo nhận `2`.

#### 4. Mở rộng `AssessmentTemplates`
- Thêm `TargetRole NVARCHAR(20) NULL` (Check `[TargetRole] IS NULL OR [TargetRole] IN ('Member', 'TL', 'PM')`).
- Cập nhật `CK_AssessmentTemplates_Source`: `[Source] IN ('PM', 'TL', 'Mentor', 'Self', 'Head')`.
- Đổi unique index từ `UX_AssessmentTemplates_Cycle_Source (CycleId, Source)` sang **`UX_AssessmentTemplates_Cycle_Source_TargetRole (CycleId, Source, TargetRole)`**. *(Lưu ý SQL Server: unique index mặc định coi `NULL == NULL`, nên `(CycleId, 'Mentor', NULL)` và `(CycleId, 'Self', NULL)` vẫn đảm bảo duy nhất 1 bản ghi/kỳ).*

#### 5. Mở rộng `CycleParticipants`
- Giữ nguyên `ExpectedPmDays`, `ExpectedTlDays`, `ExpectedMentorDays`, `Uncovered*Days` cho kỳ `ScoringVersion = 1`.
- Bổ sung cho `ScoringVersion = 2`:
  - `EligibleDays INT NOT NULL DEFAULT 0`
  - `ExpectedPerfEffortDays DECIMAL(9,4) NOT NULL DEFAULT 0`
  - `ExpectedPmEffortDays DECIMAL(9,4) NOT NULL DEFAULT 0`
  - `ExpectedTlEffortDays DECIMAL(9,4) NOT NULL DEFAULT 0`
  - `ExpectedHeadEffortDays DECIMAL(9,4) NOT NULL DEFAULT 0`
  - `UncoveredPmEffortDays DECIMAL(9,4) NOT NULL DEFAULT 0`
  - `UncoveredTlEffortDays DECIMAL(9,4) NOT NULL DEFAULT 0`
  - `UncoveredHeadEffortDays DECIMAL(9,4) NOT NULL DEFAULT 0`
  - `SegmentsSnapshotJson NVARCHAR(MAX) NULL`: lưu danh sách `AssessmentSegment` đã snapshot lúc mở kỳ (ProjectId, ProjectCode, ProjectName, EvaluateeRole, AllocationPercent, StartOn, EndExclusive, ObservedDays, ExpectedEffortDays) để `ScoringCalculator V2` và UI breakdown đọc nhất quán 100% kể cả khi segment không sinh được phiếu nào (VD: thiếu Head/PM/TL).

#### 6. Mở rộng `AssessmentTasks`
- Cập nhật `CK_AssessmentTasks_Source`: `[Source] IN ('PM', 'TL', 'Mentor', 'Self', 'Head')`.
- Thêm:
  - `EvaluateeRole NVARCHAR(20) NULL` (Check `[EvaluateeRole] IS NULL OR [EvaluateeRole] IN ('Member', 'TL', 'PM')`)
  - `AllocationPercent INT NOT NULL DEFAULT 100` (Check `[AllocationPercent] >= 1 AND [AllocationPercent] <= 100`)
  - `EffectiveEffortDays DECIMAL(9,4) NOT NULL DEFAULT 0` (Check `[EffectiveEffortDays] >= 0`)
  - `SegmentKey NVARCHAR(160) NULL` (khóa liên kết về đúng `AssessmentSegment` trong `CycleParticipant.SegmentsSnapshotJson`, dạng `{ProjectId:N}:{EvaluateeRole}:{Start:yyyyMMdd}:{End:yyyyMMdd}:{AllocationPercent}`).
- Mở rộng `AssignmentKey` lên `NVARCHAR(260)` để chứa đủ `{Source}:{ProjectId}:{EvaluateeRole}:{EvaluatorId}:{Start}:{End}:{Allocation}`.

#### 7. Mở rộng `AssessmentResults`
- Thêm:
  - `ScoringVersion INT NOT NULL DEFAULT 1`
  - `HeadScore DECIMAL(9,4) NULL`
  - `HeadCoverage DECIMAL(9,4) NOT NULL DEFAULT 0`
  - `PerformanceCoverage DECIMAL(9,4) NOT NULL DEFAULT 0`
  - `ProjectParticipationRatio DECIMAL(9,4) NOT NULL DEFAULT 0`
  - `BreakdownJson NVARCHAR(MAX) NULL` (lưu chi tiết điểm theo Project, Role, Segment, Source, Evaluator, EffectiveEffortDays, Coverage, cờ `isMultiSourceEvaluator`)
  - `InsufficientReasonsJson NVARCHAR(MAX) NULL` (lưu mảng `{ code, message, details }` khi `Status = InsufficientData`).
- Giữ nguyên toàn bộ cột hiện có (`PmScore`, `TlScore`, `MentorScore`, `Raw*`, `Final*`, `ApprovalSnapshotJson`) và mở rộng payload `ApprovalSnapshotJson` khi phê duyệt kỳ v2 để nhúng bản chụp `BreakdownJson` + `InsufficientReasonsJson`.

### 5.2. Entity Relationship Diagram (ERD TO-BE)

```mermaid
erDiagram
    Employees ||--o| Users : "has account"
    Employees ||--o{ ProjectAssignments : "assigned to"
    Projects ||--o{ ProjectAssignments : "has assignments"
    Projects ||--o{ ProjectHeadAssignments : "overseen by"
    Employees ||--o{ ProjectHeadAssignments : "is responsible head"
    Employees ||--o{ MentorAssignments : "mentors (MentorId)"
    Employees ||--o{ MentorAssignments : "mentored by (MenteeId)"

    AssessmentCycles ||--o{ AssessmentTemplates : "defines 6 templates"
    AssessmentTemplates ||--o{ AssessmentCriteria : "has criteria"
    AssessmentCycles ||--o{ CycleParticipants : "includes"
    Employees ||--o{ CycleParticipants : "participates"

    CycleParticipants ||--o{ AssessmentTasks : "generates"
    AssessmentTemplates ||--o{ AssessmentTasks : "uses"
    Projects |o--o{ AssessmentTasks : "scoped to"
    Employees ||--o{ AssessmentTasks : "evaluates (EvaluatorId)"
    AssessmentTasks ||--o| AssessmentResponses : "answered by"
    AssessmentResponses ||--o{ AssessmentScores : "contains"
    AssessmentCriteria ||--o{ AssessmentScores : "scored on"

    CycleParticipants ||--o| AssessmentResults : "aggregates to 1 result"
    AssessmentResults ||--o{ CalibrationLogs : "calibrated by"
    AssessmentResults ||--o| DevelopmentPlans : "triggers IDP"
```

---

## 6. Thuật toán sinh phiếu đánh giá

### 6.1. Nguyên tắc thiết kế

1. **Nguồn dữ liệu duy nhất:** Đọc lịch sử từ `ProjectAssignments`, `ProjectHeadAssignments`, `MentorAssignments` giao với `EligibleInterval = [ObservationStart, ObservationEndExclusive) ∩ [Employee.JoinedOn, ∞)`. Tuyệt đối không dùng vai trò hiện tại.
2. **Kiểm tra điều kiện tiền đề trước khi mở kỳ v2 (`OpenCycleAsync`):**
   - Kỳ ở trạng thái `Draft`; có tối thiểu 1 `Eligible` participant.
   - Không có `ProjectAssignment` giao với kỳ quan sát của bất kỳ `Eligible` participant nào đang có `NeedsAllocationReview == true` hoặc `AllocationPercent == null` → nếu có, trả `422 UNRESOLVED_ALLOCATION_CONFLICTS` kèm danh sách chi tiết.
   - Bảo toàn rule `SOLE_HEAD_INCLUDED`: nếu chỉ có 1 BU Head duy nhất và người đó ở trạng thái `Eligible` → chặn `422`.
3. **Độc lập giữa Performance Segments và Mentor Tasks:**
   - Performance sinh từ `ProjectAssignments` + `ProjectHeadAssignments`.
   - Potential sinh từ `MentorAssignments` giao với `EligibleInterval`.
   - Self sinh 1 phiếu `Self` cho mỗi `Eligible` participant.

### 6.2. Mã giả chi tiết (`ComputeParticipantPlanV2`)

```text
FUNCTION ComputeParticipantPlanV2(cycle, emp, allProjAssigns, allHeadAssigns, allMentorAssigns):
    obsWindow   = DateInterval(cycle.ObservationStart, cycle.ObservationEndExclusive)
    empInterval = obsWindow.Intersect(DateInterval(emp.JoinedOn, DateOnly.MaxValue))
    IF empInterval is NULL or empInterval.Days <= 0:
        RETURN EmptyPlan

    eligibleDays = empInterval.Days
    segments = []
    tasks = []

    // =========================================================
    // PHẦN 1: MENTOR (Potential) — Độc lập với Allocation dự án
    // =========================================================
    expectedMentorDays = eligibleDays
    coveredMentorDays = 0
    FOR each ma IN allMentorAssigns WHERE ma.MenteeId == emp.Id ORDER BY ma.StartOn:
        seg = empInterval.Intersect(DateInterval(ma.StartOn, ma.EndExclusive ?? MaxValue))
        IF seg is NULL or seg.Days <= 0: CONTINUE
        IF ma.MentorId == emp.Id: CONTINUE  // Defensive anti-self

        coveredMentorDays += seg.Days
        tasks.Add(TaskSpec(
            Source = Mentor,
            EvaluateeRole = NULL,
            EvaluatorId = ma.MentorId,
            ProjectId = NULL,
            SegmentKey = NULL,
            AllocationPercent = 100,
            ObservedDays = seg.Days,
            EffectiveEffortDays = seg.Days,
            AssignmentKey = "MENTOR:{ma.MentorId:N}:{seg.Start:yyyyMMdd}:{seg.EndExclusive:yyyyMMdd}"
        ))
    uncoveredMentorDays = Max(0, expectedMentorDays - coveredMentorDays)

    // =========================================================
    // PHẦN 2: PERFORMANCE SEGMENTS & TASKS (PM / TL / Head)
    // =========================================================
    // Vì mỗi (Employee, Project) không thể có 2 assignment chồng lấn ngày,
    // mỗi ProjectAssignment của emp giao với empInterval là 1 Segment gốc
    // có hằng số (ProjectId, EvaluateeRole, AllocationPercent).
    empProjAssigns = allProjAssigns
        WHERE a.EmployeeId == emp.Id
        ORDER BY a.ProjectId, a.StartOn

    FOR each pa IN empProjAssigns:
        segBase = empInterval.Intersect(DateInterval(pa.StartOn, pa.EndExclusive ?? MaxValue))
        IF segBase is NULL or segBase.Days <= 0: CONTINUE

        alloc = pa.AllocationPercent  // 1..100
        segKey = "{pa.ProjectId:N}:{pa.Role}:{segBase.Start:yyyyMMdd}:{segBase.EndExclusive:yyyyMMdd}:{alloc}"
        segExpectedEffort = RoundHalfUp(segBase.Days * alloc / 100m, 4)

        segments.Add(SegmentSnapshot(
            SegmentKey = segKey,
            ProjectId = pa.ProjectId,
            ProjectCode = pa.Project.Code,
            ProjectName = pa.Project.Name,
            EvaluateeRole = pa.Role,
            AllocationPercent = alloc,
            StartOn = segBase.Start,
            EndExclusive = segBase.EndExclusive,
            ObservedDays = segBase.Days,
            ExpectedEffortDays = segExpectedEffort
        ))

        expectedPerfEffort += segExpectedEffort

        SWITCH pa.Role:
            CASE Member:
                // Nguồn bắt buộc: PM (50%) + TL (50%)
                expectedPmEffort += segExpectedEffort
                expectedTlEffort += segExpectedEffort

                coveredPm = GenerateProjectSourceTasks(
                    tasks, segBase, segKey, pa.Project, EvaluateeRole=Member, alloc,
                    Source=PM, candidateEvaluators=allProjAssigns(ProjectId, Role=PM), emp.Id)
                uncoveredPmEffort += Max(0, segExpectedEffort - coveredPm)

                coveredTl = GenerateProjectSourceTasks(
                    tasks, segBase, segKey, pa.Project, EvaluateeRole=Member, alloc,
                    Source=TL, candidateEvaluators=allProjAssigns(ProjectId, Role=TL), emp.Id)
                uncoveredTlEffort += Max(0, segExpectedEffort - coveredTl)

            CASE TL:
                // Nguồn bắt buộc: PM (100%)
                expectedPmEffort += segExpectedEffort
                coveredPm = GenerateProjectSourceTasks(
                    tasks, segBase, segKey, pa.Project, EvaluateeRole=TL, alloc,
                    Source=PM, candidateEvaluators=allProjAssigns(ProjectId, Role=PM), emp.Id)
                uncoveredPmEffort += Max(0, segExpectedEffort - coveredPm)

            CASE PM:
                // Nguồn bắt buộc: BU Head phụ trách dự án (100%)
                expectedHeadEffort += segExpectedEffort
                coveredHead = GenerateHeadSourceTasks(
                    tasks, segBase, segKey, pa.Project, EvaluateeRole=PM, alloc,
                    candidateHeads=allHeadAssigns(ProjectId), emp.Id)
                uncoveredHeadEffort += Max(0, segExpectedEffort - coveredHead)

    // =========================================================
    // PHẦN 3: SELF-ASSESSMENT (Weight = 0, tham khảo)
    // =========================================================
    tasks.Add(TaskSpec(
        Source = Self, EvaluateeRole = NULL, EvaluatorId = emp.Id, ProjectId = NULL,
        SegmentKey = NULL, AllocationPercent = 100,
        ObservedDays = eligibleDays, EffectiveEffortDays = 0,
        AssignmentKey = "SELF:{emp.Id:N}"
    ))

    RETURN ParticipantPlanV2(eligibleDays, segments, tasks, expectedEfforts, uncoveredEfforts)
```

Hàm phụ `GenerateProjectSourceTasks` / `GenerateHeadSourceTasks`:
- Giao `segBase` với từng khoảng hiệu lực của evaluator ứng viên (`PM`, `TL`, hoặc `Responsible Head`).
- Nếu `evaluatorId == emp.Id` → **SKIP** (chống tự chấm; phần effort giữ lại trong `uncovered*Effort`).
- Với mỗi khoảng giao `subSeg` có `Days > 0`:
  - `subEffort = RoundHalfUp(subSeg.Days * alloc / 100m, 4)`
  - `AssignmentKey = "{Source}:{ProjectId:N}:{EvaluateeRole}:{EvaluatorId:N}:{subSeg.Start:yyyyMMdd}:{subSeg.EndExclusive:yyyyMMdd}:{alloc}"`
  - Chọn `TemplateId = templateMap[(Source, EvaluateeRole)]`.

### 6.3. Xác minh các thuộc tính chống lỗi của thuật toán

- **Đa dự án & đổi vai trò trong 1 kỳ (VD: ERP Member→TL, Banking Member, Internal PM + Mentor):**
  - Sinh 4 `AssessmentSegment` riêng biệt: `(ERP, Member)`, `(ERP, TL)`, `(Banking, Member)`, `(Internal, PM)`.
  - Sinh đủ phiếu: ERP Member (`PM` + `TL`), ERP TL (`PM` với template `PM-TL`), Banking Member (`PM` + `TL`), Internal PM (`Head` với template `Head-PM`), Mentor của nhân viên này (`Mentor`), và `Self`.
- **Không trùng phiếu khi cùng 1 người kiêm PM và Mentor:**
  - Phiếu PM có `AssignmentKey = "PM:{ProjId}:Member:{EvalId}:..."`.
  - Phiếu Mentor có `AssignmentKey = "MENTOR:{EvalId}:..."`.
  - Hoàn toàn tách biệt, không ghi đè hay loại bỏ lẫn nhau.
- **Không sinh thừa phiếu khi chỉ nguồn còn lại thay đổi:**
  - Nếu trong 1 segment `Member` 90 ngày, TL đổi ở ngày 45 nhưng PM giữ nguyên → PM chỉ nhận **1 phiếu 90 ngày**, TL1 nhận **1 phiếu 45 ngày**, TL2 nhận **1 phiếu 45 ngày**.

---

## 7. Công thức Scoring Engine và Coverage

### 7.1. Định nghĩa các đại lượng

| Đại lượng | Ký hiệu | Định nghĩa & Công thức |
|---|---|---|
| `ObservedDays` | $d_t$ | Số ngày lịch của phiếu/segment: `EndExclusive.DayNumber - StartOn.DayNumber` (nguyên $> 0$). |
| `AllocationPercent` | $a_t$ | Tỷ lệ phân bổ dự án của nhân viên trong segment ($1 \dots 100$). |
| `EffectiveEffortDays` | $e_t$ | Ngày quy đổi hiệu dụng: $e_t = \text{RoundHalfUp}(d_t \times a_t / 100,\ 4)$. |
| `ExpectedEffortDays` | $E_s$ | Ngày quy đổi kỳ vọng của segment $s$: $E_s = \text{RoundHalfUp}(d_s \times a_s / 100,\ 4)$. **Chỉ tính 1 lần cho mỗi segment** (không cộng trùng PM + TL). |
| `SubmittedEffortDays` | $S_{s,\text{src}}$ | Tổng $e_t$ của các phiếu trạng thái `Submitted` thuộc segment $s$ và nguồn $\text{src}$. Phiếu `Waived`/`Expired`/`Pending` đóng góp `0`. |
| `EligibleDays` | $D_{\text{elig}}$ | Số ngày thuộc `ObservationWindow ∩ [JoinedOn, ∞)` ($\ge 30$). |
| `TaskScore` | $T_t$ | Điểm phiếu: $T_t = \text{RoundHalfUp}\left(\sum_{c} \text{Score}_{t,c} \times \text{Weight}_c,\ 4\right)$. |

### 7.2. Tính Performance theo Segment & Tổng hợp toàn kỳ

#### Bước 1: Tính điểm và độ phủ từng nguồn trong mỗi Segment $s$
Với mỗi segment $s$ có $E_s > 0$:
- Với mỗi nguồn bắt buộc $\text{src} \in \text{RequiredSources}(s.\text{EvaluateeRole})$:
  - `Member` → $\{\text{PM}, \text{TL}\}$
  - `TL` → $\{\text{PM}\}$
  - `PM` → $\{\text{Head}\}$
- Độ phủ nguồn trong segment:
  $$\text{Cov}_{s,\text{src}} = \frac{S_{s,\text{src}}}{E_s}$$
- Điểm nguồn trong segment (nếu $S_{s,\text{src}} > 0$):
  $$\text{Score}_{s,\text{src}} = \text{RoundHalfUp}\left(\frac{\sum_{t \in (s,\text{src}),\ \text{Submitted}} T_t \times e_t}{S_{s,\text{src}}},\ 4\right)$$

#### Bước 2: Xác định Segment đủ điều kiện (Scorable Segment) & Điểm Segment
- **Độ phủ & điểm của `Member` dựa trên khoảng giao thực tế PM ∩ TL:** Trong mỗi segment `Member`, hệ thống tính tập các khoảng giao thời gian thực tế $\Delta_{i,j} = I_{\text{PM},i} \cap I_{\text{TL},j}$ giữa các phiếu `PM` đã nộp và các phiếu `TL` đã nộp. `OverlapEffort_{i,j} = RoundHalfUp(Δ_{i,j}.Days × AllocationPercent / 100, 4)` và `OverlapPerf_{i,j} = RoundHalfUp((TaskScore_PM,i + TaskScore_TL,j) / 2, 4)`. Độ phủ hợp lệ của segment là `Cov_s = (Σ OverlapEffort_{i,j}) / E_s` — **không** lấy `min(S_PM, S_TL)` của tổng ngày rời rạc.
  - Nếu `Cov_s >= 0.70` (Scorable):
    $$\text{Perf}_s = \text{RoundHalfUp}\left(\frac{\sum_{i,j} \text{OverlapPerf}_{i,j} \times \text{OverlapEffort}_{i,j}}{\sum_{i,j} \text{OverlapEffort}_{i,j}},\ 4\right),\quad W_s = \sum_{i,j} \text{OverlapEffort}_{i,j}$$
  - Nếu `Cov_s < 0.70` (VD: PM phủ 80% `[ngày 1..80]` và TL phủ 80% `[ngày 21..100]`, khoảng giao chỉ đạt `60%`): segment **Not Scorable** (`Perf_s = null`, `W_s = 0`, giữ nguyên $E_s$ ở mẫu số).
- Với `TL` và `PM` (chỉ có 1 nguồn bắt buộc `PM` hoặc `Head`):
  - `TL`: Scorable khi $\text{Cov}_{s,\text{PM}} \ge 0.70$, $\text{Perf}_s = \text{Score}_{s,\text{PM}}$, $W_s = S_{s,\text{PM}}$.
  - `PM`: Scorable khi $\text{Cov}_{s,\text{Head}} \ge 0.70$, $\text{Perf}_s = \text{Score}_{s,\text{Head}}$, $W_s = S_{s,\text{Head}}$.

#### Bước 3: Kiểm tra ngưỡng tham gia dự án tối thiểu (Anti-Bench) & Độ phủ toàn kỳ Performance
- Tổng ngày dự án quy đổi kỳ vọng:
  $$E_{\text{perf}} = \sum_{s} E_s$$
- Tỷ lệ tham gia dự án quy đổi:
  $$R_{\text{proj}} = \frac{E_{\text{perf}}}{D_{\text{elig}}}$$
- Độ phủ Performance toàn kỳ:
  $$\text{PerfCoverage} = \begin{cases} 0 & \text{nếu } E_{\text{perf}} = 0 \\ \dfrac{\sum_{s:\ \text{IsScorable}(s)} W_s}{E_{\text{perf}}} & \text{nếu } E_{\text{perf}} > 0 \end{cases}$$
- Điều kiện đủ dữ liệu Performance:
  $$\text{IsPerfSufficient} \iff \left(R_{\text{proj}} \ge 0.30\right) \land \left(\text{PerfCoverage} \ge 0.70\right) \land \left(\sum_{s:\ \text{IsScorable}(s)} W_s > 0\right)$$
- Tổng hợp `RawPerformance` (khi `IsPerfSufficient = true`):
  $$\text{RawPerformance} = \text{RoundHalfUp}\left(\frac{\sum_{s:\ \text{IsScorable}(s)} \text{Perf}_s \times W_s}{\sum_{s:\ \text{IsScorable}(s)} W_s},\ 4\right)$$

> **Xử lý trường hợp chỉ một phần giai đoạn đủ dữ liệu & Phân biệt hai loại Coverage:**
> - **Độ phủ thực tế của từng segment (`SegmentCoverage`):** đo tỷ lệ dữ liệu thực tế có đủ nguồn trong segment ($S_s / E_s$, với Member là phần giao `PM ∩ TL`). Ví dụ segment 100d có giao `PM ∩ TL` = 60d thì `SegmentCoverage = 0.6000 (60%)`.
> - **Độ phủ đủ điều kiện tính điểm toàn kỳ (`PerformanceCoverage`):** chỉ cộng phần effort hợp lệ của các segment đã đạt ngưỡng (`IsScorable(s) = true`, tức `SegmentCoverage >= 0.70`) vào tử số $\sum W_s$, trong khi vẫn giữ nguyên toàn bộ $E_s$ ở mẫu số $E_{\text{perf}}$. Vì vậy, nếu chỉ có 1 segment đạt 60% (`IsScorable = false`), `SegmentCoverage = 60%` nhưng `PerformanceCoverage = 0%` (0 ngày đủ điều kiện tính điểm). Nếu các segment đủ điều kiện chiếm $\ge 70\%$ tổng $E_{\text{perf}}$, hệ thống tổng hợp `RawPerformance` thuần từ các segment đủ điều kiện; ngược lại nếu $< 70\%$, trả về `InsufficientData`.

#### Bước 4: Thống kê điểm & độ phủ theo từng nguồn và vai trò (hiển thị & lưu trữ)
- Với mỗi nguồn $\text{src} \in \{\text{PM}, \text{TL}, \text{Head}\}$:
  - Lưu `PmScore`, `TlScore`, `HeadScore` = trung bình có trọng số theo $e_t$ của các phiếu `Submitted` thuộc nguồn đó (nếu có) để hiển thị minh bạch trên bảng nguồn.
  - Lưu `PmCoverage`, `TlCoverage`, `HeadCoverage` = $\sum S_{s,\text{src}} / E_{\text{src}}$ (nếu $E_{\text{src}} > 0$, ngược lại `0`).
- Với mỗi vai trò $r \in \{\text{Member}, \text{TL}, \text{PM}\}$ có $E_r > 0$:
  - Lưu vào `BreakdownJson.roleSummaries`: `expectedEffortDays`, `scorableEffortDays`, `coverage`, `rolePerformanceScore`.

### 7.3. Tính Potential (Mentor) & Phân loại 9-Box

- **Potential:**
  - $E_{\text{mentor}} = D_{\text{elig}}$ (không nhân Allocation).
  - $S_{\text{mentor}} = \sum_{t \in \text{Mentor, Submitted}} d_t$.
  - $\text{MentorCoverage} = S_{\text{mentor}} / E_{\text{mentor}}$.
  - $\text{IsPotSufficient} \iff E_{\text{mentor}} > 0 \land \text{MentorCoverage} \ge 0.70$.
  - $\text{RawPotential} = \text{RoundHalfUp}\left(\frac{\sum T_t \times d_t}{S_{\text{mentor}}},\ 4\right)$.
- **Tổng hợp cuối cùng:**
  - $\text{IsSufficient} = \text{IsPerfSufficient} \land \text{IsPotSufficient}$.
  - Nếu `!IsSufficient`: `Status = InsufficientData`, `RawPerformance = null`, `RawPotential = null`, `RawBox = null`, `Final* = null`, kèm `InsufficientReasonsJson` với các mã nguyên nhân:
    - `INSUFFICIENT_PROJECT_PARTICIPATION`: $R_{\text{proj}} < 30\%$.
    - `INSUFFICIENT_PERFORMANCE_COVERAGE`: $\text{PerfCoverage} < 70\%$ (liệt kê rõ segment & nguồn thiếu).
    - `INSUFFICIENT_MENTOR_COVERAGE`: $\text{MentorCoverage} < 70\%$.
  - Nếu `IsSufficient`:
    - `Low`: $< 2.5000$ (level 0)
    - `Medium`: $2.5000 \le x < 3.7500$ (level 1)
    - `High`: $\ge 3.7500$ (level 2)
    - `RawBox = potLevel * 3 + perfLevel + 1` ($1 \dots 9$).

---

## 8. Ví dụ tính điểm đầy đủ (Golden Calculation Examples)

Các ví dụ dưới đây được thiết kế để chuyển trực tiếp thành `UnitTests` (`ScoringCalculatorV2Tests`) và `IntegrationTests` với sai số bằng `0` (độ chính xác 4 chữ số thập phân, `RoundHalfUp`).

### Ví dụ 1: Hai dự án đồng thời khác Allocation (`Member` 80% + `Member` 20%)
- **Đầu vào:** Kỳ 90 ngày (`EligibleDays = 90`).
  - Segment 1 (Proj A, `Member`, 90d @ 80%): `E_1 = 72.0000`. PM = `4.6000` (72d), TL = `4.4000` (72d).
  - Segment 2 (Proj B, `Member`, 90d @ 20%): `E_2 = 18.0000`. PM = `3.2000` (18d), TL = `2.8000` (18d).
  - Mentor: 90d, điểm `3.8000`.
- **Tính toán:**
  - `Perf_1 = (4.6000 + 4.4000) / 2 = 4.5000`, `W_1 = min(72, 72) = 72.0000`.
  - `Perf_2 = (3.2000 + 2.8000) / 2 = 3.0000`, `W_2 = min(18, 18) = 18.0000`.
  - `E_perf = 90.0000`, `R_proj = 90 / 90 = 1.0000` ($\ge 0.30$), `PerfCoverage = 90 / 90 = 1.0000` ($\ge 0.70$).
  - `RawPerformance = (4.5000 × 72 + 3.0000 × 18) / 90 = 378 / 90 = 4.2000` (High).
  - `RawPotential = 3.8000` (High).
- **Kết quả kỳ vọng:** `Status = Calculated`, `RawPerformance = 4.2000`, `RawPotential = 3.8000`, `RawBox = 9`. *(Nếu tính trung bình cộng đơn giản sẽ sai thành `3.7500`).*

### Ví dụ 2: Đa dự án + Đổi vai trò giữa kỳ (`ERP: Member → TL`, `Banking: Member`, `Internal: PM`) + Đổi Mentor
- **Đầu vào:** Kỳ 90 ngày (`EligibleDays = 90`). Nhân viên đồng thời làm Mentor cho 2 nhân sự khác (không ảnh hưởng Allocation hay trục 9-Box).
  - **Ngày 1–45 (45d):**
    - Seg 1 — ERP (`Member` @ 60%, `E_1 = 27.0000`): PM = `4.0000`, TL = `3.6000` → `Perf_1 = 3.8000`, `W_1 = 27.0000`.
    - Seg 2 — Banking (`Member` @ 40%, `E_2 = 18.0000`): PM = `3.4000`, TL = `3.6000` → `Perf_2 = 3.5000`, `W_2 = 18.0000`.
  - **Ngày 46–90 (45d):**
    - Seg 3 — ERP (`TL` @ 60%, `E_3 = 27.0000`): PM chấm template `(PM, TL)` = `4.2000` → `Perf_3 = 4.2000`, `W_3 = 27.0000`.
    - Seg 4 — Internal (`PM` @ 40%, `E_4 = 18.0000`): Head phụ trách chấm template `(Head, PM)` = `4.4000` → `Perf_4 = 4.4000`, `W_4 = 18.0000`.
  - **Mentor của nhân viên này:** Mentor 1 (60d, điểm `3.5000`) + Mentor 2 (30d, điểm `4.1000`).
- **Tính toán:**
  - Tổng Allocation mỗi ngày = `60% + 40% = 100%` (hợp lệ).
  - `E_perf = 27 + 18 + 27 + 18 = 90.0000`, `R_proj = 100%`, `PerfCoverage = 100%`.
  - `RawPerformance = (3.8×27 + 3.5×18 + 4.2×27 + 4.4×18) / 90 = (102.6 + 63.0 + 113.4 + 79.2) / 90 = 358.2 / 90 = 3.9800` (High).
  - `RawPotential = (3.5×60 + 4.1×30) / 90 = 333 / 90 = 3.7000` (Medium).
- **Kết quả kỳ vọng:** `Status = Calculated`, `RawPerformance = 3.9800`, `RawPotential = 3.7000`, `RawBox = 6`.

### Ví dụ 3: Thay đổi Allocation giữa kỳ (`50% → 100%`) + PM kiêm Mentor (cùng `EvaluatorId`)
- **Đầu vào:** Kỳ 90 ngày (`EligibleDays = 90`). Nhân viên là `Member` dự án A:
  - Seg 1 (45d @ 50%, `E_1 = 22.5000`): PM (`EvalX`) = `3.6000`, TL = `3.4000` → `Perf_1 = 3.5000`, `W_1 = 22.5000`.
  - Seg 2 (45d @ 100%, `E_2 = 45.0000`): PM (`EvalX`) = `4.2000`, TL = `4.0000` → `Perf_2 = 4.1000`, `W_2 = 45.0000`.
  - Mentor (`EvalX`, 90d): điểm `4.0000`.
- **Tính toán:**
  - `E_perf = 67.5000`, `R_proj = 67.5 / 90 = 0.7500` ($\ge 0.30$), `PerfCoverage = 1.0000`.
  - `RawPerformance = (3.5×22.5 + 4.1×45.0) / 67.5 = 263.25 / 67.5 = 3.9000` (High).
  - `RawPotential = 4.0000` (High).
- **Kết quả kỳ vọng:** `Status = Calculated`, `RawPerformance = 3.9000`, `RawPotential = 4.0000`, `RawBox = 9`, `BreakdownJson` gắn cờ `isMultiSourceEvaluator = true` cho `EvalX` (kiêm `PM` và `Mentor`).

### Ví dụ 4: Chỉ một phần giai đoạn đủ dữ liệu (`Waived` giữ mẫu số, không chuyển trọng số)
- **Biến thể 4A (Đạt ngưỡng $\ge 70\%$):** Kỳ 90 ngày.
  - Seg 1 (Proj A, `Member`, 70d @ 100%, `E_1 = 70`): PM = `4.0000` (70d), TL = `3.8000` (70d) → Scorable (`Perf_1 = 3.9000`, `W_1 = 70`).
  - Seg 2 (Proj B, `Member`, 20d @ 100%, `E_2 = 20`): PM = `3.0000` (20d), TL = `Waived` (0d) → `Cov(TL) = 0% < 70%` → **Not Scorable** (`W_2 = 0`, `E_2 = 20` giữ nguyên mẫu số).
  - Mentor: 90d, điểm `3.6000`.
  - `PerfCoverage = 70 / 90 = 0.7778` ($\ge 0.70$) → **Sufficient**. `RawPerformance = 3.9000` (không pha điểm PM-only của Proj B), `RawPotential = 3.6000`, `RawBox = 6`.
- **Biến thể 4B (Dưới ngưỡng $< 70\%$):**
  - Seg 1 (Proj A, 60d @ 100%, Scorable, `W_1 = 60`), Seg 2 (Proj B, 30d @ 100%, TL `Waived`, `W_2 = 0`).
  - `PerfCoverage = 60 / 90 = 0.6667` ($< 0.70$) → **`InsufficientData`** (`INSUFFICIENT_PERFORMANCE_COVERAGE`), `RawPerformance = null`, `RawPotential = null`, `RawBox = null`.

### Ví dụ 5: Nhân viên Bench (Không đạt ngưỡng 30% `EligibleDays`)
- **Đầu vào:** Kỳ 90 ngày (`EligibleDays = 90`). Tham gia Proj A 20d @ 100% (`E_perf = 20.0000`), 70 ngày còn lại bench. PM = `4.5`, TL = `4.5`, Mentor = `4.0` (90d).
- **Tính toán:** `R_proj = 20 / 90 = 0.2222` ($< 0.30$).
- **Kết quả kỳ vọng:** `Status = InsufficientData`, `InsufficientReasons = ["INSUFFICIENT_PROJECT_PARTICIPATION"]`, `RawPerformance = null`, `RawPotential = null`, `RawBox = null`. *(Mốc biên: 27 ngày @ 100% → `27/90 = 0.3000` → Đạt).*

### Ví dụ 6: `Replaced` Task bảo toàn `ObservedDays`, `AllocationPercent` & `EffectiveEffortDays`
- **Đầu vào:** Kỳ 90 ngày. Nhân viên là `TL` dự án A 90d @ 100%. PM1 nghỉ việc giữa thời gian nộp; HRBP thay bằng PM2.
- **Tính toán:** Task PM1 chuyển `Superseded`; Task PM2 kế thừa `ObservedDays = 90`, `AllocationPercent = 100`, `EffectiveEffortDays = 90.0000`, `EvaluateeRole = TL`, `Template = (PM, TL)`. PM2 chấm `4.1000`, Mentor chấm `3.9000`.
- **Kết quả kỳ vọng:** `Status = Calculated`, `RawPerformance = 4.1000`, `RawPotential = 3.9000`, `RawBox = 9`.

---

## 9. API Contracts

Giữ nguyên prefix `/api/v1`, chuẩn `If-Match` / `ETag`, `ProblemDetails` và `PagedResult<T>`.

### 9.1. Projects & Allocation (`/api/v1/projects`, `/api/v1/project-assignments`)

| Method & Endpoint | Vai trò | Thay đổi / Bổ sung | Request / Response chính |
|---|---|---|---|
| `POST /api/v1/projects/{id}/assignments` | HRBP | **Mở rộng** | Request thêm `allocationPercent: int (1..100)`. Kiểm tra hard-block tổng `<= 100%` (`409 ALLOCATION_EXCEEDS_100`) và đơn vai trò trong dự án (`409 PROJECT_ROLE_OVERLAP`). |
| `POST /api/v1/project-assignments/{id}/change` | HRBP | **Mới** | Đổi `ProjectRole` và/hoặc `AllocationPercent` theo ngày hiệu lực `effectiveOn` (đóng bản ghi cũ, tạo bản ghi mới, giữ lịch sử). Body: `{ newRole, newAllocationPercent, effectiveOn, reason }`. Yêu cầu `If-Match`. Trả thêm `retroactiveCycleWarning` nếu ngày hiệu lực giao kỳ `Open`/`Reviewing`. |
| `POST /api/v1/projects/{id}/assignments/batch-transition` | HRBP | **Mới** | Thực hiện nhiều thay đổi phân công liên quan trong **cùng 1 `Serializable` transaction** (VD: PM cũ rời dự án + TL → PM + Member → TL cùng ngày `effectiveOn`). Validate toàn bộ bất biến (đơn PM/TL, đơn role/dự án, tổng Allocation `<= 100%`) trên trạng thái sau chuyển đổi. |
| `POST /api/v1/projects/{id}/assignments/replace-role` | HRBP | **Mở rộng** | Request thêm `allocationPercent: int (1..100)` cho PM/TL mới; kiểm tra không trùng role khác trong dự án và tổng `<= 100%`. |
| `POST /api/v1/projects/{id}/head-assignments` | HRBP | **Mới** | Gán BU Head phụ trách dự án theo `[startOn, endOn]`. Validate `headEmployeeId` có quyền `BUHead` đang hoạt động và không chồng lấn Head khác trên cùng dự án. |
| `POST /api/v1/projects/{id}/head-assignments/replace` | HRBP | **Mới** | Thay đổi BU Head phụ trách từ ngày `effectiveOn` (đóng bản ghi cũ, tạo bản ghi mới, lưu lịch sử). Body: `{ newHeadEmployeeId, effectiveOn, reason }`. |
| `GET /api/v1/employees/{id}/allocation-summary` | HRBP, Head, Self | **Mới** | Trả về tổng `currentAllocationPercent`, danh sách phân công đang hiệu lực, các mốc thay đổi Allocation theo thời gian và cảnh báo xung đột (nếu có bản ghi `NeedsAllocationReview`). |
| `POST /api/v1/project-assignments/resolve-conflicts` | HRBP | **Mới** | Xác nhận `AllocationPercent` cho các bản ghi cũ bị gắn cờ `NeedsAllocationReview = true` (batch trong 1 `Serializable` transaction, đảm bảo sau xác nhận tổng `<= 100%` và xóa cờ). |

### 9.2. Cycles & Templates (`/api/v1/cycles`)

| Method & Endpoint | Vai trò | Thay đổi / Bổ sung | Request / Response chính |
|---|---|---|---|
| `GET /api/v1/cycles/{id}` | HRBP, Head | **Mở rộng** | `CycleDto` thêm `scoringVersion`. `TemplateDto` thêm `targetRole: ProjectRole \| null` (trả về đủ 6 template cho kỳ v2). |
| `PUT /api/v1/cycles/{id}/templates/{templateId}` | HRBP | **Mới** | Cho phép HRBP cập nhật tiêu chí/trọng số/rubric của từng template `(Source, TargetRole)` khi kỳ ở trạng thái `Draft` (validate tổng `Weight == 1.0000`, đủ mức 1–5). |
| `GET /api/v1/cycles/{id}/preview` | HRBP, Head | **Mở rộng** | `TaskPreviewItemDto` thêm `evaluateeRole`, `allocationPercent`, `effectiveEffortDays`, `segmentKey`. `ParticipantPreviewDto` thêm `eligibleDays`, `expectedPerfEffortDays`, `projectParticipationRatio`, `expectedHeadEffortDays`, `hasAllocationConflict`, `warnings[]`. |
| `GET /api/v1/cycles/{id}/progress` | HRBP, Head | **Mở rộng** | `ParticipantProgressDto` thêm `expectedHeadEffortDays`, `submittedHeadEffortDays`, `headCoverage`, `performanceCoverage`, `projectParticipationRatio`, `insufficientReasons[]`. `AssessmentTaskDto` thêm `evaluateeRole`, `allocationPercent`, `effectiveEffortDays`. |

### 9.3. Assessment Tasks — Gom nhóm theo Nhân viên (`/api/v1/assessment-tasks`)

| Method & Endpoint | Vai trò | Thay đổi / Bổ sung | Request / Response chính |
|---|---|---|---|
| `GET /api/v1/assessment-tasks/my-grouped` | Mọi user | **Mới** | Gom phiếu của người dùng hiện tại theo `(CycleId, ParticipantId)` — mỗi nhân viên 1 dòng: `{ participantId, cycleId, cycleName, cycleStatus, employeeId, employeeCode, employeeName, employeeGrade, totalTasks, submittedTasks, pendingTasks, sources[], roles[], earliestSubmissionEnd, tasks[] }`. Hỗ trợ filter `cycleId`, `source`, `status`. |
| `GET /api/v1/assessment-tasks/by-participant/{participantId}` | Evaluator được giao | **Mới** | Trả về toàn bộ `AssessmentTaskDetailDto[]` thuộc quyền đánh giá của người dùng hiện tại đối với `participantId` trong kỳ (để render màn đánh giá hợp nhất có tab/nhóm theo Nguồn, Dự án, Vai trò, Giai đoạn). |
| `PUT /api/v1/assessment-tasks/{id}/response` & `POST /api/v1/assessment-tasks/{id}/submit` | Evaluator được giao | **Giữ nguyên** | Giữ độc lập từng phiếu ở Backend, kiểm tra `If-Match` / `RowVersion` và trạng thái kỳ `Open`. |

### 9.4. Results & Employee Tracking (`/api/v1/results`, `/api/v1/employees`)

| Method & Endpoint | Vai trò | Thay đổi / Bổ sung | Request / Response chính |
|---|---|---|---|
| `GET /api/v1/results/{id}` | Head, HRBP | **Mở rộng** | `ResultSummaryDto` thêm `scoringVersion`, `headScore`, `headCoverage`, `performanceCoverage`, `projectParticipationRatio`, `insufficientReasons[]`. `ResultDetailDto` thêm `segmentBreakdown[]` (nhóm theo Dự án → Vai trò → Giai đoạn, kèm công thức tổng hợp) và cờ `isMultiSourceEvaluator` + `multiSourceEvaluators[]` cho từng evaluator kiêm nhiều nguồn. |
| `GET /api/v1/employees/{id}/tracking` | HRBP, Head, Self, Current Mentor | **Mới** | API hợp nhất cho màn **Theo dõi nhân sự** (4 tabs): thông tin cơ bản + `currentTotalAllocationPercent`, danh sách kỳ có kết quả (cho bộ chọn kỳ), kết quả chi tiết kỳ đang chọn (kèm breakdown nếu là Head và không phải tự xem chi tiết phiếu bản thân, hoặc kết quả công bố + ma trận 9-Box), lịch sử năng lực qua các kỳ (trend chart), mục tiêu & IDP, và timeline Dự án / Allocation / Mentoring. |
| `GET /api/v1/auth/me` | Mọi user | **Mở rộng** | `UserCapabilitiesDto` thêm `totalTasksCount: int` và `hasEvaluationHistory: bool` để Sidebar không bao giờ ẩn menu Phiếu đánh giá khi `pendingTasksCount == 0`. |

---

## 10. Migration và Rollback Strategy

### 10.1. Pre-Migration Diagnostic (Bắt buộc chạy trước khi nâng cấp)

Chạy script SQL chỉ đọc kiểm tra 3 loại bất nhất dữ liệu hiện có:

```sql
-- 1. Phát hiện nhân viên có > 1 vai trò chồng lấn trong CÙNG 1 dự án
SELECT a.EmployeeId, e.Code, a.ProjectId, p.Code AS ProjectCode,
       a.Id AS AssignA, a.Role AS RoleA, a.StartOn AS StartA, a.EndExclusive AS EndA,
       b.Id AS AssignB, b.Role AS RoleB, b.StartOn AS StartB, b.EndExclusive AS EndB
FROM ProjectAssignments a
JOIN ProjectAssignments b ON a.ProjectId = b.ProjectId AND a.EmployeeId = b.EmployeeId AND a.Id < b.Id
JOIN Employees e ON e.Id = a.EmployeeId
JOIN Projects p ON p.Id = a.ProjectId
WHERE a.StartOn < ISNULL(b.EndExclusive, '9999-12-31')
  AND b.StartOn < ISNULL(a.EndExclusive, '9999-12-31');

-- 2. Phát hiện nhân viên tham gia >= 2 dự án đồng thời (chồng lấn thời gian)
SELECT a.EmployeeId, e.Code, COUNT(DISTINCT a.ProjectId) AS ConcurrentProjectCount
FROM ProjectAssignments a
JOIN ProjectAssignments b ON a.EmployeeId = b.EmployeeId AND a.ProjectId <> b.ProjectId
JOIN Employees e ON e.Id = a.EmployeeId
WHERE a.StartOn < ISNULL(b.EndExclusive, '9999-12-31')
  AND b.StartOn < ISNULL(a.EndExclusive, '9999-12-31')
GROUP BY a.EmployeeId, e.Code;

-- 3. Liệt kê dự án Active và số lượng BU Head đang hoạt động
SELECT Id, Code, Name, StartOn, EndExclusive FROM Projects WHERE Status = 'Active';
SELECT u.EmployeeId, e.Code, e.FullName FROM Users u JOIN Employees e ON e.Id = u.EmployeeId
WHERE u.Active = 1 AND e.Status = 'Active' AND (u.RolesMask & 4) = 4;
```

### 10.2. Chiến lược Migration an toàn (Zero Data Loss, Zero Overwrite)

Triển khai bằng 1 EF Core Migration duy nhất: `AddMultiRoleAllocationAndHeadAssessment`:

1. **Bước 1 — Schema Additive:**
   - Tạo bảng `ProjectHeadAssignments`.
   - Thêm cột nullable / có default an toàn vào `ProjectAssignments` (`AllocationPercent INT NULL`, `NeedsAllocationReview BIT NOT NULL DEFAULT 0`), `AssessmentCycles` (`ScoringVersion INT NOT NULL DEFAULT 1`), `AssessmentTemplates` (`TargetRole NVARCHAR(20) NULL`), `CycleParticipants`, `AssessmentTasks`, `AssessmentResults`.
   - Mở rộng Check Constraints `CK_AssessmentTemplates_Source`, `CK_AssessmentTasks_Source` thêm `'Head'`.
   - Thay `UX_AssessmentTemplates_Cycle_Source` bằng `UX_AssessmentTemplates_Cycle_Source_TargetRole`.
2. **Bước 2 — Backfill có điều kiện (KHÔNG mặc định mù quáng, KHÔNG tự chia đều):**
   - **Với `ProjectAssignments` cũ:**
     - Chỉ gán `AllocationPercent = 100`, `NeedsAllocationReview = 0` cho các bản ghi **không chồng lấn** với bất kỳ bản ghi `ProjectAssignment` nào khác của cùng `EmployeeId`.
     - Với mọi bản ghi **có chồng lấn** (đa dự án đồng thời hoặc đa vai trò cùng dự án): giữ `AllocationPercent = NULL` và đặt `NeedsAllocationReview = 1`. **Không tự ý gán 100%, không tự chia đều 50/50, không sửa ngày hiệu lực.**
     - HRBP sẽ thấy banner cảnh báo tại màn Dự án / Phân bổ nhân sự để xác nhận từng xung đột qua API `resolve-conflicts` trước khi mở kỳ v2.
   - **Với `ProjectHeadAssignments`:**
     - **Tuyệt đối không tự động gán Head hồi tố** cho dự án cũ (kể cả khi hệ thống chỉ có 1 BU Head). Để trống và cảnh báo HRBP gán Head phụ trách theo ngày hiệu lực cho từng dự án trước khi mở kỳ v2.
   - **Với `AssessmentCycles` đã tồn tại:**
     - Mọi kỳ ở trạng thái `Open`, `Reviewing`, `Approved`, `Published`, `Closed`, `Cancelled` giữ nguyên `ScoringVersion = 1`, bảo toàn 100% `AssessmentTasks`, `AssessmentResults`, `Raw*`, `Final*`, `CalibrationLogs`, `ApprovalSnapshotJson`.
     - Mọi kỳ đang ở `Draft` (chưa sinh task, chưa snapshot): nâng lên `ScoringVersion = 2`, gán `TargetRole = 'Member'` cho template `PM`/`TL` hiện có, và seed thêm 2 template `(PM, TL)` và `(Head, PM)`.
   - **Với `AssessmentTasks` của kỳ cũ (`ScoringVersion = 1`):** Giữ nguyên `AllocationPercent = 100`, `EffectiveEffortDays = ObservedDays` để tương thích đọc dữ liệu.

### 10.3. Rollback Strategy & Kiểm tra toàn vẹn sau Migration

- **Rollback trước khi tạo kỳ v2:**
  - Chạy `dotnet ef database update <PreviousMigration>` (method `Down()` xóa bảng `ProjectHeadAssignments`, xóa các cột mới, khôi phục `UX_AssessmentTemplates_Cycle_Source` và Check Constraints cũ).
- **Rollback sau khi đã có kỳ v2 đi vào vận hành:**
  - **Không** drop cột phá hủy dữ liệu và **không rollback sang phiên bản ứng dụng V1 không đọc được dữ liệu V2**. Nếu cần tạm dừng mở kỳ mới theo V2, chỉ tắt qua cấu hình hoặc hotfix trên phiên bản tương thích V2. Luôn thực hiện full database backup (`.bak`) ngay trước khi chạy migration production.
- **Post-Migration Integrity Checks (bắt buộc PASS 100%):**
  1. `COUNT(*)` của `AssessmentResults`, `CalibrationLogs`, `AssessmentTasks` của các kỳ v1 trước và sau migration bằng nhau tuyệt đối; checksum giá trị `RawPerformance`, `FinalPerformance`, `RawBox`, `FinalBox`, `ApprovalSnapshotJson` không đổi 1 byte.
  2. Không có bản ghi `ProjectAssignments` nào có `NeedsAllocationReview = 0` mà `AllocationPercent IS NULL` hoặc ngoài `[1..100]`.
  3. Mọi kỳ `Draft` sau migration đều có đủ 6 `AssessmentTemplates` với tổng `Weight` mỗi template (trừ `Self`) bằng `1.0000`.

---

## 11. Danh sách file, class, service và component bị ảnh hưởng

### 11.1. Backend (`backend/src/TalentHub.API/`)

| Nhóm | File / Class | Mức độ thay đổi | Chi tiết thay đổi |
|---|---|---|---|
| **Models** | `Models/Enums.cs` | Sửa nhỏ | Thêm `AssessmentSource.Head`. |
| **Models** | `Models/ProjectHeadAssignment.cs` | **Tạo mới** | Entity lưu lịch sử BU Head phụ trách dự án. |
| **Models** | `Models/Project.cs`, `ProjectAssignment.cs`, `AssessmentCycle.cs`, `AssessmentTemplate.cs`, `CycleParticipant.cs`, `AssessmentTask.cs`, `AssessmentResult.cs` | Sửa | Bổ sung các thuộc tính mới theo Section 5.1. |
| **Data** | `Data/AppDbContext.cs`, `Data/Migrations/*`, `Data/DemoSeeder.cs` | Sửa + Migration mới | Cấu hình EF Core cho `ProjectHeadAssignment`, các cột/index/check constraint mới; cập nhật `DemoSeeder` với đa dự án có `AllocationPercent`, đổi vai trò và `ProjectHeadAssignments` cho `head1`/`head2`. |
| **Repositories** | `Repositories/Interfaces/IProjectHeadAssignmentRepository.cs`, `Implementations/ProjectHeadAssignmentRepository.cs`, `IUnitOfWork.cs`, `UnitOfWork.cs` | Tạo mới + Sửa | Đăng ký repository cho `ProjectHeadAssignment`. |
| **Services** | `Services/DefaultTemplates.cs` | Sửa | Bổ sung `PmForTlCriteria`, `HeadForPmCriteria` kèm rubric 1–5; hàm `GetFor(AssessmentSource, ProjectRole?)`. |
| **Services** | `Services/ProjectService.cs` | Sửa lớn | Validate `AllocationPercent`, sweep-line hard-block `<= 100%`, chặn trùng `(ProjectId, EmployeeId)` khác role, thêm `ChangeAssignmentAsync`, `AddHeadAssignmentAsync`, `ReplaceHeadAssignmentAsync`, `GetEmployeeAllocationSummaryAsync`, `ResolveAllocationConflictsAsync`. |
| **Services** | `Services/MentoringService.cs` | Sửa nhỏ | Củng cố kiểm tra chu trình theo từng lát cắt thời gian giao nhau. |
| **Services** | `Services/CycleService.cs` | Sửa lớn | Seed 6 template khi tạo kỳ v2; thêm `UpdateTemplateAsync`; viết `ComputeParticipantPlanV2`; cập nhật `PreviewCycleAsync`, `OpenCycleAsync` (check conflict & snapshot `SegmentsSnapshotJson`), `GetProgressAsync`, `ReplaceTaskEvaluatorAsync` (kế thừa role/allocation/effort), `StartReviewAsync` (rẽ nhánh theo `ScoringVersion`); thêm `ListMyGroupedTasksAsync` & `GetMyTasksByParticipantAsync`. |
| **Services** | `Services/ScoringCalculator.cs` | Sửa lớn | Giữ nguyên hàm v1 cho kỳ cũ; bổ sung `ComputeParticipantV2` (Segment-first, `EffectiveEffortDays`, Anti-bench 30%, Coverage 70%, `InsufficientReasons`, `Breakdown` & cờ `isMultiSourceEvaluator`). |
| **Services** | `Services/ResultService.cs` | Sửa vừa | Trả `HeadScore`/`HeadCoverage`/`PerformanceCoverage`/`ProjectParticipationRatio`/`InsufficientReasons`, `SegmentBreakdown` và `MultiSourceEvaluators`; mở rộng `ApprovalSnapshotJson` cho kỳ v2. |
| **Services** | `Services/EmployeeService.cs` | Sửa vừa | Thêm `GetTrackingAsync` phục vụ màn Theo dõi nhân sự hợp nhất (4 tabs, cycle selector, timeline Allocation/Role/Mentoring, Goals/IDP, 9-Box). |
| **Services** | `Services/AuthService.cs` | Sửa nhỏ | Thêm `TotalTasksCount` vào `UserCapabilitiesDto`. |
| **Controllers & DTOs** | `ProjectsController.cs`, `CyclesController.cs`, `AssessmentTasksController.cs`, `ResultsController.cs`, `EmployeesController.cs`, `DTOs/*Dtos.cs` | Sửa vừa | Bổ sung endpoint & field DTO theo Section 9. |

### 11.2. Frontend (`frontend/src/`)

| Nhóm | File / Component | Mức độ thay đổi | Chi tiết thay đổi |
|---|---|---|---|
| **Core & Nav** | `shared/types/api.ts`, `shared/utils/labels.ts`, `app/MainLayout.tsx`, `app/App.tsx` | Sửa nhỏ | Thêm type `Head`, `EvaluateeRole`, `AllocationPercent`, `SegmentBreakdown`; sửa `MainLayout.tsx` không ẩn `/tasks` khi `pendingTasksCount === 0`; thêm route `/tasks/participant/:participantId`. |
| **HRBP — Projects** | `features/projects/ProjectDetailPage.tsx`, `ProjectsPage.tsx` | Sửa vừa | Input & cột `Allocation (%)`, hiển thị tổng `%` hiện tại của nhân sự khi chọn, modal "Đổi vai trò / Đổi %", khu vực quản lý "BU Head phụ trách", banner & modal xác nhận xung đột migration. |
| **HRBP — Cycles** | `features/cycles/HrbpSetup.tsx`, `CycleSetupPage.tsx`, `HrbpProgress.tsx`, `HrbpTasks.tsx`, `taskProgress.ts` | Sửa vừa | Hiển thị & chỉnh sửa 6 template theo `(Source, EvaluateeRole)`, bảng Preview có Role/Allocation/Effort/cảnh báo chính xác, Progress & Tasks hỗ trợ nguồn `Head` và cột Role/%. |
| **Evaluator Tasks** | `features/tasks/MyTasksPage.tsx`, `features/tasks/TaskFormPage.tsx` | Sửa lớn | `MyTasksPage`: gom 1 dòng/nhân viên/kỳ với tiến độ `x/y đã nộp`. `TaskFormPage`: màn hợp nhất 1 nhân viên với Tabs theo `(Nguồn, Dự án, Vai trò, Giai đoạn)`, lưu nháp & nộp độc lập từng tab. |
| **Head Review** | `features/results/HeadReviewDetail.tsx`, `HeadCycleReview.tsx`, `HeadNineBox.tsx` | Sửa vừa | Bảng nguồn bổ sung `BU Head`, hiển thị breakdown Dự án → Vai trò → Giai đoạn + công thức tính, badge nhận diện người kiêm nhiều nguồn, ma trận 9-Box 3×3 trực quan trước/sau Calibration. |
| **Theo dõi nhân sự** | `features/employees/EmployeeDetailPage.tsx`, `features/results/MyResultsPage.tsx`, `features/history/MyHistoryPage.tsx`, `shared/components/PersonalNineBoxMatrix.tsx` (mới) | Sửa lớn (Hợp nhất) | Hợp nhất thành màn **Theo dõi nhân sự** 4 tabs (`Kết quả đánh giá`, `Lịch sử năng lực`, `Phát triển cá nhân`, `Dự án & Mentoring`) với bộ chọn kỳ, ma trận 9-Box 3×3 highlight vị trí nhân viên, biểu đồ xu hướng và timeline đa dự án/Allocation/Mentor. `MyResultsPage` & `MyHistoryPage` dùng chung component này để xóa trùng lặp. |

---

## 12. Thiết kế UI/UX theo từng Role

Giữ nguyên Design System hiện tại (`workspace.css`, `WorkspacePageHeader`, `WorkspaceTable`, `WorkspaceStatusPill`, `WorkspaceAvatar`, Ant Design), không đổi cấu trúc Sidebar/Menu chính, không đưa Audit Log vào màn HRBP/Head.

### 12.1. HRBP — Phân bổ nhân sự (`ProjectDetailPage.tsx`)
- **Thông tin dự án:** Bổ sung trường **BU Head phụ trách** kèm nút **Đổi BU Head** (theo ngày hiệu lực, có lịch sử) ngay trong header/card thông tin dự án.
- **Form thêm phân công:** Thêm ô nhập `Allocation (%)` (`InputNumber 1..100`, bước 5 hoặc 10). Khi chọn nhân viên, gọi `GET /employees/{id}/allocation-summary` hiển thị ngay thanh trạng thái: *"Hiện đang phân bổ: 60% (Còn trống: 40%)"*; nếu vượt 100% hiển thị cảnh báo đỏ rõ ràng trước khi submit (và Backend hard-block `409`).
- **Bảng phân công & lịch sử:** Thêm cột `Allocation (%)`, nút **Đổi vai trò / %** mở modal nhập `Vai trò mới`, `Allocation (%) mới`, `Ngày hiệu lực`, `Lý do` → tự động tách giai đoạn mà không ghi đè bản ghi cũ.
- **Cảnh báo xung đột migration:** Hiển thị `Alert` đầu trang khi có bản ghi `NeedsAllocationReview = true` kèm nút mở drawer xác nhận tỷ lệ phân bổ.

### 12.2. HRBP — Kỳ đánh giá (`CycleSetupPage.tsx`, `HrbpSetup.tsx`, `HrbpProgress.tsx`, `HrbpTasks.tsx`)
- **Tab Thiết lập & Tiêu chí (giữ nguyên cấu trúc step/tab hiện có):** Gom 6 template thành 3 nhóm trực quan theo vai trò được đánh giá: `Member (PM & TL)`, `Team Leader (PM)`, `Project Manager (BU Head)`, cộng `Chung (Mentor & Tự đánh giá)`. Cho phép xem/chỉnh rubric 1–5 khi kỳ ở `Draft`.
- **Tab Preview trước khi mở kỳ:**
  - Bảng nhân sự hiển thị: `Dự án & Vai trò`, `Tổng ngày quy đổi / Ngày đủ điều kiện (%)`, `Độ phủ dự kiến từng nguồn`, và cột `Cảnh báo` chính xác (không báo thiếu TL cho TL hay thiếu PM cho PM; báo rõ nếu thiếu Head phụ trách, thiếu Mentor, bench `< 30%`, hoặc xung đột Allocation).
  - Bảng phiếu dự kiến hiển thị: `Nhân sự`, `Dự án`, `Vai trò được đánh giá`, `Nguồn đánh giá`, `Người đánh giá`, `Giai đoạn`, `Allocation %`, `Ngày quy đổi`.
- **Tab Tiến độ & Quản lý phiếu:** Bổ sung nguồn `BU Head` vào biểu đồ/chỉ số tiến độ và bộ lọc bảng phiếu; tính tiến độ trên số phiếu thực tế.

### 12.3. Phiếu đánh giá của tôi — PM / TL / Mentor / Head / Member (`MyTasksPage.tsx`, `TaskFormPage.tsx`, `MainLayout.tsx`)
- **Sidebar (`MainLayout.tsx`):** Luôn hiển thị mục **Phiếu đánh giá** (`/tasks`) cho Head, HRBP (khi có hoặc từng có phiếu) và toàn bộ nhân viên; badge số lượng chỉ đếm phiếu `Pending`/`Draft`, không ẩn menu khi badge = `0`.
- **Danh sách phiếu (`MyTasksPage.tsx`):**
  - Gom theo `(Kỳ đánh giá, Nhân sự được đánh giá)` — **mỗi nhân viên đúng 1 dòng**.
  - Các cột: `Kỳ đánh giá`, `Nhân sự`, `Vai trò đánh giá của bạn` (VD: badge `PM` + `Mentor`), `Tiến độ` (VD: `1/3 phiếu đã nộp` + thanh progress nhỏ), `Hạn nộp`, `Thao tác` (`Đánh giá` / `Xem lại`).
- **Màn đánh giá hợp nhất (`TaskFormPage.tsx`):**
  - Header gọn: thông tin nhân sự, kỳ đánh giá, tiến độ hoàn thành các phiếu của bạn dành cho nhân sự này.
  - Phần thân chia **Tabs theo từng phiếu thành phần** (nhóm rõ `Performance` và `Potential`):
    - VD người kiêm PM & Mentor thấy:
      - `Tab 1: [Performance] PM · Dự án ERP · Member · 01/01–15/02 (60%) [Đang nháp]`
      - `Tab 2: [Performance] PM · Dự án ERP · TL · 16/02–31/03 (60%) [Chờ chấm]`
      - `Tab 3: [Potential] Mentor · 01/01–31/03 [Đã nộp]`
  - Mỗi tab hiển thị đúng bộ tiêu chí (`Template`) tương ứng, form nhận xét/minh chứng, nút **Lưu nháp** và **Nộp phiếu này** hoàn toàn độc lập.

### 12.4. Head — Rà soát và phê duyệt (`HeadCycleReview.tsx`, `HeadReviewDetail.tsx`)
- **Tab Kết quả đánh giá:**
  - Bảng tổng hợp nguồn mở rộng thêm dòng **BU Head** (chỉ hiển thị các nguồn phát sinh thực tế cho nhân sự đó, tránh gây nhiễu).
  - Bảng **Chi tiết tính điểm theo Dự án → Vai trò → Giai đoạn**: hiển thị từng `Segment` (`Dự án`, `Vai trò`, `Giai đoạn`, `Allocation %`, `Ngày quy đổi`, `Điểm PM/TL/Head`, `Điểm Segment`, `Coverage`), dòng tổng hợp thể hiện rõ công thức trung bình có trọng số ra `RawPerformance`.
  - **Cảnh báo kiêm nhiệm nguồn:** Nếu cùng 1 `EvaluatorId` chấm nhiều nguồn (VD: `Nguyễn Đức Anh` chấm cả `PM` và `Mentor`), hiển thị pill thông tin màu xanh/vàng nhẹ: *"Lưu ý: Nguyễn Đức Anh đánh giá đồng thời 2 nguồn (PM, Mentor)"*.
  - **Calibration & 9-Box trực quan:** Giữ nguyên form Calibration, hiển thị song song vị trí 9-Box **Trước Calibration (Raw)** và **Sau Calibration (Final)** trên ma trận 3×3 thu gọn, nút Phê duyệt giữ nguyên yêu cầu nhận xét tổng hợp $\ge 10$ ký tự.

### 12.5. Detail — Theo dõi nhân sự dùng chung (`EmployeeTrackingView`)
Hợp nhất cả 4 màn hình **`EmployeeDetailPage`**, **`HeadReviewDetail`**, **`MyResultsPage`** và **`MyHistoryPage`** vào **một component dùng chung duy nhất `EmployeeTrackingView`**. Giữ nguyên các route cũ (`/employees/:id`, `/my/results`, `/my/history`, `/results/:id/review`) để tương thích 100%, tự động chọn đúng kỳ và ngữ cảnh truy cập (`self`, `tracking`, `head-review`). Calibration, Review và Approve chỉ hiển thị khi Backend DTO trả về `canCalibrate` / `canReviewOrApprove` (dựa trên quyền và trạng thái kỳ `Reviewing`), không tạo màn Detail trùng lặp.

- **Header gọn:** Avatar, Họ tên (`Mã NV`), Chức danh · Cấp bậc, Trạng thái, Tổng Allocation hiện tại (VD: `Đang phân bổ: 100% · 2 dự án`). Không nhồi bảng hồ sơ HRM rườm rà.
- **Bộ chọn kỳ đánh giá (`Select`):** Đặt ngay thanh điều khiển của tab Kết quả đánh giá. Khi đổi kỳ, toàn bộ điểm, breakdown, nhận xét và vị trí highlight trên ma trận 9-Box cập nhật đồng bộ.
- **4 Tabs tinh gọn:**
  1. **Kết quả đánh giá:** Điểm Performance, Potential, **Ma trận 9-Box 3×3 đầy đủ** (highlight ô hiện tại của nhân sự; hiển thị mũi tên từ Raw → Final nếu có Calibration ở góc nhìn Head), breakdown theo Dự án/Vai trò/Giai đoạn (ẩn nhận xét riêng tư từng evaluator đối với Employee/HRBP theo phân quyền), nhận xét tổng hợp của Head & gợi ý phát triển.
  2. **Lịch sử năng lực:** Biểu đồ đường (Recharts) xu hướng Performance & Potential qua các kỳ + bảng so sánh các kỳ (Kỳ, Performance, Potential, Ô 9-Box, Nhận xét).
  3. **Phát triển cá nhân:** Danh sách Mục tiêu phát triển (Goals) & Kế hoạch IDP liên kết của nhân sự.
  4. **Dự án & Mentoring:**
     - Timeline tham gia nhiều dự án, thay đổi vai trò (`Member → TL → PM`) và thay đổi `Allocation (%)`.
     - Timeline Mentoring (cả vai trò Mentee và vai trò Mentor — ghi chú rõ hoạt động làm Mentor là minh chứng năng lực).

---

## 13. Test Matrix và Acceptance Criteria

### 13.1. Automated Test Matrix

| Mã Test | Tầng | Kịch bản kiểm thử | Dữ liệu đầu vào chính | Quy tắc áp dụng | Kết quả kỳ vọng |
|---|---|---|---|---|---|
| `UT-01` | Unit | Member cả kỳ 1 dự án | 90d @ 100%, PM=4.0, TL=3.6, Mentor=3.8 | `Perf=(PM+TL)/2`, `Pot=Mentor` | `Perf=3.8000`, `Pot=3.8000`, `Box=9` |
| `UT-02` | Unit | TL cả kỳ 1 dự án | 90d @ 100%, PM(TL)=4.2, Mentor=3.5 | `Perf=PM 100%`, không yêu cầu TL | `Perf=4.2000`, `Pot=3.5000`, `Box=6` |
| `UT-03` | Unit | PM cả kỳ 1 dự án | 90d @ 100%, Head(PM)=3.9, Mentor=4.0 | `Perf=Head 100%`, không yêu cầu PM/TL | `Perf=3.9000`, `Pot=4.0000`, `Box=9` |
| `UT-04` | Unit | Đổi vai trò `Member → TL → PM` & chiều ngược lại | 30d Member (3.0) + 30d TL (4.0) + 30d PM (4.5) @ 100% | Tính Perf từng segment rồi trung bình theo effort | `Perf=(3+4+4.5)/3=3.8333` |
| `UT-05` | Unit | 2 dự án đồng thời khác Allocation (80% / 20%) | Ví dụ 1 (Section 8) | Trọng số theo `EffectiveEffortDays` | `Perf=4.2000`, `Box=9` (không phải `3.75`) |
| `UT-06` | Unit | TL dự án A + Member dự án B + PM dự án C (tuần tự & đồng thời) | Ví dụ 2 (Section 8) | Tổng hợp đa dự án, đa vai trò, đổi Mentor | `Perf=3.9800`, `Pot=3.7000`, `Box=6` |
| `UT-07` | Unit | Thay đổi Allocation nhiều lần giữa kỳ (`50% → 100%`) | Ví dụ 3 (Section 8) | `22.5` vs `45.0` effort-days | `Perf=3.9000`, `Pot=4.0000`, `Box=9` |
| `UT-08` | Unit | Partial segment sufficiency (4A đạt 77.78%, 4B trượt 66.67%) | Ví dụ 4A & 4B (Section 8) | Không chuyển trọng số, giữ mẫu số Waived | 4A: `Calculated (3.9000)`; 4B: `InsufficientData` |
| `UT-09` | Unit | Bench toàn kỳ (0%) & bán kỳ (22.22% < 30% vs biên 30.00%) | 0d, 20d, 27d @ 100% trên kỳ 90d | `R_proj >= 0.30` | 0d & 20d: `InsufficientData (INSUFFICIENT_PROJECT_PARTICIPATION)`; 27d: `Calculated` |
| `UT-10` | Unit | Thiếu Mentor (< 70%) dù Performance 100% | Perf=4.5 (100%), Mentor 60/90d (66.67%) | `MentorCoverage >= 0.70`, không fallback | `InsufficientData (INSUFFICIENT_MENTOR_COVERAGE)`, điểm `null` |
| `UT-11` | Unit | **PM & TL đều đạt 80% nhưng khoảng giao chỉ đạt 60%** | Segment 100d @ 100%: PM `[1..80]` (80%), TL `[21..100]` (80%), giao `[21..80]` = 60d (60%) | Coverage `Member` tính trên giao thực tế `PM ∩ TL`; phân biệt độ phủ thực tế vs độ phủ đủ điều kiện | `InsufficientData (INSUFFICIENT_PERFORMANCE_COVERAGE)`: `SegmentCoverage = 0.6000` (độ phủ thực tế), `PerformanceCoverage = 0.0000` (do segment không đạt ngưỡng 70% nên `ScorableEffortDays = 0`) |
| `UT-12` | Unit | **PM & TL giao nhau 70% đúng biên và tính điểm trên phần giao** | Segment 100d @ 100%: PM1 `[1..50]` (4.0) + PM2 `[51..80]` (3.0); TL `[11..100]` (4.2). Giao `[11..50]` (40d, Perf=4.1) + `[51..80]` (30d, Perf=3.6) = 70d (70%) | Điểm tính đúng trên khoảng giao 70d | `Calculated`, `Perf = (4.1×40 + 3.6×30)/70 = 3.8857` |
| `IT-01` | Integration | Hard-block Allocation > 100% | Dự án A 60% + Dự án B 50% cùng ngày | `BR-ALLOC-02` | `409 ALLOCATION_EXCEEDS_100` |
| `IT-02` | Integration | Chặn vai trò chồng lấn trong cùng dự án | Gán Member rồi gán TL cùng dự án & ngày | `BR-ALLOC-03` | `409 PROJECT_ROLE_OVERLAP` |
| `IT-03` | Integration | Thay đổi vai trò/Allocation (`change`) & thay PM/TL/Head/Mentor giữa kỳ | Đổi Member→TL, đổi 50%→80%, đổi Head1→Head2 | `BR-ALLOC-06` | Bản ghi cũ đóng đúng `EffectiveOn`, bản ghi mới kế thừa `EndExclusive`, sinh đủ phiếu |
| `IT-04` | Integration | PM kiêm Mentor / TL kiêm Mentor / Member kiêm Mentor / Mentor đồng thời là Mentee | `EvalX` là PM Proj A & Mentor của `EmpB`; `EmpB` là Mentor của `EmpC` | `BR-EVAL-07`, `BR-ROLE-04` | Sinh 2 phiếu độc lập cho `EvalX` (`PM` + `Mentor`); Head detail gắn cờ `isMultiSourceEvaluator` |
| `IT-05` | Integration | Chống tự đánh giá & chu trình Mentoring | Self-mentor, chu trình `A→B→C→A`, Replace evaluator thành chính evaluatee, Head kiêm PM tự chấm | `BR-ALLOC-07`, `BR-EVAL-03` | Chặn `400`/`409` hoặc skip self-scoring (không sinh phiếu tự chấm) |
| `IT-06` | Integration | Nhiều BU Head: xác định Head phụ trách rõ ràng | `head1` phụ trách Proj A, `head2` phụ trách Proj B | `ProjectHeadAssignments` | Phiếu `Head` cho PM Proj A giao đúng `head1`, Proj B giao đúng `head2`; thiếu Head → cảnh báo & uncovered |
| `IT-07` | Integration | `Waived`, `Replaced`, `Expired` trên kỳ v2 | Replace giữ nguyên `AllocationPercent` & `EffectiveEffortDays`; Waive giữ mẫu số; Expire sau deadline | `TASK-09`, `TASK-10`, `REVIEW-01` | Tính điểm và coverage khớp 100% công thức |
| `IT-08` | Integration | Bảo toàn kỳ cũ (`ScoringVersion = 1`) & Template snapshot | Kỳ v1 đã `Open`/`Published` + tạo kỳ v2 + sửa template kỳ v2 | `BR-CYCLE-02`, `BR-SCORE-01` | Kỳ v1 giữ nguyên thuật toán & kết quả, không thay đổi dữ liệu cũ |
| `IT-09` | Integration | Concurrent updates & Idempotency | 2 request gán Allocation 60% song song; gọi `OpenCycle` 2 lần cùng `Idempotency-Key`; submit với `If-Match` cũ | `Serializable`, `RowVersion` | 1 request thành công + 1 request `409`; `OpenCycle` idempotent; `If-Match` cũ trả `412` |
| `IT-10` | Integration | Phân quyền API theo vai trò & quan hệ | HRBP xem điểm phiếu riêng; Employee xem kết quả chưa publish; Head tự approve mình; Head chấm PM rồi calibrate/approve PM | Ma trận Section 3.3 | Đúng `403` cho hành vi trái phép; Head chấm & duyệt PM thành công với `RawScore` + `CalibrationLog` tách biệt |
| `E2E-01` | Playwright | **Golden E2E đa dự án, đa vai trò, đa nguồn** | Phân bổ Allocation (60%/40%), gán Head phụ trách, đổi vai trò giữa kỳ → Thiết lập & Preview kỳ → Mở kỳ → Evaluator (PM kiêm Mentor & Head) chấm trên màn hợp nhất → Start Review → Head rà soát breakdown & Calibration & Approve → HRBP Publish → Kiểm tra màn **Theo dõi nhân sự** (4 tabs, đổi kỳ, 9-Box 3×3) | Toàn bộ vòng đời | Toàn bộ luồng chạy thông suốt, số liệu khớp 100% từ Backend đến UI |

### 13.2. Acceptance Criteria

1. 100% unit test hiện có (`ScoringCalculatorTests`) và integration test cũ vẫn PASS (zero regression cho kỳ `ScoringVersion = 1`).
2. 100% test trong Test Matrix (`UT-01..10`, `IT-01..10`, `E2E-01`) PASS.
3. Không còn bất kỳ PM hoặc TL nào có đủ dữ liệu hợp lệ bị rơi vào `InsufficientData`.
4. Tổng Allocation > 100% bị hard-block cả ở giao dịch tuần tự lẫn đồng thời.
5. Mọi kỳ cũ (`Open`/`Reviewing`/`Approved`/`Published`/`Closed`) giữ nguyên vẹn điểm, snapshot và `CalibrationLogs`.

---

## 14. Implementation Phases theo thứ tự phụ thuộc

```mermaid
flowchart LR
    P1["Phase 1: Schema, Migration<br/>& Allocation Engine"] --> P2["Phase 2: Templates, Task Gen V2<br/>& Scoring Engine V2"]
    P2 --> P3["Phase 3: Review Breakdown,<br/>Employee Tracking API & Auth"]
    P3 --> P4["Phase 4: Frontend UI/UX<br/>(HRBP, Evaluator, Head, Tracking)"]
    P4 --> P5["Phase 5: Automated Tests,<br/>DemoSeeder & Regression"]
```

| Phase | Phạm vi công việc chính | Phụ thuộc | Tiêu chí hoàn tất (Exit Gate) |
|---|---|---|---|
| **Phase 1** | Entity & `AppDbContext`, tạo migration `AddMultiRoleAllocationAndHeadAssessment`, Pre-migration diagnostic script, `ProjectHeadAssignmentRepository`, nâng cấp `ProjectService` (Allocation 1–100%, hard-block `<= 100%`, đơn vai trò/dự án, `ChangeAssignmentAsync`, quản lý Head phụ trách, `ResolveAllocationConflictsAsync`). | Không | Build xanh; migration up/down sạch; `IT-01`, `IT-02`, `IT-03`, `IT-09` (Allocation) PASS. |
| **Phase 2** | Mở rộng `AssessmentSource.Head`, `DefaultTemplates` (+ `(PM, TL)` và `(Head, PM)` với rubric 1–5), `CycleService` (`ComputeParticipantPlanV2`, `PreviewCycleAsync`, `OpenCycleAsync`, `GetProgressAsync`, `UpdateTemplateAsync`, `StartReviewAsync` rẽ nhánh v1/v2), `ScoringCalculator.ComputeParticipantV2`. | Phase 1 | `UT-01..10`, `IT-04..08` PASS; toàn bộ test cũ PASS 100%. |
| **Phase 3** | API gom phiếu `my-grouped` & `by-participant`, mở rộng `ResultService` (breakdown theo dự án/vai trò/giai đoạn, cờ multi-source evaluator, `ApprovalSnapshotJson` v2), `EmployeeService.GetTrackingAsync`, `AuthService` (`TotalTasksCount`). | Phase 2 | Swagger/OpenAPI khớp Section 9; `IT-10` PASS. |
| **Phase 4** | Cập nhật Frontend giữ nguyên Design System: `MainLayout` (không ẩn `/tasks`), `ProjectDetailPage` (Allocation %, Đổi vai trò/%, Head phụ trách, Conflict resolver), `HrbpSetup`/`HrbpProgress`/`HrbpTasks` (6 templates, Preview, nguồn Head), `MyTasksPage` & `TaskFormPage` (gom theo nhân viên, màn hợp nhất theo tab), `HeadReviewDetail` (breakdown, cờ kiêm nguồn, 9-Box trước/sau), hợp nhất `EmployeeDetailPage` / `MyResultsPage` / `MyHistoryPage` thành màn **Theo dõi nhân sự** 4 tabs + 9-Box 3×3. | Phase 3 | TypeScript build (`tsc && vite build`) sạch 0 lỗi; kiểm tra responsive desktop/mobile. |
| **Phase 5** | Cập nhật `DemoSeeder` với kịch bản đa dự án/đa vai trò/2 BU Head, chạy trọn bộ Unit + Integration + Playwright `E2E-01`, đối chiếu checksum bảo toàn dữ liệu kỳ cũ. | Phase 4 | 100% Automated Tests & Regression PASS. |

---

## 15. Rủi ro, vấn đề còn thiếu và các quyết định nghiệp vụ cần xác nhận

### 15.1. Rủi ro kỹ thuật & vận hành và phương án giảm thiểu

| # | Rủi ro | Mức độ | Phương án giảm thiểu |
|---|---|---|---|
| 1 | **Dữ liệu phân bổ cũ bị chồng lấn nhiều dự án hoặc trùng 2 vai trò trong 1 dự án** | **Cao** | Không auto-fill 100% hay chia đều; chạy Pre-migration diagnostic, gắn cờ `NeedsAllocationReview = 1` và cung cấp màn hình HRBP xác nhận trước khi mở kỳ v2. |
| 2 | **Dự án cũ chưa được gán `Responsible Head` khi hệ thống có $\ge 2$ BU Head** | **Cao** | Chặn tự chọn ngẫu nhiên; hiển thị cảnh báo đỏ rõ ràng ở Preview kỳ đánh giá và danh sách Dự án để HRBP gán Head phụ trách theo ngày hiệu lực. |
| 3 | **Sai lệch hiệu năng khi kiểm tra tổng Allocation `<= 100%` hoặc sinh phiếu với nhiều nhân sự** | **Trung bình** | Bổ sung index `(EmployeeId, StartOn, EndExclusive)` trên `ProjectAssignments`; load dữ liệu theo batch trong `OpenCycleAsync` thay vì query N+1; dùng thuật toán sweep-line $O(k \log k)$ cho mỗi nhân viên. |
| 4 | **Cập nhật đồng thời (Concurrent allocation / submit)** | **Trung bình** | Thực thi trong `Serializable` transaction kết hợp `If-Match` (`RowVersion`) đã có sẵn trong `IUnitOfWork`. |
| 5 | **Hợp nhất màn `EmployeeDetailPage` / `MyResultsPage` / `MyHistoryPage` làm đứt bookmark cũ** | **Thấp** | Giữ nguyên route `/my/results` (render `EmployeeTrackingView` của chính user) và `/my/history` (redirect sang `/my/results?tab=history`), không phá vỡ điều hướng hiện có. |

### 15.2. Các quyết định biên đã được chốt chính thức

1. **Coverage & Scoring của `Member`:** Tính trên **khoảng giao thời gian thực tế `PM ∩ TL`**, không dùng `min(S_PM, S_TL)`. Điểm tổng hợp chỉ tính trên phạm vi giao hợp lệ.
2. **Thay đổi nhiều phân công liên quan đồng thời:** Hỗ trợ `batch-transition` trong 1 `Serializable` transaction (VD: PM rời dự án + TL → PM + Member → TL cùng ngày hiệu lực).
3. **Sửa phân công hồi tố (backdate):** Giữ nguyên snapshot kỳ `Open`/`Reviewing`, trả cảnh báo rõ trên UI và không tự sinh lại phiếu.
4. **Template kỳ `Draft`:** HRBP được chỉnh sửa khi `Draft`, khóa cứng khi `Open`.
5. **Migration:** Không tự gán Head hồi tố, không bịa tỷ lệ Allocation cho dữ liệu chồng lấn, không rollback ứng dụng về bản V1 không đọc được V2.
6. **Hợp nhất UI Detail:** Gom `EmployeeDetailPage`, `HeadReviewDetail`, `MyResultsPage`, `MyHistoryPage` vào `EmployeeTrackingView` dùng chung; bảo đảm phân quyền nghiêm ngặt ở Backend và DTO.

---

## 16. Hướng dẫn đọc Scoring Engine, Câu hỏi phản biện nghiệp vụ & Đồng bộ UI Stabilization

### 16.1. Hướng dẫn đọc `ScoringCalculator.ComputeParticipantV2`

1. **Bước 1 — Tính điểm theo từng `AssessmentSegment`:**
   - Mỗi segment là một khoảng `(ProjectId, EvaluateeRole, StartOn, EndExclusive, AllocationPercent)`.
   - `EffectiveEffortDays` của segment = $E_s = \text{ObservedDays} \times \text{AllocationPercent} / 100$.
   - Với `Member`: phân tách trục thời gian segment thành các khoảng con giao nhau giữa tập phiếu `PM` (`Submitted`) và `TL` (`Submitted`) trên từng ngày thực tế (`PM ∩ TL`). Trên từng khoảng giao $I_k$, điểm segment là $0.5 \times \text{Score}_{\text{PM}}(I_k) + 0.5 \times \text{Score}_{\text{TL}}(I_k)$. Tổng effort giao là $S_s = \sum e(I_k)$, suy ra `SegmentCoverage` = $S_s / E_s$.
   - Với `TeamLeader` / `ProjectManager`: nguồn bắt buộc duy nhất (`PM` hoặc `Head`), `SegmentCoverage` = $S_{s,\text{src}} / E_s$.
2. **Bước 2 — Lọc Segment đủ điều kiện (`IsScorable`):**
   - Segment chỉ đủ điều kiện tổng hợp (`IsScorable = true`) khi `SegmentCoverage >= 0.70`.
   - Nếu `IsScorable = true`, đóng góp $W_s = S_s$ vào tử số `ScorableEffortDays`; ngược lại $W_s = 0$ (nhưng $E_s$ **vẫn giữ nguyên** ở mẫu số `ExpectedEffortDays` $E_{\text{perf}}$).
3. **Bước 3 — Tổng hợp toàn kỳ & Kiểm tra Anti-Bench:**
   - `PerformanceCoverage` = $\sum W_s / E_{\text{perf}}$.
   - `ProjectParticipationRatio` = $E_{\text{perf}} / D_{\text{elig}}$ (tối thiểu `>= 0.30`).
   - Đạt đủ cả `ProjectParticipationRatio >= 0.30`, `PerformanceCoverage >= 0.70`, `MentorCoverage >= 0.70` mới tính `RawPerformance`, `RawPotential` và `RawBox`; ngược lại trả `InsufficientData` kèm `InsufficientReasonsJson`.

### 16.2. Câu hỏi phản biện nghiệp vụ trọng tâm (Defense Q&A)

| Câu hỏi phản biện | Trả lời chuẩn theo thiết kế V2 |
|---|---|
| **Q1: Tại sao `UT-11` có PM 80% và TL 80% nhưng lại ra `InsufficientData` với `SegmentCoverage = 60%` và `PerformanceCoverage = 0%`?** | Vì hai nguồn đánh giá một `Member` theo công thức `50% PM + 50% TL` trên **cùng khoảng thời gian làm việc thực tế**. PM chấm `[1..80]` và TL chấm `[21..100]` chỉ cùng quan sát được khoảng giao `[21..80]` = `60%` (`SegmentCoverage = 0.6000`). Do dưới ngưỡng `70%`, segment này không đủ điều kiện tính điểm (`IsScorable = false` → `ScorableEffortDays = 0` → `PerformanceCoverage = 0.0000`), và hệ thống **không tự chuyển trọng số** sang nguồn còn lại ở ngày `[1..20]` hoặc `[81..100]`. |
| **Q2: Nếu một nhân viên có 2 segment: Segment A đạt 100% (80 effort-days) và Segment B đạt 60% (20 effort-days), xử lý thế nào?** | Segment A đủ điều kiện ($W_A = 80$), Segment B không đủ điều kiện ($W_B = 0$), mẫu số toàn kỳ giữ nguyên $E_{\text{perf}} = 80 + 20 = 100$. Do `PerformanceCoverage = 80/100 = 80% >= 70%`, nhân viên vẫn hợp lệ và `RawPerformance` được tính thuần từ Segment A. |
| **Q3: Tại sao không gộp hoặc hủy phiếu khi một người vừa là PM vừa là Mentor của cùng nhân viên?** | Vì PM chấm **Performance** (hiệu quả dự án, theo `AllocationPercent`), còn Mentor chấm **Potential** (tiềm năng phát triển, độc lập dự án). Hai phiếu có bộ tiêu chí, rubric, nhận xét và kết quả tách biệt; quy tắc chống trùng dựa trên `(AssessmentSource, EvaluateeId, ProjectId, EvaluateeRole, EvaluatorId, StartOn, EndExclusive)`, không chỉ dựa trên `EvaluatorId`. Head thấy cờ `isMultiSourceEvaluator` khi rà soát để đảm bảo khách quan. |
| **Q4: Dữ liệu V1 cũ có dự án chồng lấn khi nâng cấp V2 được xử lý ra sao?** | Migration không tự chia đều Allocation (dễ sai thực tế) và không tự điền `100%` gây vượt trần; hệ thống đặt `AllocationPercent = NULL` và `NeedsAllocationReview = 1` cho các bản ghi chồng lấn để HRBP xác nhận qua modal **Xử lý xung đột Allocation**, đồng thời bảo toàn nguyên vẹn `RawScore`, `FinalScore`, `ApprovalSnapshotJson` và `CalibrationLogs` của các kỳ V1 (`ScoringVersion = 1`). |

### 16.3. Đồng bộ Frontend Stabilization

- `ProjectDetailPage.tsx`: Bổ sung bảng có scroll ngang nội bộ (`scroll={{ x: 980 }}`), modal **Chuyển đổi đồng loạt** (gọi `POST /projects/{id}/assignments/batch-transition` với bảng xem trước `Hiện tại (Trước) -> Sau thay đổi`), và Alert + modal **Xử lý xung đột Allocation** (gọi `GET /employees/{id}/allocation-summary` và `POST /project-assignments/resolve-conflicts`).
- `CycleSetupPage.tsx`: Bổ sung modal **Chỉnh sửa biểu mẫu** (chỉ mở khi kỳ ở trạng thái `Draft`, khóa ở `Open` trở đi, kiểm tra tổng trọng số `= 100%` và đủ 5 mức rubric 1–5, gọi `PUT /cycles/{id}/templates/{templateId}`), và đồng bộ cảnh báo thiếu `PM, TL, BU Head, Mentor hoặc ngày dự án quy đổi < 30%`.
- `EmployeeTrackingView.tsx` & `PersonalNineBoxMatrix.tsx`: Tối ưu responsive trên mobile `390px` (bộ chọn kỳ flex-wrap, bảng scroll ngang nội bộ, lưới 9-Box `58px repeat(3, minmax(0, 1fr))`).
