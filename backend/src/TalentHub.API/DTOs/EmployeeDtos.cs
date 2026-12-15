using TalentHub.API.Models;

namespace TalentHub.API.DTOs;

public record EmployeeDto(
    Guid Id,
    string Code,
    string FullName,
    string Email,
    string Title,
    string Grade,
    DateOnly JoinedOn,
    EmployeeStatus Status,
    bool HasAccount,
    Guid? UserId,
    int? RolesMask,
    bool? AccountActive,
    string RowVersion,
    DateTime CreatedAt,
    DateTime UpdatedAt,
    IReadOnlyList<string>? Skills = null,
    IReadOnlyList<string>? Languages = null,
    IReadOnlyList<string>? OtherSkills = null,
    IReadOnlyList<string>? Certificates = null);

public record HeadEmployeeRowDto(
    Guid Id,
    string Code,
    string FullName,
    string Grade,
    EmployeeStatus Status,
    IReadOnlyList<string> Projects,
    string? MentorName,
    decimal? Performance,
    decimal? Potential,
    int? Box);

public record EmployeeDetailDto(
    EmployeeDto Employee,
    IReadOnlyList<EmployeeProjectAssignmentSummaryDto> ProjectAssignments,
    IReadOnlyList<EmployeeMentorAssignmentSummaryDto> MentorAssignments,
    IReadOnlyList<EmployeeResultSummaryDto> PublishedResults);

public record EmployeeProjectAssignmentSummaryDto(
    Guid Id, Guid ProjectId, string ProjectCode, string ProjectName,
    ProjectRole Role, DateOnly StartOn, DateOnly? EndOn, bool IsActive,
    int? AllocationPercent = 100, bool NeedsAllocationReview = false);

public record EmployeeMentorAssignmentSummaryDto(
    Guid Id, Guid MentorId, string MentorName, Guid MenteeId, string MenteeName,
    DateOnly StartOn, DateOnly? EndOn, string Reason, bool IsActive);

public record EmployeeResultSummaryDto(
    Guid ResultId, Guid CycleId, string CycleName, DateTime? PublishedAt,
    decimal? FinalPerformance, decimal? FinalPotential, int? FinalBox,
    AssessmentResultStatus Status, string? Summary);

public record TrackingCycleOptionDto(
    Guid CycleId,
    string CycleName,
    CycleStatus CycleStatus,
    DateOnly ObservationStart,
    DateOnly ObservationEnd,
    Guid ResultId,
    AssessmentResultStatus ResultStatus,
    decimal? FinalPerformance,
    decimal? FinalPotential,
    int? FinalBox,
    bool IsInsufficientData);

public record TrackingGoalSummaryDto(
    Guid Id,
    string Title,
    DateOnly StartOn,
    DateOnly DueOn,
    int Progress,
    GoalStatus Status,
    bool IsOverdue,
    string? Competency = null);

public record TrackingPlanSummaryDto(
    Guid Id,
    Guid? ResultId,
    string? CycleName,
    string Title,
    DevelopmentPlanStatus Status,
    string? MentorName,
    int TotalItems,
    int CompletedItems);

public record EmployeeTrackingDto(
    EmployeeDto Employee,
    int CurrentTotalAllocationPercent,
    int CurrentActiveProjectCount,
    bool HasAllocationConflicts,
    IReadOnlyList<TrackingCycleOptionDto> AvailableCycles,
    Guid? SelectedCycleId,
    ResultDetailDto? SelectedResult,
    IReadOnlyList<EmployeeResultSummaryDto> CompetencyHistory,
    IReadOnlyList<TrackingGoalSummaryDto> Goals,
    IReadOnlyList<TrackingPlanSummaryDto> DevelopmentPlans,
    IReadOnlyList<EmployeeProjectAssignmentSummaryDto> ProjectAssignments,
    IReadOnlyList<EmployeeMentorAssignmentSummaryDto> MentorAssignments);

public record CreateEmployeeRequest(
    string Code,
    string FullName,
    string Email,
    string Title,
    string Grade,
    DateOnly JoinedOn,
    IReadOnlyList<string>? Skills = null,
    IReadOnlyList<string>? Languages = null,
    IReadOnlyList<string>? OtherSkills = null,
    IReadOnlyList<string>? Certificates = null);

public record UpdateEmployeeRequest(
    string? FullName,
    string? Email,
    string? Title,
    string? Grade,
    DateOnly? JoinedOn,
    IReadOnlyList<string>? Skills = null,
    IReadOnlyList<string>? Languages = null,
    IReadOnlyList<string>? OtherSkills = null,
    IReadOnlyList<string>? Certificates = null);

public record EmployeeStatusActionRequest(string? Reason);

public record CreateAccountRequest(string TemporaryPassword, int? RolesMask);
public record UpdateUserRolesRequest(int RolesMask);
public record ResetPasswordRequest(string TemporaryPassword);

public record UserAccountDto(
    Guid Id,
    Guid EmployeeId,
    string EmployeeCode,
    string FullName,
    string Email,
    EmployeeStatus EmployeeStatus,
    int RolesMask,
    bool Active,
    bool MustChangePassword,
    string RowVersion,
    DateTime CreatedAt,
    DateTime UpdatedAt,
    IReadOnlyList<string>? Skills = null,
    IReadOnlyList<string>? Languages = null,
    IReadOnlyList<string>? OtherSkills = null,
    IReadOnlyList<string>? Certificates = null);

