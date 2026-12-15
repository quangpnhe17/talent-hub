using TalentHub.API.Models;
using TalentHub.API.Services;

namespace TalentHub.API.DTOs;

public record ResultSummaryDto(
    Guid Id,
    Guid CycleId,
    string CycleName,
    CycleStatus CycleStatus,
    Guid ParticipantId,
    Guid EmployeeId,
    string EmployeeCode,
    string EmployeeName,
    string EmployeeGrade,
    decimal? PmScore,
    decimal? TlScore,
    decimal? MentorScore,
    decimal PmCoverage,
    decimal TlCoverage,
    decimal MentorCoverage,
    decimal? RawPerformance,
    decimal? RawPotential,
    int? RawBox,
    decimal? FinalPerformance,
    decimal? FinalPotential,
    int? FinalBox,
    bool IsInsufficientData,
    AssessmentResultStatus Status,
    string? Summary,
    string? ApprovedByName,
    DateTime? ApprovedAt,
    bool HasDevelopmentPlan,
    Guid? DevelopmentPlanId,
    string RowVersion,
    bool HasCalibration = false,
    int ScoringVersion = 1,
    decimal? HeadScore = null,
    decimal HeadCoverage = 0m,
    decimal PerformanceCoverage = 0m,
    decimal ProjectParticipationRatio = 0m,
    IReadOnlyList<InsufficientReason>? InsufficientReasons = null);

public record CalibrationLogDto(
    Guid Id,
    Guid ActorId,
    string ActorName,
    decimal OldPerformance,
    decimal NewPerformance,
    decimal OldPotential,
    decimal NewPotential,
    int OldBox,
    int NewBox,
    string Reason,
    DateTime CreatedAt);

public record CriterionScoreBreakdownDto(
    string CriterionCode,
    string CriterionLabel,
    decimal Weight,
    int Score,
    string? Comment);

public record EvaluatorTaskBreakdownDto(
    Guid TaskId,
    AssessmentSource Source,
    string EvaluatorName,
    string? ProjectName,
    int ObservedDays,
    AssessmentTaskStatus Status,
    decimal? TaskScore,
    string? Comment,
    IReadOnlyList<string> EvidenceLinks,
    ProjectRole? EvaluateeRole = null,
    int AllocationPercent = 100,
    decimal EffectiveEffortDays = 0m,
    Guid EvaluatorId = default,
    DateOnly? EffectiveStartOn = null,
    DateOnly? EffectiveEndOn = null,
    bool IsMultiSourceEvaluator = false,
    IReadOnlyList<CriterionScoreBreakdownDto>? CriterionScores = null);

public record ResultDetailDto(
    ResultSummaryDto Result,
    IReadOnlyList<CalibrationLogDto> Calibrations,
    IReadOnlyList<EvaluatorTaskBreakdownDto> EvaluatorBreakdown,
    bool CanViewPrivateDetails,
    bool CanCalibrate,
    bool CanReviewOrApprove,
    string? BoxName,
    string? IdpSuggestion,
    IReadOnlyList<SegmentCalculationResult>? SegmentBreakdown = null,
    IReadOnlyList<RoleCalculationSummary>? RoleSummaries = null,
    IReadOnlyList<MultiSourceEvaluatorInfo>? MultiSourceEvaluators = null);

public record NineBoxEmployeeDto(
    Guid ResultId,
    Guid EmployeeId,
    string EmployeeCode,
    string EmployeeName,
    string EmployeeGrade,
    decimal? FinalPerformance,
    decimal? FinalPotential,
    AssessmentResultStatus Status);

public record NineBoxCellDto(
    int Box,
    string Name,
    string IdpSuggestion,
    int Count,
    IReadOnlyList<NineBoxEmployeeDto> Employees);

public record NineBoxDto(
    Guid CycleId,
    string CycleName,
    CycleStatus CycleStatus,
    IReadOnlyList<NineBoxCellDto> Cells,
    int InsufficientCount,
    IReadOnlyList<NineBoxEmployeeDto> InsufficientEmployees);

public record MyResultDto(
    Guid ResultId,
    Guid CycleId,
    string CycleName,
    DateOnly ObservationStart,
    DateOnly ObservationEnd,
    DateTime? PublishedAt,
    decimal? FinalPerformance,
    decimal? FinalPotential,
    int? FinalBox,
    string? BoxName,
    string? IdpSuggestion,
    bool IsInsufficientData,
    string? Summary,
    Guid? DevelopmentPlanId);

public record CalibrateResultRequest(decimal Performance, decimal Potential, string Reason);
public record ReviewResultRequest(string Summary);
