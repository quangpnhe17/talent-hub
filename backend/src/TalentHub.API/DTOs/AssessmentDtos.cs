using TalentHub.API.Models;
using TalentHub.API.Services;

namespace TalentHub.API.DTOs;

public record CycleDto(
    Guid Id,
    string Name,
    DateOnly ObservationStart,
    DateOnly ObservationEnd,
    DateOnly SubmissionStart,
    DateOnly SubmissionEnd,
    CycleStatus Status,
    DateTime? PublishedAt,
    string? CancellationReason,
    int EligibleCount,
    int ExcludedCount,
    string RowVersion,
    DateTime CreatedAt,
    int? RequiredTasks = null,
    int? SubmittedRequiredTasks = null,
    int ScoringVersion = 1);

public record CriterionDto(
    Guid Id,
    string Code,
    string Label,
    decimal Weight,
    int DisplayOrder,
    IReadOnlyDictionary<int, string> Rubric);

public record TemplateDto(
    Guid Id,
    AssessmentSource Source,
    int Version,
    IReadOnlyList<CriterionDto> Criteria,
    ProjectRole? TargetRole = null);

public record ParticipantDto(
    Guid Id,
    Guid EmployeeId,
    string EmployeeCode,
    string EmployeeName,
    string EmployeeGrade,
    EligibilityStatus EligibilityStatus,
    string? Reason,
    int ExpectedPmDays,
    int ExpectedTlDays,
    int ExpectedMentorDays,
    int UncoveredPmDays,
    int UncoveredTlDays,
    int UncoveredMentorDays,
    string? EmployeeTitle = null,
    int EligibleDays = 0,
    decimal ExpectedPerfEffortDays = 0m,
    decimal ExpectedHeadEffortDays = 0m);

public record CycleDetailDto(
    CycleDto Cycle,
    IReadOnlyList<ParticipantDto> Participants,
    IReadOnlyList<TemplateDto> Templates,
    Guid? PreviousPublishedCycleId = null);

public record TaskPreviewItemDto(
    Guid EmployeeId,
    string EmployeeName,
    AssessmentSource Source,
    Guid EvaluatorId,
    string EvaluatorName,
    string? ProjectName,
    DateOnly StartOn,
    DateOnly EndOn,
    int ObservedDays,
    ProjectRole? EvaluateeRole = null,
    int AllocationPercent = 100,
    decimal EffectiveEffortDays = 0m,
    string? SegmentKey = null);

public record ParticipantPreviewDto(
    Guid ParticipantId,
    Guid EmployeeId,
    string EmployeeCode,
    string EmployeeName,
    EligibilityStatus EligibilityStatus,
    string? Reason,
    int ExpectedPmDays,
    int ExpectedTlDays,
    int ExpectedMentorDays,
    int TaskCount,
    bool HasMissingSourceWarning,
    string? WarningNote,
    int EligibleDays = 0,
    decimal ExpectedPerfEffortDays = 0m,
    decimal ProjectParticipationRatio = 0m,
    decimal ExpectedHeadEffortDays = 0m,
    bool HasAllocationConflict = false,
    IReadOnlyList<string>? Warnings = null);

public record CyclePreviewDto(
    int EligibleCount,
    int InsufficientWarningCount,
    int ExcludedCount,
    IReadOnlyList<ParticipantPreviewDto> Participants,
    IReadOnlyList<TaskPreviewItemDto> Tasks);

public record AssessmentTaskDto(
    Guid Id,
    Guid CycleId,
    string CycleName,
    CycleStatus CycleStatus,
    DateOnly SubmissionStart,
    DateOnly SubmissionEnd,
    Guid ParticipantId,
    Guid EmployeeId,
    string EmployeeCode,
    string EmployeeName,
    string EmployeeGrade,
    Guid EvaluatorId,
    string EvaluatorName,
    AssessmentSource Source,
    Guid? ProjectId,
    string? ProjectName,
    DateOnly EffectiveStartOn,
    DateOnly EffectiveEndOn,
    int ObservedDays,
    AssessmentTaskStatus Status,
    string? WaiverReason,
    Guid? ReplacementOfId,
    string? ReplacementReason,
    string RowVersion,
    DateTime? SubmittedAt = null,
    ProjectRole? EvaluateeRole = null,
    int AllocationPercent = 100,
    decimal EffectiveEffortDays = 0m,
    string? SegmentKey = null);

public record ScoreItemDto(Guid CriterionId, int Score, string? Comment);

public record TaskResponseDto(
    string? Comment,
    IReadOnlyList<string> EvidenceLinks,
    DateTime? SubmittedAt,
    IReadOnlyList<ScoreItemDto> Scores);

public record AssessmentTaskDetailDto(
    AssessmentTaskDto Task,
    TemplateDto Template,
    TaskResponseDto? Response,
    bool CanEdit,
    bool CanViewPrivateResponse);

public record GroupedMyTaskParticipantDto(
    Guid ParticipantId,
    Guid CycleId,
    string CycleName,
    CycleStatus CycleStatus,
    Guid EmployeeId,
    string EmployeeCode,
    string EmployeeName,
    string EmployeeGrade,
    int TotalTasks,
    int SubmittedTasks,
    int PendingTasks,
    DateOnly EarliestSubmissionEnd,
    IReadOnlyList<AssessmentSource> Sources,
    IReadOnlyList<ProjectRole> EvaluateeRoles,
    IReadOnlyList<AssessmentTaskDto> Tasks);

public record ParticipantTasksBundleDto(
    Guid ParticipantId,
    Guid CycleId,
    string CycleName,
    CycleStatus CycleStatus,
    Guid EmployeeId,
    string EmployeeCode,
    string EmployeeName,
    string EmployeeGrade,
    DateOnly SubmissionStart,
    DateOnly SubmissionEnd,
    IReadOnlyList<AssessmentTaskDetailDto> Tasks);

public record ParticipantProgressDto(
    Guid ParticipantId,
    Guid EmployeeId,
    string EmployeeCode,
    string EmployeeName,
    int ExpectedPmDays,
    int SubmittedPmDays,
    decimal PmCoverage,
    int ExpectedTlDays,
    int SubmittedTlDays,
    decimal TlCoverage,
    int ExpectedMentorDays,
    int SubmittedMentorDays,
    decimal MentorCoverage,
    bool AllSourcesSufficient,
    decimal ExpectedHeadEffortDays = 0m,
    decimal SubmittedHeadEffortDays = 0m,
    decimal HeadCoverage = 0m,
    decimal PerformanceCoverage = 0m,
    decimal ProjectParticipationRatio = 0m);

public record CycleProgressDto(
    CycleDto Cycle,
    int TotalRequiredTasks,
    int SubmittedRequiredTasks,
    int PendingOrDraftRequiredTasks,
    int WaivedTasks,
    int SupersededTasks,
    int SelfSubmittedTasks,
    bool CanStartReview,
    IReadOnlyList<ParticipantProgressDto> Participants,
    IReadOnlyList<AssessmentTaskDto> Tasks);

public record CreateCycleRequest(
    string Name,
    DateOnly ObservationStart,
    DateOnly ObservationEnd,
    DateOnly SubmissionStart,
    DateOnly SubmissionEnd);

public record UpdateCycleRequest(
    string? Name,
    DateOnly? ObservationStart,
    DateOnly? ObservationEnd,
    DateOnly? SubmissionStart,
    DateOnly? SubmissionEnd);

public record UpdateTemplateCriterionRequest(
    string Code,
    string Label,
    decimal Weight,
    int DisplayOrder,
    IReadOnlyDictionary<int, string> Rubric);

public record UpdateTemplateRequest(IReadOnlyList<UpdateTemplateCriterionRequest> Criteria);

public record AddParticipantsRequest(IReadOnlyList<Guid> EmployeeIds);
public record ExcludeParticipantRequest(string Reason);
public record OpenCycleRequest(string? IdempotencyKey);
public record CancelCycleRequest(string Reason);

public record SaveTaskResponseRequest(
    IReadOnlyList<ScoreItemDto>? Scores,
    string? Comment,
    IReadOnlyList<string>? EvidenceLinks);

public record ReplaceTaskEvaluatorRequest(Guid EvaluatorId, string Reason);
public record WaiveTaskRequest(string Reason);

internal record GeneratedTaskSpec(
    AssessmentSource Source,
    ProjectRole? EvaluateeRole,
    Guid EvaluatorId,
    string EvaluatorName,
    Guid? ProjectId,
    string? ProjectName,
    string AssignmentKey,
    string? SegmentKey,
    DateOnly StartOn,
    DateOnly EndExclusive,
    int ObservedDays,
    int AllocationPercent,
    decimal EffectiveEffortDays);

internal record ParticipantPlan(
    int EligibleDays,
    int ExpectedPmDays,
    int ExpectedTlDays,
    int ExpectedMentorDays,
    int UncoveredPmDays,
    int UncoveredTlDays,
    int UncoveredMentorDays,
    decimal ExpectedPerfEffortDays,
    decimal ExpectedPmEffortDays,
    decimal ExpectedTlEffortDays,
    decimal ExpectedHeadEffortDays,
    decimal UncoveredPmEffortDays,
    decimal UncoveredTlEffortDays,
    decimal UncoveredHeadEffortDays,
    bool HasAllocationConflict,
    List<AssessmentSegmentInput> Segments,
    List<GeneratedTaskSpec> Tasks);
