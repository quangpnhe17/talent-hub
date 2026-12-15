# Database và ERD

```mermaid
erDiagram
  Employees ||--o| Users : Employee
  Users ||--o{ RefreshTokens : User
  Projects ||--o{ ProjectAssignments : Project
  Employees ||--o{ ProjectAssignments : Employee
  Projects ||--o{ ProjectHeadAssignments : Project
  Employees ||--o{ ProjectHeadAssignments : HeadEmployee
  Employees ||--o{ MentorAssignments : Mentor
  Employees ||--o{ MentorAssignments : Mentee
  Employees ||--o{ DevelopmentGoals : Employee
  Employees ||--o{ DevelopmentGoals : CreatedBy
  DevelopmentPlanItems o|--o| DevelopmentGoals : PlanItem
  DevelopmentGoals o|--o{ GoalUpdates : Goal
  Employees ||--o{ GoalUpdates : Author
  DevelopmentGoals o|--o{ Evidences : Goal
  Employees ||--o{ Evidences : Author
  DevelopmentGoals o|--o{ Feedbacks : Goal
  MentorAssignments o|--o{ Feedbacks : MentorAssignment
  Employees ||--o{ Feedbacks : Author
  AssessmentCycles ||--o{ AssessmentTemplates : Cycle
  AssessmentTemplates ||--o{ AssessmentCriteria : Template
  AssessmentCycles ||--o{ CycleParticipants : Cycle
  Employees ||--o{ CycleParticipants : Employee
  CycleParticipants ||--o{ AssessmentTasks : Participant
  Employees ||--o{ AssessmentTasks : Evaluator
  AssessmentTemplates ||--o{ AssessmentTasks : Template
  Projects ||--o{ AssessmentTasks : Project
  AssessmentTasks o|--o{ AssessmentTasks : ReplacementOf
  AssessmentTasks ||--o| AssessmentResponses : Task
  AssessmentResponses ||--o{ AssessmentScores : Response
  AssessmentCriteria ||--o{ AssessmentScores : Criterion
  CycleParticipants ||--o| AssessmentResults : Participant
  Employees o|--o{ AssessmentResults : ApprovedBy
  AssessmentResults ||--o{ CalibrationLogs : Result
  Employees ||--o{ CalibrationLogs : Actor
  AssessmentResults ||--o| DevelopmentPlans : Result
  Employees ||--o{ DevelopmentPlans : Employee
  Employees ||--o{ DevelopmentPlans : Mentor
  DevelopmentPlans ||--o{ DevelopmentPlanItems : Plan
```

## Lát cắt đánh giá

```mermaid
erDiagram
  AssessmentCycles ||--o{ AssessmentTemplates : Cycle
  AssessmentTemplates ||--o{ AssessmentCriteria : Template
  AssessmentCycles ||--o{ CycleParticipants : Cycle
  CycleParticipants ||--o{ AssessmentTasks : Participant
  AssessmentTemplates ||--o{ AssessmentTasks : Template
  AssessmentTasks o|--o{ AssessmentTasks : ReplacementOf
  AssessmentTasks ||--o| AssessmentResponses : Task
  AssessmentResponses ||--o{ AssessmentScores : Response
  AssessmentCriteria ||--o{ AssessmentScores : Criterion
  CycleParticipants ||--o| AssessmentResults : Participant
  AssessmentResults ||--o{ CalibrationLogs : Result
```

## Lát cắt phân công và phát triển

```mermaid
erDiagram
  Projects ||--o{ ProjectAssignments : Project
  Employees ||--o{ ProjectAssignments : Employee
  Projects ||--o{ ProjectHeadAssignments : Project
  Employees ||--o{ ProjectHeadAssignments : HeadEmployee
  Employees ||--o{ MentorAssignments : Mentor
  Employees ||--o{ MentorAssignments : Mentee
  Employees ||--o{ DevelopmentGoals : Employee
  Employees ||--o{ DevelopmentGoals : CreatedBy
  DevelopmentPlanItems o|--o| DevelopmentGoals : PlanItem
  DevelopmentGoals o|--o{ GoalUpdates : Goal
  Employees ||--o{ GoalUpdates : Author
  DevelopmentGoals o|--o{ Evidences : Goal
  Employees ||--o{ Evidences : Author
  DevelopmentGoals o|--o{ Feedbacks : Goal
  MentorAssignments o|--o{ Feedbacks : MentorAssignment
  Employees ||--o{ Feedbacks : Author
  AssessmentResults ||--o| DevelopmentPlans : Result
  Employees ||--o{ DevelopmentPlans : Employee
  Employees ||--o{ DevelopmentPlans : Mentor
  DevelopmentPlans ||--o{ DevelopmentPlanItems : Plan
```

ProjectAssignment lưu người, dự án, role, Allocation và hiệu lực. MentorAssignment giữ lịch sử nguồn Potential. CycleParticipant xác định một người trong kỳ, liên kết nhiều Task với tối đa một Result. Task lưu việc giao và lời đáp. Result lưu tổng hợp. Snapshot giữ segment và template tại Open. ScoringVersion chọn thuật toán lịch sử. RowVersion nhận biết bản ghi đổi giữa lúc đọc và ghi. Khoảng nửa mở giúp chuyển đúng ngày, không cộng hai lần ngày giao.

Các FK ánh xạ Restrict để giữ lịch sử. DB áp khóa và check từng giá trị. Service kiểm tra tổng Allocation, giao khoảng, chu trình và phân quyền.

### Employees

Định danh nhân viên. Ví dụ `EMP010`. Service EmployeeService. PK `Id`. Thuộc tính entity `Code, NormalizedCode, FullName, Email, NormalizedEmail, Title, Grade, JoinedOn, Status, User, ProjectAssignments, MentorAssignmentsAsMentor, MentorAssignmentsAsMentee, Goals`.

- FK —.
- Index `e.HasIndex(x => x.NormalizedCode).IsUnique();`, `e.HasIndex(x => x.NormalizedEmail).IsUnique();`.
- Check `t.HasCheckConstraint("CK_Employees_Status", "[Status] IN ('Active', 'Inactive')");`.

[Employee.cs](../../backend/src/TalentHub.API/Models/Employee.cs) · [AppDbContext.cs · ToTable("Employees"](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L89) dòng 89

### Users

Đăng nhập và quyền hệ thống. Ví dụ `RolesMask=1`. Service AuthService. PK `Id`. Thuộc tính entity `EmployeeId, PasswordHash, RolesMask, Active, TokenVersion, MustChangePassword, Employee, RefreshTokens`.

- FK `.HasForeignKey<User>(x => x.EmployeeId)`.
- Index `e.HasIndex(x => x.EmployeeId).IsUnique();`.
- Check `t.HasCheckConstraint("CK_Users_RolesMask", "[RolesMask] >= 1 AND [RolesMask] <= 15 AND ([RolesMask] & 1) = 1");`.

[User.cs](../../backend/src/TalentHub.API/Models/User.cs) · [AppDbContext.cs · ToTable("Users"](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L108) dòng 108

### RefreshTokens

Phiên làm mới. Ví dụ `FamilyId của phiên`. Service AuthService. PK `Id`. Thuộc tính entity `UserId, FamilyId, TokenHash, ExpiresAt, RevokedAt, ReplacedById, User`.

- FK `.HasForeignKey(x => x.UserId)`.
- Index `e.HasIndex(x => x.TokenHash).IsUnique();`, `e.HasIndex(x => x.UserId);`, `e.HasIndex(x => x.FamilyId);`.
- Check —.

[RefreshToken.cs](../../backend/src/TalentHub.API/Models/RefreshToken.cs) · [AppDbContext.cs · ToTable("RefreshTokens"](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L123) dòng 123

### Projects

Hồ sơ dự án. Ví dụ `PRJ-A`. Service ProjectService. PK `Id`. Thuộc tính entity `Code, NormalizedCode, Name, Description, StartOn, EndExclusive, Status, Type, CloseReason, Assignments, HeadAssignments`.

- FK —.
- Index `e.HasIndex(x => x.NormalizedCode).IsUnique();`.
- Check `t.HasCheckConstraint("CK_Projects_Status", "[Status] IN ('Active', 'Closed')");`, `t.HasCheckConstraint("CK_Projects_Type", "[Type] IN ('Unclassified', 'Internal', 'Client', 'Research')");`, `t.HasCheckConstraint("CK_Projects_Dates", "[EndExclusive] IS NULL OR [EndExclusive] > [StartOn]");`.

[Project.cs](../../backend/src/TalentHub.API/Models/Project.cs) · [AppDbContext.cs · ToTable("Projects"](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L139) dòng 139

### ProjectAssignments

Phân công và allocation. Ví dụ `Member 60%`. Service ProjectService. PK `Id`. Thuộc tính entity `ProjectId, EmployeeId, Role, AllocationPercent, NeedsAllocationReview, StartOn, EndExclusive, EndReason, Project, Employee`.

- FK `.HasForeignKey(x => x.ProjectId)`, `.HasForeignKey(x => x.EmployeeId)`.
- Index `e.HasIndex(x => new { x.ProjectId, x.EmployeeId, x.Role });`, `e.HasIndex(x => x.EmployeeId);`, `e.HasIndex(x => new { x.EmployeeId, x.StartOn, x.EndExclusive });`.
- Check `t.HasCheckConstraint("CK_ProjectAssignments_Role", "[Role] IN ('PM', 'TL', 'Member')");`, `t.HasCheckConstraint("CK_ProjectAssignments_Dates", "[EndExclusive] IS NULL OR [EndExclusive] > [StartOn]");`, `t.HasCheckConstraint("CK_ProjectAssignments_Allocation", "[AllocationPercent] IS NULL OR ([AllocationPercent] >= 1 AND [AllocationPercent] <= 100)");`.

[ProjectAssignment.cs](../../backend/src/TalentHub.API/Models/ProjectAssignment.cs) · [AppDbContext.cs · ToTable("ProjectAssignments"](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L158) dòng 158

### ProjectHeadAssignments

Head theo thời gian. Ví dụ `Head của PRJ-A`. Service ProjectService. PK `Id`. Thuộc tính entity `ProjectId, HeadEmployeeId, StartOn, EndExclusive, EndReason, Project, HeadEmployee`.

- FK `.HasForeignKey(x => x.ProjectId)`, `.HasForeignKey(x => x.HeadEmployeeId)`.
- Index `e.HasIndex(x => new { x.ProjectId, x.StartOn });`, `e.HasIndex(x => x.HeadEmployeeId);`.
- Check `t.HasCheckConstraint("CK_ProjectHeadAssignments_Dates", "[EndExclusive] IS NULL OR [EndExclusive] > [StartOn]");`.

[ProjectHeadAssignment.cs](../../backend/src/TalentHub.API/Models/ProjectHeadAssignment.cs) · [AppDbContext.cs · ToTable("ProjectHeadAssignments"](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L183) dòng 183

### MentorAssignments

Mentor theo thời gian. Ví dụ `Mentor của An`. Service MentoringService. PK `Id`. Thuộc tính entity `MentorId, MenteeId, StartOn, EndExclusive, Reason, EndReason, Mentor, Mentee, Feedbacks`.

- FK `.HasForeignKey(x => x.MentorId)`, `.HasForeignKey(x => x.MenteeId)`.
- Index `e.HasIndex(x => x.MentorId);`, `e.HasIndex(x => x.MenteeId);`.
- Check `t.HasCheckConstraint("CK_MentorAssignments_NoSelf", "[MentorId] <> [MenteeId]");`, `t.HasCheckConstraint("CK_MentorAssignments_Dates", "[EndExclusive] IS NULL OR [EndExclusive] > [StartOn]");`.

[MentorAssignment.cs](../../backend/src/TalentHub.API/Models/MentorAssignment.cs) · [AppDbContext.cs · ToTable("MentorAssignments"](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L203) dòng 203

### DevelopmentGoals

Mục tiêu. Ví dụ `InProgress`. Service GoalService. PK `Id`. Thuộc tính entity `EmployeeId, CreatedById, Title, Description, SuccessCriteria, StartOn, DueOn, Progress, Status, PlanItemId, ReturnReason, CancelReason, Employee, CreatedBy, PlanItem, Updates, Evidences, Feedbacks`.

- FK `.HasForeignKey(x => x.EmployeeId)`, `.HasForeignKey(x => x.CreatedById)`, `.HasForeignKey<DevelopmentGoal>(x => x.PlanItemId)`.
- Index `e.HasIndex(x => x.EmployeeId);`, `e.HasIndex(x => x.CreatedById);`, `e.HasIndex(x => x.PlanItemId).IsUnique().HasFilter("[PlanItemId] IS NOT NULL");`.
- Check `t.HasCheckConstraint("CK_DevelopmentGoals_Progress", "[Progress] >= 0 AND [Progress] <= 100");`, `t.HasCheckConstraint("CK_DevelopmentGoals_Status", "[Status] IN ('Draft', 'Pending', 'InProgress', 'InReview', 'Completed', 'Cancelled')");`, `t.HasCheckConstraint("CK_DevelopmentGoals_Dates", "[DueOn] >= [StartOn]");`.

[DevelopmentGoal.cs](../../backend/src/TalentHub.API/Models/DevelopmentGoal.cs) · [AppDbContext.cs · ToTable("DevelopmentGoals"](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L225) dòng 225

### GoalUpdates

Nhật ký tiến độ. Ví dụ `Progress=50`. Service GoalService. PK `Id`. Thuộc tính entity `GoalId, AuthorId, Progress, Note, Goal, Author`.

- FK `.HasForeignKey(x => x.GoalId)`, `.HasForeignKey(x => x.AuthorId)`.
- Index `e.HasIndex(x => x.GoalId);`.
- Check `t.HasCheckConstraint("CK_GoalUpdates_Progress", "[Progress] >= 0 AND [Progress] <= 100");`.

[GoalUpdate.cs](../../backend/src/TalentHub.API/Models/GoalUpdate.cs) · [AppDbContext.cs · ToTable("GoalUpdates"](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L257) dòng 257

### Evidences

Minh chứng. Ví dụ `Kind=Link`. Service GoalService. PK `Id`. Thuộc tính entity `GoalId, AuthorId, Kind, Content, StorageKey, FileName, ContentType, Size, Goal, Author`.

- FK `.HasForeignKey(x => x.GoalId)`, `.HasForeignKey(x => x.AuthorId)`.
- Index `e.HasIndex(x => x.GoalId);`.
- Check `t.HasCheckConstraint("CK_Evidences_Kind", "[Kind] IN ('Link', 'Text', 'File')");`.

[Evidence.cs](../../backend/src/TalentHub.API/Models/Evidence.cs) · [AppDbContext.cs · ToTable("Evidences"](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L276) dòng 276

### Feedbacks

Nhận xét. Ví dụ `Nhận xét Mentor`. Service GoalService. PK `Id`. Thuộc tính entity `GoalId, MentorAssignmentId, AuthorId, Content, Goal, MentorAssignment, Author`.

- FK `.HasForeignKey(x => x.GoalId)`, `.HasForeignKey(x => x.MentorAssignmentId)`, `.HasForeignKey(x => x.AuthorId)`.
- Index `e.HasIndex(x => x.GoalId);`, `e.HasIndex(x => x.MentorAssignmentId);`.
- Check —.

[Feedback.cs](../../backend/src/TalentHub.API/Models/Feedback.cs) · [AppDbContext.cs · ToTable("Feedbacks"](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L299) dòng 299

### AssessmentCycles

Lịch đánh giá. Ví dụ `Q3 Published`. Service CycleService. PK `Id`. Thuộc tính entity `Name, ObservationStart, ObservationEndExclusive, SubmissionStart, SubmissionEndExclusive, Status, PublishedAt, CancellationReason, OpenIdempotencyKey, ScoringVersion, Templates, Participants`.

- FK —.
- Index —.
- Check `t.HasCheckConstraint("CK_AssessmentCycles_Status", "[Status] IN ('Draft', 'Open', 'Reviewing', 'Approved', 'Published', 'Closed', 'Cancelled')");`, `t.HasCheckConstraint("CK_AssessmentCycles_Dates", "[ObservationEndExclusive] > [ObservationStart] AND [SubmissionStart] >= [ObservationEndExclusive] AND [SubmissionEndExclusive] > [SubmissionStart]");`, `t.HasCheckConstraint("CK_AssessmentCycles_ScoringVersion", "[ScoringVersion] IN (1, 2)");`.

[AssessmentCycle.cs](../../backend/src/TalentHub.API/Models/AssessmentCycle.cs) · [AppDbContext.cs · ToTable("AssessmentCycles"](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L320) dòng 320

### AssessmentTemplates

Bộ tiêu chí. Ví dụ `PM chấm TL`. Service CycleService. PK `Id`. Thuộc tính entity `CycleId, Source, TargetRole, Version, SnapshotJson, Cycle, Criteria, Tasks`.

- FK `.HasForeignKey(x => x.CycleId)`.
- Index `e.HasIndex(x => new { x.CycleId, x.Source, x.TargetRole }).IsUnique().HasFilter(null);`.
- Check `t.HasCheckConstraint("CK_AssessmentTemplates_Source", "[Source] IN ('PM', 'TL', 'Mentor', 'Self', 'Head')");`, `t.HasCheckConstraint("CK_AssessmentTemplates_TargetRole", "[TargetRole] IS NULL OR [TargetRole] IN ('PM', 'TL', 'Member')");`.

[AssessmentTemplate.cs](../../backend/src/TalentHub.API/Models/AssessmentTemplate.cs) · [AppDbContext.cs · ToTable("AssessmentTemplates"](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L337) dòng 337

### AssessmentCriteria

Tiêu chí rubric. Ví dụ `Weight=0.25`. Service CycleService. PK `Id`. Thuộc tính entity `TemplateId, Code, Label, Weight, RubricJson, DisplayOrder, Template`.

- FK `.HasForeignKey(x => x.TemplateId)`.
- Index `e.HasIndex(x => new { x.TemplateId, x.Code }).IsUnique();`.
- Check `t.HasCheckConstraint("CK_AssessmentCriteria_Weight", "[Weight] >= 0 AND [Weight] <= 1");`.

[AssessmentCriterion.cs](../../backend/src/TalentHub.API/Models/AssessmentCriterion.cs) · [AppDbContext.cs · ToTable("AssessmentCriteria"](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L354) dòng 354

### CycleParticipants

Người tham gia và snapshot. Ví dụ `An tại Q3`. Service CycleService. PK `Id`. Thuộc tính entity `CycleId, EmployeeId, EligibilityStatus, Reason, SnapshotJson, ExpectedPmDays, ExpectedTlDays, ExpectedMentorDays, UncoveredPmDays, UncoveredTlDays, UncoveredMentorDays, EligibleDays, ExpectedPerfEffortDays, ExpectedPmEffortDays, ExpectedTlEffortDays, ExpectedHeadEffortDays, UncoveredPmEffortDays, UncoveredTlEffortDays, UncoveredHeadEffortDays, SegmentsSnapshotJson, Cycle, Employee, Tasks, Result`.

- FK `.HasForeignKey(x => x.CycleId)`, `.HasForeignKey(x => x.EmployeeId)`.
- Index `e.HasIndex(x => new { x.CycleId, x.EmployeeId }).IsUnique();`, `e.HasIndex(x => x.EmployeeId);`.
- Check `t.HasCheckConstraint("CK_CycleParticipants_Eligibility", "[EligibilityStatus] IN ('Eligible', 'Excluded')");`.

[CycleParticipant.cs](../../backend/src/TalentHub.API/Models/CycleParticipant.cs) · [AppDbContext.cs · ToTable("CycleParticipants"](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L372) dòng 372

### AssessmentTasks

Phiếu nguồn. Ví dụ `Nguồn Mentor`. Service CycleService. PK `Id`. Thuộc tính entity `ParticipantId, EvaluatorId, TemplateId, Source, EvaluateeRole, ProjectId, AssignmentKey, SegmentKey, ObservedDays, AllocationPercent, EffectiveEffortDays, EffectiveStartOn, EffectiveEndExclusive, Status, WaiverReason, ReplacementOfId, ReplacementReason, SnapshotJson, Participant, Evaluator, Template, Project, ReplacementOf, Response`.

- FK `.HasForeignKey(x => x.ParticipantId)`, `.HasForeignKey(x => x.EvaluatorId)`, `.HasForeignKey(x => x.TemplateId)`, `.HasForeignKey(x => x.ProjectId)`, `.HasForeignKey(x => x.ReplacementOfId)`.
- Index `e.HasIndex(x => new { x.ParticipantId, x.Source, x.AssignmentKey })`, `.IsUnique()`, `.HasFilter("[ReplacementOfId] IS NULL");`, `e.HasIndex(x => x.EvaluatorId);`, `e.HasIndex(x => x.ParticipantId);`.
- Check `t.HasCheckConstraint("CK_AssessmentTasks_Source", "[Source] IN ('PM', 'TL', 'Mentor', 'Self', 'Head')");`, `t.HasCheckConstraint("CK_AssessmentTasks_EvaluateeRole", "[EvaluateeRole] IS NULL OR [EvaluateeRole] IN ('PM', 'TL', 'Member')");`, `t.HasCheckConstraint("CK_AssessmentTasks_Status", "[Status] IN ('Pending', 'Draft', 'Submitted', 'Expired', 'Superseded', 'Waived')");`, `t.HasCheckConstraint("CK_AssessmentTasks_ObservedDays", "[ObservedDays] > 0");`, `t.HasCheckConstraint("CK_AssessmentTasks_Allocation", "[AllocationPercent] >= 1 AND [AllocationPercent] <= 100");`, `t.HasCheckConstraint("CK_AssessmentTasks_EffectiveEffort", "[EffectiveEffortDays] >= 0");`.

[AssessmentTask.cs](../../backend/src/TalentHub.API/Models/AssessmentTask.cs) · [AppDbContext.cs · ToTable("AssessmentTasks"](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L400) dòng 400

### AssessmentResponses

Lời đáp. Ví dụ `Nhận xét phiếu`. Service CycleService. PK `Id`. Thuộc tính entity `TaskId, Comment, EvidenceLinksJson, SubmittedAt, Task, Scores`.

- FK `.HasForeignKey<AssessmentResponse>(x => x.TaskId)`.
- Index `e.HasIndex(x => x.TaskId).IsUnique();`.
- Check —.

[AssessmentResponse.cs](../../backend/src/TalentHub.API/Models/AssessmentResponse.cs) · [AppDbContext.cs · ToTable("AssessmentResponses"](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L448) dòng 448

### AssessmentScores

Điểm tiêu chí. Ví dụ `Score=4`. Service CycleService. PK `Id`. Thuộc tính entity `ResponseId, CriterionId, Score, Comment, Response, Criterion`.

- FK `.HasForeignKey(x => x.ResponseId)`, `.HasForeignKey(x => x.CriterionId)`.
- Index `e.HasIndex(x => new { x.ResponseId, x.CriterionId }).IsUnique();`.
- Check `t.HasCheckConstraint("CK_AssessmentScores_Score", "[Score] >= 1 AND [Score] <= 5");`.

[AssessmentScore.cs](../../backend/src/TalentHub.API/Models/AssessmentScore.cs) · [AppDbContext.cs · ToTable("AssessmentScores"](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L461) dòng 461

### AssessmentResults

Kết quả. Ví dụ `RawBox=8, FinalBox=9`. Service ResultService. PK `Id`. Thuộc tính entity `ParticipantId, ScoringVersion, PmScore, TlScore, HeadScore, MentorScore, PmCoverage, TlCoverage, HeadCoverage, MentorCoverage, PerformanceCoverage, ProjectParticipationRatio, RawPerformance, RawPotential, FinalPerformance, FinalPotential, RawBox, FinalBox, Status, Summary, ApprovedById, ApprovedAt, ApprovalSnapshotJson, BreakdownJson, InsufficientReasonsJson, Participant, ApprovedBy, CalibrationLogs, DevelopmentPlan`.

- FK `.HasForeignKey<AssessmentResult>(x => x.ParticipantId)`, `.HasForeignKey(x => x.ApprovedById)`.
- Index `e.HasIndex(x => x.ParticipantId).IsUnique();`.
- Check `t.HasCheckConstraint("CK_AssessmentResults_Status", "[Status] IN ('Calculated', 'InsufficientData', 'Reviewed', 'Approved')");`, `t.HasCheckConstraint("CK_AssessmentResults_RawBox", "[RawBox] IS NULL OR ([RawBox] >= 1 AND [RawBox] <= 9)");`, `t.HasCheckConstraint("CK_AssessmentResults_FinalBox", "[FinalBox] IS NULL OR ([FinalBox] >= 1 AND [FinalBox] <= 9)");`, `t.HasCheckConstraint("CK_AssessmentResults_ScoringVersion", "[ScoringVersion] IN (1, 2)");`.

[AssessmentResult.cs](../../backend/src/TalentHub.API/Models/AssessmentResult.cs) · [AppDbContext.cs · ToTable("AssessmentResults"](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L480) dòng 480

### CalibrationLogs

Nhật ký hiệu chỉnh. Ví dụ `P từ 3.5 đến 4`. Service ResultService. PK `Id`. Thuộc tính entity `ResultId, ActorId, OldPerformance, NewPerformance, OldPotential, NewPotential, OldBox, NewBox, Reason, Result, Actor`.

- FK `.HasForeignKey(x => x.ResultId)`, `.HasForeignKey(x => x.ActorId)`.
- Index `e.HasIndex(x => x.ResultId);`.
- Check —.

[CalibrationLog.cs](../../backend/src/TalentHub.API/Models/CalibrationLog.cs) · [AppDbContext.cs · ToTable("CalibrationLogs"](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L519) dòng 519

### DevelopmentPlans

IDP. Ví dụ `IDP Q4 của An`. Service IdpService. PK `Id`. Thuộc tính entity `ResultId, EmployeeId, MentorId, Title, Status, DueOn, CancelReason, Result, Employee, Mentor, Items`.

- FK `.HasForeignKey<DevelopmentPlan>(x => x.ResultId)`, `.HasForeignKey(x => x.EmployeeId)`, `.HasForeignKey(x => x.MentorId)`.
- Index `e.HasIndex(x => x.ResultId).IsUnique();`, `e.HasIndex(x => x.EmployeeId);`, `e.HasIndex(x => x.MentorId);`.
- Check `t.HasCheckConstraint("CK_DevelopmentPlans_Status", "[Status] IN ('Draft', 'Active', 'NeedsAttention', 'Completed', 'Cancelled')");`.

[DevelopmentPlan.cs](../../backend/src/TalentHub.API/Models/DevelopmentPlan.cs) · [AppDbContext.cs · ToTable("DevelopmentPlans"](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L539) dòng 539

### DevelopmentPlanItems

Hạng mục IDP. Ví dụ `Mục năng lực kỹ thuật`. Service IdpService. PK `Id`. Thuộc tính entity `PlanId, Title, SuccessCriteria, DueOn, IsReplacement, ReplacedItemId, ConfirmedByEmployee, Plan, LinkedGoal`.

- FK `.HasForeignKey(x => x.PlanId)`.
- Index `e.HasIndex(x => x.PlanId);`.
- Check —.

[DevelopmentPlanItem.cs](../../backend/src/TalentHub.API/Models/DevelopmentPlanItem.cs) · [AppDbContext.cs · ToTable("DevelopmentPlanItems"](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L566) dòng 566

### AuditLogs

Nhật ký audit. Ví dụ `Action và EntityType`. Service AuditService. PK `Id`. Thuộc tính entity `ActorId, Action, EntityType, EntityId, BeforeJson, AfterJson, Reason, CorrelationId`.

- FK —.
- Index `e.HasIndex(x => new { x.EntityType, x.EntityId });`, `e.HasIndex(x => x.CreatedAt);`.
- Check —.

[AuditLog.cs](../../backend/src/TalentHub.API/Models/AuditLog.cs) · [AppDbContext.cs · ToTable("AuditLogs"](../../backend/src/TalentHub.API/Data/AppDbContext.cs#L579) dòng 579

## SQL đọc khi bảo vệ

```sql
SELECT p.Code, a.Role, a.StartOn, a.EndExclusive, a.AllocationPercent
FROM dbo.ProjectAssignments a JOIN dbo.Projects p ON p.Id=a.ProjectId
JOIN dbo.Employees e ON e.Id=a.EmployeeId
WHERE e.Code='EMP010' ORDER BY a.StartOn, p.Code;

SELECT c.Name, c.ScoringVersion, t.Source, t.Status, COUNT(*) AS TaskCount
FROM dbo.AssessmentTasks t JOIN dbo.CycleParticipants p ON p.Id=t.ParticipantId
JOIN dbo.AssessmentCycles c ON c.Id=p.CycleId
GROUP BY c.Name,c.ScoringVersion,t.Source,t.Status;

SELECT p.EmployeeId, r.RawBox, r.FinalBox
FROM dbo.AssessmentResults r JOIN dbo.CycleParticipants p ON p.Id=r.ParticipantId
JOIN dbo.AssessmentCycles c ON c.Id=p.CycleId
WHERE c.Status IN ('Published','Closed');
```

Các query lần lượt kiểm tra lịch sử An, số phiếu từng nguồn và kết quả trước/sau calibration. [AppDbContextModelSnapshot.cs](../../backend/src/TalentHub.API/Data/Migrations/AppDbContextModelSnapshot.cs)
