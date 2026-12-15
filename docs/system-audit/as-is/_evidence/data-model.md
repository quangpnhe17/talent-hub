# Mô hình dữ liệu (AS-IS) – tóm tắt entity, quan hệ, ràng buộc

> Đối chiếu lại với code lúc 09:40 15/12/2026 (snapshot: _evidence/code-snapshot-1.txt) – không có dòng nào về quyền/phạm vi `EmployeeService`/`UsersController` trong file này; mô hình dữ liệu không đổi (không có migration mới sau 2026-12-15).

> Nguồn: `backend/src/TalentHub.API/Models/*.cs`, `Data/AppDbContext.cs` (cấu hình EF + check constraint + index), migrations `Data/Migrations/*` (10 migration: InitialCreate → … → RefineEmployeeSkillCategories, 2026-12-12…12-15). CSDL: SQL Server (`UseSqlServer`, `EnableRetryOnFailure(3)`). DB không truy cập trực tiếp được trong lần khảo sát này; số liệu lấy qua API.
> Ký hiệu `file:dòng` ở dưới là `AppDbContext.cs` nếu không ghi khác.

## 1. Quy ước chung
| Mục | Hiện trạng |
|---|---|
| Khoá chính | `Guid Id` (sinh ở client `Guid.NewGuid()`) cho mọi entity (`BaseEntity.cs`) |
| Hai họ base | **`MutableEntity`**: `Id, CreatedAt, UpdatedAt, RowVersion(byte[] rowversion)` – dùng khoá lạc quan If-Match; **`AppendOnlyEntity`**: `Id, CreatedAt` – chỉ thêm (AuditLog, CalibrationLog, Feedback, Evidence, GoalUpdate, RefreshToken) (`AppDbContext.cs:60-86`) |
| Thời gian | `DateOnly` cho ngày nghiệp vụ; **khoảng nửa mở `[Start, EndExclusive)`** (DB lưu *exclusive*; DTO/UI nhập-hiển thị *inclusive*: `InclusiveEndToExclusive = +1 ngày`, `CommonDtos.cs:90-94`); `DateTime(datetime2)` cho mốc UTC |
| Enum | Lưu **chuỗi** (`HasConversion<string>`) và có `CHECK … IN (…)` cho Status/Role/Source (trừ vài enum năng lực) |
| Xoá | **Mọi FK `OnDelete(Restrict)`** → không có cascade; xoá cứng chỉ xảy ra có chủ đích ở code (xoá participant Draft; xoá assignment tương lai khi đóng dự án/vô hiệu hoá nhân sự; xoá item IDP khi sửa Draft) |
| Soft delete | **Không có** (không có cột `IsDeleted`); "ngừng" biểu diễn bằng `Status`/`IsActive`/`EndExclusive` |
| Ràng buộc nghiệp vụ | Chủ yếu ở **Service** (chồng lấn assignment, ≤100% allocation, 1 Mentor/Mentee, vòng mentoring, 1 PM/TL/dự án…); DB chỉ có check đơn giản + unique |
| Audit | `AuditLogs` (ActorId null = hệ thống), ghi `BeforeJson/AfterJson` nhưng API **không** trả hai cột này |

## 2. Nhóm Danh tính & truy cập
| Entity | Trường chính | Khoá / ràng buộc |
|---|---|---|
| **Employee** (`Employees`) | Code, NormalizedCode, FullName, Email, NormalizedEmail, Title, Grade, JoinedOn, Status(Active/Inactive), CareerDirection, NoPlanReason, Skills, Languages, OtherSkills, Certificates | Unique `NormalizedCode`, Unique `NormalizedEmail`; `CK_Employees_Status`; Grade ≤30 (chuỗi tự do) (`:88-110`) |
| **User** (`Users`) | EmployeeId (1–1), PasswordHash, **RolesMask (int)**, Active, TokenVersion, MustChangePassword | Unique `EmployeeId`; `CK_Users_RolesMask`: `1..15 và bit1=1` (`:113-126`) |
| **RefreshToken** | UserId, FamilyId, TokenHash(SHA-256 hex), ExpiresAt, RevokedAt, ReplacedById | Unique `TokenHash`; index UserId, FamilyId (`:128-142`) |
Quan hệ: `Employee 1—0..1 User`; `Employee.MentorProfile 1—0..1`.

## 3. Nhóm Tổ chức dự án
| Entity | Trường chính | Khoá / ràng buộc |
|---|---|---|
| **Project** | Code(≤30, unique chuẩn hoá), Name, Description, StartOn, EndExclusive, Status(Active/Closed), Type(Unclassified/Internal/Client/Research), CloseReason | Unique `NormalizedCode`; `CK_Projects_{Status,Type,Dates(End>Start)}` (`:144-161`) |
| **ProjectAssignment** | ProjectId, EmployeeId, **Role(PM/TL/Member)**, AllocationPercent (null legacy), NeedsAllocationReview, StartOn, EndExclusive, EndReason | Index (ProjectId,EmployeeId,Role), (EmployeeId), (EmployeeId,StartOn,EndExclusive); `CK_…_Role/Dates/Allocation(1..100 hoặc null)` (`:163-186`). **Không có unique chống chồng lấn** → do Service |
| **ProjectHeadAssignment** | ProjectId, HeadEmployeeId, StartOn, EndExclusive, EndReason | Index (ProjectId,StartOn),(HeadEmployeeId); `CK_…_Dates` (`:188-206`). Điều kiện "người có bit BUHead" chỉ kiểm ở Service |
Quan hệ: `Project 1—* ProjectAssignment *—1 Employee`; `Project 1—* ProjectHeadAssignment *—1 Employee`.

## 4. Nhóm Mentoring & Phát triển
| Entity | Trường chính | Khoá / ràng buộc |
|---|---|---|
| **MentorProfile** | EmployeeId (unique), FocusArea, Expertise(≤300), MaxMentees(1..20), IsActive, RegistrationDate*, ChangeEffectiveDate* (*không dùng) | Unique `EmployeeId`; `CK_MentorProfiles_MaxMentees` (`:232-244`) |
| **MentorAssignment** | MentorId, MenteeId, StartOn, EndExclusive, Reason, EndReason, ExternalKey | `CK_…_NoSelf (Mentor≠Mentee)`, `CK_…_Dates`; unique filtered `ExternalKey`; index MentorId, MenteeId (`:208-230`). Không có status. Một Mentee/1 Mentor/ngày & chống vòng → Service |
| **DevelopmentGoal** | EmployeeId, CreatedById, CompetencyType/Competency, Current/TargetLevel(1..5 Basic…Expert), Title, Description, SuccessCriteria, StartOn, DueOn, Progress(0..100), **Status(Draft/Pending/InProgress/InReview/Completed/Cancelled)**, PlanItemId (unique filtered), ReturnReason, CancelReason, ExternalKey, CompletedAt*, SubmittedForAcceptanceAt*, CancelledAt*, ReplacesGoalId* | `CK_…_Progress/Status/Dates(Due≥Start)`; unique filtered `PlanItemId` (1 item ↔ ≤1 goal) và `ExternalKey` (`:246-289`) |
| **GoalUpdate** (append) | GoalId, AuthorId, Progress, Note | `CK_GoalUpdates_Progress` |
| **Evidence** (append) | GoalId, AuthorId, Kind(Link/Text/File), Content, StorageKey, FileName, ContentType, Size, ExternalKey | `CK_Evidences_Kind` (`:310-333`); file lưu ngoài DB (`LocalFileStorage`, `STORAGE_ROOT_PATH`) |
| **Feedback** (append) | MentorAssignmentId, GoalId?, AuthorId, Content(≤4000), AcceptanceDecision* | index GoalId, MentorAssignmentId |
| **DevelopmentPlan** (IDP) | ResultId? (unique filtered), EmployeeId, MentorId, Title, **Status(Draft/Active/NeedsAttention/Completed/Cancelled)**, DueOn, CancelReason, CareerDirection, Reason, AttentionReason, StartOn*, ActivatedAt*, CompletedAt*, CancelledAt*, PreviousPlanId* | `CK_DevelopmentPlans_Status`; unique filtered `ResultId` (mỗi kết quả ≤1 IDP) (`:576-613`) |
| **DevelopmentPlanItem** | PlanId, CompetencyType/Competency, Current/TargetLevel, Title, SuccessCriteria, DueOn, IsReplacement, ReplacedItemId, ConfirmedByEmployee, ExternalKey | index PlanId; `LinkedGoal` qua `Goal.PlanItemId` |
(*) cột không có service nào ghi — chỉ dữ liệu import/seed.
Quan hệ: `Employee(mentor)—*MentorAssignment*—Employee(mentee)`; `AssessmentResult 0..1—1 DevelopmentPlan`; `DevelopmentPlan 1—* Item 1—0..1 Goal`.

## 5. Nhóm Đánh giá
| Entity | Trường chính | Khoá / ràng buộc |
|---|---|---|
| **AssessmentCycle** | Name, ObservationStart/EndExclusive, SubmissionStart/EndExclusive, **Status(7 giá trị)**, PublishedAt, CancellationReason, OpenIdempotencyKey, ScoringVersion(1|2) | `CK_…_Status`, `CK_…_Dates (ObsEnd>ObsStart ∧ SubStart≥ObsEnd ∧ SubEnd>SubStart)`, `CK_…_ScoringVersion` (`:357-372`). Không chồng quan sát → Service |
| **AssessmentTemplate** | CycleId, Source, TargetRole?, Version, SnapshotJson | **Unique (CycleId, Source, TargetRole)** — 6 mẫu/kỳ; `CK_…_Source/TargetRole` (`:374-389`) |
| **AssessmentCriterion** | TemplateId, Code, Label, Weight(0..1), RubricJson, DisplayOrder | Unique (TemplateId, Code); `CK_…_Weight` |
| **CycleParticipant** | CycleId, EmployeeId, EligibilityStatus, Reason, SnapshotJson, Expected/Uncovered(Pm|Tl|Mentor)Days, EligibleDays, Expected*EffortDays, Uncovered*EffortDays, SegmentsSnapshotJson | **Unique (CycleId, EmployeeId)**; `CK_…_Eligibility` (`:409-435`) |
| **AssessmentTask** | ParticipantId, **EvaluatorId**, TemplateId, **Source**, EvaluateeRole?, ProjectId?, AssignmentKey, SegmentKey, ObservedDays(>0), AllocationPercent(1..100), EffectiveEffortDays(≥0), EffectiveStart/EndExclusive, **Status(6 giá trị)**, WaiverReason, ReplacementOfId, ReplacementReason, SnapshotJson | **Unique (ParticipantId, Source, AssignmentKey) WHERE ReplacementOfId IS NULL** (chặn sinh trùng khi Open); index EvaluatorId, ParticipantId; `CK_…_Source/EvaluateeRole/Status/ObservedDays/Allocation/EffectiveEffort` (`:437-483`) |
| **AssessmentResponse** | TaskId (unique), Comment(≤4000), EvidenceLinksJson, SubmittedAt | 1 response/task |
| **AssessmentScore** | ResponseId, CriterionId, Score(1..5), Comment | Unique (ResponseId, CriterionId); `CK_…_Score` |
| **AssessmentResult** | ParticipantId (**unique**, 1–1), ScoringVersion, Pm/Tl/Head/Mentor Score+Coverage, PerformanceCoverage, ProjectParticipationRatio, Raw/Final Performance, Raw/Final Potential, Raw/FinalBox(1..9), **Status(4 giá trị)**, Summary, ApprovedById/At, ApprovalSnapshotJson, BreakdownJson, InsufficientReasonsJson | Unique `ParticipantId`; `CK_…_Status/RawBox/FinalBox/ScoringVersion` (`:517-554`) |
| **CalibrationLog** (append) | ResultId, ActorId, Old/New Performance, Old/New Potential, Old/New Box, Reason(≤2000) | index ResultId |
| **AuditLog** (append) | ActorId?, Action, EntityType, EntityId, BeforeJson, AfterJson, Reason, CorrelationId | index (EntityType, EntityId), index CreatedAt |
Quan hệ chính: `Cycle 1—* Template 1—* Criterion`; `Cycle 1—* Participant (Employee)`; `Participant 1—* Task`, `Participant 1—0..1 Result`; `Task *—1 Template`, `Task *—1 Evaluator(Employee)`, `Task *—0..1 Project`, `Task 0..1—1 Response 1—* Score *—1 Criterion`; `Task.ReplacementOfId → Task` (chuỗi thay thế); `Result 1—* CalibrationLog`.

## 6. Sơ đồ quan hệ tóm tắt (văn bản)
```
User 1─1 Employee ─┬─* ProjectAssignment *─1 Project ─* ProjectHeadAssignment ─1 Employee(Head)
                   ├─0..1 MentorProfile
                   ├─* MentorAssignment(as Mentor / as Mentee) ─* Feedback
                   ├─* DevelopmentGoal ─* GoalUpdate / Evidence / Feedback
                   ├─* DevelopmentPlan(as Employee / as Mentor) ─* PlanItem ─0..1 Goal
                   ├─* CycleParticipant ─┬─* AssessmentTask ─1 Response ─* Score
                   │                     └─0..1 AssessmentResult ─* CalibrationLog, ─0..1 DevelopmentPlan
                   └─* AssessmentTask (as Evaluator)
AssessmentCycle ─* Template ─* Criterion ; AssessmentCycle ─* CycleParticipant
```

## 7. Điểm đáng chú ý (chỉ ghi nhận)
1. **RolesMask nằm ở `Users`, không có bảng Role/Permission**; PM/TL/Member nằm ở `ProjectAssignments.Role`; Mentor tính từ `MentorAssignments` (+ `MentorProfiles` là điều kiện đăng ký).
2. **Snapshot**: `CycleParticipant.SnapshotJson/SegmentsSnapshotJson`, `AssessmentTemplate.SnapshotJson`, `AssessmentTask.SnapshotJson`, `AssessmentResult.ApprovalSnapshotJson` ⇒ kỳ đã mở/đã duyệt không đọc lại dữ liệu hiện hành (thay đổi phân công sau Open không tự cập nhật).
3. **Không có ràng buộc DB** cho: chồng lấn assignment/mentor, ≤100% allocation, tối đa 1 PM/TL/dự án, một Mentee 1 Mentor, chống vòng mentoring, "Head phải có bit BUHead", "kỳ quan sát không chồng". Toàn bộ do Service (+ giao dịch `Serializable` cho các thao tác ghi quan trọng: Open/StartReview/Approve/Publish, assignment, mentor).
4. **Trường tồn tại nhưng không service ghi** (chỉ seed/import): `Employee.CareerDirection/NoPlanReason`, `MentorProfile.RegistrationDate/ChangeEffectiveDate`, `DevelopmentGoal.CompletedAt/SubmittedForAcceptanceAt/CancelledAt/ReplacesGoalId`, `DevelopmentPlan.StartOn/ActivatedAt/CompletedAt/CancelledAt/PreviousPlanId/Reason`, `Feedback.AcceptanceDecision`.
5. **Khoá nghiệp vụ ngoài (`ExternalKey`)** có ở MentorAssignment, DevelopmentGoal, Evidence, DevelopmentPlan, DevelopmentPlanItem (unique filtered) — phục vụ import dataset 2026 (`CuratedDataset2026Importer`).
6. Dữ liệu demo (đo qua API): 60 Employee (58 Active), 60 User (mask 9/5/3/1), 8 Project, 80 ProjectAssignment (58 hiệu lực), 9 ProjectHeadAssignment, 15 MentorProfile, 51 MentorAssignment (48 hiệu lực), 4 AssessmentCycle (Q1–Q3 Closed, Q4 Draft), 508 AssessmentTask (484 Submitted, 24 Expired), 132 AssessmentResult (40+44+48, tất cả Approved), 22 DevelopmentGoal, 30 DevelopmentPlan.
