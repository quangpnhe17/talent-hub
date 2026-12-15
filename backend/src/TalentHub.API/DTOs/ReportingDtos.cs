using TalentHub.API.Models;

namespace TalentHub.API.DTOs;

public record DashboardTaskBriefDto(
    Guid TaskId,
    string CycleName,
    string EmployeeName,
    AssessmentSource Source,
    DateOnly SubmissionEnd,
    AssessmentTaskStatus Status);

public record DashboardGoalBriefDto(
    Guid GoalId,
    string Title,
    int Progress,
    DateOnly DueOn,
    GoalStatus Status,
    bool IsOverdue,
    string? Competency = null);

public record DashboardBoxCountDto(int Box, int Count);
public record DashboardGradeCountDto(string Grade, int Count);
public record DashboardSourceProgressDto(AssessmentSource Source, int Submitted, int Total);
public record DashboardCycleTrendDto(Guid CycleId, string CycleName, decimal AvgPerformance, decimal AvgPotential);
public record DashboardCycleOptionDto(Guid Id, string Name, CycleStatus Status);

public record DevelopmentProgressDto(string Grade, int GoalCount, decimal AverageProgress);
public record DevelopmentAttentionDto(Guid EmployeeId, string Name, string Grade, string Reason, int Count, Guid? GoalId);
public record DevelopmentOverviewDto(
    int EmployeeCount,
    int EmployeesWithPlan,
    int EmployeesWithoutMentor,
    int GoalCount,
    int CompletedGoals,
    int OverdueGoals,
    IReadOnlyList<DevelopmentProgressDto> Progress,
    IReadOnlyList<DevelopmentAttentionDto> Attention,
    string? PreviousCycleName,
    int Improved,
    int Unchanged,
    int Declined);

public record DashboardDto(
    int PendingTasksCount,
    int ActiveGoalsCount,
    int OverdueGoalsCount,
    int PublishedResultsCount,
    int ActivePlansCount,
    int? TotalActiveEmployees,
    int? ActiveProjectsCount,
    string? ActiveCycleName,
    CycleStatus? ActiveCycleStatus,
    Guid? ActiveCycleId,
    int? ActiveCycleSubmittedTasks,
    int? ActiveCycleTotalTasks,
    int? ProjectsMissingLeadCount,
    int? EmployeesWithoutMentorCount,
    Guid? LatestPublishedCycleId,
    string? LatestPublishedCycleName,
    IReadOnlyList<DashboardBoxCountDto> NineBoxSummary,
    int? InsufficientDataCount,
    int? PendingApprovalCount,
    int? PendingReviewCount,
    int? EmployeesWithoutIdpCount,
    IReadOnlyList<DashboardGradeCountDto> GradeDistribution,
    IReadOnlyList<DashboardSourceProgressDto> SourceProgress,
    IReadOnlyList<DashboardCycleTrendDto> CycleTrends,
    IReadOnlyList<DashboardCycleOptionDto> AvailableCycles,
    int? TotalAccountsCount,
    int? ActiveAccountsCount,
    int? MustChangePasswordCount,
    int? RecentAuditCount,
    int? MyLatestBox,
    decimal? MyLatestPerformance,
    decimal? MyLatestPotential,
    string? MyLatestCycleName,
    IReadOnlyList<DashboardTaskBriefDto> UpcomingTasks,
    IReadOnlyList<DashboardGoalBriefDto> RecentGoals,
    int? ActiveCycleCompletedParticipants = null,
    int? ActiveCycleEligibleParticipants = null);

public record AuditLogDto(
    Guid Id,
    Guid? ActorId,
    string? ActorName,
    string Action,
    string EntityType,
    string EntityId,
    string? Reason,
    string CorrelationId,
    DateTime CreatedAt);

public record HistoryPointDto(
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
    bool IsInsufficientData,
    string? Summary);

public record BoxDistributionItemDto(int Box, string Name, int Count);
public record GradeBreakdownItemDto(string Grade, int Total, int Sufficient, int Insufficient, decimal? AvgPerformance, decimal? AvgPotential);

public record TalentReportDto(
    Guid CycleId,
    string CycleName,
    CycleStatus CycleStatus,
    int EligibleCount,
    int ExcludedCount,
    int SufficientCount,
    int InsufficientCount,
    decimal AvgPmCoverage,
    decimal AvgTlCoverage,
    decimal AvgMentorCoverage,
    IReadOnlyList<BoxDistributionItemDto> BoxDistribution,
    IReadOnlyList<GradeBreakdownItemDto> GradeBreakdown);
