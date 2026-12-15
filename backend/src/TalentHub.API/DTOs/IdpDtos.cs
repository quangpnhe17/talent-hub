using TalentHub.API.Models;

namespace TalentHub.API.DTOs;

public record DevelopmentPlanItemDto(
    Guid Id,
    string Title,
    string SuccessCriteria,
    DateOnly DueOn,
    bool IsReplacement,
    Guid? ReplacedItemId,
    bool ConfirmedByEmployee,
    Guid? LinkedGoalId,
    GoalStatus? LinkedGoalStatus,
    int? LinkedGoalProgress,
    CompetencyType CompetencyType,
    string Competency,
    ProficiencyLevel CurrentLevel,
    ProficiencyLevel TargetLevel);

public record DevelopmentPlanDto(
    Guid Id,
    Guid? ResultId,
    Guid? CycleId,
    string? CycleName,
    int? FinalBox,
    string? BoxName,
    string? IdpSuggestion,
    Guid EmployeeId,
    string EmployeeCode,
    string EmployeeName,
    Guid MentorId,
    string MentorName,
    string Title,
    DevelopmentPlanStatus Status,
    DateOnly DueOn,
    string? CancelReason,
    IReadOnlyList<DevelopmentPlanItemDto> Items,
    bool IsOwner,
    bool IsCurrentMentor,
    string RowVersion,
    DateTime CreatedAt,
    DateOnly? StartOn = null,
    string? CareerDirection = null,
    string? Reason = null,
    string? AttentionReason = null);

public record EligibleIdpResultDto(
    Guid ResultId,
    Guid CycleId,
    string CycleName,
    Guid EmployeeId,
    string EmployeeCode,
    string EmployeeName,
    int? FinalBox,
    bool IsInsufficientData);

public record PlanItemInput(
    string Title,
    string SuccessCriteria,
    DateOnly DueOn,
    CompetencyType CompetencyType = CompetencyType.EngineeringSkill,
    string? Competency = null,
    ProficiencyLevel CurrentLevel = ProficiencyLevel.Developing,
    ProficiencyLevel TargetLevel = ProficiencyLevel.Proficient);
public record CreateDevelopmentPlanRequest(string Title, DateOnly DueOn, IReadOnlyList<PlanItemInput> Items);
public record UpdateDevelopmentPlanRequest(string Title, DateOnly DueOn, IReadOnlyList<PlanItemInput> Items);
public record CancelPlanRequest(string Reason);
public record AddReplacementItemRequest(
    Guid ReplacedItemId,
    string Title,
    string SuccessCriteria,
    DateOnly DueOn,
    CompetencyType CompetencyType = CompetencyType.EngineeringSkill,
    string? Competency = null,
    ProficiencyLevel CurrentLevel = ProficiencyLevel.Developing,
    ProficiencyLevel TargetLevel = ProficiencyLevel.Proficient);

